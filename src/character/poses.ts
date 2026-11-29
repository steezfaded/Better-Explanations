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

/**
 * Both shoulders raise, palms-up — "I don't know" / "it's not that simple" beats.
 * `frameSeconds` measured from the start of the gesture; it eases up and holds.
 */
export function shrugPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const settle = Math.min(1, frameSeconds * 5);
	const hold = Math.sin(Math.min(frameSeconds, 1) * Math.PI); // small overshoot-and-settle
	return merge(
		{
			...RESTING_POSE,
			headTilt: 6 * settle,
			torsoLean: -1.5 * settle,
			leftArm: { root: 46 * settle - hold * 4, joint: -70 * settle },
			rightArm: { root: -46 * settle + hold * 4, joint: 70 * settle },
			expression: 'worried',
		},
		overrides,
	);
}

/**
 * Head nod (agree=true) or head shake (agree=false). `cycles` controls how many
 * times it repeats within the elapsed `frameSeconds` — call with a fixed window
 * (e.g. 1.2s) rather than continuously, so it reads as a deliberate beat.
 */
export function nodPose(frameSeconds: number, agree = true, cycles = 2, overrides?: Overrides): CharacterPose {
	const phase = frameSeconds * cycles * Math.PI * 2;
	const amount = Math.sin(phase);
	return merge(
		{
			...RESTING_POSE,
			headTilt: agree ? amount * 10 : 0,
			torsoLean: agree ? amount * 2 : 0,
			// a head-shake reads better as a slight torso counter-rotation since the
			// rig has no yaw axis on the head alone
			facing: !agree && amount < -0.3 ? (-1 as const) : (1 as const),
			expression: 'neutral',
		},
		overrides,
	);
}

/**
 * Two-handed "explaining" gesture — alternating open-palm sweeps, for narration
 * beats that lay out a concept rather than point at one thing.
 */
export function explainPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const phase = frameSeconds * 1.2 * Math.PI * 2;
	return merge(
		{
			...RESTING_POSE,
			headTilt: Math.sin(phase * 0.5) * 3,
			torsoLean: Math.sin(phase * 0.5) * 2,
			leftArm: { root: -40 + Math.sin(phase) * 14, joint: 30 + Math.sin(phase) * 10 },
			rightArm: { root: 40 - Math.sin(phase + Math.PI) * 14, joint: -30 - Math.sin(phase + Math.PI) * 10 },
			expression: 'happy',
		},
		overrides,
	);
}

/**
 * Sharp recoil — shoulders back, head tilts away, for a sudden-realization or
 * "wait, what?" beat. `frameSeconds` measured from the start of the startle.
 */
export function surprisedPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const snap = Math.min(1, frameSeconds * 8); // fast onset
	const settle = Math.min(1, Math.max(0, (frameSeconds - 0.15) * 2)); // slower recovery
	const recoil = snap * (1 - settle * 0.6);
	return merge(
		{
			...RESTING_POSE,
			headTilt: -10 * recoil,
			torsoLean: -8 * recoil,
			leftArm: { root: -20 * recoil, joint: -20 * recoil },
			rightArm: { root: 20 * recoil, joint: 20 * recoil },
			expression: 'surprised',
		},
		overrides,
	);
}

/**
 * Holding a phone up in front of the face, reading/scrolling it — the
 * "checking your phone" pose. A prop (phone icon) is attached at the hand
 * tip by the composition via `getHandTip`, not placed disconnected nearby.
 */
export function phoneHoldPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const bob = Math.sin(frameSeconds * 1.3) * 1.5;
	const scrollTilt = Math.sin(frameSeconds * 0.9) * 2;
	return merge(
		{
			...RESTING_POSE,
			headTilt: -16 + bob + scrollTilt,
			torsoLean: 4,
			rightArm: { root: -82, joint: -58 },
			leftArm: { root: 14, joint: 18 },
			expression: 'neutral',
		},
		overrides,
	);
}

/** Lowering the phone to the side — the "putting it down" beat. */
export function phoneDownPose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const settle = Math.min(1, frameSeconds * 2.5);
	const bob = Math.sin(frameSeconds * 1.3) * 1.5;
	return merge(
		{
			...RESTING_POSE,
			headTilt: -16 * (1 - settle) + bob,
			torsoLean: 2 * (1 - settle),
			rightArm: { root: -82 * (1 - settle) + 8 * settle, joint: -58 * (1 - settle) + 8 * settle },
			leftArm: { root: 8, joint: 10 },
			expression: 'happy',
		},
		overrides,
	);
}

/** Arms-up celebration bounce, for a payoff / "and that's why it works" beat. */
export function celebratePose(frameSeconds: number, overrides?: Overrides): CharacterPose {
	const bounce = Math.abs(Math.sin(frameSeconds * 4 * Math.PI));
	const settle = Math.min(1, frameSeconds * 6);
	return merge(
		{
			...RESTING_POSE,
			y: -bounce * 14 * settle,
			headTilt: Math.sin(frameSeconds * 4 * Math.PI) * 4,
			leftArm: { root: 150 * settle, joint: -10 },
			rightArm: { root: -150 * settle, joint: 10 },
			expression: 'happy',
		},
		overrides,
	);
}
