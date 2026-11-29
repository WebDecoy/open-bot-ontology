# Test crawler false positives on a built Astro server

Three User-Agent patterns in Open Bot Ontology v0.1.1 matched ordinary browsers. This example sends the six browser fixtures through an Astro SSR middleware and asserts what the built server classifies. It also checks that the Yeti crawler still matches the Naver record after the fix.

## Run the test

From a Git clone of this repository with the `v0.1.1` and `v0.1.2` tags available, use Node.js 22.23.4 or later.

```sh
cd examples/astro-crawler-regression
npm ci
npm test
```

The test builds the standalone Node server, starts it on loopback, and sends actual HTTP requests to `/diagnostic`. If port `39561` is occupied, run `OBOT_TEST_PORT=39563 npm test`. The runner stops both server instances and removes the temporary registry files.

```text
Six old false matches reproduced. Six browser fixtures now stay unmatched. Yeti still matches Naver.
```

The route returns a candidate from a self-declared User-Agent. Authentication and access policy require independent evidence. This example is for local and CI tests. Keep diagnostic routes off public deployments. CDN responses served before a request reaches the Astro server fall outside this test.

[Astro middleware](https://docs.astro.build/en/guides/middleware/) · [v0.1.2 regression details](https://github.com/WebDecoy/open-bot-ontology/releases/tag/v0.1.2)
