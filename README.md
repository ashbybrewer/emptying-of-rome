# The Emptying of Rome

*Wing I · Empires & Crowns · The War Room Atlas · 753 BC – AD 630*

**[▶ Open the live visualization](https://ashbybrewer.github.io/emptying-of-rome/)**

A million souls down to a town of thousands — plague, sack, and severed grain across the city's whole arc.

## What you're looking at

Rome's full lifecycle as a city: founding, republican growth, the million-person imperial peak, then the long emptying — plagues, sacks, the cutting of the aqueducts, the severed African grain fleet. A street-level map shows the inhabited zone shrinking from seven hills to a bend in the Tiber; the stat panel tracks population (with scholarly ranges), social mix, and the institutions failing in sequence.

## How to explore

Drag the slider across fourteen centuries. Watch the Aurelian Walls snap into existence in 271, the aqueducts go dashed-red when Witigis cuts them in 537, and the inhabited zone contract to the river. Key events and construction columns run in parallel.

## Sourced vs. modeled

Every figure on the board is labeled for what it is. Archival and census-derived numbers carry **SOURCED**; constructed indices, interpolations, and forecasts carry **MODELED**. The line is never blurred.

## Build

The entire piece is one self-contained `index.html` — React 18 and all data inlined, only fonts load from a CDN. No servers, no API keys, no install. Open it anywhere, it runs forever.

The original JSX source lives in `src/`. To rebuild from source, use the esbuild pipeline in [war-room-atlas](https://github.com/ashbybrewer/war-room-atlas):

```
node build/build.mjs src/<file>.jsx
```

## Authorship

Designed and directed by **William Brewer** (Nashville, Tennessee). Built in collaboration with AI (Anthropic's Claude). The research direction, historical judgment, error-catching, and product decisions are the human contribution — the framing says so honestly, because that honesty is the point.

Part of [**The War Room Atlas**](https://github.com/ashbybrewer/war-room-atlas) — interactive instruments for reading power.

Licensed MIT — free to use, adapt, and teach with.
