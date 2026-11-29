import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { StickFigure } from '../character/StickFigure';
import { resolvePose } from '../character/poseRegistry';
import { Camera } from '../scene/Camera';
import { RewardPulses } from '../scene/RewardPulses';
import {
	entrance,
	PhoneIcon,
	BrainIcon,
	SlotMachineIcon,
	NotificationIcon,
	GearIcon,
	ScrollFeedIcon,
	EyeIcon,
	QuestionIcon,
} from '../scene/icons';
import { beatProgressAtFrame, NarrationManifest } from '../scene/narration';
import manifest from '../content/why-you-check-your-phone.beats.json';

const typedManifest = manifest as NarrationManifest;

/**
 * "Why You Can't Stop Checking Your Phone" — variable reward schedules.
 * First full real-topic video built on the narration-sync pipeline
 * (SyncedDemo proved the mechanism; this is the first video that uses it
 * for an actual script end to end).
 */
export const WhyYouCheckYourPhone: React.FC = () => {
	const frame = useCurrentFrame();
	const { beat, secondsIntoBeat } = beatProgressAtFrame(typedManifest, frame);

	const pose = resolvePose(beat.pose, secondsIntoBeat, { x: 640, y: 640, scale: 1.25 });

	// The "fixed" and "variable" diagram beats each get their own reward-pulse
	// timeline, so the predictable-vs-random contrast is *shown*, not just
	// narrated. Pulse frames are hand-placed relative to each beat's own real
	// start/end frame — deterministic, not Math.random(), since a render must
	// produce the same frame every time it's re-rendered.
	const fixedBeat = typedManifest.beats.find((b) => b.diagram === 'fixed');
	const variableBeat = typedManifest.beats.find((b) => b.diagram === 'variable');

	const evenlySpaced = (b: typeof fixedBeat) => {
		if (!b) return [];
		const span = b.endFrame - b.startFrame;
		const step = span / 4;
		return [1, 2, 3].map((i) => Math.round(b.startFrame + step * i));
	};
	const randomLooking = (b: typeof variableBeat) => {
		if (!b) return [];
		const span = b.endFrame - b.startFrame;
		// Fixed (not actually random) offsets chosen to look irregular —
		// deterministic so every render of this composition is identical.
		const offsets = [0.1, 0.18, 0.52, 0.6, 0.86];
		return offsets.map((f) => Math.round(b.startFrame + span * f));
	};

	const showDiagram = beat.diagram;
	const { opacity, scale } = entrance(secondsIntoBeat);

	// Every beat gets a concrete visual on the right side of the frame — the
	// stick figure explains on the left, this half shows the thing being
	// talked about, so the frame is never just an empty-background figure.
	const renderIcon = () => {
		switch (showDiagram) {
			case 'phone':
				return <PhoneIcon t={secondsIntoBeat} />;
			case 'brain':
				return <BrainIcon t={secondsIntoBeat} />;
			case 'brain-lit':
				return <BrainIcon t={secondsIntoBeat} lit />;
			case 'slot-machine':
				return <SlotMachineIcon t={secondsIntoBeat} />;
			case 'slot-machine-pull':
				return <SlotMachineIcon t={secondsIntoBeat} pulling />;
			case 'notification-off':
				return <NotificationIcon t={secondsIntoBeat} />;
			case 'notification-on':
				return <NotificationIcon t={secondsIntoBeat} active />;
			case 'gear':
				return <GearIcon t={secondsIntoBeat} />;
			case 'scroll-feed':
				return <ScrollFeedIcon t={secondsIntoBeat} />;
			case 'eye':
				return <EyeIcon t={secondsIntoBeat} />;
			case 'question':
				return <QuestionIcon t={secondsIntoBeat} />;
			default:
				return null;
		}
	};

	return (
		<AbsoluteFill style={{ backgroundColor: '#fdf6e9' }}>
			<Audio src={staticFile(`${typedManifest.slug}.wav`)} />
			<Camera
				keyframes={[
					{ frame: 0, x: 960, y: 560, zoom: 1 },
					{ frame: typedManifest.durationFrames, x: 960, y: 560, zoom: 1 },
				]}
			>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
					<StickFigure pose={pose} />
					{showDiagram === 'fixed' && fixedBeat && (
						<RewardPulses
							cx={1400}
							cy={420}
							width={560}
							startFrame={fixedBeat.startFrame}
							endFrame={fixedBeat.endFrame}
							pulseFrames={evenlySpaced(fixedBeat)}
							label="predictable reward"
						/>
					)}
					{showDiagram === 'variable' && variableBeat && (
						<RewardPulses
							cx={1400}
							cy={420}
							width={560}
							startFrame={variableBeat.startFrame}
							endFrame={variableBeat.endFrame}
							pulseFrames={randomLooking(variableBeat)}
							label="random reward"
						/>
					)}
					{showDiagram !== 'fixed' && showDiagram !== 'variable' && renderIcon() && (
						<g transform={`translate(1400, 460) scale(${scale})`} opacity={opacity}>
							{renderIcon()}
						</g>
					)}
				</svg>
			</Camera>
		</AbsoluteFill>
	);
};
