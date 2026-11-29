import React from 'react';

const INK = '#1a1a1a';
const PAGE = '#fdf6e9';

/**
 * A classic thought-bubble trail connecting a point near the character's
 * head to a bubble containing a concept icon — so an abstract idea (dopamine,
 * prediction) visually belongs to the character's head, instead of floating
 * disconnected on the other side of the frame.
 */
export const ThoughtBubble: React.FC<{
	fromX: number;
	fromY: number;
	toX: number;
	toY: number;
	radius?: number;
	opacity?: number;
	children: React.ReactNode;
}> = ({ fromX, fromY, toX, toY, radius = 150, opacity = 1, children }) => {
	const dx = toX - fromX;
	const dy = toY - fromY;
	const dist = Math.sqrt(dx * dx + dy * dy) || 1;
	const ux = dx / dist;
	const uy = dy / dist;

	const trail = [0.18, 0.32, 0.48].map((f) => ({
		x: fromX + ux * dist * f,
		y: fromY + uy * dist * f,
		r: 8 + f * 18,
	}));

	return (
		<g opacity={opacity}>
			{trail.map((p, i) => (
				<circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAGE} stroke={INK} strokeWidth={5} />
			))}
			<circle cx={toX} cy={toY} r={radius} fill={PAGE} stroke={INK} strokeWidth={8} />
			<g transform={`translate(${toX}, ${toY}) scale(${radius / 130})`}>{children}</g>
		</g>
	);
};
