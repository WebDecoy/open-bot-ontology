# Open Bot Ontology

An open dataset of the bots, crawlers, AI agents and HTTP tools that visit websites. For each one it answers
the questions a site owner actually asks:

- **Who runs it?** The operator and its documentation.
- **Why does it fetch?** Its category: AI training, AI search, search engine, link preview, monitoring and so on.
- **What causes a fetch?** Its trigger: the operator's own crawl, a person's action, or a job someone configured.
- **How does it identify itself?** Its User-Agent patterns, robots.txt token and real example User-Agents.
- **How can a claim be proven?** Web Bot Auth signatures, published IP ranges, the operator's network (ASN),
  reverse DNS, or nothing.

The data is in [`data/ontology.json`](data/ontology.json) and is described by
[`schema/ontology.schema.json`](schema/ontology.schema.json).

It contains definitions only. It has no traffic statistics, because a number like "how often this bot is
impersonated" depends on who measured it and can be moved by a single bad actor.

## Example

```json
{
  "id": "chatgpt-user",
  "name": "ChatGPT-User",
  "operator": "OpenAI",
  "description": "ChatGPT fetching a page a user asked about; OpenAI documents it as not used for training",
  "category": "ai_assistant",
  "trigger": "user",
  "kind": "crawler",
  "robotsToken": "ChatGPT-User",
  "respectsRobots": true,
  "userAgentPatterns": ["chatgpt-user"],
  "verification": {
    "methods": ["ip-ranges"],
    "ipRanges": [{ "url": "https://openai.com/chatgpt-user.json", "format": "prefix-list" }]
  },
  "examples": [
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot"
  ],
  "addedOn": "2026-01-13"
}
```

## The trigger axis

| Trigger | Meaning | Examples |
|---|---|---|
| `autonomous` | The operator decides what to fetch and when. | GPTBot, Googlebot, internet scanners |
| `user` | A person's action causes the fetch. | ChatGPT-User, Slackbot link previews, coding agents |
| `configured` | A job someone set up runs it, usually a customer of the operator. | Uptime checks, feed readers, Bedrock Knowledge Bases, scraping APIs |
| `varies` | Software anyone can run; the agent says nothing about why. | curl, Puppeteer, Scrapy |

This is the distinction that matters when deciding what to block. Blocking an `autonomous` training crawler
opts your site out of a dataset. Blocking a `user` fetcher breaks a request a real person just made.

## Matching a User-Agent

Agents are listed in **match order**. Lower-case the User-Agent and take the first agent with a pattern that is
a substring of it. Do not sort the list: some patterns overlap (`applebot-extended` must be found before
`applebot`), and the order is what resolves them.

```js
const ua = req.headers['user-agent'].toLowerCase()
const agent = ontology.agents.find((a) => a.userAgentPatterns.some((p) => ua.includes(p)))
```

Every agent's `examples` must match that agent under this rule, and `nonBotExamples` (ordinary browsers) must
match nothing. Use them as test cases for your own matcher.

A User-Agent is a claim, not proof. Use `verification` to check it before trusting it.

## Verifying a claim

- **`web-bot-auth`**: the request carries an HTTP Message Signature whose `Signature-Agent` names
  `signatureDirectory`, signed by a key served at `<signatureDirectory>/.well-known/http-message-signatures-directory`.
  This is the strongest method, because it proves the request itself rather than its network.
- **`ip-ranges`**: the source address must fall inside a prefix in one of the operator's published lists
  (`ipRanges[].url`, in the given `format`).
- **`asn`**: the source address must be announced by the operator's own network.
- **`reverse-dns`**: resolve the source address to a hostname, check that it ends in one of
  `reverseDnsSuffixes`, then resolve that hostname and confirm it returns the original address.
- **No methods**: the operator publishes no way to verify it. Anyone can send its User-Agent.

## Versioning

`schemaVersion` follows semver: a minor bump adds a field or an enum value, a major bump removes or renames one.
Data releases are tagged by date. See [CHANGELOG.md](CHANGELOG.md).

## Contributing

Corrections and new bots are welcome as issues or pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The data is licensed under [CC BY 4.0](LICENSE-DATA). Attribute it as
"Open Bot Ontology by WebDecoy (https://github.com/WebDecoy/open-bot-ontology)". The schema and scripts are
[MIT](LICENSE).

Maintained by [WebDecoy](https://webdecoy.com), which uses the same table to classify traffic.
