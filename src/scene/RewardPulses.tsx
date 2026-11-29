import React from 'react';
import { useCurrentFrame } from 'remotion';

/**
 * Shows a reward schedule as a timeline with flashing pulses — a visual
 * stand-in for "predictable reward" vs "random reward" so the difference is
 * *seen*, not just described in narration. Used in pairs (one fixed-interval,
 * one random-interval) to make the variable-reward-schedule concept concrete.
 */
export const RewardPulses: React.FC<{
	cx: number;
	cy: number;
	width: number;
	startFrame: number;
	endFrame: number;
	/** Absolute frame numbers (within the composition) when a pulse fires. */
	pulseFrames: number[];
	color?: string;
	label?: string;
}> = ({ cx, cy, width, startFrame, endFrame, pulseFrames, color = '#1a1a1a', label }) => {
	const frame = useCurrentFrame();
	const span = Math.max(1, endFrame - startFrame);
	const progress = Math.min(1, Math.max(0, (frame - startFrame) / span));
	const left = cx - width / 2;

	return (
		<g>
			<line
				x1={left}
				y1={cy}
				x2={left + width}
				y2={cy}
				stroke={color}
				strokeWidth={4}
				strokeOpacity={0.25}
				strokeLinecap="round"
			/>
			{/* Marker sweeping left to right, showing "now" on the timeline. */}
			<circle cx={left + width * progress} cy={cy} r={6} fill={color} fillOpacity={0.5} />
			{pulseFrames.map((pulseFrame, i) => {
				const t = Math.min(1, Math.max(0, (pulseFrame - startFrame) / span));
				const x = left + width * t;
				const distance = Math.abs(frame - pulseFrame);
				const flash = Math.max(0, 1 - distance / 10); // visible for ~10 frames around the pulse
				const radius = 10 + flash * 26;
				const opacity = 0.3 + flash * 0.7;
				return <circle key={i} cx={x} cy={cy} r={radius} fill={color} fillOpacity={opacity} />;
			})}
			{label && (
				<text
					x={cx}
					y={cy + 56}
					textAnchor="middle"
					fontFamily="sans-serif"
					fontSize={26}
					fill={color}
					fillOpacity={0.6}
				>
					{label}
				</text>
			)}
		</g>
	);
};
