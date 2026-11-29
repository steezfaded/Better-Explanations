import { Composition } from 'remotion';
import { SmokeTest } from './compositions/SmokeTest';
import { Demo } from './compositions/Demo';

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
		</>
	);
};
