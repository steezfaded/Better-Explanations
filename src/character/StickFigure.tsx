import React from 'react';
import { CharacterPose, Expression } from './types';

// Proportions (in local units, before `scale`). Loosely matches the bold,
// thick-stroke stick figure used in the first two uploaded videos.
const HEAD_R = 26;
const NECK_LEN = 14;
const TORSO_LEN = 108;
const UPPER_ARM = 66;
const LOWER_ARM = 62;
const UPPER_LEG = 92;
const LOWER_LEG = 86;
const STROKE = 11;
const COLOR = '#1a1a1a';

const deg2rad = (d: number) => (d * Math.PI) / 180;

/** Rotate a unit "down" vector by `angleDeg` and scale by `len`. */
function fromAngle(originX: number, originY: number, angleDeg: number, len: number) {
	const a = deg2rad(angleDeg);
	return {
		x: originX + Math.sin(a) * len,
		y: originY + Math.cos(a) * len,
	};
}

const Limb: React.FC<{
	origin: { x: number; y: number };
	rootAngle: number;
	jointAngle: number;
	upperLen: number;
	lowerLen: number;
}> = ({ origin, rootAngle, jointAngle, upperLen, lowerLen }) => {
	const mid = fromAngle(origin.x, origin.y, rootAngle, upperLen);
	const end = fromAngle(mid.x, mid.y, rootAngle + jointAngle, lowerLen);
	return (
		<>
			<line x1={origin.x} y1={origin.y} x2={mid.x} y2={mid.y} stroke={COLOR} strokeWidth={STROKE} strokeLinecap="round" />
			<line x1={mid.x} y1={mid.y} x2={end.x} y2={end.y} stroke={COLOR} strokeWidth={STROKE} strokeLinecap="round" />
		</>
	);
};

const Face: React.FC<{ cx: number; cy: number; expression: Expression; facing: 1 | -1 }> = ({ cx, cy, expression, facing }) => {
	const eyeDx = 9 * facing;
	const eyeY = cy - 3;
	const browY = eyeY - 10;

	switch (expression) {
		case 'happy':
			return (
				<>
					<circle cx={cx - eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<circle cx={cx + eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<path d={`M ${cx - 10} ${cy + 8} Q ${cx} ${cy + 17} ${cx + 10} ${cy + 8}`} stroke={COLOR} strokeWidth={3.2} fill="none" strokeLinecap="round" />
				</>
			);
		case 'surprised':
			return (
				<>
					<circle cx={cx - eyeDx} cy={eyeY} r={3.4} fill="none" stroke={COLOR} strokeWidth={2.4} />
					<circle cx={cx + eyeDx} cy={eyeY} r={3.4} fill="none" stroke={COLOR} strokeWidth={2.4} />
					<circle cx={cx} cy={cy + 11} r={4.5} fill="none" stroke={COLOR} strokeWidth={2.4} />
				</>
			);
		case 'thinking':
			return (
				<>
					<line x1={cx - 12} y1={browY + 3} x2={cx - 4} y2={browY} stroke={COLOR} strokeWidth={2.6} strokeLinecap="round" />
					<circle cx={cx - eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<circle cx={cx + eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<line x1={cx - 7} y1={cy + 12} x2={cx + 8} y2={cy + 9} stroke={COLOR} strokeWidth={3} fill="none" strokeLinecap="round" />
				</>
			);
		case 'worried':
			return (
				<>
					<line x1={cx - 13} y1={browY} x2={cx - 3} y2={browY + 5} stroke={COLOR} strokeWidth={2.6} strokeLinecap="round" />
					<line x1={cx + 13} y1={browY} x2={cx + 3} y2={browY + 5} stroke={COLOR} strokeWidth={2.6} strokeLinecap="round" />
					<circle cx={cx - eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<circle cx={cx + eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<path d={`M ${cx - 9} ${cy + 15} Q ${cx} ${cy + 8} ${cx + 9} ${cy + 15}`} stroke={COLOR} strokeWidth={3} fill="none" strokeLinecap="round" />
				</>
			);
		case 'determined':
			return (
				<>
					<line x1={cx - 13} y1={browY - 1} x2={cx - 3} y2={browY + 4} stroke={COLOR} strokeWidth={2.8} strokeLinecap="round" />
					<line x1={cx + 13} y1={browY - 1} x2={cx + 3} y2={browY + 4} stroke={COLOR} strokeWidth={2.8} strokeLinecap="round" />
					<circle cx={cx - eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<circle cx={cx + eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<line x1={cx - 9} y1={cy + 12} x2={cx + 9} y2={cy + 12} stroke={COLOR} strokeWidth={3} strokeLinecap="round" />
				</>
			);
		case 'neutral':
		default:
			return (
				<>
					<circle cx={cx - eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<circle cx={cx + eyeDx} cy={eyeY} r={2.6} fill={COLOR} />
					<line x1={cx - 8} y1={cy + 11} x2={cx + 8} y2={cy + 11} stroke={COLOR} strokeWidth={2.6} strokeLinecap="round" />
				</>
			);
	}
};

/**
 * Renders one stick figure from a fully-resolved pose. This component is
 * pure/stateless — all animation lives in pose-generator functions
 * (src/character/poses.ts) that are sampled per-frame by the caller.
 */
export const StickFigure: React.FC<{ pose: CharacterPose }> = ({ pose }) => {
	const { x, y, scale, facing, headTilt, torsoLean, leftArm, rightArm, leftLeg, rightLeg, expression } = pose;

	const hip = { x: 0, y: 0 };
	const neck = fromAngle(hip.x, hip.y, torsoLean + 180, TORSO_LEN);
	const headBase = fromAngle(neck.x, neck.y, torsoLean + 180, NECK_LEN);
	const headCenter = fromAngle(headBase.x, headBase.y, torsoLean + headTilt + 180, HEAD_R + 2);

	return (
		<g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
			{/* Back leg first so the front leg draws over it during a walk cycle */}
			<Limb origin={hip} rootAngle={rightLeg.root} jointAngle={rightLeg.joint} upperLen={UPPER_LEG} lowerLen={LOWER_LEG} />
			<Limb origin={hip} rootAngle={leftLeg.root} jointAngle={leftLeg.joint} upperLen={UPPER_LEG} lowerLen={LOWER_LEG} />

			<line x1={hip.x} y1={hip.y} x2={neck.x} y2={neck.y} stroke={COLOR} strokeWidth={STROKE} strokeLinecap="round" />

			<Limb origin={neck} rootAngle={rightArm.root} jointAngle={rightArm.joint} upperLen={UPPER_ARM} lowerLen={LOWER_ARM} />
			<Limb origin={neck} rootAngle={leftArm.root} jointAngle={leftArm.joint} upperLen={UPPER_ARM} lowerLen={LOWER_ARM} />

			<circle cx={headCenter.x} cy={headCenter.y} r={HEAD_R} fill="#fdf6e9" stroke={COLOR} strokeWidth={STROKE * 0.7} />
			<g transform={`translate(${-facing < 0 ? 0 : 0} 0)`}>
				<Face cx={headCenter.x} cy={headCenter.y} expression={expression} facing={facing} />
			</g>
		</g>
	);
};
