// Reads a narration beats manifest (produced by scripts/generate-narration.mjs
// from actual rendered audio durations) and resolves, for any given frame,
// which beat is active — so a composition's pose/camera choices are driven
// by real narration timing instead of hand-guessed frame numbers.
//
// This is sentence/clause-level sync: each beat's start/end frame comes from
// the real duration of that beat's own generated audio clip. It is not
// word-level — kokoro-js doesn't expose per-word or per-phoneme timestamps,
// so word-level sync would need a separate forced-alignment pass (e.g. an
// offline CTC aligner run against the generated audio), which isn't wired up
// yet. See README "Narration sync" for the full note.

export interface NarrationBeat {
	text: string;
	pose: string | null;
	/** Optional cue for a scene-level visual (e.g. a diagram to show during this beat). */
	diagram?: string;
	/** Optional backdrop/environment cue for this beat (e.g. "bedroom", "casino"). */
	scene?: string;
	startSec: number;
	endSec: number;
	startFrame: number;
	endFrame: number;
}

export interface NarrationManifest {
	slug: string;
	voice: string;
	fps: number;
	sampleRate: number;
	durationSec: number;
	durationFrames: number;
	beats: NarrationBeat[];
}

/** The beat active at `frame`, or the last beat if we're past the end (hold). */
export function beatAtFrame(manifest: NarrationManifest, frame: number): NarrationBeat {
	for (const beat of manifest.beats) {
		if (frame >= beat.startFrame && frame < beat.endFrame) {
			return beat;
		}
	}
	// Before the first beat starts, or after the last beat ends: clamp.
	return frame < manifest.beats[0].startFrame
		? manifest.beats[0]
		: manifest.beats[manifest.beats.length - 1];
}

/** Index of the active beat, and how far through it we are (0–1). */
export function beatProgressAtFrame(
	manifest: NarrationManifest,
	frame: number,
): { index: number; beat: NarrationBeat; progress: number; secondsIntoBeat: number } {
	const index = manifest.beats.findIndex((b) => frame >= b.startFrame && frame < b.endFrame);
	const clampedIndex = index === -1 ? (frame < manifest.beats[0].startFrame ? 0 : manifest.beats.length - 1) : index;
	const beat = manifest.beats[clampedIndex];
	const span = Math.max(1, beat.endFrame - beat.startFrame);
	const progress = Math.min(1, Math.max(0, (frame - beat.startFrame) / span));
	const secondsIntoBeat = Math.max(0, (frame - beat.startFrame) / manifest.fps);
	return { index: clampedIndex, beat, progress, secondsIntoBeat };
}
