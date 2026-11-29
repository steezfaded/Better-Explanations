# Better Explanations — video production engine

Reusable Remotion (React + TypeScript) engine for producing videos for the
*Better Explanations* YouTube channel: stick-figure explainer animation,
narrated by a fully local, free text-to-speech model (no paid API, no
per-video cost).

## Why Remotion

Videos are defined as React components. `useCurrentFrame()` drives every
animation — poses, camera moves, clock hands — so a whole video is just
(frame → pixels), deterministic and scriptable, and renders to a real MP4 via
headless Chrome + ffmpeg.

## Status

This is the proof-of-pipeline stage: narration → character rig → camera →
render all work end to end (`Demo` composition). It is **not yet** a
"give me a topic, get a finished video" system — see "What's next" below.

## Project layout

```
src/
  Root.tsx                 Registers every composition (one per video, plus SmokeTest/Demo)
  index.ts                 Remotion entry point
  character/
    types.ts               CharacterPose shape — the rig's "skeleton" data
    StickFigure.tsx         Pure renderer: pose in, SVG out. No animation logic.
    poses.ts                Pose generators: idle, walk, sit, think, point.
                            Add new poses here as new gestures are needed.
  scene/
    Camera.tsx              Keyframed pan/zoom wrapper
    Clock.tsx               Analog clock that sweeps forward (the "show time
                            passing, don't write '10 minutes later'" primitive)
    transitions.tsx         Fade-in/out scene wrapper
  compositions/
    SmokeTest.tsx           Minimal render sanity check (no audio/character)
    Demo.tsx                First real end-to-end composition
    <YourVideo>.tsx         One file per actual video, composed from the
                            character + scene primitives above

models/
  onnx-community/Kokoro-82M-v1.0-ONNX/   Local Kokoro TTS weights (see below)

public/
  <narration audio files>   staticFile()-accessible assets referenced by compositions

scripts/
  tts-test.mjs              Standalone narration generation smoke test
```

## Adding a new video

1. Write the narration script (plain text).
2. Generate narration audio with Kokoro (see "Narration" below), save the
   `.wav` into `public/`.
3. Create `src/compositions/<VideoName>.tsx`. Storyboard it as a sequence of
   beats, each driven by frame ranges — compose from `StickFigure` +
   pose generators (or new ones added to `poses.ts`) + `Camera` + `Clock`/other
   scene primitives.
4. Register it in `src/Root.tsx` with its exact duration
   (`narration duration in seconds × 30`, plus any lead-in/out).
5. Render: `npx remotion render src/index.ts <VideoName> out/<name>.mp4`
6. Watch the full render before calling it done — check for the things in
   the original brief: visual defects, timing problems, unnecessary text,
   pacing. Fix in the composition, re-render.

## Narration (Kokoro TTS — free, local, offline)

Uses [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0)
via its JS/ONNX port (`kokoro-js`), not the Python package — the Python
package pulls in `spacy`/`blis`, which fail to build on this environment's
Python 3.13. The JS port runs entirely through `onnxruntime-node`, no native
build step.

**Important — this sandbox cannot reach `huggingface.co`.** The model files
under `models/onnx-community/Kokoro-82M-v1.0-ONNX/` were sourced instead
from:
- `onnx/model_quantized.onnx` — reassembled from the npm package
  `kokoro-q8-shards` (hosted on the npm registry, which this environment
  *can* reach), sha256-verified byte-identical to the original.
- `voices/*.bin` (all 28 voices) — from the npm package
  `kokoro-local-runtime`.
- `config.json`, `tokenizer.json`, `tokenizer_config.json` — tiny files,
  fetched out-of-band and placed by hand.

These files are committed to this repo specifically so this doesn't need to
be re-solved in a fresh sandbox or by another agent. If you're running this
somewhere with normal internet access, you can ignore all of that and just
let `kokoro-js` download from Hugging Face directly (remove the
`env.allowRemoteModels = false` / `env.localModelPath` lines in
`scripts/tts-test.mjs` and wherever narration is generated for a real video).

28 voices are available (`af_*`/`am_*` = American female/male,
`bf_*`/`bm_*` = British female/male) — see
`models/.../voices/` for the full list. `am_michael` was used for the demo.

**No paid TTS API is wired in.** If narration quality ever needs to beat
Kokoro's, the pipeline would need to call out to ElevenLabs or similar —
that requires your explicit go-ahead per the original brief, and isn't
built here.

## Render environment note

This sandbox also can't reach `storage.googleapis.com`, which is where
Remotion normally downloads its bundled Chrome Headless Shell. A system
Chrome (`/usr/bin/google-chrome-stable`) is already installed here, so
`remotion.config.ts` points Remotion at it directly
(`Config.setBrowserExecutable(...)`). If you move this project to a machine
without that exact path, either install Google Chrome there and update the
path, or delete that config line and let Remotion download its own copy.

## What's next (not yet built)

- More poses/gestures as real videos demand them (poses.ts is designed to
  grow — add a function, don't modify existing ones, so old videos stay
  reproducible)
- Research → script step (currently manual)
- Word-level timing so gestures land precisely on narration (currently
  hand-timed per composition; Kokoro's output doesn't yet expose
  word-level timestamps in this setup)
- Thumbnail/title/description generation
- A per-video "review checklist" pass before calling a render final

## Commands

```bash
npm install          # install dependencies
npx remotion studio   # interactive preview while building a composition
npx remotion render src/index.ts <CompositionId> out/<name>.mp4
```
