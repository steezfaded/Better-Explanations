import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { StickFigure } from '../character/StickFigure';
import { resolvePose } from '../character/poseRegistry';
import { getHandTip, getHeadTop } from '../character/rig';
import { Camera } from '../scene/Camera';
import { Backdrop } from '../scene/Backdrop';
import { RewardPulses } from '../scene/RewardPulses';
import { ThoughtBubble } from '../scene/ThoughtBubble';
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
 *
 * Each beat is a staged scene, not a talking figure with a sticker next to
 * it: a backdrop establishes where we are (bedroom at night, a casino floor,
 * an office desk), and the beat's visual is physically placed in that scene
 * — a phone held at the hand it's actually held in, a slot machine standing
 * in the room the character is gesturing at, a thought bubble trailing up
 * from the character's own head for an abstract idea.
 */
export const WhyYouCheckYourPhone: React.FC = () => {
	const frame = useCurrentFrame();
	const { beat, secondsIntoBeat } = beatProgressAtFrame(typedManifest, frame);

	// y is set so the feet land exactly on the standardized floor line (980)
	// used by every Backdrop variant: y = floor - (upperLeg + lowerLeg) * scale.
	const pose = resolvePose(beat.pose, secondsIntoBeat, { x: 740, y: 749, scale: 1.3 });
	const { opacity, scale } = entrance(secondsIntoBeat);
	const backdropVariant = (beat.scene as 'bedroom' | 'casino' | 'office' | 'plain') ?? 'plain';

	const handTip = getHandTip(pose, 'right');
	const headTop = getHeadTop(pose);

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
		const offsets = [0.1, 0.18, 0.52, 0.6, 0.86];
		return offsets.map((f) => Math.round(b.startFrame + span * f));
	};

	const diagram = beat.diagram;

	// Content that attaches directly to the character (held in hand, or
	// trailing from the head as a thought) rather than floating independently.
	const renderAttached = () => {
		switch (diagram) {
			case 'phone-held':
			case 'phone-down':
				return (
					<g transform={`translate(${handTip.x}, ${handTip.y}) scale(0.62)`} opacity={opacity}>
						<PhoneIcon t={secondsIntoBeat} />
					</g>
				);
			case 'notification-off':
			case 'notification-on':
				return (
					<>
						<g transform={`translate(${handTip.x}, ${handTip.y}) scale(0.62)`} opacity={opacity}>
							<PhoneIcon t={secondsIntoBeat} />
						</g>
						<g
							transform={`translate(${handTip.x + 70}, ${handTip.y - 120}) scale(0.4)`}
							opacity={opacity}
						>
							<NotificationIcon t={secondsIntoBeat} active={diagram === 'notification-on'} />
						</g>
					</>
				);
			case 'scroll-feed':
				return (
					<g transform={`translate(${handTip.x}, ${handTip.y}) scale(0.68)`} opacity={opacity}>
						<ScrollFeedIcon t={secondsIntoBeat} />
					</g>
				);
			case 'brain':
				return (
					<ThoughtBubble fromX={headTop.x} fromY={headTop.y} toX={headTop.x + 240} toY={headTop.y - 150} radius={120} opacity={opacity}>
						<BrainIcon t={secondsIntoBeat} />
					</ThoughtBubble>
				);
			case 'brain-lit':
				return (
					<ThoughtBubble fromX={headTop.x} fromY={headTop.y} toX={headTop.x + 240} toY={headTop.y - 150} radius={120} opacity={opacity}>
						<BrainIcon t={secondsIntoBeat} lit />
					</ThoughtBubble>
				);
			case 'question':
				return (
					<ThoughtBubble fromX={headTop.x} fromY={headTop.y} toX={headTop.x + 230} toY={headTop.y - 160} radius={100} opacity={opacity}>
						<QuestionIcon t={secondsIntoBeat} />
					</ThoughtBubble>
				);
			default:
				return null;
		}
	};

	// Content that's a real object in the room — standing on the floor, sized
	// like a thing in the scene, not a sticker floating at an arbitrary spot.
	const renderSceneObject = () => {
		switch (diagram) {
			case 'slot-machine':
				return (
					<g transform="translate(1220, 760) scale(1.6)" opacity={opacity}>
						<SlotMachineIcon t={secondsIntoBeat} />
					</g>
				);
			case 'slot-machine-pull':
				return (
					<g transform="translate(1220, 760) scale(1.6)" opacity={opacity}>
						<SlotMachineIcon t={secondsIntoBeat} pulling />
					</g>
				);
			case 'gear':
				return (
					<g transform="translate(1300, 500) scale(1.25)" opacity={opacity}>
						<GearIcon t={secondsIntoBeat} />
					</g>
				);
			case 'eye':
				return (
					<g transform={`translate(1150, 560) scale(${1.9 * scale})`} opacity={opacity}>
						<EyeIcon t={secondsIntoBeat} />
					</g>
				);
			default:
				return null;
		}
	};

	return (
		<AbsoluteFill style={{ backgroundColor: '#fdf6e9' }}>
			<Audio src={staticFile(`${typedManifest.slug}.wav`)} />
			<Camera
				keyframes={[
					{ frame: 0, x: 980, y: 600, zoom: 1.12 },
					{ frame: typedManifest.durationFrames, x: 980, y: 600, zoom: 1.12 },
				]}
			>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
					<Backdrop variant={backdropVariant} />
					<StickFigure pose={pose} />
					{renderSceneObject()}
					{renderAttached()}
					{diagram === 'fixed' && fixedBeat && (
						<RewardPulses
							cx={1240}
							cy={460}
							width={620}
							startFrame={fixedBeat.startFrame}
							endFrame={fixedBeat.endFrame}
							pulseFrames={evenlySpaced(fixedBeat)}
							label="predictable reward"
						/>
					)}
					{diagram === 'variable' && variableBeat && (
						<RewardPulses
							cx={1240}
							cy={460}
							width={620}
							startFrame={variableBeat.startFrame}
							endFrame={variableBeat.endFrame}
							pulseFrames={randomLooking(variableBeat)}
							label="random reward"
						/>
					)}
				</svg>
			</Camera>
		</AbsoluteFill>
	);
};
