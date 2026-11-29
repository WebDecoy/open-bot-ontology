# Count crawler verification records with RDFLib

The ontology records whether a published verification method appears in each agent’s entry. That flag is useful for auditing coverage before building a reporting pipeline. For example, you can find how many records have evidence such as published IP ranges, reverse DNS, or a signature directory.

## Run it on a pinned release

Use Python 3.9 or later. After cloning the repository, run these commands from the repository root.

```sh
python3 -m venv /tmp/obot-rdflib-example
/tmp/obot-rdflib-example/bin/python -m pip install rdflib==7.1.4
git show v0.1.2:ontology/open-bot-ontology.ttl > /tmp/obot-rdflib-example/v0.1.2.ttl
/tmp/obot-rdflib-example/bin/python examples/rdflib-verification/count_verification.py /tmp/obot-rdflib-example/v0.1.2.ttl
```

```text
Published method recorded: 53
No published method recorded: 350
```

The SPARQL query groups agents by `hasPublishedVerification`. In this dataset that boolean describes whether a method is recorded in the registry. Each count is a count of agent records. To determine whether a specific request came from the named operator, independently check its source or signature against the evidence for that agent.

If you are working outside the Git clone, download the pinned [Turtle release asset](https://github.com/WebDecoy/open-bot-ontology/releases/download/v0.1.2/open-bot-ontology.ttl) and pass its path to the script. [Versioned data citation](https://doi.org/10.5281/zenodo.24642141) · [RDFLib query documentation](https://rdflib.readthedocs.io/en/stable/intro_to_sparql.html)
