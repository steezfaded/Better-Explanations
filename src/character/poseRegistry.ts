// Maps a beat's `pose` string (from a narration manifest) to the matching
// pose-generator function, so compositions can go straight from
// scripts/generate-narration.mjs's output to an on-screen pose without a
// hand-written switch per video.
//
// Adding a new pose: write the generator in poses.ts, then add one line here.
// Never rename an existing key — old beats.json files and scripts reference
// these names and would silently fall back to idle if a key disappeared.

import { CharacterPose } from './types';
import {
	idlePose,
	walkPose,
	sitPose,
	thinkingPose,
	pointPose,
	shrugPose,
	nodPose,
	explainPose,
	surprisedPose,
	celebratePose,
	phoneHoldPose,
	phoneDownPose,
} from './poses';

export type PoseOverrides = Partial<Pick<CharacterPose, 'x' | 'y' | 'scale' | 'facing' | 'expression'>>;

/** Every pose generator takes (seconds-into-the-beat, overrides) and returns a pose. */
export const POSE_REGISTRY: Record<string, (secondsIntoBeat: number, overrides?: PoseOverrides) => CharacterPose> = {
	idle: (s, o) => idlePose(s, o),
	walk: (s, o) => walkPose(s, 1.6, o),
	sit: (s, o) => sitPose(s, o),
	thinking: (s, o) => thinkingPose(s, o),
	'point-forward': (s, o) => pointPose(s, false, o),
	'point-up': (s, o) => pointPose(s, true, o),
	shrug: (s, o) => shrugPose(s, o),
	nod: (s, o) => nodPose(s, true, 2, o),
	'shake-head': (s, o) => nodPose(s, false, 2, o),
	explain: (s, o) => explainPose(s, o),
	surprised: (s, o) => surprisedPose(s, o),
	celebrate: (s, o) => celebratePose(s, o),
	'phone-hold': (s, o) => phoneHoldPose(s, o),
	'phone-down': (s, o) => phoneDownPose(s, o),
};

/** Resolves a pose name to a pose, falling back to idle for an unknown/missing name. */
export function resolvePose(
	poseName: string | null | undefined,
	secondsIntoBeat: number,
	overrides?: PoseOverrides,
): CharacterPose {
	const generator = (poseName && POSE_REGISTRY[poseName]) || POSE_REGISTRY.idle;
	return generator(secondsIntoBeat, overrides);
}
