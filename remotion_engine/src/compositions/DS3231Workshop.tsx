import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, interpolate } from 'remotion';

const shots = [
  { start: 0, title: 'Ton Arduino perd l’heure ?', note: 'Sans horloge autonome' },
  { start: 5, title: 'Coupure électrique', note: 'Le temps logiciel repart à zéro' },
  { start: 12, title: 'DS3231', note: 'Une horloge temps réel indépendante' },
  { start: 20, title: 'La pile prend le relais', note: 'Elle maintient le RTC, pas l’Arduino' },
  { start: 30, title: '4 connexions I²C', note: '5V → VCC • GND → GND • A4 → SDA • A5 → SCL' },
  { start: 38, title: 'L’heure est conservée', note: 'Le programme relit le DS3231' },
  { start: 42, title: 'Fabrique ton compteur intelligent', note: 'Formation 2 € • Lien en bio' },
];

export const DS3231Workshop = () => {
  const t = useCurrentFrame() / 30;
  const shot = [...shots].reverse().find((item) => t >= item.start) ?? shots[0];
  const opacity = interpolate(t - shot.start, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' });
  const clock =
    t < 7.2
      ? '14:32:' + String(10 + Math.floor(t)).padStart(2, '0')
      : t < 9.5
        ? '--:--:--'
        : t < 12
          ? '00:00:00'
          : t >= 39.4 && t < 41
            ? '--:--:--'
            : '14:32:' + String(10 + Math.floor(t)).padStart(2, '0');
  return (
    <AbsoluteFill style={{ background: '#10261c', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
      <OffthreadVideo
        src={staticFile('pilot/workshop.mp4')}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <AbsoluteFill
        style={{ background: 'linear-gradient(#0009, transparent 35%, transparent 65%, #000b)' }}
      />
      <div style={{ position: 'absolute', top: 190, left: 80, width: 800, opacity }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#a7f3d0', letterSpacing: 4 }}>
          ALEXTECH ACADEMY
        </div>
        <div style={{ fontSize: 66, fontWeight: 900, marginTop: 22, lineHeight: 1.08 }}>
          {shot.title}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 360,
          left: 80,
          width: 800,
          opacity,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.25,
        }}
      >
        {t >= 20 && t < 27.5 ? 'Vue éclatée : la pile de sauvegarde' : shot.note}
        {(t < 12 || (t >= 27.5 && t < 30) || (t >= 38 && t < 42)) && (
          <div
            style={{
              color: t >= 7.2 && t < 12 ? '#ff6b6b' : '#a7f3d0',
              fontFamily: 'monospace',
              fontSize: 78,
              marginTop: 16,
            }}
          >
            {clock}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
