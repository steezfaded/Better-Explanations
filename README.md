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

Narration → beat-level timing → character rig → camera → render all work
end to end, with pose changes driven by the *actual* duration of each
narration beat rather than guessed frame numbers. The first real full-topic
video is built on this pipeline: `WhyYouCheckYourPhone.tsx` ("Why You Can't
Stop Checking Your Phone" — variable reward schedules, ~85s), which also
introduces a diagram primitive (`RewardPulses`) so a concept is shown, not
just narrated. (`SyncedDemo.tsx` is the minimal proof of the sync mechanism
itself — see "Narration sync" below.) It is **not yet** a "give me a topic,
get a finished video" system end to end — the script is still hand-written,
not researched/generated — see "What's next" below.

## Project layout

```
src/
  Root.tsx                 Registers every composition (one per video, plus SmokeTest/Demo)
  index.ts                 Remotion entry point
  character/
    types.ts               CharacterPose shape — the rig's "skeleton" data
    StickFigure.tsx         Pure renderer: pose in, SVG out. No animation logic.
    poses.ts                Pose generators: idle, walk, sit, thinking, point,
                            shrug, nod/shake-head, explain, surprised, celebrate.
                            Add new poses here as new gestures are needed —
                            never modify an existing one (old videos reference
                            these by name; a changed pose changes old renders).
    poseRegistry.ts         Maps a beat's `pose` name (string, from a
                            generated beats.json) to its generator function.
                            Add one line here whenever you add a pose to
                            poses.ts.
  scene/
    Camera.tsx              Keyframed pan/zoom wrapper
    Clock.tsx               Analog clock that sweeps forward (the "show time
                            passing, don't write '10 minutes later'" primitive)
    RewardPulses.tsx        Timeline-with-flashing-pulses diagram — shows a
                            predictable vs. random reward schedule visually.
                            A template for "show the concept" diagrams generally:
                            a scene primitive driven by frame math, not an
                            illustration or on-screen paragraph of text.
    transitions.tsx         Fade-in/out scene wrapper
    narration.ts            Reads a beats.json manifest; resolves which beat
                            (and how far into it) is active at a given frame.
                            A beat can carry extra fields beyond text/pose
                            (e.g. `diagram`) — the generator script passes
                            through whatever the script author added.
  compositions/
    SmokeTest.tsx           Minimal render sanity check (no audio/character)
    Demo.tsx                First end-to-end composition (hand-timed beats —
                            kept as a before/after reference against SyncedDemo)
    SyncedDemo.tsx          Same idea, but every pose change is driven by a
                            beats.json manifest's real narration timing
    WhyYouCheckYourPhone.tsx  First real topic video: variable reward
                            schedules / why phone-checking is compulsive.
                            Model new videos on this file, not SyncedDemo.
    <YourVideo>.tsx         One file per actual video, composed from the
                            character + scene primitives above
  content/
    <slug>.script.json      Input: narration script broken into beats (text + pose name)
    <slug>.beats.json       Output: real per-beat timing, generated from <slug>.script.json

models/
  onnx-community/Kokoro-82M-v1.0-ONNX/   Local Kokoro TTS weights (see below)

public/
  <narration audio files>   staticFile()-accessible assets referenced by compositions

scripts/
  tts-test.mjs              Standalone single-string narration smoke test
  generate-narration.mjs    Takes a <slug>.script.json, generates each beat's
                            audio with Kokoro, stitches it into one .wav, and
                            writes <slug>.beats.json with each beat's real
                            start/end time and frame — this is what makes
                            SyncedDemo's timing real instead of guessed.
```

## Adding a new video

1. Write the script as beats in `src/content/<slug>.script.json`: each beat
   is one sentence/clause of narration plus the `pose` name it should drive
   (see `src/content/sync-demo.script.json` for the shape, and
   `poseRegistry.ts` for valid pose names).
2. Generate narration + real timing:
   `node scripts/generate-narration.mjs src/content/<slug>.script.json`.
   This writes `public/<slug>.wav` and `src/content/<slug>.beats.json` — the
   latter has each beat's actual start/end frame, computed from that beat's
   own rendered audio duration.
3. Create `src/compositions/<VideoName>.tsx` modeled on `SyncedDemo.tsx`:
   import the beats manifest, use `beatProgressAtFrame` to get the active
   beat, `resolvePose` to turn its `pose` name into a `CharacterPose`, and
   compose with `Camera`/`Clock`/other scene primitives keyed off beat frame
   numbers (not guessed ones).
4. Register it in `src/Root.tsx` with `durationInFrames` set from the
   manifest's `durationFrames` (see how `SyncedDemo` is registered).
5. Render: `npx remotion render src/index.ts <VideoName> out/<name>.mp4`
6. Watch the full render before calling it done — check for the things in
   the original brief: visual defects, timing problems, unnecessary text,
   pacing. Fix in the composition or the script's beats, re-render.

## Narration sync

Pose changes are driven by **real per-beat audio duration**, not guessed
frame numbers: `generate-narration.mjs` renders each beat separately with
Kokoro, measures its actual sample count, and writes that as the beat's
start/end frame in `<slug>.beats.json`. `SyncedDemo.tsx` demonstrates this —
compare it to `Demo.tsx`, where the single beat boundary (`turnFrame`) was
hand-guessed.

This is **sentence/clause-level** sync, not word-level: `kokoro-js` (the
library used for TTS) does not expose per-word or per-phoneme timestamps, so
there's no alignment data finer than "this whole beat's audio took N
seconds." Getting to true word-level sync (e.g. so a hand gesture lands on
the exact word it illustrates, mid-sentence) would need a separate
forced-alignment pass — running an offline CTC/phoneme aligner against the
beat's own generated audio and its text — which isn't wired up. Workaround
in the meantime: keep beats short (one clause each) so "sync" in practice
means "pose changes land on sentence/clause boundaries," which reads as
intentional for this channel's pacing even without finer alignment.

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
- Research → script step (currently manual — a human or agent writes the
  `.script.json` beats by hand)
- True word-level timing (current sync is sentence/clause-level — see
  "Narration sync" above for what that would take)
- Thumbnail/title/description generation
- A per-video "review checklist" pass before calling a render final

## Commands

```bash
npm install          # install dependencies
npx remotion studio   # interactive preview while building a composition
npx remotion render src/index.ts <CompositionId> out/<name>.mp4
```
