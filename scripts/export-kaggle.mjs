// Builds the Kaggle copy of the registry in dist/kaggle: a flat agents.csv, the
// registry and ontology files as released, and dataset-metadata.json for the
// kaggle CLI. Definitions only, the same as the registry it is built from.
// The cover is 560x280 because the CLI crops exactly that rectangle.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const root = (path) => new URL('../' + path, import.meta.url)
const registry = JSON.parse(readFileSync(root('data/ontology.json'), 'utf8'))
const version = readFileSync(root('ontology/VERSION'), 'utf8').trim()
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a semantic version in ontology/VERSION')

// Lists share one cell, joined with a character no value contains.
const SEPARATOR = '|'
const list = (id, values) => {
  for (const value of values) {
    if (value.includes(SEPARATOR)) throw new Error(`${id}: "${value}" contains the list separator`)
  }
  return values.join(SEPARATOR)
}
const cell = (value) => {
  const text = String(value ?? '')
  return /[",\n\r]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
}

const columns = [
  ['id', 'Stable identifier of the agent', (a) => a.id],
  ['name', 'Name the operator uses for the agent', (a) => a.name],
  ['operator', 'Organization that runs the agent', (a) => a.operator],
  ['description', 'What the agent does', (a) => a.description],
  ['docs_url', "Operator's page about the agent", (a) => a.docsUrl],
  ['category', 'Purpose, such as training_crawler, ai_assistant or search_crawler', (a) => a.category],
  ['trigger', 'What starts a request: autonomous, user, configured or varies', (a) => a.trigger],
  ['kind', 'Type of client: crawler or tool', (a) => a.kind],
  ['robots_token', 'Product token to use in robots.txt', (a) => a.robotsToken],
  ['respects_robots', 'Whether the operator says the agent follows robots.txt', (a) => a.respectsRobots],
  ['match_priority', 'Zero-based order to test agents in, lowest first', (_, index) => index],
  ['user_agent_patterns', 'Lower-case substrings of the User-Agent, separated by |', (a) => list(a.id, a.userAgentPatterns)],
  ['verification_methods', 'Ways to confirm the identity, separated by |', (a) => list(a.id, a.verification.methods)],
  ['ip_range_urls', 'Published IP range lists, separated by |', (a) => list(a.id, (a.verification.ipRanges ?? []).map((r) => r.url))],
  ['reverse_dns_suffixes', 'Hostname suffixes for reverse DNS checks, separated by |', (a) => list(a.id, a.verification.reverseDnsSuffixes ?? [])],
  ['signature_directory', 'Web Bot Auth key directory', (a) => a.verification.signatureDirectory],
  ['example_user_agents', 'Example User-Agent strings, separated by |', (a) => list(a.id, a.examples)],
  ['added_on', 'Date the agent was added to the registry', (a) => a.addedOn]
]

const rows = registry.agents.map((agent, index) => columns.map(([, , value]) => cell(value(agent, index))).join(','))
const csv = [columns.map(([name]) => name).join(','), ...rows].join('\n') + '\n'

const description = `# Open Bot Ontology

An open registry of ${registry.agents.length} web crawlers, AI agents and HTTP tools. Each record says who operates the agent, what it is for, what starts a request, how it identifies itself, and how to verify that a request really comes from it.

This is release v${version}. The registry is maintained by [WebDecoy](https://webdecoy.com) and developed in the open at [github.com/WebDecoy/open-bot-ontology](${registry.source}), where the changelog, JSON Schema and contribution guide live.

## Files

- \`agents.csv\`: one row per agent, for notebooks and spreadsheets. List columns are separated by \`|\`.
- \`ontology.json\`: the full registry, including category and trigger definitions.
- \`ontology.schema.json\`: JSON Schema (Draft 2020-12) for the registry.
- \`open-bot-ontology.ttl\` and \`open-bot-ontology.owl\`: the OWL 2 DL ontology in Turtle and RDF/XML.

## Matching a User-Agent

Lower-case the User-Agent and take the first agent, in \`match_priority\` order, with a pattern that is a substring of it. A User-Agent is a claim, not proof: use the verification columns to confirm it.

## What is not here

The dataset holds definitions and example User-Agents. It has no traffic measurements, because those depend on the site and the observation window.

## License

Data is CC BY 4.0. Please credit "Open Bot Ontology, WebDecoy" and link to the repository.
`

const metadata = {
  title: 'Open Bot Ontology: AI Crawlers and Web Bots',
  subtitle: 'Who runs each web crawler and AI agent, and how to verify it',
  id: 'webdecoy/open-bot-ontology',
  // The name Kaggle's metadata update accepts; it rejects the short 'CC-BY-4.0'.
  licenses: [{ name: 'Attribution 4.0 International (CC BY 4.0)' }],
  keywords: ['internet', 'artificial intelligence', 'computer science', 'websites', 'online communities'],
  description,
  userSpecifiedSources:
    "Generated from the bot registry WebDecoy runs in production (https://github.com/WebDecoy/open-bot-ontology). Entries come from each operator's own documentation where it exists, linked in docs_url, from published IP range lists, and from User-Agent strings observed by WebDecoy sensors. An undocumented agent says so in its description.",
  expectedUpdateFrequency: 'weekly',
  image: 'dataset-cover-image.png',
  resources: [
    {
      path: 'agents.csv',
      description: 'One row per agent',
      schema: { fields: columns.map(([name, description]) => ({ name, description, type: name === 'respects_robots' ? 'boolean' : name === 'match_priority' ? 'numeric' : 'string' })) }
    },
    { path: 'ontology.json', description: 'Full registry with category and trigger definitions' },
    { path: 'ontology.schema.json', description: 'JSON Schema for the registry' },
    { path: 'open-bot-ontology.ttl', description: 'OWL 2 DL ontology, Turtle' },
    { path: 'open-bot-ontology.owl', description: 'OWL 2 DL ontology, RDF/XML' }
  ]
}

const out = root('dist/kaggle/')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
writeFileSync(new URL('agents.csv', out), csv)
writeFileSync(new URL('dataset-metadata.json', out), JSON.stringify(metadata, null, 2) + '\n')
copyFileSync(root('data/ontology.json'), new URL('ontology.json', out))
copyFileSync(root('schema/ontology.schema.json'), new URL('ontology.schema.json', out))
copyFileSync(root('ontology/open-bot-ontology.ttl'), new URL('open-bot-ontology.ttl', out))
copyFileSync(root('ontology/open-bot-ontology.owl'), new URL('open-bot-ontology.owl', out))
copyFileSync(root('assets/kaggle-cover.png'), new URL('dataset-cover-image.png', out))
console.log(`dist/kaggle: ${registry.agents.length} agents, v${version}`)
