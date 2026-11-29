import { CharacterPose, RESTING_POSE } from './types';

type Overrides = Partial<Pick<CharacterPose, 'x' | 'y' | 'scale' | 'facing' | 'expression'>>;

const merge = (pose: CharacterPose, overrides?: Overrides): CharacterPose => ({
	...pose,
	...overrides,
});

/** Subtle breathing idle — a small sine bob, used as the default resting state. */
export function idlePose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const bob = Math.sin(frameSeconds * 1.6) * 2;
	const armSway = Math.sin(frameSeconds * 1.6) * 3;
	return merge(
		{
			...RESTING_POSE,
			torsoLean: bob * 0.3,
			leftArm: { root: 6 + armSway, joint: 8 },
			rightArm: { root: -6 - armSway, joint: -8 },
		},
		overrides,
	);
}

/** A walk cycle driven by elapsed seconds; `stepsPerSecond` controls cadence. */
export function walkPose(frameSeconds: number, stepsPerSecond = 1.6, overrides?: Overrides): CharacterPose {
	const phase = frameSeconds * stepsPerSecond * Math.PI * 2;
	const legSwing = 32;
	const kneeBend = 22;

	return merge(
		{
			...RESTING_POSE,
			torsoLean: Math.sin(phase) * 3,
			headTilt: Math.sin(phase) * 2,
			leftLeg: {
				root: Math.sin(phase) * legSwing,
				joint: Math.max(0, Math.sin(phase + Math.PI / 2)) * kneeBend,
			},
			rightLeg: {
				root: Math.sin(phase + Math.PI) * legSwing,
				joint: Math.max(0, Math.sin(phase + Math.PI + Math.PI / 2)) * kneeBend,
			},
			leftArm: { root: Math.sin(phase + Math.PI) * 26, joint: 10 },
			rightArm: { root: Math.sin(phase) * 26, joint: -10 },
		},
		overrides,
	);
}

/** Seated pose — hip lowered by the caller via `overrides.y`, legs bent forward. */
export function sitPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const bob = Math.sin(frameSeconds * 1.4) * 1.5;
	return merge(
		{
			...RESTING_POSE,
			torsoLean: 4 + bob * 0.2,
			leftLeg: { root: 82, joint: -90 },
			rightLeg: { root: 82, joint: -90 },
			leftArm: { root: 20, joint: 30 },
			rightArm: { root: -10, joint: -20 },
			expression: 'neutral',
		},
		overrides,
	);
}

/** Hand-to-chin thinking pose, with a slow head tilt for a "pondering" feel. */
export function thinkingPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const sway = Math.sin(frameSeconds * 1.1) * 2;
	return merge(
		{
			...RESTING_POSE,
			headTilt: 8 + sway,
			torsoLean: 2,
			rightArm: { root: -92, joint: -95 },
			leftArm: { root: 6, joint: 10 },
			expression: 'thinking',
		},
		overrides,
	);
}

/** One arm extended forward/up, for "pointing at the diagram" beats. */
export function pointPose(frameSeconds: number, upward = false, overrides?: Overrides): CharacterPose {
	const settle = Math.min(1, frameSeconds * 4); // quick ease-in when the gesture starts
	const rootAngle = upward ? -150 : -95;
	return merge(
		{
			...RESTING_POSE,
			torsoLean: -3 * settle,
			rightArm: { root: rootAngle * settle, joint: 6 * settle },
			leftArm: { root: 6, joint: 8 },
			expression: 'determined',
		},
		overrides,
	);
}
