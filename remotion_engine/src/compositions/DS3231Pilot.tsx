import type { ReactNode } from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';

const cyan = '#22d3ee';
const green = '#4ade80';
const red = '#ef4444';
const amber = '#fbbf24';

type Props = { arduinoPhoto: string; rtcPhoto: string };

function Panel({ children }: { children: ReactNode }) {
  return (
    <div
      style={{ background: '#17263c', border: '2px solid #344860', borderRadius: 28, padding: 32 }}
    >
      {children}
    </div>
  );
}

function Clock({
  seconds,
  off = false,
  color = green,
}: {
  seconds: number;
  off?: boolean;
  color?: string;
}) {
  return (
    <div
      style={{
        background: '#07131d',
        border: '3px solid #334155',
        borderRadius: 24,
        padding: 32,
        fontSize: 90,
        fontFamily: 'monospace',
        textAlign: 'center',
        color,
      }}
    >
      {off ? '--:--:--' : '14:32:' + String(seconds % 60).padStart(2, '0')}
    </div>
  );
}

function Board({ rtc = false, photo = '' }: { rtc?: boolean; photo?: string }) {
  if (photo) {
    return (
      <Img
        src={staticFile(photo)}
        style={{ width: '100%', height: 380, objectFit: 'contain', borderRadius: 24 }}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 600 300"
      width="100%"
      role="img"
      aria-label={rtc ? 'Schéma du module DS3231' : 'Schéma Arduino Uno'}
    >
      <rect
        x="50"
        y="20"
        width="500"
        height="260"
        rx="22"
        fill={rtc ? '#1749a0' : '#087d92'}
        stroke="#65cbd8"
        strokeWidth="3"
      />
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={90 + i * 36}
          y="30"
          width="19"
          height="24"
          rx="3"
          fill="#101820"
          stroke="#94a3b8"
        />
      ))}
      {rtc ? (
        <>
          <circle cx="384" cy="154" r="80" fill="#aebac8" stroke="#edf2f7" strokeWidth="6" />
          <text x="384" y="164" textAnchor="middle" fill="#263648" fontSize="28">
            + PILE
          </text>
          <rect x="100" y="95" width="160" height="95" rx="6" fill="#101820" />
          <text x="180" y="150" textAnchor="middle" fill="#fff" fontSize="24">
            DS3231
          </text>
        </>
      ) : (
        <>
          <rect x="38" y="96" width="95" height="90" rx="6" fill="#cbd5e1" stroke="#64748b" />
          <rect x="240" y="110" width="190" height="68" rx="6" fill="#111827" />
          <text x="335" y="150" textAnchor="middle" fill="#e2e8f0" fontSize="21">
            ATmega328P
          </text>
          <text x="300" y="230" textAnchor="middle" fill="#fff" fontSize="32" fontWeight="bold">
            UNO
          </text>
        </>
      )}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={120 + i * 39} y="249" width="20" height="19" rx="3" fill="#101820" />
      ))}
    </svg>
  );
}

function Scene({
  n,
  title,
  children,
  footer,
}: {
  n: number;
  title: string;
  children: ReactNode;
  footer?: string;
}) {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const shift = interpolate(f, [0, 15], [40, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 35% 35%, #17324b, #0f172a 65%)',
        fontFamily: 'Arial, sans-serif',
        color: '#f1f5f9',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 78,
          width: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 40,
          opacity,
          transform: 'translateY(' + shift + 'px)',
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 800, color: cyan, letterSpacing: 5 }}>
          ALEXTECH ACADEMY / 0{n}
        </div>
        <div style={{ fontSize: 66, lineHeight: 1.08, fontWeight: 900 }}>{title}</div>
        {children}
        {footer && (
          <div style={{ fontSize: 39, lineHeight: 1.3, color: '#cbd5e1', fontWeight: 600 }}>
            {footer}
          </div>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 1560,
          width: 780,
          height: 8,
          borderRadius: 8,
          background: '#334155',
        }}
      >
        <div style={{ width: (n / 7) * 100 + '%', height: 8, borderRadius: 8, background: cyan }} />
      </div>
    </AbsoluteFill>
  );
}

function Hook({ photo }: { photo: string }) {
  const f = useCurrentFrame();
  return (
    <Scene n={1} title="Ton Arduino perd l’heure après une coupure ?" footer="Pourquoi ?">
      <Panel>
        <Board photo={photo} />
        <Clock seconds={10 + Math.floor(f / 30)} />
      </Panel>
    </Scene>
  );
}

function Failure({ photo }: { photo: string }) {
  const f = useCurrentFrame();
  return (
    <Scene
      n={2}
      title="Sans horloge autonome…"
      footer="Une horloge logicielle ne conserve pas l’heure pendant une coupure."
    >
      <Panel>
        <Board photo={photo} />
        <div
          style={{
            textAlign: 'center',
            fontSize: 46,
            fontWeight: 900,
            color: f < 65 ? green : red,
            margin: 24,
          }}
        >
          {f < 65 ? 'ALIMENTÉ' : f < 105 ? '⚡ COUPURE' : 'REDÉMARRAGE'}
        </div>
        {f < 65 ? (
          <Clock seconds={15 + Math.floor(f / 30)} />
        ) : f < 105 ? (
          <Clock seconds={0} off color={red} />
        ) : (
          <div style={{ fontSize: 90, color: red, textAlign: 'center', fontFamily: 'monospace' }}>
            00:00:00
          </div>
        )}
      </Panel>
    </Scene>
  );
}

function Solution({ photo }: { photo: string }) {
  return (
    <Scene n={3} title="Voici le DS3231." footer="RTC : Real-Time Clock — une horloge temps réel.">
      <Panel>
        <Board rtc photo={photo} />
        <div style={{ textAlign: 'center', fontSize: 42, color: cyan, fontWeight: 800 }}>
          DATE + HEURE
        </div>
      </Panel>
    </Scene>
  );
}

function Backup({ photo }: { photo: string }) {
  const f = useCurrentFrame();
  return (
    <Scene
      n={4}
      title="Le secret ? Sa pile de sauvegarde."
      footer="La pile maintient l’horloge, pas l’alimentation de l’Arduino."
    >
      <Panel>
        <Board rtc photo={photo} />
        <Clock seconds={20 + Math.floor(f / 30)} />
        <div style={{ fontSize: 40, fontWeight: 700, color: green, marginTop: 30 }}>
          ✓ Heure conservée
        </div>
        <div style={{ fontSize: 38, marginTop: 16, color: cyan }}>
          ✓ Oscillateur compensé en température
        </div>
      </Panel>
    </Scene>
  );
}

function Wiring() {
  const f = useCurrentFrame();
  const wires = [
    ['5V', 'VCC', red],
    ['GND', 'GND', '#e2e8f0'],
    ['A4', 'SDA', green],
    ['A5', 'SCL', amber],
  ];
  return (
    <Scene n={5} title="Seulement 4 connexions !" footer="Arduino Uno • Bus I²C">
      <Panel>
        <svg viewBox="0 0 650 650" width="100%">
          <rect x="30" y="20" width="590" height="125" rx="18" fill="#087d92" />
          <text x="325" y="80" textAnchor="middle" fill="white" fontSize="35" fontWeight="bold">
            ARDUINO UNO
          </text>
          <rect x="30" y="500" width="590" height="130" rx="18" fill="#1749a0" />
          <text x="325" y="585" textAnchor="middle" fill="white" fontSize="35" fontWeight="bold">
            DS3231
          </text>
          {wires.map(([a, b, c], i) => {
            const x = 110 + i * 143;
            const progress = interpolate(f, [i * 30, i * 30 + 28], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <g key={a}>
                <text x={x} y="128" textAnchor="middle" fontSize="25" fill="white">
                  {a}
                </text>
                <path
                  d={'M ' + x + ' 145 V ' + (145 + 355 * progress)}
                  stroke={c}
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <text x={x} y="540" textAnchor="middle" fontSize="25" fill="white">
                  {b}
                </text>
              </g>
            );
          })}
        </svg>
      </Panel>
    </Scene>
  );
}

function Result() {
  const f = useCurrentFrame();
  return (
    <Scene n={6} title="Après redémarrage ?" footer="L’Arduino relit la bonne heure via I²C.">
      <Panel>
        <div style={{ fontSize: 35, color: '#94a3b8' }}>AVANT</div>
        <Clock seconds={10} />
        <div style={{ fontSize: 52, textAlign: 'center', color: amber, margin: 20 }}>
          ↓ COUPURE ↓
        </div>
        <div style={{ fontSize: 35, color: '#94a3b8' }}>APRÈS</div>
        <Clock seconds={25 + Math.floor(f / 30)} />
      </Panel>
    </Scene>
  );
}

function Offer() {
  return (
    <Scene n={7} title="Fabrique ton compteur intelligent." footer="Lien en bio • ALEXTECH ACADEMY">
      <Panel>
        <div style={{ fontSize: 45, textAlign: 'center', fontWeight: 800 }}>FORMATION PRATIQUE</div>
        <div style={{ fontSize: 220, fontWeight: 900, color: amber, textAlign: 'center' }}>2 €</div>
        <div style={{ color: cyan, fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
          INSCRIS-TOI
        </div>
      </Panel>
    </Scene>
  );
}

export const DS3231Pilot = ({ arduinoPhoto, rtcPhoto }: Props) => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={150}>
      <Hook photo={arduinoPhoto} />
    </Sequence>
    <Sequence from={150} durationInFrames={210}>
      <Failure photo={arduinoPhoto} />
    </Sequence>
    <Sequence from={360} durationInFrames={240}>
      <Solution photo={rtcPhoto} />
    </Sequence>
    <Sequence from={600} durationInFrames={300}>
      <Backup photo={rtcPhoto} />
    </Sequence>
    <Sequence from={900} durationInFrames={240}>
      <Wiring />
    </Sequence>
    <Sequence from={1140} durationInFrames={120}>
      <Result />
    </Sequence>
    <Sequence from={1260} durationInFrames={90}>
      <Offer />
    </Sequence>
  </AbsoluteFill>
);
