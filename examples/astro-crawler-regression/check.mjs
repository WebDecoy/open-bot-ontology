import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const repository = new URL('../../', import.meta.url)
const releases = ['v0.1.1', 'v0.1.2']
const fixtures = mkdtempSync(join(tmpdir(), 'obot-astro-'))
const port = Number(process.env.OBOT_TEST_PORT ?? 39561)
const endpoint = `http://127.0.0.1:${port}/diagnostic`

function registryPath(tag) {
  return join(fixtures, `${tag}.json`)
}

function loadRegistry(tag) {
  const json = execFileSync('git', ['show', `${tag}:data/ontology.json`], {
    cwd: repository,
    encoding: 'utf8',
  })
  writeFileSync(registryPath(tag), json)
  return JSON.parse(json)
}

async function candidate(userAgent) {
  const response = await fetch(endpoint, {
    headers: { 'User-Agent': userAgent },
    signal: AbortSignal.timeout(2000),
  })
  assert.equal(response.status, 200)
  return (await response.json()).candidate
}

async function waitForServer(child) {
  for (let attempt = 0; attempt < 50; attempt++) {
    assert.equal(child.exitCode, null, 'The Astro process exited before becoming ready.')
    if (await fetch(endpoint, { signal: AbortSignal.timeout(500) }).then(r => r.ok, () => false)) return
    await delay(100)
  }
  throw new Error('The Astro server did not become ready.')
}

async function replay(tag, browserExamples, yeti) {
  const child = spawn(process.execPath, ['dist/server/entry.mjs'], {
    cwd: new URL('./', import.meta.url),
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      CRAWLER_FIXTURE_REGISTRY: registryPath(tag),
    },
    stdio: 'inherit',
  })
  const exited = once(child, 'exit')
  try {
    await waitForServer(child)
    const matches = []
    for (const userAgent of browserExamples) matches.push(await candidate(userAgent))
    if (tag === 'v0.1.2') assert.equal(await candidate(yeti), 'naver')
    return matches
  } finally {
    child.kill()
    await exited
  }
}

try {
  const [old, current] = releases.map(loadRegistry)
  const oldExamples = new Set(old.nonBotExamples)
  const newBrowsers = current.nonBotExamples.filter(ua => !oldExamples.has(ua))
  const yeti = current.agents.find(agent => agent.id === 'naver').examples[0]
  assert.equal(newBrowsers.length, 6)
  assert.deepEqual(await replay(releases[0], newBrowsers, yeti), ['ruby', 'ruby', 'naver', 'naver', 'ecosia', 'ecosia'])
  assert.deepEqual(await replay(releases[1], newBrowsers, yeti), newBrowsers.map(() => null))
  console.log('Six old false matches reproduced. Six browser fixtures now stay unmatched. Yeti still matches Naver.')
} finally {
  rmSync(fixtures, { recursive: true, force: true })
}
