# Changelog

## 2026-11-28 (schema 0.1.0)

OWL 2 DL v0.1.0 publishes the registry as [Turtle](ontology/open-bot-ontology.ttl) and
[RDF/XML](ontology/open-bot-ontology.owl). Both exports include stable agent IRIs, verification evidence,
and the match priority used by the JSON registry.

First release: 403 agents, each with operator, category, trigger, kind, robots.txt token, User-Agent patterns,
example User-Agents (122 agents), date added and verification methods (Web Bot Auth, published IP ranges, ASN,
reverse DNS). Includes ordinary-browser User-Agents that must match nothing.
