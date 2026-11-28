import { readFileSync, writeFileSync } from 'node:fs'

const registry = JSON.parse(readFileSync(new URL('../data/ontology.json', import.meta.url), 'utf8'))
const schema = JSON.parse(readFileSync(new URL('../schema/ontology.schema.json', import.meta.url), 'utf8'))
const artifact = (name) => new URL('../ontology/' + name, import.meta.url)
const version = readFileSync(artifact('VERSION'), 'utf8').trim()
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a semantic version in ontology/VERSION')

const ontologyIRI = 'https://raw.githubusercontent.com/WebDecoy/open-bot-ontology/main/ontology/open-bot-ontology.owl'
const versionIRI = 'https://github.com/WebDecoy/open-bot-ontology/releases/download/v' + version + '/open-bot-ontology.owl'
const namespaces = {
  obot: ontologyIRI + '#',
  rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
  owl: 'http://www.w3.org/2002/07/owl#',
  xsd: 'http://www.w3.org/2001/XMLSchema#',
  dct: 'http://purl.org/dc/terms/',
  vann: 'http://purl.org/vocab/vann/'
}

const iri = (value) => ({ value, resource: true })
const obot = (name) => iri('obot:' + name)
const typed = (value, datatype) => ({ value: String(value), datatype })
const statements = []

function subject(name, facts) {
  statements.push({ name, facts: facts.filter(([, object]) => object !== undefined) })
}

subject(ontologyIRI, [
  ['rdf:type', iri('owl:Ontology')],
  ['owl:versionIRI', iri(versionIRI)],
  ['owl:versionInfo', version],
  ['rdfs:label', registry.name],
  ['rdfs:comment', schema.description],
  ['dct:creator', 'WebDecoy'],
  ['dct:publisher', iri('https://webdecoy.com/')],
  ['dct:license', iri('https://creativecommons.org/licenses/by/4.0/')],
  ['dct:source', iri(registry.source)],
  ['vann:preferredNamespacePrefix', 'obot'],
  ['vann:preferredNamespaceUri', namespaces.obot],
  ['obot:registrySchemaVersion', registry.schemaVersion],
  ['obot:matchingRule', 'Lowercase the User-Agent and select the lowest matchPriority with a matching substring. An empty set of substrings never matches.'],
  ...registry.nonBotExamples.map((value) => ['obot:nonBotExample', value])
])

for (const term of [
  'dct:creator', 'dct:publisher', 'dct:license', 'dct:source',
  'vann:preferredNamespacePrefix', 'vann:preferredNamespaceUri',
  'obot:registrySchemaVersion', 'obot:matchingRule', 'obot:nonBotExample'
]) {
  subject(term, [['rdf:type', iri('owl:AnnotationProperty')]])
}

const classes = {
  Agent: ['Agent', 'A registry entry for a crawler, agent, or HTTP tool.'],
  Crawler: ['Crawler', 'An entry classified as crawler in the registry.'],
  HttpTool: ['HTTP tool', 'An HTTP library, CLI, or automation framework.'],
  Category: ['Category', 'The purpose or role of an agent in the registry.'],
  Trigger: ['Trigger', 'What causes a request to be made.'],
  VerificationMethod: ['Verification method', 'An evidence type documented for verifying a request claim.'],
  IpRangeSource: ['IP range source', 'A published source of network prefixes and its format.'],
  IpRangeFormat: ['IP range format', 'The format in which a prefix source publishes its data.']
}

for (const [id, [label, description]] of Object.entries(classes)) {
  subject('obot:' + id, [
    ['rdf:type', iri('owl:Class')],
    ['rdfs:label', label],
    ['rdfs:comment', description],
    ['rdfs:subClassOf', ['Crawler', 'HttpTool'].includes(id) ? obot('Agent') : undefined],
    ['owl:disjointWith', id === 'Crawler' ? obot('HttpTool') : undefined]
  ])
}

const objectProperties = {
  category: ['Agent', 'Category', 'The category assigned to the agent.'],
  trigger: ['Agent', 'Trigger', 'What initiates a request from the agent.'],
  verificationMethod: ['Agent', 'VerificationMethod', 'A published kind of evidence for verifying the claim.'],
  ipRangeSource: ['Agent', 'IpRangeSource', 'A source of published network prefixes.'],
  ipRangeFormat: ['IpRangeSource', 'IpRangeFormat', 'The format of a published network prefix source.']
}

const dataProperties = {
  registryId: ['Agent', 'string', 'Stable identifier in the source registry.'],
  operator: ['Agent', 'string', 'Operator recorded in the registry.'],
  documentationUrl: ['Agent', 'string', 'Documentation URL as recorded in the source registry.'],
  robotsToken: ['Agent', 'string', 'Token to use in a robots.txt User-agent line.'],
  respectsRobots: ['Agent', 'boolean', 'Whether the registry records the agent as honoring robots.txt.'],
  userAgentPattern: ['Agent', 'string', 'A lowercase substring used to match a lowercased User-Agent.'],
  userAgentExample: ['Agent', 'string', 'A recorded User-Agent example that matches the agent.'],
  addedOn: ['Agent', 'string', 'Registry entry date in YYYY-MM-DD format.'],
  matchPriority: ['Agent', 'nonNegativeInteger', 'Zero-based source registry order. The lowest matching priority wins.'],
  hasPublishedVerification: ['Agent', 'boolean', 'Whether the source registry records any published verification methods.'],
  reverseDnsSuffix: ['Agent', 'string', 'Hostname suffix for forward-confirmed reverse DNS.'],
  signatureDirectory: ['Agent', 'anyURI', 'Origin serving the published keys for HTTP Message Signatures.'],
  ipRangeUrl: ['IpRangeSource', 'anyURI', 'Primary source URL for the prefix list.'],
  additionalIpRangeUrl: ['IpRangeSource', 'anyURI', 'Additional URL for the prefix list.']
}

for (const [properties, type, rangeNamespace] of [
  [objectProperties, 'owl:ObjectProperty', 'obot:'],
  [dataProperties, 'owl:DatatypeProperty', 'xsd:']
]) {
  for (const [id, [domain, range, description]] of Object.entries(properties)) {
    subject('obot:' + id, [
      ['rdf:type', iri(type)],
      ['rdfs:domain', obot(domain)],
      ['rdfs:range', iri(rangeNamespace + range)],
      ['rdfs:comment', description]
    ])
  }
}

function individual(id, type, facts) {
  subject('obot:' + id, [
    ['rdf:type', iri('owl:NamedIndividual')],
    ['rdf:type', obot(type)],
    ...facts
  ])
}

const categoryIds = new Set(registry.categories.map(({ id }) => id))
const triggerIds = new Set(registry.triggers.map(({ id }) => id))
for (const { id, name, description } of registry.categories) {
  individual('category-' + id, 'Category', [['rdfs:label', name], ['rdfs:comment', description]])
}
for (const { id, description } of registry.triggers) {
  individual('trigger-' + id, 'Trigger', [['rdfs:label', id], ['rdfs:comment', description]])
}

const verificationMethods = schema.$defs.agent.properties.verification.properties.methods.items.enum
const ipRangeFormats = schema.$defs.agent.properties.verification.properties.ipRanges.items.properties.format.enum
for (const method of verificationMethods) {
  individual('method-' + method, 'VerificationMethod', [['rdfs:label', method]])
}
for (const format of ipRangeFormats) {
  individual('ip-format-' + format, 'IpRangeFormat', [['rdfs:label', format]])
}

for (const [priority, agent] of registry.agents.entries()) {
  if (!categoryIds.has(agent.category) || !triggerIds.has(agent.trigger)) {
    throw new Error(agent.id + ': missing category or trigger definition')
  }
  const type = { crawler: 'Crawler', tool: 'HttpTool' }[agent.kind]
  if (!type) throw new Error(agent.id + ': unsupported kind ' + agent.kind)
  const { methods, ipRanges = [], reverseDnsSuffixes = [], signatureDirectory } = agent.verification
  individual('agent-' + agent.id, type, [
    ['rdfs:label', agent.name],
    ['rdfs:comment', agent.description],
    ['obot:registryId', agent.id],
    ['obot:operator', agent.operator],
    ['obot:documentationUrl', agent.docsUrl],
    ['obot:category', obot('category-' + agent.category)],
    ['obot:trigger', obot('trigger-' + agent.trigger)],
    ['obot:robotsToken', agent.robotsToken],
    ['obot:respectsRobots', typed(agent.respectsRobots, 'xsd:boolean')],
    ['obot:addedOn', agent.addedOn],
    ['obot:matchPriority', typed(priority, 'xsd:nonNegativeInteger')],
    ['obot:hasPublishedVerification', typed(methods.length > 0, 'xsd:boolean')],
    ['obot:signatureDirectory', signatureDirectory === undefined ? undefined : typed(signatureDirectory, 'xsd:anyURI')],
    ...agent.userAgentPatterns.map((value) => ['obot:userAgentPattern', value]),
    ...agent.examples.map((value) => ['obot:userAgentExample', value]),
    ...methods.map((method) => ['obot:verificationMethod', obot('method-' + method)]),
    ...reverseDnsSuffixes.map((value) => ['obot:reverseDnsSuffix', value]),
    ...ipRanges.map((_, index) => ['obot:ipRangeSource', obot('ip-source-' + agent.id + '-' + (index + 1))])
  ])
  for (const [index, range] of ipRanges.entries()) {
    individual('ip-source-' + agent.id + '-' + (index + 1), 'IpRangeSource', [
      ['obot:ipRangeUrl', typed(range.url, 'xsd:anyURI')],
      ['obot:ipRangeFormat', obot('ip-format-' + range.format)],
      ...(range.moreUrls ?? []).map((value) => ['obot:additionalIpRangeUrl', typed(value, 'xsd:anyURI')])
    ])
  }
}

function expand(name) {
  const colon = name.indexOf(':')
  const prefix = name.slice(0, colon)
  return Object.hasOwn(namespaces, prefix) ? namespaces[prefix] + name.slice(colon + 1) : name
}

const xmlEscapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\r': '&#13;', '\n': '&#10;', '\t': '&#9;' }
function xml(value) {
  if (/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u.test(value)) {
    throw new Error('Registry contains a character that XML 1.0 cannot represent')
  }
  return value.replace(/[&<>"\r\n\t]/g, (character) => xmlEscapes[character])
}

function turtleIRI(name) {
  const address = expand(name)
  if (address !== name && /^[A-Za-z0-9_][A-Za-z0-9_.-]*[A-Za-z0-9_-]$/.test(name.split(':')[1])) {
    return name
  }
  return '<' + address + '>'
}

function turtleObject(object) {
  if (typeof object === 'string') return JSON.stringify(object)
  if (object.resource) return turtleIRI(object.value)
  return JSON.stringify(object.value) + '^^' + turtleIRI(object.datatype)
}

function serializeTurtle() {
  const prefixes = Object.entries(namespaces).map(([prefix, ns]) => '@prefix ' + prefix + ': <' + ns + '> .')
  const blocks = statements.map(({ name, facts }) =>
    turtleIRI(name) + '\n    ' +
    facts.map(([predicate, value]) => predicate + ' ' + turtleObject(value)).join(' ;\n    ') + ' .'
  )
  return '# Generated from data/ontology.json by npm run build:owl\n' + prefixes.join('\n') + '\n\n' + blocks.join('\n\n') + '\n'
}

function serializeRdfXml() {
  const declarations = Object.entries(namespaces).map(([prefix, ns]) => 'xmlns:' + prefix + '="' + xml(ns) + '"')
  const blocks = statements.map(({ name, facts }) => {
    const predicates = facts.map(([predicate, object]) => {
      if (object.resource) return '    <' + predicate + ' rdf:resource="' + xml(expand(object.value)) + '" />'
      const attributes = object.datatype ? ' rdf:datatype="' + xml(expand(object.datatype)) + '"' : ''
      return '    <' + predicate + attributes + '>' + xml(object.value ?? object) + '</' + predicate + '>'
    })
    return '  <rdf:Description rdf:about="' + xml(expand(name)) + '">\n' + predicates.join('\n') + '\n  </rdf:Description>'
  })
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!-- Generated from data/ontology.json by npm run build:owl -->\n' +
    '<rdf:RDF\n  ' + declarations.join('\n  ') + '>\n' + blocks.join('\n\n') + '\n</rdf:RDF>\n'
}

for (const [name, content] of [
  ['open-bot-ontology.ttl', serializeTurtle()],
  ['open-bot-ontology.owl', serializeRdfXml()]
]) {
  const file = artifact(name)
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== content) {
      console.error(name + ' is stale. Run npm run build:owl and commit the regenerated files.')
      process.exitCode = 1
    }
  } else {
    writeFileSync(file, content)
  }
}
if (!process.exitCode) console.log('OWL 2 exports: v' + version + ', ' + registry.agents.length + ' agents')
