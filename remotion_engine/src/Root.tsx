import { Composition } from 'remotion';
import { SmokeTest } from './compositions/SmokeTest';
import { SMOKE } from './utils/smoke';

export const Root = () => <Composition {...SMOKE} component={SmokeTest} />;
