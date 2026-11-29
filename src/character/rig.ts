// Shared rig geometry — used by StickFigure (to draw the figure) and by
// compositions (to know exactly where a hand ends up, so a held prop like a
// phone can be attached to it instead of floating disconnected nearby).

export const HEAD_R = 26;
export const NECK_LEN = 14;
export const TORSO_LEN = 108;
export const UPPER_ARM = 66;
export const LOWER_ARM = 62;
export const UPPER_LEG = 92;
export const LOWER_LEG = 86;
export const STROKE = 11;
export const COLOR = '#1a1a1a';

export const deg2rad = (d: number) => (d * Math.PI) / 180;

/** Rotate a unit "down" vector by `angleDeg` and scale by `len`. */
export function fromAngle(originX: number, originY: number, angleDeg: number, len: number) {
	const a = deg2rad(angleDeg);
	return {
		x: originX + Math.sin(a) * len,
		y: originY + Math.cos(a) * len,
	};
}

import { CharacterPose } from './types';

/**
 * World-space position of a hand (end of the lower arm segment), in the same
 * SVG coordinate space the composition draws the pose in — i.e. after the
 * pose's own x/y/scale/facing transform, matching exactly what StickFigure
 * renders. Use this to attach a held prop (a phone, a cup) to the hand
 * instead of placing it at a guessed fixed position.
 */
export function getHandTip(pose: CharacterPose, arm: 'left' | 'right') {
	const { x, y, scale, facing, torsoLean } = pose;
	const limb = arm === 'left' ? pose.leftArm : pose.rightArm;
	const hip = { x: 0, y: 0 };
	const neck = fromAngle(hip.x, hip.y, torsoLean + 180, TORSO_LEN);
	const mid = fromAngle(neck.x, neck.y, limb.root, UPPER_ARM);
	const end = fromAngle(mid.x, mid.y, limb.root + limb.joint, LOWER_ARM);
	return {
		x: x + end.x * scale * facing,
		y: y + end.y * scale,
	};
}

/** World-space position of the head center — for attaching a thought bubble. */
export function getHeadTop(pose: CharacterPose) {
	const { x, y, scale, facing, torsoLean, headTilt } = pose;
	const hip = { x: 0, y: 0 };
	const neck = fromAngle(hip.x, hip.y, torsoLean + 180, TORSO_LEN);
	const headBase = fromAngle(neck.x, neck.y, torsoLean + 180, NECK_LEN);
	const headCenter = fromAngle(headBase.x, headBase.y, torsoLean + headTilt + 180, HEAD_R + 2);
	return {
		x: x + headCenter.x * scale * facing,
		y: y + (headCenter.y - HEAD_R - 10) * scale,
	};
}
