import { Audio } from '@remotion/media';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PALETTE } from '../utils/smoke';

export const SmokeTest = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const enter = interpolate(frame, [0, fps], [0, 1], clamp);
  const middle = interpolate(frame, [fps, fps * 1.5], [0, 1], clamp);
  const end = interpolate(frame, [fps * 3, fps * 3.3], [0, 1], clamp);
  const fade = interpolate(frame, [durationInFrames - 15, durationInFrames - 1], [1, 0], clamp);
  const progress = interpolate(frame, [fps * 3, durationInFrames - 1], [0, 100], clamp);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.background,
        color: PALETTE.text,
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <Audio src={staticFile('smoke-assets/tone.wav')} />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 35,
          opacity: fade,
          padding: 160,
        }}
      >
        <div
          style={{
            fontSize: 100,
            fontWeight: 800,
            color: PALETTE.blue,
            opacity: enter,
            transform: `translateY(${(1 - enter) * 45}px)`,
          }}
        >
          ALEXTECH
        </div>
        <div style={{ fontSize: 62, fontWeight: 700, opacity: middle }}>VIDEO ENGINE</div>
        <div
          style={{
            width: 300,
            height: 300,
            opacity: middle,
            transform: `rotate(${frame * 1.5}deg)`,
          }}
        >
          <Img
            src={staticFile('smoke-assets/alpha.png')}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <div style={{ fontSize: 56, color: PALETTE.green, opacity: end }}>RENDER TEST</div>
        <div
          style={{
            width: 650,
            height: 22,
            backgroundColor: '#334155',
            borderRadius: 11,
            opacity: end,
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: PALETTE.yellow,
              borderRadius: 11,
            }}
          />
        </div>
      </AbsoluteFill>
      {/* Static alpha witness: sample its center and transparent corner in the output. */}
      <Img
        src={staticFile('smoke-assets/alpha.png')}
        style={{ position: 'absolute', left: 180, top: 300, width: 120, height: 120 }}
      />
    </AbsoluteFill>
  );
};
