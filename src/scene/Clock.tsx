import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';

/**
 * An analog clock whose hands sweep forward over a frame range — the
 * concrete alternative to on-screen "10 minutes later" text that the
 * Better Explanations style calls for.
 */
export const Clock: React.FC<{
	cx: number;
	cy: number;
	radius: number;
	/** Fraction of 12 hours at the start of the sweep, e.g. 0.25 = 3:00. */
	startFraction: number;
	/** Fraction of 12 hours at the end of the sweep. */
	endFraction: number;
	startFrame: number;
	endFrame: number;
}> = ({ cx, cy, radius, startFraction, endFraction, startFrame, endFrame }) => {
	const frame = useCurrentFrame();
	const fraction = interpolate(frame, [startFrame, endFrame], [startFraction, endFraction], {
		easing: Easing.inOut(Easing.cubic),
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	const hourAngle = fraction * 360;
	const minuteAngle = (fraction * 12 * 360) % 360;

	const tip = (angleDeg: number, len: number) => {
		const a = (angleDeg - 90) * (Math.PI / 180);
		return { x: cx + Math.cos(a) * len, y: cy + Math.sin(a) * len };
	};
	const hourTip = tip(hourAngle, radius * 0.5);
	const minuteTip = tip(minuteAngle, radius * 0.75);

	const ticks = Array.from({ length: 12 }, (_, i) => {
		const angle = (i / 12) * 360;
		const outer = tip(angle, radius * 0.92);
		const inner = tip(angle, radius * 0.8);
		return <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="#1a1a1a" strokeWidth={4} strokeLinecap="round" />;
	});

	return (
		<g>
			<circle cx={cx} cy={cy} r={radius} fill="#fdf6e9" stroke="#1a1a1a" strokeWidth={9} />
			{ticks}
			<line x1={cx} y1={cy} x2={hourTip.x} y2={hourTip.y} stroke="#1a1a1a" strokeWidth={8} strokeLinecap="round" />
			<line x1={cx} y1={cy} x2={minuteTip.x} y2={minuteTip.y} stroke="#1a1a1a" strokeWidth={5} strokeLinecap="round" />
			<circle cx={cx} cy={cy} r={7} fill="#1a1a1a" />
		</g>
	);
};
