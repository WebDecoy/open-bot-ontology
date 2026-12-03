# Explore the registry in a Kaggle notebook

`open-bot-ontology-quickstart.ipynb` loads `agents.csv` from the [Kaggle dataset](https://www.kaggle.com/datasets/webdecoy/open-bot-ontology) with pandas. It counts agents by category, shows what starts a request for each kind of AI agent, shows which agents publish a way to verify them, and matches User-Agents in registry order.

## Run it on Kaggle

The published copy is at [kaggle.com/code/chrisportscheller/open-bot-ontology-quickstart](https://www.kaggle.com/code/chrisportscheller/open-bot-ontology-quickstart). Choose **Copy & Edit** there to run your own.

To publish a copy under your own account, change the `id` in `kernel-metadata.json` to your username and push it with the Kaggle CLI from this folder:

```sh
kaggle kernels push -p .
```

`kernel-metadata.json` attaches the dataset and keeps internet access off.

## Run it locally

From the repository root, build the same files the dataset holds and start Jupyter:

```sh
npm run build:kaggle
python3 -m pip install pandas matplotlib notebook
jupyter notebook examples/kaggle-quickstart/open-bot-ontology-quickstart.ipynb
```

Outside Kaggle the notebook reads the copy that `npm run build:kaggle` writes to `dist/kaggle`.
