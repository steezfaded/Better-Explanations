import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { StickFigure } from '../character/StickFigure';
import { resolvePose } from '../character/poseRegistry';
import { Clock } from '../scene/Clock';
import { Camera } from '../scene/Camera';
import { beatProgressAtFrame, NarrationManifest } from '../scene/narration';
import manifest from '../content/sync-demo.beats.json';

const typedManifest = manifest as NarrationManifest;

/**
 * Proves the narration-sync pipeline end to end: every pose change below
 * happens exactly when the matching beat's *real* generated-audio duration
 * says it should (src/content/sync-demo.beats.json), not at a hand-picked
 * frame number. Compare to Demo.tsx, where the two beat boundaries were
 * guessed and hard-coded.
 */
export const SyncedDemo: React.FC = () => {
	const frame = useCurrentFrame();
	const { index, beat, secondsIntoBeat } = beatProgressAtFrame(typedManifest, frame);

	const pose = resolvePose(beat.pose, secondsIntoBeat, { x: 760, y: 640, scale: 1.3 });

	// The clock only sweeps during the "point-up" beat, wherever that beat
	// actually lands once narration durations are known.
	const clockBeatIndex = typedManifest.beats.findIndex((b) => b.pose === 'point-up');
	const clockBeat = typedManifest.beats[clockBeatIndex];

	return (
		<AbsoluteFill style={{ backgroundColor: '#fdf6e9' }}>
			<Audio src={staticFile(`${typedManifest.slug}.wav`)} />
			<Camera
				keyframes={[
					{ frame: 0, x: 960, y: 560, zoom: 1 },
					{ frame: clockBeat.startFrame, x: 1100, y: 540, zoom: 1.08 },
					{ frame: typedManifest.durationFrames, x: 1100, y: 540, zoom: 1.08 },
				]}
			>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
					<StickFigure pose={pose} />
					{clockBeat && (
						<Clock
							cx={1500}
							cy={360}
							radius={110}
							startFraction={0.5}
							endFraction={0.92}
							startFrame={clockBeat.startFrame}
							endFrame={clockBeat.endFrame}
						/>
					)}
				</svg>
			</Camera>
			{/* Caption shows which beat is active — a debug aid for checking sync, not part of the final video style. */}
			<div
				style={{
					position: 'absolute',
					bottom: 48,
					left: 0,
					right: 0,
					textAlign: 'center',
					fontFamily: 'sans-serif',
					fontSize: 28,
					color: '#1a1a1a',
					opacity: 0.55,
				}}
			>
				beat {index + 1}/{typedManifest.beats.length} · {beat.pose}
			</div>
		</AbsoluteFill>
	);
};
