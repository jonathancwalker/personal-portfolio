# Ad Lens reproducibility

Jonathan Walker · Fall 2026

## Live Chrome prototype

Use Node.js 22.16 or later. From the extracted source directory, run `npm start`.
Open http://127.0.0.1:4317/, choose **Connect Luna**, and enter an OpenAI API key
with access to `gpt-5.6-luna`. Choose **Fictional demo** or upload a still ad,
then choose **Analyze this ad**. The app sends that image to OpenAI.

For in-page use, enable Developer mode at `chrome://extensions` and load
`browser/extension` unpacked in Chrome 116+. Keep the workbench running on
port 4317. Open http://127.0.0.1:4317/extension-demo.html, right-click the
fragrance ad and choose **Analyze this ad**. If the boundary is unclear, use
the picker. See [extension permissions](browser/extension/README.md).

The third-party campaign gallery is replaced by an original fictional example
in this archive. The workbench, model endpoint, and Chrome extension use the
project's existing source. This archive uses the fictional creative in the demo
article so the selection and API path can be tried without external images.
`.env.example` documents the optional server configuration.

## Source dataset and prepared results

- Singla et al., *Persuasion Strategies in Advertisements: Dataset, Modeling,
  and Baselines*. [Project and terms](https://midas-research.github.io/persuasion-advertisements/) · [Paper](https://arxiv.org/abs/2208.09626) · [Code and annotations](https://github.com/midas-research/persuasion-advertisements/tree/Persuasion-Prediction-Model) · [Image downloads](https://drive.google.com/drive/folders/1UJ-lQHg0IW_9n4zvp5PJanmPaqGmsw0u)
- Hussain et al., *Automatic Understanding of Image and Video Advertisements*.
  [Original Pitt Ads corpus and access terms](https://people.cs.pitt.edu/~kovashka/ads/)
- `results/pilot-scores.csv` contains the 25 selected image IDs, classifier and
  Luna ranked labels, and per-case agreement counts. Join against the official
  training annotations by `image_id` to inspect the references.
- `results/classifier-test.csv` contains the three logistic baselines on the
  official 250-ad test split.
- `benchmark/explanations/human_references.csv` contains the empty 30-case
  explanation scaffold. No human explanation ratings were available.

Third-party images, raw OCR, model responses, checkpoints, private files, and
the feature cache are excluded. Regenerate the cache from the official
release. The persuasion release lists CC BY-NC-SA 4.0. Consult the original
image source terms before reuse.

## Reproduce ML

Python 3.11 is suitable. From the extracted source directory:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r ml/requirements.txt
mkdir -p data/external/persuasion-strategies/images
git clone --branch Persuasion-Prediction-Model --depth 1 https://github.com/midas-research/persuasion-advertisements.git data/external/persuasion-strategies/official-release
```

Download the official image archives with the link above. Extract the released
image files so the original filenames are directly under
`data/external/persuasion-strategies/images/train_images/` (2,750 files) and
`data/external/persuasion-strategies/images/test_images/` (250 files).
The loader reads official annotations and precomputed OCR from the
`Persuasion-Modelling-Code/data/` and `Persuasion-Modelling-Code/output/`
directories in the cloned release.

```sh
.venv/bin/python -m ml.persuasion.prepare_features
.venv/bin/python -m ml.persuasion.classical_baselines
.venv/bin/python -m ml.persuasion.train --epochs 20
```

Feature extraction downloads the pretrained ViT-B/16 weights through timm.
The bottom command is the historical neural fusion comparison. The classical
baseline uses the official 250-image test set after model settings are selected
on the deterministic first 250 training entries. See
[ML setup](ml/README.md) and [classical results](docs/classical-classifier-baselines.md).

With the workbench running on port 4317 and a configured Luna API key, run:

```sh
.venv/bin/python -m analysis.run-pipeline-25 prepare
.venv/bin/python -m analysis.run-pipeline-25 run
.venv/bin/python -m analysis.run-pipeline-25 score
```

The runner uses seed 531 and samples 25 images from the validation slice. The
`run` command makes 25 paid API calls. `score` compares the classifier and
Luna choices to the released annotations. Input features are reproducible from
the release; fresh LLM outputs and hardware-dependent training results can vary.
See [pilot design and limitations](docs/pipeline-25-evaluation.md).
