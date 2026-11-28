import { matchUserAgent } from '../lib/match-user-agent.js'

const form = document.querySelector('#lookup')
const input = document.querySelector('#user-agent')
const lookupButton = document.querySelector('#lookup-button')
const status = document.querySelector('#registry-status')
const result = document.querySelector('#result')
const examples = document.querySelector('#examples')
const retry = document.querySelector('#retry')

const samples = ['GPTBot/1.2', 'OAI-SearchBot/1.3', 'ChatGPT-User/1.0']
const triggerNames = {
  autonomous: 'Autonomous crawl',
  user: 'User-triggered fetch',
  configured: 'Configured job',
  varies: 'Depends on usage'
}
const verificationMethods = {
  'ip-ranges': ['Published IP ranges', 'Compare the request’s source IP with the operator’s published ranges.'],
  asn: ['Operator network (ASN)', 'Check the network that announces the source IP.'],
  'reverse-dns': ['Forward-confirmed reverse DNS', 'Check the source IP’s hostname suffix and resolve the hostname back to that IP.'],
  'web-bot-auth': ['Web Bot Auth', 'Validate the HTTP Message Signature against the operator’s published signing keys.']
}

let registry
let categoryNames

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (className) node.className = className
  return node
}

function documentationLink(address, label) {
  if (!address) return
  try {
    const url = new URL(address)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return
    const link = element('a', label ?? address)
    link.href = url.href
    return link
  } catch {
    return
  }
}

function verificationDetails(agent) {
  const { methods, ipRanges, reverseDnsSuffixes, signatureDirectory } = agent.verification
  if (!methods.length) return element('p', 'The registry lists no published verification method for this identity.', 'muted')

  const list = element('ul', undefined, 'evidence')
  for (const method of methods) {
    const [title, description] = verificationMethods[method] ?? [method, '']
    const item = element('li')
    item.append(element('strong', title), element('p', description, 'muted'))

    const sources = []
    if (method === 'ip-ranges' || method === 'asn') {
      sources.push(...(ipRanges ?? []).flatMap(({ url, moreUrls }) => [url, ...(moreUrls ?? [])]))
    }
    if (method === 'web-bot-auth' && signatureDirectory) {
      sources.push(signatureDirectory + '/.well-known/http-message-signatures-directory')
    }
    for (const address of new Set(sources)) {
      const link = documentationLink(address)
      if (link) item.append(link)
    }
    if (method === 'reverse-dns' && reverseDnsSuffixes?.length) {
      item.append(element('code', reverseDnsSuffixes.join(', ')))
    }
    list.append(item)
  }
  return list
}

function lookup() {
  const value = input.value.trim()
  if (!value) {
    result.replaceChildren(element('p', 'Enter a User-Agent or choose an example below.', 'muted'))
    return
  }

  const agent = matchUserAgent(registry.agents, value)
  if (!agent) {
    result.replaceChildren(
      element('h3', 'No registry match'),
      element('p', 'This User-Agent matches none of the registry’s known patterns.', 'muted')
    )
    return
  }

  const facts = element('dl', undefined, 'facts')
  for (const [label, value] of [
    ['Operator', agent.operator],
    ['Purpose', categoryNames.get(agent.category) ?? agent.category],
    ['Trigger', triggerNames[agent.trigger] ?? agent.trigger]
  ]) {
    const fact = element('div')
    fact.append(element('dt', label), element('dd', value))
    facts.append(fact)
  }

  const name = element('h3', agent.name, 'result-name')
  const docs = documentationLink(agent.docsUrl, 'Operator documentation')
  result.replaceChildren(
    element('div', 'Claimed identity', 'result-label'),
    name,
    element('p', agent.description, 'description'),
    facts,
    element('h4', 'Published verification evidence'),
    verificationDetails(agent)
  )
  if (docs) result.append(docs)
}

function buildExamples() {
  examples.replaceChildren()
  for (const sample of samples) {
    const agent = matchUserAgent(registry.agents, sample)
    if (!agent) continue

    const button = element('button', undefined, 'example')
    button.type = 'button'
    button.append(
      element('strong', agent.name),
      element('span', triggerNames[agent.trigger] ?? agent.trigger, 'example-trigger'),
      element('span', categoryNames.get(agent.category) ?? agent.category, 'muted'),
      element('code', sample)
    )
    button.addEventListener('click', () => {
      input.value = sample
      lookup()
      result.focus()
    })
    examples.append(button)
  }
}

async function loadRegistry() {
  retry.hidden = true
  status.textContent = 'Loading the registry…'
  try {
    const response = await fetch(new URL('../data/ontology.json', import.meta.url))
    if (!response.ok) throw new Error('Registry HTTP ' + response.status)
    registry = await response.json()
    categoryNames = new Map(registry.categories.map(({ id, name }) => [id, name]))
    buildExamples()
    status.textContent = registry.agents.length.toLocaleString() + ' registry entries'
    lookupButton.disabled = false
    input.value ||= samples[0]
    lookup()
  } catch {
    status.textContent = 'The registry could not load.'
    retry.hidden = false
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!lookupButton.disabled) lookup()
})
retry.addEventListener('click', loadRegistry)

loadRegistry()
