// Central registry for Remotion compositions used by Studio and render workflows.
import { Composition } from 'remotion';
import { DS3231Workshop } from './compositions/DS3231Workshop';
import { DS3231Cinema } from './compositions/DS3231Cinema';
import { DS3231Pilot } from './compositions/DS3231Pilot';
import { CrossEngineSmoke } from './compositions/CrossEngineSmoke';
import { SmokeTest } from './compositions/SmokeTest';
import { SMOKE } from './utils/smoke';

export const Root = () => (
  <>
    <Composition {...SMOKE} component={SmokeTest} />
    <Composition
      id="DS3231-Workshop"
      component={DS3231Workshop}
      durationInFrames={1350}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DS3231-Cinema"
      component={DS3231Cinema}
      durationInFrames={1350}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        arduinoPhoto: 'pilot/arduino.jpg',
        rtcPhoto: 'pilot/rtc.jpg',
        batteryPhoto: 'pilot/battery.jpg',
        wiringPhoto: 'pilot/wiring.jpg',
        jumperPhoto: 'pilot/jumpers.jpg',
      }}
    />
    <Composition
      id="DS3231-Pilot"
      component={DS3231Pilot}
      durationInFrames={1350}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ arduinoPhoto: '', rtcPhoto: '' }}
    />
    <Composition
      id="CrossEngineSmoke"
      component={CrossEngineSmoke}
      durationInFrames={90}
      fps={30}
      width={360}
      height={640}
      defaultProps={{
        title: 'ALEXTECH',
        audio: 'smoke-assets/tone.wav',
        animation: 'smoke-assets/animation.mp4',
        alpha: 'smoke-assets/alpha.png',
      }}
    />
  </>
);
