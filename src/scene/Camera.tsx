import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

export interface CameraKeyframe {
	/** Frame at which the camera reaches this framing. */
	frame: number;
	/** Center point (in the 1920x1080 scene coordinate space) the camera looks at. */
	x: number;
	y: number;
	/** 1 = full scene visible; 2 = zoomed in 2x, etc. */
	zoom: number;
}

/**
 * Wraps scene content and moves/zooms a virtual camera across a list of
 * keyframes. Keeps camera moves declarative and reusable instead of
 * hand-animating a transform per scene.
 */
export const Camera: React.FC<{ keyframes: CameraKeyframe[]; children: React.ReactNode }> = ({ keyframes, children }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();

	const frames = keyframes.map((k) => k.frame);
	const xs = keyframes.map((k) => k.x);
	const ys = keyframes.map((k) => k.y);
	const zooms = keyframes.map((k) => k.zoom);

	const opts = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
	const x = interpolate(frame, frames, xs, opts);
	const y = interpolate(frame, frames, ys, opts);
	const zoom = interpolate(frame, frames, zooms, opts);

	const tx = width / 2 - x * zoom;
	const ty = height / 2 - y * zoom;

	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
			<div
				style={{
					position: 'absolute',
					width,
					height,
					transform: `translate(${tx}px, ${ty}px) scale(${zoom})`,
					transformOrigin: '0 0',
				}}
			>
				{children}
			</div>
		</div>
	);
};
