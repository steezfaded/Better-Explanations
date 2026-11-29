import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');

// This environment cannot reach storage.googleapis.com to download Remotion's
// bundled Chrome Headless Shell, but a system Chrome install is present.
// Point Remotion at it directly instead of trying to fetch its own copy.
Config.setBrowserExecutable('/usr/bin/google-chrome-stable');
Config.setChromiumHeadlessMode(true);
