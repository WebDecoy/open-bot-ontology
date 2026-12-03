# Contributing

`data/ontology.json` is generated from the bot registry WebDecoy uses in production, so the dataset and the
product never disagree. That means the file is not edited by hand here.

To add a bot or correct one, open an issue or a pull request with:

- The bot's name and an example User-Agent string.
- The operator, and a link to the operator's own documentation if it has any.
- What it is for and what causes it to fetch (see the trigger table in the README).
- How to verify it, if the operator publishes IP ranges or reverse DNS hostnames.

A pull request that edits `data/ontology.json` directly is fine as a way to show the change. We apply it to the
registry, regenerate the file and credit you in the changelog.

Regenerate both OWL exports with `npm run build:owl` after changing the source registry or ontology model.
Run `npm run validate` and commit both regenerated artifacts with the source change. When preparing a new
tagged OWL release, update `ontology/VERSION` before exporting so the version IRI names the new release asset.
Update the version, release date, and release URL in `CITATION.cff` for the same release.
Set its `doi` when the new version has an archive DOI. Remove the prior version's DOI when preparing a release without one.
After the release is tagged, run `npm run build:kaggle` and publish `dist/kaggle` as a new version of the Kaggle dataset
(`kaggle datasets version -p dist/kaggle -m "vX.Y.Z"`), then refresh its description, sources and cover with
`kaggle datasets metadata -p dist/kaggle --update webdecoy/open-bot-ontology`. Maintainers do this; it needs the dataset
owner's Kaggle token. Kaggle ignores column descriptions sent this way, so a new column in `agents.csv` also needs its
description typed into the dataset's editor on Kaggle.

We prefer the operator's own documentation over third-party directories. When a bot is undocumented we say so
in its description rather than guess.
