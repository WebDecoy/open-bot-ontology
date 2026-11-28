<div align="center">
  <a href="https://webdecoy.com"><img src="assets/webdecoy-logo.png" width="88" height="88" alt="WebDecoy"></a>
  <h1>Open Bot Ontology</h1>
  <p><strong>An open vocabulary for web crawlers, AI agents, and HTTP tools.</strong></p>
  <p>Look up who operates a bot, what makes it fetch a page, and how to verify its identity.</p>
  <p>
    <a href="https://github.com/WebDecoy/open-bot-ontology/actions/workflows/validate.yml"><img src="https://github.com/WebDecoy/open-bot-ontology/actions/workflows/validate.yml/badge.svg?branch=main" alt="Data validation status"></a>
    <a href="schema/ontology.schema.json"><img src="https://img.shields.io/badge/JSON%20Schema-2020--12-6b54a2?style=flat-square" alt="JSON Schema Draft 2020-12"></a>
    <a href="LICENSE-DATA"><img src="https://img.shields.io/badge/data-CC%20BY%204.0-b72e6b?style=flat-square" alt="Data license CC BY 4.0"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-41485a?style=flat-square" alt="Code license MIT"></a>
  </p>
  <p><a href="data/ontology.json">Browse the dataset</a> · <a href="schema/ontology.schema.json">Read the schema</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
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

## Formats and standards

The current release is a JSON vocabulary validated against [JSON Schema Draft 2020-12](schema/ontology.schema.json). Formal [OWL 2](https://www.w3.org/TR/owl2-overview/) interchange would require an ontology serialization with IRIs and explicit classes, properties, and relationships. A graph export would also need explicit precedence to preserve the JSON array’s first-match behavior.

`schemaVersion` follows semver. A minor version can add fields or enum values. A major version can remove or rename them. Dataset changes are recorded by date in the [changelog](CHANGELOG.md).

## Validate or contribute

```bash
npm ci
npm run validate
```

Validation checks the schema and verification fields, replays recorded bot examples in match order, and checks that ordinary-browser examples stay unmatched.

To propose a new entry or correction, include the operator’s documentation, an example User-Agent, the trigger, and any documented verification method. See the [contribution guide](CONTRIBUTING.md).

## License and attribution

The [data](LICENSE-DATA) is **CC BY 4.0**. The [schema and scripts](LICENSE) are **MIT**.

> Open Bot Ontology by WebDecoy · https://github.com/WebDecoy/open-bot-ontology

Maintained by [WebDecoy](https://webdecoy.com) from the registry it uses to classify traffic.
