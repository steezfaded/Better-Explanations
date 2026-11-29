import { Composition } from 'remotion';
import { SmokeTest } from './compositions/SmokeTest';
import { Demo } from './compositions/Demo';
import { SyncedDemo } from './compositions/SyncedDemo';
import { WhyYouCheckYourPhone } from './compositions/WhyYouCheckYourPhone';
import syncDemoManifest from './content/sync-demo.beats.json';
import phoneManifest from './content/why-you-check-your-phone.beats.json';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="SmokeTest"
				component={SmokeTest}
				durationInFrames={90}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="Demo"
				component={Demo}
				durationInFrames={165}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="SyncedDemo"
				component={SyncedDemo}
				durationInFrames={syncDemoManifest.durationFrames}
				fps={syncDemoManifest.fps}
				width={1920}
				height={1080}
			/>
			<Composition
				id="WhyYouCheckYourPhone"
				component={WhyYouCheckYourPhone}
				durationInFrames={phoneManifest.durationFrames}
				fps={phoneManifest.fps}
				width={1920}
				height={1080}
			/>
		</>
	);
};
