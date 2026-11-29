import React from 'react';

const INK = '#1a1a1a';
const PAGE = '#fdf6e9';

/**
 * A full-frame environment with midground set dressing, so a beat reads as a
 * furnished scene — not a thin strip of decoration at the very top and
 * bottom of an otherwise empty canvas. Still flat, stroke-based line art in
 * the stick figure's own visual language, just with enough objects placed
 * through the vertical middle of the frame (not only along its edges) that
 * there's no large dead gray gap between the figure and whatever it's near.
 */
export const Backdrop: React.FC<{ variant: 'bedroom' | 'casino' | 'office' | 'plain' }> = ({ variant }) => {
	switch (variant) {
		case 'bedroom':
			return (
				<g>
					<rect x={0} y={0} width={1920} height={1080} fill="#2b3350" opacity={0.12} />
					{/* Two framed pictures spread across the back wall */}
					<rect x={160} y={160} width={200} height={260} rx={10} fill="none" stroke={INK} strokeWidth={7} opacity={0.3} />
					<path d="M 180 350 L 260 240 L 320 320 L 340 290" fill="none" stroke={INK} strokeWidth={5} opacity={0.3} />
					<rect x={900} y={120} width={180} height={230} rx={10} fill="none" stroke={INK} strokeWidth={7} opacity={0.28} />
					<circle cx={990} cy={200} r={34} fill="none" stroke={INK} strokeWidth={5} opacity={0.28} />
					{/* Window with stars, upper right */}
					<rect x={1560} y={120} width={280} height={340} rx={10} fill="none" stroke={INK} strokeWidth={8} opacity={0.4} />
					<line x1={1700} y1={120} x2={1700} y2={460} stroke={INK} strokeWidth={5} opacity={0.4} />
					<line x1={1560} y1={290} x2={1840} y2={290} stroke={INK} strokeWidth={5} opacity={0.4} />
					{[[1620, 170], [1780, 210], [1650, 390], [1800, 400]].map(([sx, sy], i) => (
						<circle key={i} cx={sx} cy={sy} r={4} fill={INK} opacity={0.4} />
					))}
					{/* Nightstand + lamp, clear of where the character stands */}
					<rect x={900} y={800} width={130} height={140} fill={PAGE} stroke={INK} strokeWidth={7} opacity={0.55} />
					<line x1={965} y1={800} x2={965} y2={720} stroke={INK} strokeWidth={6} opacity={0.5} />
					<path d="M 925 720 L 1005 720 L 980 650 L 950 650 Z" fill="none" stroke={INK} strokeWidth={6} opacity={0.5} />
					{/* Bed, foreground left — ends well clear of where the character
					    stands so the figure reads as standing beside it, not on it. */}
					<rect x={-40} y={830} width={640} height={150} rx={18} fill={PAGE} stroke={INK} strokeWidth={9} opacity={0.65} />
					<line x1={-40} y1={890} x2={560} y2={890} stroke={INK} strokeWidth={5} opacity={0.3} />
					<path d="M 20 890 Q 110 862 200 890 Q 290 862 380 890 Q 470 862 540 890" fill="none" stroke={INK} strokeWidth={4} opacity={0.25} />
					{/* Rug */}
					<ellipse cx={1350} cy={1000} rx={300} ry={48} fill="none" stroke={INK} strokeWidth={5} opacity={0.22} />
					<line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={6} opacity={0.3} />
				</g>
			);
		case 'casino':
			return (
				<g>
					<rect x={0} y={0} width={1920} height={1080} fill="#7a2f3d" opacity={0.1} />
					{/* Marquee light strip along the top */}
					<line x1={0} y1={70} x2={1920} y2={70} stroke={INK} strokeWidth={6} opacity={0.3} />
					{Array.from({ length: 24 }, (_, i) => (
						<circle key={i} cx={40 + i * 80} cy={70} r={9} fill={INK} opacity={i % 2 === 0 ? 0.45 : 0.2} />
					))}
					{/* Hanging pendant lamps at varied heights through the midground */}
					{[260, 760, 1300, 1700].map((x, i) => {
						const drop = 170 + (i % 2) * 60;
						return (
							<g key={i}>
								<line x1={x} y1={70} x2={x} y2={drop} stroke={INK} strokeWidth={4} opacity={0.22} />
								<path d={`M ${x - 46} ${drop} L ${x + 46} ${drop} L ${x + 30} ${drop + 54} L ${x - 30} ${drop + 54} Z`} fill="none" stroke={INK} strokeWidth={5} opacity={0.22} />
							</g>
						);
					})}
					{/* Dim background machines suggesting a row, far side of the floor */}
					{[260, 1720].map((x, i) => (
						<g key={i} transform={`translate(${x}, 560) scale(0.8)`} opacity={0.16}>
							<rect x={-110} y={-110} width={220} height={220} rx={16} fill="none" stroke={INK} strokeWidth={9} />
							{[-62, 0, 62].map((cx, j) => (
								<circle key={j} cx={cx} cy={-20} r={34} fill="none" stroke={INK} strokeWidth={6} />
							))}
						</g>
					))}
					{/* Diamond-patterned carpet along the floor */}
					{Array.from({ length: 14 }, (_, i) => (
						<path
							key={i}
							d={`M ${i * 150 - 40} 1080 L ${i * 150 + 35} 980 L ${i * 150 + 110} 1080 Z`}
							fill="none"
							stroke={INK}
							strokeWidth={3}
							opacity={0.18}
						/>
					))}
					<line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={6} opacity={0.3} />
				</g>
			);
		case 'office':
			return (
				<g>
					<rect x={0} y={0} width={1920} height={1080} fill="#2f4a3d" opacity={0.08} />
					{/* Bookshelf, left wall */}
					<rect x={140} y={300} width={300} height={420} fill="none" stroke={INK} strokeWidth={8} opacity={0.3} />
					<line x1={140} y1={440} x2={440} y2={440} stroke={INK} strokeWidth={6} opacity={0.3} />
					<line x1={140} y1={580} x2={440} y2={580} stroke={INK} strokeWidth={6} opacity={0.3} />
					{[170, 220, 280, 340, 390].map((x, i) => (
						<rect key={i} x={x} y={320} width={26} height={110} fill={INK} opacity={0.18 + (i % 3) * 0.05} />
					))}
					{/* Window with blinds, back wall */}
					<rect x={650} y={160} width={320} height={300} rx={8} fill="none" stroke={INK} strokeWidth={7} opacity={0.3} />
					{Array.from({ length: 6 }, (_, i) => (
						<line key={i} x1={650} y1={200 + i * 45} x2={970} y2={200 + i * 45} stroke={INK} strokeWidth={4} opacity={0.22} />
					))}
					{/* Potted plant, sitting on the floor */}
					<path d="M 1060 920 C 1010 850 1030 780 1070 760 C 1090 810 1110 850 1060 920" fill="none" stroke={INK} strokeWidth={6} opacity={0.3} />
					<path d="M 1060 920 C 1120 860 1130 800 1100 750" fill="none" stroke={INK} strokeWidth={6} opacity={0.3} />
					<rect x={1030} y={920} width={70} height={60} fill="none" stroke={INK} strokeWidth={6} opacity={0.3} />
					{/* Desk + monitor, foreground right */}
					<rect x={1180} y={780} width={620} height={24} fill={INK} opacity={0.5} />
					<line x1={1220} y1={804} x2={1220} y2={980} stroke={INK} strokeWidth={10} opacity={0.4} />
					<line x1={1740} y1={804} x2={1740} y2={980} stroke={INK} strokeWidth={10} opacity={0.4} />
					<rect x={1340} y={620} width={220} height={150} rx={10} fill="none" stroke={INK} strokeWidth={7} opacity={0.4} />
					<line x1={1450} y1={770} x2={1450} y2={795} stroke={INK} strokeWidth={7} opacity={0.4} />
					<line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={6} opacity={0.3} />
				</g>
			);
		case 'plain':
		default:
			return (
				<g>
					{/* Soft radial-feeling vignette (plain concentric rings) to avoid a flat void for abstract/concept beats */}
					<circle cx={960} cy={540} r={520} fill="none" stroke={INK} strokeWidth={2} opacity={0.06} />
					<circle cx={960} cy={540} r={700} fill="none" stroke={INK} strokeWidth={2} opacity={0.04} />
					<ellipse cx={760} cy={960} rx={220} ry={30} fill={INK} opacity={0.08} />
					<line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={5} opacity={0.18} />
				</g>
			);
	}
};
