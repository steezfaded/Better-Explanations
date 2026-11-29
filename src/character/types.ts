// Shared types for the Better Explanations stick-figure rig.
// Angles are in degrees, measured from the limb's resting (straight down
// for legs, straight down for arms) orientation, positive = clockwise.

export type Expression = 'neutral' | 'happy' | 'surprised' | 'thinking' | 'worried' | 'determined';

export interface LimbPose {
	/** Angle of the upper segment (shoulder/hip) relative to resting. */
	root: number;
	/** Angle of the lower segment (elbow/knee) relative to the upper segment. */
	joint: number;
}

export interface CharacterPose {
	/** World position of the hip (the rig's anchor point). */
	x: number;
	y: number;
	/** Uniform scale — 1 = the character is ~340px tall (head to foot). */
	scale: number;
	/** Horizontal flip: 1 = facing right, -1 = facing left. */
	facing: 1 | -1;
	/** Head tilt in degrees. */
	headTilt: number;
	/** Torso lean in degrees (whole upper body pivots at the hip). */
	torsoLean: number;
	leftArm: LimbPose;
	rightArm: LimbPose;
	leftLeg: LimbPose;
	rightLeg: LimbPose;
	expression: Expression;
}

export const RESTING_POSE: CharacterPose = {
	x: 0,
	y: 0,
	scale: 1,
	facing: 1,
	headTilt: 0,
	torsoLean: 0,
	leftArm: { root: 6, joint: 8 },
	rightArm: { root: -6, joint: -8 },
	leftLeg: { root: 4, joint: 0 },
	rightLeg: { root: -4, joint: 0 },
	expression: 'neutral',
};
