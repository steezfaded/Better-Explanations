import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { StickFigure } from '../character/StickFigure';
import { thinkingPose, pointPose } from '../character/poses';
import { Clock } from '../scene/Clock';
import { Camera } from '../scene/Camera';

const FPS = 30;

/**
 * First proof-of-pipeline demo: narration (Kokoro, generated offline) +
 * an articulated stick figure + a clock sweeping forward instead of
 * "later" text + a simple camera move. This is the quality floor the
 * framework needs to clear before a full video is attempted.
 */
export const Demo: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const t = frame / fps;

	// Beat 1 (0 - 2.6s): figure thinks, question is asked.
	// Beat 2 (2.6s - end): clock sweeps forward, figure points at it, determined.
	const turnFrame = 2.6 * FPS;
	const pose = frame < turnFrame ? thinkingPose(t, { x: 760, y: 640, scale: 1.3 }) : pointPose(t - turnFrame / FPS, true, { x: 760, y: 640, scale: 1.3 });

	return (
		<AbsoluteFill style={{ backgroundColor: '#fdf6e9' }}>
			<Audio src={staticFile('narration-demo.wav')} />
			<Camera keyframes={[
				{ frame: 0, x: 960, y: 560, zoom: 1 },
				{ frame: turnFrame, x: 1100, y: 540, zoom: 1.08 },
				{ frame: 160, x: 1100, y: 540, zoom: 1.08 },
			]}>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
					<StickFigure pose={pose} />
					<Clock
						cx={1500}
						cy={360}
						radius={110}
						startFraction={0.5}
						endFraction={0.92}
						startFrame={turnFrame}
						endFrame={150}
					/>
				</svg>
			</Camera>
		</AbsoluteFill>
	);
};
