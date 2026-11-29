// Generates narration audio for a script broken into "beats" (one sentence/
// clause + the pose it should drive), using Kokoro TTS, and writes:
//   1. public/<slug>.wav            — the full concatenated narration
//   2. src/content/<slug>.beats.json — per-beat timing derived from the
//                                      ACTUAL rendered audio duration of each
//                                      beat (not guessed), in both seconds
//                                      and frames at the project's FPS.
//
// This is sentence/clause-level sync, not true word-level forced alignment —
// kokoro-js does not expose phoneme/word timestamps. See README "Narration
// sync" section for why, and what true word-level sync would need.
//
// Usage: node scripts/generate-narration.mjs <path-to-script.json>
//
// <path-to-script.json> shape:
// {
//   "slug": "why-you-procrastinate",
//   "voice": "am_michael",
//   "fps": 30,
//   "gapSeconds": 0.35,
//   "beats": [
//     { "text": "Why do we always say we'll do it tomorrow?", "pose": "thinking" },
//     { "text": "Even when we know better.", "pose": "shrug" }
//   ]
// }

import { KokoroTTS } from 'kokoro-js';
import { env } from '@huggingface/transformers';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = './models';

const scriptPath = process.argv[2];
if (!scriptPath) {
	console.error('Usage: node scripts/generate-narration.mjs <path-to-script.json>');
	process.exit(1);
}

const script = JSON.parse(readFileSync(scriptPath, 'utf-8'));
const { slug, voice = 'am_michael', fps = 30, gapSeconds = 0.35, beats } = script;

if (!slug || !Array.isArray(beats) || beats.length === 0) {
	console.error('Script file must have a "slug" and a non-empty "beats" array.');
	process.exit(1);
}

console.log(`Loading Kokoro model (voice: ${voice})...`);
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
	dtype: 'q8',
	device: 'cpu',
});

const renderedBeats = [];
let samplingRate = null;

for (const [i, beat] of beats.entries()) {
	console.log(`Generating beat ${i + 1}/${beats.length}: "${beat.text.slice(0, 60)}${beat.text.length > 60 ? '…' : ''}"`);
	const audio = await tts.generate(beat.text, { voice });
	samplingRate = samplingRate ?? audio.sampling_rate;
	if (audio.sampling_rate !== samplingRate) {
		throw new Error(`Sampling rate changed mid-script (beat ${i}): ${audio.sampling_rate} vs ${samplingRate}`);
	}
	renderedBeats.push({ ...beat, samples: audio.audio });
}

// Stitch all beats into one Float32Array with a short silence gap between
// each, and record each beat's [startSample, endSample) in the merged track.
const gapSamples = Math.round(gapSeconds * samplingRate);
const totalSamples =
	renderedBeats.reduce((sum, b) => sum + b.samples.length, 0) + gapSamples * (renderedBeats.length - 1);

const merged = new Float32Array(totalSamples);
let cursor = 0;
const timeline = [];

for (const beat of renderedBeats) {
	const startSample = cursor;
	merged.set(beat.samples, cursor);
	cursor += beat.samples.length;
	const endSample = cursor;
	cursor += gapSamples;

	const startSec = startSample / samplingRate;
	const endSec = endSample / samplingRate;
	// Spread any extra per-beat fields the script author added (e.g. "diagram")
	// through to the manifest, so compositions aren't limited to text/pose.
	const { text, pose, samples, ...extra } = beat;
	timeline.push({
		text,
		pose: pose ?? null,
		...extra,
		startSec: Number(startSec.toFixed(3)),
		endSec: Number(endSec.toFixed(3)),
		startFrame: Math.round(startSec * fps),
		endFrame: Math.round(endSec * fps),
	});
}

const totalDurationSec = cursor / samplingRate; // includes trailing gap removed below
const lastBeatEndSec = timeline[timeline.length - 1].endSec;

const manifest = {
	slug,
	voice,
	fps,
	sampleRate: samplingRate,
	durationSec: Number(lastBeatEndSec.toFixed(3)),
	durationFrames: Math.round(lastBeatEndSec * fps),
	beats: timeline,
};

// Write audio (encode WAV manually — RawAudio.toWav is private/static-ish on
// the instance, so reuse one instance's encoder by constructing a throwaway
// RawAudio wrapper around the merged buffer).
const { RawAudio } = await import('@huggingface/transformers');
const mergedAudio = new RawAudio(merged, samplingRate);

mkdirSync('public', { recursive: true });
mkdirSync('src/content', { recursive: true });

await mergedAudio.save(`public/${slug}.wav`);
writeFileSync(`src/content/${slug}.beats.json`, JSON.stringify(manifest, null, 2));

console.log(`Saved public/${slug}.wav (${manifest.durationSec}s, ${manifest.durationFrames} frames @ ${fps}fps)`);
console.log(`Saved src/content/${slug}.beats.json (${timeline.length} beats)`);
