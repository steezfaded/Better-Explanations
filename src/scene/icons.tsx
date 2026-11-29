import React from 'react';

// Simple stroke-based icon library, drawn in the same visual language as the
// stick figure (black line art, no fills beyond the page background) — for
// filling the other half of the frame with something concrete each beat is
// actually about, instead of leaving it empty. Each icon is a self-contained
// SVG fragment centered at (0,0); compositions position + animate it.

const INK = '#1a1a1a';
const PAGE = '#fdf6e9';

/** Fade + scale entrance over the first ~0.35s of a beat. Call once per icon. */
export function entrance(secondsIntoBeat: number) {
	const t = Math.min(1, Math.max(0, secondsIntoBeat / 0.35));
	const eased = 1 - (1 - t) * (1 - t);
	return { opacity: eased, scale: 0.86 + 0.14 * eased };
}

export const PhoneIcon: React.FC<{ t: number; ringing?: boolean }> = ({ t, ringing }) => {
	const shake = ringing ? Math.sin(t * 26) * 4 : Math.sin(t * 1.2) * 1.5;
	return (
		<g transform={`rotate(${shake})`}>
			<rect x={-70} y={-130} width={140} height={260} rx={22} fill={PAGE} stroke={INK} strokeWidth={9} />
			<line x1={-40} y1={-92} x2={40} y2={-92} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
			<line x1={-40} y1={-68} x2={20} y2={-68} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
			<line x1={-40} y1={-44} x2={34} y2={-44} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
			<circle cx={0} cy={108} r={14} fill="none" stroke={INK} strokeWidth={7} />
		</g>
	);
};

export const BrainIcon: React.FC<{ t: number; lit?: boolean }> = ({ t, lit }) => {
	const pulse = lit ? 10 + Math.abs(Math.sin(t * 5)) * 14 : 0;
	return (
		<g>
			<path
				d="M -70 20 C -90 -30 -50 -70 -10 -60 C 10 -75 50 -65 55 -30 C 85 -20 85 25 60 40 C 65 70 30 90 0 75 C -25 95 -65 75 -60 45 C -85 40 -90 10 -70 20 Z"
				fill={PAGE}
				stroke={INK}
				strokeWidth={8}
				strokeLinejoin="round"
			/>
			<path d="M -30 -30 C -10 -15 -10 15 -30 30 M 10 -40 C 25 -20 25 20 5 45" fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
			{lit && <circle cx={0} cy={-95} r={10 + pulse * 0.15} fill={INK} opacity={0.55} />}
		</g>
	);
};

export const SlotMachineIcon: React.FC<{ t: number; pulling?: boolean }> = ({ t, pulling }) => {
	const cycle = pulling ? (Math.sin(t * 2.4 * Math.PI) + 1) / 2 : 0; // 0..1 pull cycle
	const leverDrop = pulling ? cycle * 46 : 0;
	const spin = pulling ? t * 900 : 0;
	return (
		<g>
			<rect x={-110} y={-110} width={220} height={220} rx={16} fill={PAGE} stroke={INK} strokeWidth={9} />
			{[-62, 0, 62].map((x, i) => (
				<g key={i}>
					<circle cx={x} cy={-20} r={34} fill="none" stroke={INK} strokeWidth={6} />
					<g transform={`rotate(${spin + i * 40} ${x} -20)`}>
						<line x1={x} y1={-20} x2={x} y2={-46} stroke={INK} strokeWidth={5} strokeLinecap="round" />
					</g>
				</g>
			))}
			<line x1={-90} y1={60} x2={90} y2={60} stroke={INK} strokeWidth={6} opacity={0.5} />
			{/* lever on the right side */}
			<line x1={128} y1={-90 + leverDrop} x2={128} y2={20 + leverDrop * 0.4} stroke={INK} strokeWidth={9} strokeLinecap="round" />
			<circle cx={128} cy={-90 + leverDrop} r={14} fill={INK} />
		</g>
	);
};

export const NotificationIcon: React.FC<{ t: number; active?: boolean }> = ({ t, active }) => {
	const wiggle = active ? Math.sin(t * 14) * 6 : 0;
	return (
		<g transform={`rotate(${wiggle})`} opacity={active ? 1 : 0.55}>
			<path
				d="M 0 -90 C 40 -90 56 -60 56 -20 L 56 30 L 76 56 L -76 56 L -56 30 L -56 -20 C -56 -60 -40 -90 0 -90 Z"
				fill={PAGE}
				stroke={INK}
				strokeWidth={8}
				strokeLinejoin="round"
			/>
			<path d="M -20 70 C -20 86 20 86 20 70" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
			{active && <circle cx={44} cy={-66} r={16} fill={INK} />}
		</g>
	);
};

export const GearIcon: React.FC<{ t: number }> = ({ t }) => {
	const rot = t * 40;
	const teeth = 8;
	return (
		<g transform={`rotate(${rot})`}>
			{Array.from({ length: teeth }, (_, i) => {
				const angle = (i / teeth) * 360;
				return <rect key={i} x={-10} y={-96} width={20} height={26} fill={INK} transform={`rotate(${angle})`} />;
			})}
			<circle cx={0} cy={0} r={70} fill={PAGE} stroke={INK} strokeWidth={8} />
			<circle cx={0} cy={0} r={26} fill="none" stroke={INK} strokeWidth={8} />
		</g>
	);
};

export const ScrollFeedIcon: React.FC<{ t: number }> = ({ t }) => {
	const cardH = 70;
	const gap = 16;
	const cycle = ((t * 40) % (cardH + gap)) - (cardH + gap);
	return (
		<g>
			<rect x={-90} y={-130} width={180} height={260} rx={20} fill={PAGE} stroke={INK} strokeWidth={9} />
			<clipPath id="feed-clip">
				<rect x={-78} y={-118} width={156} height={236} rx={10} />
			</clipPath>
			<g clipPath="url(#feed-clip)">
				{Array.from({ length: 6 }, (_, i) => {
					const y = cycle + i * (cardH + gap) - (cardH + gap) * 2;
					return (
						<rect
							key={i}
							x={-70}
							y={y}
							width={140}
							height={cardH}
							rx={10}
							fill="none"
							stroke={INK}
							strokeWidth={5}
							opacity={0.65}
						/>
					);
				})}
			</g>
		</g>
	);
};

export const EyeIcon: React.FC<{ t: number }> = ({ t }) => {
	const blinkPhase = (t * 0.6) % 3; // blinks roughly every 3s
	const blink = blinkPhase < 0.12 ? Math.max(0.08, 1 - blinkPhase / 0.12) : 1;
	return (
		<g transform={`scale(1, ${blink})`}>
			<path
				d="M -110 0 C -60 -70 60 -70 110 0 C 60 70 -60 70 -110 0 Z"
				fill={PAGE}
				stroke={INK}
				strokeWidth={9}
				strokeLinejoin="round"
			/>
			<circle cx={0} cy={0} r={38} fill="none" stroke={INK} strokeWidth={8} />
			<circle cx={0} cy={0} r={14} fill={INK} />
		</g>
	);
};

export const QuestionIcon: React.FC<{ t: number }> = ({ t }) => {
	const bob = Math.sin(t * 1.4) * 6;
	return (
		<g transform={`translate(0, ${bob})`}>
			<circle cx={0} cy={0} r={100} fill={PAGE} stroke={INK} strokeWidth={9} />
			<text x={0} y={34} textAnchor="middle" fontFamily="sans-serif" fontSize={120} fontWeight={700} fill={INK}>
				?
			</text>
		</g>
	);
};
