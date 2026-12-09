import { Composition } from 'remotion';
import { CrossEngineSmoke } from './compositions/CrossEngineSmoke';
import { SmokeTest } from './compositions/SmokeTest';
import { SMOKE } from './utils/smoke';

export const Root = () => (
  <>
    <Composition {...SMOKE} component={SmokeTest} />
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
