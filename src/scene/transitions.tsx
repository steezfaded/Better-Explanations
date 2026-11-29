import React from 'react';
import { useCurrentFrame, interpolate, AbsoluteFill } from 'remotion';

/** Wraps a scene so it fades in and out at its edges instead of hard-cutting. */
export const FadeWrap: React.FC<{
	startFrame: number;
	endFrame: number;
	fadeDuration?: number;
	children: React.ReactNode;
}> = ({ startFrame, endFrame, fadeDuration = 12, children }) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(
		frame,
		[startFrame, startFrame + fadeDuration, endFrame - fadeDuration, endFrame],
		[0, 1, 1, 0],
		{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
	);
	return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};
