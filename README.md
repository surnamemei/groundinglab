# GroundingLab V1.1

[Try in English](https://surnamemei.github.io/groundinglab/?lang=en) · [中文实验室](https://surnamemei.github.io/groundinglab/) · [Offline HTML](https://surnamemei.github.io/groundinglab/GroundingLab.html) · [CI](https://github.com/surnamemei/groundinglab/actions)

**When should you trust an AI answer?** Two interactive experiments in the *Reliability at the Limits* series, alongside [Signal Detective](https://surnamemei.github.io/signal-detective/) and [WebDAQ](https://surnamemei.github.io/webdaq/).

[Reliability at the Limits](https://surnamemei.github.io/groundinglab/series/) · [系列导航](https://surnamemei.github.io/groundinglab/series/?lang=zh) · [Signal Detective](https://surnamemei.github.io/signal-detective/?lang=en)

## Share an experiment

Use the dark summary button to jump to the regression breakdown or the paired examples. Each segment represents one regression. Stripes flag unparsed proxy verdicts. Segment order is illustrative.

On the hosted site the address updates with your selection. Try the [primary breakdown](https://surnamemei.github.io/groundinglab/?lang=en#reg1/qwen/all/1/0) or [B4 with a changed distractor and target last](https://surnamemei.github.io/groundinglab/?lang=en#b1/B4/alt/1). The data snapshot remains V1.

## Try it in 30 seconds

1. **The Confident Lie.** Select the orange **25** in the paired matrix. Twelve regressions include an unparsed proxy verdict. The other thirteen have two parsed verdicts and still need human review. Switch to Inkling and compare the upper confidence limits.
2. **[The Order Trap](https://surnamemei.github.io/groundinglab/?lang=en#b1).** Swap the records for A2, then try A1. The first changes the answer label and the second does not. Explore all sixteen missing-field pairs or switch to the complete control.

## Reading the evidence

The opening timeout story illustrates a mechanism. No conversation transcripts are published. All computations run locally in your browser on a frozen snapshot.

| REG1 judge | Direct errors | Proxy errors | Fixed / regressed | Proxy upper limit |
| --- | ---: | ---: | ---: | ---: |
| Qwen | 167/1578 | 31/1578 | 161 / 25 | 2.78% |
| Inkling | 104/1578 | 38/1578 | 102 / 36 | 3.29% |

REG1 counts paired turns judged by two automated judges separately. Under the registered rule, unparsed direct verdicts count as passes and unparsed proxy verdicts as failures. The upper endpoint of the two-sided 95% Clopper–Pearson interval ignores within-session dependence. The 3% criterion applies only to the full primary analysis.

B1 uses 48 variants of eight templates. Missing-field borrowing changes from 4/16 to 14/16 when the target moves last. Ten pairs change in that direction, representing five templates. Position and distance change together. The study report records value tracking in all nine pairs that borrowed under both distractor values. The public labels support checking borrowing status only.

## Run locally

Use Node 22.12+, Python 3.12 and Google Chrome. The public snapshot supports recomputation from verdict counts and labels. Raw inputs and private export tooling stay outside this repository.

~~~sh
npm ci
npm run dev
~~~

~~~sh
python -m pip install "jsonschema>=4.18,<5"
python verify_export.py
python test_gate.py
npm run build
node smoke.mjs
~~~

The build emits the site and a standalone dist/GroundingLab.html. CI checks the frozen schema, paired counts, keyboard controls, both languages and mobile layouts before deploying main to GitHub Pages.

## Reuse

[MIT](LICENSE) covers code. [CC BY 4.0](LICENSE-DATA) covers the public snapshot, documentation, original figures and recordings. Credit Jinghang Mei and indicate changes.
