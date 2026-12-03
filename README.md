<div align="center">
  <a href="https://webdecoy.com"><img src="assets/webdecoy-logo.png" width="88" height="88" alt="WebDecoy"></a>
  <h1>Open Bot Ontology</h1>
  <p><strong>An open ontology for web crawlers, AI agents, and HTTP tools.</strong></p>
  <p>Look up who operates a bot, what makes it fetch a page, and how to verify its identity.</p>
  <p>
    <a href="https://github.com/WebDecoy/open-bot-ontology/actions/workflows/validate.yml"><img src="https://github.com/WebDecoy/open-bot-ontology/actions/workflows/validate.yml/badge.svg?branch=main" alt="Data validation status"></a>
    <a href="ontology/open-bot-ontology.owl"><img src="https://img.shields.io/badge/ontology-OWL%202%20DL-b72e6b?style=flat-square" alt="OWL 2 DL ontology"></a>
    <a href="schema/ontology.schema.json"><img src="https://img.shields.io/badge/JSON%20Schema-2020--12-6b54a2?style=flat-square" alt="JSON Schema Draft 2020-12"></a>
    <a href="LICENSE-DATA"><img src="https://img.shields.io/badge/data-CC%20BY%204.0-b72e6b?style=flat-square" alt="Data license CC BY 4.0"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-41485a?style=flat-square" alt="Code license MIT"></a>
  </p>
  <p><a href="ontology/open-bot-ontology.ttl">Turtle</a> · <a href="ontology/open-bot-ontology.owl">RDF/XML</a> · <a href="data/ontology.json">JSON registry</a> · <a href="schema/ontology.schema.json">JSON Schema</a> · <a href="https://www.kaggle.com/datasets/webdecoy/open-bot-ontology">Kaggle</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
</div>

![Illustration of a central graphite node connected to four glass nodes](assets/ontology-hero.webp)

## What a record tells you

| Question | Registry fields |
| --- | --- |
| Who operates it? | `operator`, `docsUrl` |
| What is it for? | `category`, `kind` |
| What starts the request? | `trigger` |
| How does it identify itself? | `userAgentPatterns`, `robotsToken`, `respectsRobots`, `examples` |
| How can you verify its identity? | `verification` |

The [registry](data/ontology.json) contains definitions and example User-Agents. Traffic measurements depend on the site and observation window.

## Try it

Run this from the repository root with Node.js. The example matches a User-Agent and prints the candidate’s identity, trigger, and verification methods.

```bash
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'

const { agents } = JSON.parse(readFileSync('data/ontology.json', 'utf8'))

function matchAgent(userAgent = '') {
  const normalized = userAgent.toLowerCase()
  return agents.find((agent) =>
    agent.userAgentPatterns.some((pattern) => normalized.includes(pattern))
  )
}

const { id, operator, category, trigger, verification } = matchAgent('ChatGPT-User/1.0')
console.log(JSON.stringify({ id, operator, category, trigger, verifyWith: verification.methods }, null, 2))
JS
```

```json
{
  "id": "chatgpt-user",
  "operator": "OpenAI",
  "category": "ai_assistant",
  "trigger": "user",
  "verifyWith": ["ip-ranges"]
}
```

Keep the records in dataset order. The first matching substring wins. For example, `applebot-extended` precedes `applebot` so its more specific pattern can match first. A match identifies a candidate. Verify the request using the evidence available for that operator.

## Runnable examples

- [Astro SSR regression test](examples/astro-crawler-regression/) replays browser and crawler fixtures against the built server.
- [RDFLib coverage query](examples/rdflib-verification/) counts agents with published verification methods recorded in the OWL graph.
- [Kaggle quickstart notebook](examples/kaggle-quickstart/) explores `agents.csv` with pandas and matches User-Agents in registry order. [Run it on Kaggle](https://www.kaggle.com/code/chrisportscheller/open-bot-ontology-quickstart).

## Why the trigger matters

| Trigger | What causes a fetch | Examples |
| --- | --- | --- |
| `autonomous` | The operator chooses what to fetch and when. | GPTBot, Googlebot |
| `user` | A person’s action causes the fetch. | ChatGPT-User, Slackbot link previews |
| `configured` | A job someone set up runs it. | Uptime checks, feed readers, scraping APIs |
| `varies` | The behavior depends on how someone runs the tool. | curl, Puppeteer, Scrapy |

Use the trigger to understand what an access rule would affect. Restricting a scheduled training crawl and restricting a page fetch a person requested have different consequences for visitors.

## Verification methods

| Method | Evidence to check |
| --- | --- |
| `web-bot-auth` | Check that `Signature-Agent` names `signatureDirectory`, then validate the HTTP Message Signature with the keys at `/.well-known/http-message-signatures-directory` on that origin. |
| `ip-ranges` | Compare the request’s source IP against the operator’s published prefixes in `ipRanges`. |
| `asn` | Compare the source IP against prefixes announced by the operator’s network. |
| `reverse-dns` | Resolve the source IP to a hostname with a listed suffix, then confirm the hostname resolves back to the original IP. |
| Empty `methods` | The registry has no published verification method for the claim. |

## OWL 2 ontology

The [OWL 2 DL](https://www.w3.org/TR/owl2-overview/) release is available as [Turtle](ontology/open-bot-ontology.ttl) and [RDF/XML](ontology/open-bot-ontology.owl). Both files describe the same graph. Open the RDF/XML file in Protégé or load either file into an RDF store. The [JSON registry](data/ontology.json) is the source for both exports and follows [JSON Schema Draft 2020-12](schema/ontology.schema.json).

`Crawler` and `HttpTool` are disjoint subclasses of `Agent`. Each agent has a stable IRI ending in `#agent-<registry-id>` and links to individuals for its category, trigger, and published verification methods. A `hasPublishedVerification` value of `false` means the registry records zero methods for that agent. To match a User-Agent from the graph, lowercase it and pick the lowest `matchPriority` among agents with a matching `userAgentPattern` substring.

```sparql
PREFIX obot: <https://raw.githubusercontent.com/WebDecoy/open-bot-ontology/main/ontology/open-bot-ontology.owl#>

SELECT ?agent ?operator ?trigger ?method WHERE {
  ?agent obot:registryId "chatgpt-user" ;
         obot:operator ?operator ;
         obot:trigger ?trigger .
  OPTIONAL { ?agent obot:verificationMethod ?method }
}
```

The ontology IRI is the unversioned RDF/XML URL on `main`. Its `owl:versionIRI` points to the RDF/XML asset for the corresponding [GitHub release](https://github.com/WebDecoy/open-bot-ontology/releases). OWL releases track [the ontology version](ontology/VERSION). The JSON registry’s `schemaVersion` tracks changes to the JSON format. See the [changelog](CHANGELOG.md) for dataset changes.

## Kaggle dataset

Each release is also published as a [Kaggle dataset](https://www.kaggle.com/datasets/webdecoy/open-bot-ontology) with a flat `agents.csv`, one row per agent, next to the registry and ontology files. `npm run build:kaggle` builds that copy in `dist/kaggle`.

## Validate or contribute

```bash
npm ci
npm run validate
```

Validation checks the schema and verification fields, replays recorded bot examples in match order, checks that ordinary-browser examples stay unmatched, and detects stale OWL files. Run `npm run build:owl` after a registry change. CI checks both exports against OWL 2 DL, compares their axioms, and checks logical consistency and class satisfiability with HermiT through [ROBOT](https://robot.obolibrary.org/reason.html).

To propose a new entry or correction, include the operator’s documentation, an example User-Agent, the trigger, and any documented verification method. See the [contribution guide](CONTRIBUTING.md).

## License and attribution

The [registry and OWL exports](LICENSE-DATA) are **CC BY 4.0**. The [schema and scripts](LICENSE) are **MIT**.

> Open Bot Ontology by WebDecoy · https://github.com/WebDecoy/open-bot-ontology

For research or documentation, cite the exact release you used. The v0.1.2 dataset is archived on [Zenodo](https://doi.org/10.5281/zenodo.24642141). See [CITATION.cff](CITATION.cff) for the current release citation.

Maintained by [WebDecoy](https://webdecoy.com) from the registry it uses to classify traffic.
