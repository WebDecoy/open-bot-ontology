"""Count recorded verification coverage in the Open Bot Ontology RDF graph."""

from pathlib import Path
import argparse

from rdflib import Graph


QUERY = """\
PREFIX obot: <https://raw.githubusercontent.com/WebDecoy/open-bot-ontology/main/ontology/open-bot-ontology.owl#>

SELECT ?publishedVerification (COUNT(DISTINCT ?agent) AS ?agents) WHERE {
  ?agent obot:registryId ?id ; obot:hasPublishedVerification ?publishedVerification .
}
GROUP BY ?publishedVerification
ORDER BY DESC(?publishedVerification)
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("turtle", type=Path, help="Path to the ontology Turtle file")
    args = parser.parse_args()
    graph = Graph().parse(args.turtle, format="turtle")
    for row in graph.query(QUERY):
        label = "Published method recorded" if row.publishedVerification.toPython() else "No published method recorded"
        print(f"{label}: {row.agents}")


if __name__ == "__main__":
    main()
