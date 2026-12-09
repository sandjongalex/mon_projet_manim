import { describe, expect, it } from 'vitest';
import { SMOKE } from '../src/utils/smoke';

describe('SmokeTest metadata', () => {
  it('uses portrait 9:16', () => {
    expect(SMOKE.width).toBe(1080);
    expect(SMOKE.height).toBe(1920);
    expect(SMOKE.width / SMOKE.height).toBe(9 / 16);
  });
  it('uses 150 frames at 30 fps', () => {
    expect(SMOKE.fps).toBe(30);
    expect(SMOKE.durationInFrames).toBe(150);
    expect(SMOKE.durationInFrames / SMOKE.fps).toBe(5);
  });
});
