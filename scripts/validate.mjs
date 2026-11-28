// Validates data/ontology.json against the schema, and checks the rules the
// schema cannot express: unique ids, and that ipRanges / reverseDnsSuffixes
// are present exactly when their method is listed.
import { readFileSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schema = JSON.parse(readFileSync(new URL('../schema/ontology.schema.json', import.meta.url)))
const data = JSON.parse(readFileSync(new URL('../data/ontology.json', import.meta.url)))

const ajv = new Ajv2020({ allErrors: true, strict: true })
addFormats(ajv)
const validate = ajv.compile(schema)

const errors = []
if (!validate(data)) {
  for (const e of validate.errors) errors.push(`${e.instancePath || '/'} ${e.message}`)
}

const ids = new Set()
for (const a of data.agents ?? []) {
  if (ids.has(a.id)) errors.push(`duplicate id ${a.id}`)
  ids.add(a.id)
  const m = new Set(a.verification?.methods ?? [])
  const hasRanges = (a.verification?.ipRanges ?? []).length > 0
  const hasRdns = (a.verification?.reverseDnsSuffixes ?? []).length > 0
  if ((m.has('ip-ranges') || m.has('asn')) !== hasRanges) errors.push(`${a.id}: ipRanges must be present exactly when ip-ranges or asn is a method`)
  if (m.has('reverse-dns') !== hasRdns) errors.push(`${a.id}: reverseDnsSuffixes must be present exactly when reverse-dns is a method`)
  if (m.has('web-bot-auth') !== Boolean(a.verification?.signatureDirectory)) errors.push(`${a.id}: signatureDirectory must be present exactly when web-bot-auth is a method`)
}

// Replay every example through the documented match rule: first agent in list
// order with a pattern that is a substring of the lower-cased User-Agent.
const match = (ua) => {
  const l = ua.toLowerCase()
  return (data.agents ?? []).find((a) => a.userAgentPatterns.some((p) => l.includes(p)))?.id
}
for (const a of data.agents ?? []) {
  for (const ua of a.examples ?? []) {
    const got = match(ua)
    if (got !== a.id) errors.push(`${a.id}: example matches ${got ?? 'nothing'}: ${ua}`)
  }
}
for (const ua of data.nonBotExamples ?? []) {
  const got = match(ua)
  if (got) errors.push(`non-bot example matches ${got}: ${ua}`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`ok: ${data.agents.length} agents, schema ${data.schemaVersion}`)
