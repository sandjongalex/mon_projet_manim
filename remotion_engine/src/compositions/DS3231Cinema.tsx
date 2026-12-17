import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';

type Props = {
  arduinoPhoto: string;
  rtcPhoto: string;
  batteryPhoto: string;
  wiringPhoto: string;
  jumperPhoto: string;
};
const C = { cyan: '#45e4ff', green: '#79ffc1', red: '#ff5269', amber: '#ffd166' };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

function Trace({
  d,
  color,
  on,
  t,
  delay = 0,
}: {
  d: string;
  color: string;
  on: number;
  t: number;
  delay?: number;
}) {
  return (
    <g opacity={on}>
      <path d={d} fill="none" stroke={color} strokeWidth="13" opacity=".12" filter="url(#glow)" />
      <path d={d} fill="none" stroke={color} strokeWidth="2" opacity=".7" />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="20 170"
        strokeDashoffset={-t * 160 - delay}
        filter="url(#glow)"
      />
    </g>
  );
}

function Chip({
  x,
  y,
  w,
  h,
  label,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={(i * w) / 8 + 4} y="-13" width="8" height="18" fill="url(#metal)" />
          <rect x={(i * w) / 8 + 4} y={h - 4} width="8" height="18" fill="url(#metal)" />
        </g>
      ))}
      <rect x="0" y="5" width={w} height={h} rx="7" fill="#050b12" opacity=".7" />
      <rect width={w} height={h} rx="7" fill="url(#chip)" stroke="#495565" />
      <circle cx="12" cy="12" r="4" fill="#717e8b" />
      <text
        x={w / 2}
        y={h / 2 + 6}
        fill="#b8c5d0"
        fontSize="15"
        textAnchor="middle"
        fontFamily="monospace"
      >
        {label}
      </text>
    </g>
  );
}

function Board({
  rtc = false,
  x,
  y,
  scale,
  angle,
  active,
  t,
  photo,
}: {
  rtc?: boolean;
  x: number;
  y: number;
  scale: number;
  angle: number;
  active: number;
  t: number;
  photo: string;
}) {
  const w = rtc ? 390 : 560,
    h = rtc ? 280 : 340;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(${-w / 2} ${-h / 2})`}
    >
      <rect
        x="8"
        y="15"
        width={w}
        height={h}
        rx="22"
        fill="#000"
        opacity=".65"
        filter="url(#shadow)"
      />
      {photo ? (
        <foreignObject width={w} height={h}>
          <Img
            src={staticFile(photo)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 16px 22px #0009)',
            }}
          />
        </foreignObject>
      ) : (
        <g>
          <rect
            y="10"
            width={w}
            height={h}
            rx="19"
            fill="#062c39"
            stroke="#477c8e"
            strokeWidth="2"
          />
          <rect
            width={w}
            height={h}
            rx="18"
            fill={rtc ? 'url(#rtcBoard)' : 'url(#unoBoard)'}
            stroke="#61c0c7"
            strokeWidth="2"
          />
          {[
            [22, 22],
            [w - 22, 22],
            [22, h - 22],
            [w - 22, h - 22],
          ].map(([a, b], i) => (
            <g key={i}>
              <circle cx={a} cy={b} r="9" fill="#c4c3aa" />
              <circle cx={a} cy={b} r="5" fill="#07141b" />
            </g>
          ))}
          {Array.from({ length: rtc ? 9 : 14 }, (_, i) => (
            <g key={i}>
              <path
                d={`M ${42 + i * 25} 35 V ${68 + (i % 3) * 15} H ${w / 2 + (i % 4) * 20} V ${h - 54}`}
                fill="none"
                stroke="#73c3a6"
                strokeWidth="1.3"
                opacity=".28"
              />
              <circle cx={42 + i * 25} cy="35" r="5" fill="#d6bf80" />
              <circle cx={42 + i * 25} cy="35" r="2.8" fill="#0a1622" />
            </g>
          ))}
          {rtc ? (
            <>
              <Chip x={44} y={87} w={155} h={76} label="DS3231" />
              <circle cx="287" cy="145" r="77" fill="#09131d" stroke="#526777" strokeWidth="8" />
              <circle
                cx="287"
                cy="145"
                r="66"
                fill="url(#metal)"
                stroke="#f2f6fa"
                strokeWidth="2"
              />
              <text
                x="287"
                y="145"
                fill="#45515b"
                fontWeight="bold"
                fontSize="37"
                textAnchor="middle"
              >
                +
              </text>
              <text x="287" y="172" fontSize="15" textAnchor="middle" fill="#374151">
                BACKUP
              </text>
              <Trace
                d="M 220 145 H 198 M 120 174 V 220 H 287 V 213"
                color={C.green}
                on={active}
                t={t}
              />
            </>
          ) : (
            <>
              <rect
                x="-8"
                y="75"
                width="104"
                height="100"
                rx="5"
                fill="url(#metal)"
                stroke="#cbd5e1"
              />
              <rect x="-8" y="224" width="76" height="65" rx="5" fill="#1c2430" />
              <Chip x={216} y={112} w={219} h={75} label="ATmega328P" />
              <rect x="95" y="192" width="80" height="20" rx="8" fill="url(#metal)" />
              <text
                x="280"
                y="263"
                fill="#e3f6f5"
                fontSize="40"
                textAnchor="middle"
                fontWeight="bold"
              >
                UNO
              </text>
              <Trace
                d="M 90 130 H 175 V 149 H 215 M 325 187 V 226 H 470 V 50"
                color={C.cyan}
                on={active}
                t={t}
              />
            </>
          )}
          {Array.from({ length: rtc ? 6 : 10 }, (_, i) => (
            <g key={i}>
              <rect x={46 + i * 30} y={h - 35} width="23" height="23" rx="3" fill="#111b24" />
              <rect x={52 + i * 30} y={h - 29} width="11" height="11" fill="#c9ae72" />
            </g>
          ))}
        </g>
      )}
      <circle
        cx={w - 48}
        cy="58"
        r="8"
        fill={active > 0.1 ? C.green : '#283543'}
        opacity={Math.max(0.3, active)}
        filter={active > 0.1 ? 'url(#glow)' : undefined}
      />
    </g>
  );
}

function Clock({
  x,
  y,
  value,
  opacity = 1,
  color = C.green,
  scale = 1,
}: {
  x: number;
  y: number;
  value: string;
  opacity?: number;
  color?: string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <text y="-58" textAnchor="middle" fill="#8ca8b9" fontSize="25" letterSpacing="5">
        HEURE SYSTÈME
      </text>
      <text
        y="12"
        textAnchor="middle"
        fontFamily="monospace"
        fontWeight="700"
        fontSize="83"
        fill={color}
        filter="url(#softGlow)"
      >
        {value}
      </text>
      <path d="M -225 38 H 225" stroke={color} strokeWidth="2" opacity=".6" />
    </g>
  );
}

function KineticHeadline({ value, progress }: { value: string; progress: number }) {
  let wordIndex = 0;
  return (
    <div
      style={{
        fontSize: 72,
        fontWeight: 900,
        lineHeight: 1.06,
        textShadow: '0 5px 30px #000',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      {value.split('\n').map((line, lineIndex) => (
        <div
          key={lineIndex}
          style={{ display: 'flex', flexWrap: 'wrap', columnGap: 18, rowGap: 2 }}
        >
          {line.split(' ').map((word) => {
            const index = wordIndex++;
            const p = smooth((progress - index * 0.075) / 0.62);
            return (
              <span
                key={index}
                style={{
                  display: 'inline-block',
                  opacity: p,
                  transform:
                    'perspective(700px) translate3d(0,' +
                    (1 - p) * 54 +
                    'px,0) rotateX(' +
                    (1 - p) * -24 +
                    'deg) scale(' +
                    (0.94 + p * 0.06) +
                    ')',
                  transformOrigin: '50% 100%',
                  filter: 'blur(' + (1 - p) * 5 + 'px)',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
      <div
        style={{
          width: smooth(progress / 0.72) * 230 + 'px',
          height: 5,
          marginTop: 18,
          borderRadius: 9,
          background: C.cyan,
          boxShadow: '0 0 22px ' + C.cyan,
        }}
      />
    </div>
  );
}

export function DS3231Cinema({
  arduinoPhoto,
  rtcPhoto,
  batteryPhoto,
  wiringPhoto,
  jumperPhoto,
}: Props) {
  const t = useCurrentFrame() / 30;
  const scene = t < 5 ? 0 : t < 12 ? 1 : t < 20 ? 2 : t < 30 ? 3 : t < 38 ? 4 : t < 42 ? 5 : 6;
  const starts = [0, 5, 12, 20, 30, 38, 42];
  const titles = [
    'Une coupure.\nEt ton Arduino ?',
    'L’heure disparaît.',
    'Voici le DS3231.',
    'La pile prend le relais.',
    '4 fils.\nUn bus I²C.',
    'L’heure est toujours là.',
    'Construis ton\ncompteur intelligent.',
  ];
  const subs = [
    'Sans horloge autonome, le temps se perd.',
    'Au redémarrage, le programme repart de zéro.',
    'RTC • Horloge temps réel',
    'Le DS3231 continue de compter, même sans 5 V.',
    'SDA → A4   •   SCL → A5',
    'Le microcontrôleur relit la date et l’heure.',
    'Formation pratique • Lien en bio',
  ];
  const local = t - starts[scene],
    enter = ramp(local, 0, 0.38);
  const power = 1 - ramp(t, 7.1, 7.35) + ramp(t, 9.3, 9.55);
  const intro = ramp(t, 11.3, 13.4),
    split = ramp(t, 28.7, 31),
    close = ramp(t, 38, 39);
  const cam = 1 + 0.045 * Math.sin(t * 0.45) + 0.12 * ramp(t, 0, 4) - 0.12 * ramp(t, 5, 6);
  const boardX = mix(475, 305, split),
    boardY = mix(935, 810, split);
  const rtcX = mix(475, 658, split),
    rtcY = mix(935, 1110, split);
  const clock = `14:32:${String(10 + Math.floor(t)).padStart(2, '0')}`;
  const flash = Math.max(0, 1 - Math.abs(t - 7.25) * 7);
  const rtcVisual = t >= 20 && t < 30 ? batteryPhoto : t >= 30 && t < 38 ? wiringPhoto : rtcPhoto;
  return (
    <AbsoluteFill
      style={{
        background: '#070e1c',
        fontFamily: 'Arial, sans-serif',
        color: '#eef8ff',
        overflow: 'hidden',
      }}
    >
      <svg viewBox="0 0 1080 1920" width="1080" height="1920">
        <defs>
          <radialGradient id="bg">
            <stop stopColor="#173950" />
            <stop offset="1" stopColor="#060b15" />
          </radialGradient>
          <linearGradient id="unoBoard" x2="1" y2="1">
            <stop stopColor="#168b9c" />
            <stop offset="1" stopColor="#06475d" />
          </linearGradient>
          <linearGradient id="rtcBoard" x2="1" y2="1">
            <stop stopColor="#275ba4" />
            <stop offset="1" stopColor="#142b68" />
          </linearGradient>
          <linearGradient id="metal" x2="1" y2="1">
            <stop stopColor="#657788" />
            <stop offset=".38" stopColor="#e0e8ef" />
            <stop offset=".64" stopColor="#8d9fac" />
            <stop offset="1" stopColor="#d0d9df" />
          </linearGradient>
          <linearGradient id="chip" x2="0" y2="1">
            <stop stopColor="#343e4b" />
            <stop offset="1" stopColor="#10151e" />
          </linearGradient>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softGlow" x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" fill="none" stroke="#6cbacb" strokeWidth="1" opacity=".11" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#bg)" />
        <g transform={`translate(0 ${(t * 10) % 80})`}>
          <rect y="-80" width="1080" height="2080" fill="url(#grid)" />
        </g>
        {Array.from({ length: 32 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 137 + 70) % 1080}
            cy={
              ((i * 223 - t * (9 + (i % 4))) % 1920) +
              ((i * 223 - t * (9 + (i % 4))) % 1920 < 0 ? 1920 : 0)
            }
            r={1 + (i % 3)}
            fill={C.cyan}
            opacity={0.12 + 0.1 * Math.sin(t + i)}
          />
        ))}
        <g
          opacity={1 - ramp(t, 41.4, 42.1)}
          transform={`translate(475 960) scale(${cam}) translate(-475 -960)`}
        >
          <g opacity={1 - intro + split * (1 - close * 0.15)}>
            <Board
              x={boardX}
              y={boardY}
              scale={mix(1.28, 0.68, split)}
              angle={mix(-9 + 3 * Math.sin(t), -6, split)}
              active={t < 12 ? power : 1}
              t={t}
              photo={arduinoPhoto}
            />
          </g>
          <g opacity={intro}>
            <Board
              rtc
              x={rtcX}
              y={rtcY}
              scale={mix(1.75, 0.78, split)}
              angle={mix(7 + 3 * Math.sin(t * 0.6), -6, split)}
              active={1}
              t={t}
              photo={rtcVisual}
            />
          </g>
          {t < 12 && (
            <g opacity={power}>
              <Trace d="M 475 675 V 600 H 200" color={C.cyan} on={1} t={t} />
            </g>
          )}
          {t < 12 && (
            <Clock
              x={475}
              y={1260}
              value={t < 7.2 ? clock : t < 9.3 ? '--:--:--' : '00:00:00'}
              color={t < 7.2 ? C.green : C.red}
              opacity={1}
            />
          )}
          {t >= 20 && t < 30 && (
            <g>
              <circle
                cx="640"
                cy="925"
                r={100 + 20 * Math.sin(t * 3)}
                stroke={C.green}
                strokeWidth="3"
                fill="none"
                opacity=".45"
              />
              <Trace d="M 650 945 Q 590 810 340 900" color={C.green} on={0.9} t={t} />
              <Clock x={475} y={1300} value={clock} />
              <text x="475" y="1370" fill={C.green} textAnchor="middle" fontSize="30">
                ALIMENTATION DE SECOURS ACTIVE
              </text>
            </g>
          )}
          {t >= 30 && t < 38 && (
            <foreignObject x="650" y="1080" width="250" height="165" opacity={ramp(t, 31, 31.5)}>
              <Img
                src={staticFile(jumperPhoto)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 18,
                  border: '2px solid #45e4ff',
                  filter: 'drop-shadow(0 12px 24px #000b)',
                }}
              />
            </foreignObject>
          )}
          {t >= 30 &&
            t < 38 &&
            ['5V → VCC', 'GND → GND', 'A4 → SDA', 'A5 → SCL'].map((label, i) => {
              const color = [C.red, '#dce8ef', C.green, C.amber][i];
              const p = ramp(t, 30.6 + i * 0.85, 31.4 + i * 0.85);
              const d = `M ${220 + i * 55} 925 C ${220 + i * 55} ${1010 + i * 14}, ${570 + i * 55} ${940 - i * 18}, ${570 + i * 55} 1020`;
              return (
                <g key={label} opacity={p}>
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth="8"
                    strokeLinecap="round"
                    pathLength="1"
                    strokeDasharray={`${p} 1`}
                  />
                  <Trace d={d} color={color} on={p * 0.8} t={t} delay={i * 30} />
                  <text
                    x={185 + (i % 2) * 350}
                    y={1370 + Math.floor(i / 2) * 55}
                    fill={color}
                    fontSize="34"
                    fontWeight="bold"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          {t >= 38 && <Clock x={475} y={1370} value={clock} color={C.green} />}
        </g>
        <rect width="1080" height="1920" fill={C.red} opacity={flash * 0.16} />
        {t >= 42 && (
          <g opacity={ramp(t, 42, 42.4)}>
            <circle
              cx="475"
              cy="995"
              r="310"
              fill="none"
              stroke={C.cyan}
              strokeWidth="2"
              opacity=".25"
            />
            <circle
              cx="475"
              cy="995"
              r="270"
              fill="none"
              stroke={C.cyan}
              strokeWidth="1"
              strokeDasharray="5 16"
              transform={`rotate(${t * 20} 475 995)`}
            />
            <text
              x="475"
              y="1060"
              fontSize="150"
              textAnchor="middle"
              fontWeight="900"
              fill={C.amber}
            >
              ALEXTECH
            </text>
            <text
              x="475"
              y="1160"
              fontSize="42"
              textAnchor="middle"
              fill={C.cyan}
              fontWeight="bold"
            >
              ABONNE-TOI
            </text>
          </g>
        )}
      </svg>
      <Sequence from={900} durationInFrames={240}>
        <OffthreadVideo
          src={staticFile('manim/ds3231-wiring.mp4')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
        />
      </Sequence>
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 235,
          width: 800,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 30}px)`,
        }}
      >
        <div
          style={{
            fontSize: 27,
            color: C.cyan,
            letterSpacing: 4,
            fontWeight: 800,
            marginBottom: 34,
          }}
        >
          ALEXTECH / ÉLECTRONIQUE
        </div>
        <KineticHeadline value={titles[scene]} progress={enter} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 1515,
          width: 790,
          fontSize: 38,
          lineHeight: 1.25,
          fontWeight: 600,
          color: '#d0e1ec',
          opacity: enter,
          transform: 'translate3d(0,' + (1 - enter) * 24 + 'px,0)',
          filter: 'blur(' + (1 - enter) * 4 + 'px)',
        }}
      >
        {subs[scene]}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 1645,
          width: 790,
          height: 4,
          background: '#263a4c',
        }}
      >
        <div style={{ width: `${(t / 45) * 100}%`, height: 4, background: C.cyan }} />
      </div>
    </AbsoluteFill>
  );
}
