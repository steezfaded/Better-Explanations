import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

export const SmokeTest: React.FC = () => {
	const frame = useCurrentFrame();
	const x = interpolate(frame, [0, 90], [100, 1700], { extrapolateRight: 'clamp' });

	return (
		<AbsoluteFill style={{ backgroundColor: '#fdf6e9' }}>
			<svg width="1920" height="1080" viewBox="0 0 1920 1080">
				<circle cx={x} cy={540} r={60} fill="#1a1a1a" />
			</svg>
		</AbsoluteFill>
	);
};
