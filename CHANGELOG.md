# Changelog

## OWL v0.9.0 (2026-12-30)

24 agents added, for 544 in total. All 520 existing entries retain their previous values and relative order.

- **AI search** — OctenSearchBot, HyperfeedBot and ConareBot. Octen publishes a Web Bot Auth key directory.
- **Search** — KweluxBot, ExperimentalSearchBot (Cachy) and CuteStat.
- **SEO and marketing** — jiuku-audit, VerpeakAuditBot and AskMarvinOutreachBot.
- **Security scanners** — Ruhr University Bochum research scanner and FinderBot.
- **Monitoring** — diderot-bot, ChronicleBot and MCPStationBot.
- **Commercial** — altDirectoryBot, FortLineAgentShieldDiscovery, PeekSaaS-Bot, SubspaceBot, Reteimprese, TrobarioBot, OpenAgentRankBot, ProvenRadar product update crawler, thejobsapi and nddbot.

## OWL v0.8.0 (2026-12-27)

18 agents added, for 520 in total. No existing entry changed.

- **AI search:** ContextDevBot (Context.dev) and SitemappedBot.
- **Search:** CartographerBot, which signs its requests with Web Bot Auth.
- **SEO:** MapTheNetBot, PromoPilotBot, arosisbot, GralusBot, HonestWriterBot.
- **Archivers:** ArchiveBot (Archive Team).
- **Commercial:** IntentBeamBot, SellsForBot, CompanyDirectoryBot (Warmerly), UmbonoBot, WebWatchBot, LADEGO-ContactLookup, PulseGate-Indexer, ZondexBot, SprosLeadBot.

## OWL v0.7.0 (2026-12-20)

7 agents added, for 502 in total. No existing entry changed.

- **AI search:** QueritBot and Querit-SearchBot (Querit).
- **Search:** KyprosaBot, which signs its requests with Web Bot Auth.
- **Security scanners:** ForestEngine.
- **Commercial:** ChattinglyBot, BizDirectoryBot, SoftwareCompanyGraphBot.

## OWL v0.6.0 (2026-12-18)

13 agents added, for 495 in total. No existing entry changed.

- **Training:** MirendilBot (Mirendil Research).
- **Search:** NewsHuntBot, a news search service.
- **SEO:** HaloBot (HaloScan), ListicleMarketBot.
- **Security scanners:** TLDWPTechBot, which records WordPress versions, plugins and themes.
- **Fetchers:** DVbot (DoubleVerify).
- **Commercial:** SourceIP-Sweep, Taktikal-Scanner, HuggerHustleBot, wwwdata-bot, SeeTheStackBot, AgentNativeBot, GrapescaleBot.

## OWL v0.5.0 (2026-12-12)

13 agents added, for 482 in total. No existing entry changed.

- **AI search:** FreeSerpAIBot, AIWebIndex (Lyrenth).
- **Search:** ToweyaBot, an OpenSearch research prototype.
- **SEO:** GEOTrus.
- **Archivers:** Intelligence X.
- **Fetchers:** Leikibot (DoubleVerify), Peer39.
- **Commercial:** BOTERNITYBot, agentcensus-crawler, Speroll-AdsTxt-Crawler, DomainMetaDataBot, webatlabot, AstraciaBot.

## OWL v0.4.0 (2026-12-06)

15 agents added, for 469 in total. No existing entry changed.

- **Search:** BertinaBot, a Persian-language search engine.
- **SEO and media monitoring:** Buck (Hypefactors).
- **Security scanners:** the IISEC research scanner of the Institute of Information Security, Yokohama.
- **Fetchers:** QUIC.cloud Bot (qcbot), Akkoma link previews, ArenaUnfurlBot, EzoicBot.
- **Monitoring:** WellknownBot, which checks agent and MCP endpoints.
- **Commercial:** Kaupr, StrataDB-Bot, Quantcastbot, chainofsalebot, StackScopeBot (FirstSited), OusanBot, TechLeadsBot.

## OWL v0.3.0 (2026-12-03)

14 agents added, for 454 in total. No existing entry changed.

- **AI search:** dulenobot, SecureAIBot.
- **Search:** AprycoBot, which publishes the IP addresses it crawls from.
- **SEO and audits:** Vercatus, which signs its requests and publishes a key directory.
- **Security scanners:** MerchantSecurityScanner (Stripe), TLDWPBot.
- **Fetchers and feeds:** CurlShipBot, OpenBeatBot.
- **Monitoring:** SealKeeperBot, and WebDecoySiteHealth, WebDecoy's own link check of its website.
- **Commercial:** HiddenTiesResearchBot, TrustedByPeople.com Bot, LaunchMicBot, UncoveredListBot.

## OWL v0.2.0 (2026-12-01)

37 agents added, for 440 in total. No existing entry changed.

- **AI training:** PrompsitCrawler, TrainingDataFoundationBot.
- **AI search:** EurekaSearchBot, BorderxBot.
- **AI crawlers a site's owner sets up** (`trigger: configured`): QualifiedBot, NavuBot, KarlaCrawler, ChathiveCrawler.
- **AI agents and assistants:** Devin, EchoboxBot, Linkup-User, HarkBot.
- **Search:** Epochal-Search, Mwmbl, T2Bot, LoadedBot, SeekportBot, Marginalia, FreespokeCrawler, and the
  site-search crawlers Algolia Crawler, Coveobot and AddSearchBot.
- **SEO and audits:** BLEXBot, SeobilityBot, Siteimprove, ScrepyBot, Clearscopebot, SiteDecayBot.
- **Archivers:** the Bibliothèque nationale de France and the US Library of Congress.
- **Fetchers:** CriteoBot, Taboolabot, OpenGraph.io.
- **Monitoring and commercial:** SolvedEarthLivenessBot, SolvedEarthPriceBot, OpenSourceFinderBot, ZoominfoBot.

## OWL v0.1.2 (2026-11-29)

Three User-Agent patterns matched people's in-app browsers, so they were narrowed:

- **Naver** matched the NAVER app's in-app browser. It now matches the Yeti crawler (`yeti/`) and `naverbot`.
- **Ecosia** matched the Ecosia browser. No Ecosia crawler User-Agent is documented, so the entry has no pattern.
- **Ruby** matched Redmi Note 12 Pro phones, whose device codenames are `ruby` and `rubypro`. It now matches `ruby/`.
  The bare `Ruby` User-Agent sent by Net::HTTP is no longer matched, because a substring cannot match it without
  also matching the phones.

Real User-Agents from each in-app browser are in `nonBotExamples`, and Naver has a Yeti example.

## OWL v0.1.1

Added namespace and publisher metadata for vocabulary catalogs. The preferred prefix is `obot`.
The namespace, term IRIs, and registry data stay the same as v0.1.0.

## 2026-11-28 (schema 0.1.0)

OWL 2 DL v0.1.0 publishes the registry as [Turtle](ontology/open-bot-ontology.ttl) and
[RDF/XML](ontology/open-bot-ontology.owl). Both exports include stable agent IRIs, verification evidence,
and the match priority used by the JSON registry.

First release: 403 agents, each with operator, category, trigger, kind, robots.txt token, User-Agent patterns,
example User-Agents (122 agents), date added and verification methods (Web Bot Auth, published IP ranges, ASN,
reverse DNS). Includes ordinary-browser User-Agents that must match nothing.
