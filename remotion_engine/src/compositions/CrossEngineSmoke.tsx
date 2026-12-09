import { Audio, Video } from '@remotion/media';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

export type CrossEngineProps = {
  title: string;
  audio: string;
  animation: string;
  alpha: string;
};

export const CrossEngineSmoke = ({ title, audio, animation, alpha }: CrossEngineProps) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', color: '#F8FAFC', fontFamily: 'Arial' }}>
      <Audio src={staticFile(audio)} />
      <div
        style={{ position: 'absolute', top: 85, width: '100%', textAlign: 'center', fontSize: 36 }}
      >
        {title}
      </div>
      <div style={{ position: 'absolute', left: 90, top: 140, width: 180, height: 320 }}>
        <Video src={staticFile(animation)} style={{ width: '100%', height: '100%' }} />
      </div>
      <Img src={staticFile(alpha)} style={{ position: 'absolute', width: 60, height: 60 }} />
      <div
        style={{
          position: 'absolute',
          left: 30,
          top: 510,
          height: 12,
          backgroundColor: '#38BDF8',
          width: interpolate(frame, [0, 89], [10, 300]),
        }}
      />
    </AbsoluteFill>
  );
};
