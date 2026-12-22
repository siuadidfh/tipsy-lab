import React, { useId } from 'react';

const tau = Math.PI * 2;
const seq = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));

// The bowl, rim, stem and ice all share a 440 × 440 coordinate system.
const shapes = {
  rocks: {
    y: 165,
    bottom: 350,
    r: 110,
    path: 'M110 165 L123 344 Q125 365 142 367 Q220 382 298 367 Q315 365 317 344 L330 165',
  },
  cup: {
    y: 122, bottom: 354, r: 91,
    path: 'M129 122 L150 352 Q152 366 165 368 Q220 380 275 368 Q288 366 290 352 L311 122',
  },
  tall: {
    y: 110,
    bottom: 354,
    r: 75,
    path: 'M145 110 L151 352 Q152 366 165 368 Q220 380 275 368 Q288 366 289 352 L295 110',
  },
  wine: {
    y: 118,
    bottom: 267,
    r: 90,
    path: 'M130 118 C108 213 127 262 220 273 C313 262 332 213 310 118',
    stem: true,
  },
  martini: { y: 130, bottom: 263, r: 136, path: 'M84 130 L209 263 Q220 275 231 263 L356 130', stem: true },
  margarita: {
    y: 131,
    bottom: 264,
    r: 137,
    path: 'M83 131 Q93 184 141 194 C194 206 148 258 220 269 C292 258 246 206 299 194 Q347 184 357 131',
    stem: true,
  },
  mixing: {
    y: 120,
    bottom: 350,
    r: 98,
    path: 'M122 120 L128 342 Q130 364 148 366 Q220 382 292 366 Q310 364 312 342 L318 120',
  },
  shaker: {
    y: 114,
    bottom: 357,
    r: 89,
    path: 'M131 114 L154 349 Q155 363 168 366 Q220 377 272 366 Q285 363 286 349 L309 114',
  },
};
const styles = { 冰杯: 'cup', 马天尼杯: 'martini', 玛格丽特杯: 'margarita', 葡萄酒杯: 'wine', 柯林杯: 'tall', 高球杯: 'tall' };

function Materials({ id, shape, color, surface, sunrise }) {
  return (
    <defs>
      <clipPath id={id + 'glass'}>
        <path d={shape.path + 'Z'} />
      </clipPath>
      <clipPath id={id + 'below'}>
        <rect x="60" y={surface} width="320" height="350" />
      </clipPath>
      <linearGradient id={id + 'shine'}>
        {['#f1fbff66', '#bddeff1c', '#ffffff50', '#fcfeff17', '#a2cbff08', '#05175022', '#d0eaff38', '#ffffff83'].map(
          (stopColor, i) => (
            <stop key={i} stopColor={stopColor} offset={[0, 0.05, 0.1, 0.17, 0.47, 0.8, 0.94, 1][i]} />
          ),
        )}
      </linearGradient>
      <linearGradient id={id + 'steel'}>
        {['#617695', '#e2eaff', '#8f9dbc', '#f9fdff', '#b0c2df', '#5e6e8c', '#344779', '#dde7ff', '#8193bc'].map(
          (stopColor, i) => (
            <stop key={i} stopColor={stopColor} offset={[0, 0.07, 0.15, 0.23, 0.36, 0.62, 0.8, 0.92, 1][i]} />
          ),
        )}
      </linearGradient>
      <linearGradient id={id + 'drink'} x1="0" y1="0" x2="0.15" y2="1">
        <stop stopColor={color} stopOpacity=".98" />
        <stop offset=".62" stopColor={color} stopOpacity=".89" />
        <stop offset="1" stopColor={sunrise ? "#bb132d" : color} stopOpacity={sunrise ? .98 : .72} />
      </linearGradient>
      <radialGradient id={id + 'shade'}>
        <stop stopColor="#071442" stopOpacity=".55" />
        <stop offset="1" stopColor="#071442" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function IceCube({ scale, turn, x, y, fresh, hint }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={hint ? 0.87 : 1}>
      <g className={fresh ? 'ice-drop' : undefined} stroke="#f2fdff" strokeLinejoin="round">
        <path
          d="M-28 -17 Q-30 -22 -23 -24 L7 -30 Q13 -31 17 -26 L29 -16 Q32 -13 31 -7 L27 19 Q26 24 20 25 L-10 30 Q-16 31 -19 26 L-29 13Z"
          fill="#c8eaff"
          fillOpacity=".37"
          strokeWidth="1.35"
        />
        <path d="M-28 -20 L-13 -8 L29 -14 L12 -29Z" fill="#f3fcff" fillOpacity=".55" strokeWidth="1.1" />
        <path d="M-28 -20 L-13 -8 L-15 29 L-29 13Z" fill="#edfaff" fillOpacity=".28" strokeWidth="1" />
        <path d="M-8 10 L6 -1 L17 0 L22 -8 L19 11 L-5 24Z" fill="#ddf9ff" opacity=".38" stroke="none" />
        <path
          d="M-9 18 L-8 -3 L6 -5 M21 9 L20 17 L10 19 M-21 -19 L4 -24"
          strokeWidth="1.6"
          opacity=".8"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M-5 -9 L2 0 L-2 9 M2 0 L11 3" fill="none" opacity=".62" strokeWidth=".8" />
        <circle cx="9" cy="10" r="1.5" fill="none" />
        <circle cx="13" cy="6" r=".7" />
      </g>
    </g>
  );
}

const stacks = {
  cup: [[197, 318, 1], [245, 276, 1], [193, 240, 1.02], [246, 200, 1], [200, 163, 0.94]],
  tall: [
    [194, 317, 1.04],
    [251, 285, 1.01],
    [188, 241, 0.99],
    [249, 204, 1.05],
    [194, 161, 1.06],
  ],
  wine: [
    [222, 228, 0.88],
    [274, 196, 0.87],
    [168, 196, 0.97],
    [212, 159, 0.92],
    [266, 142, 0.76],
  ],
  martini: [
    [219, 213, 0.86],
    [180, 166, 1.05],
    [254, 165, 1.1],
  ],
  mixing: [
    [180, 303, 1.16],
    [255, 275, 1.27],
    [184, 221, 1.2],
    [253, 183, 1.19],
  ],
  shaker: [
    [194, 314, 0.97],
    [252, 281, 1.08],
    [197, 239, 1.04],
  ],
  rocks: [
    [177, 300, 1.28],
    [254, 287, 1.32],
    [209, 225, 1.14],
  ],
};

function Ice({ scene, style, angle, fresh, shift }) {
  const { ice, iceVariant } = scene;
  const crushed = iceVariant === 'crushed';
  const pieces = crushed ? 10 : 1;
  return (
    <g className="ice-cubes">
      {seq(ice * pieces, (i) => {
        let [x, y, size] = stacks[style]?.[i] || [220, 292, 1];
        if (iceVariant === 'large') [x, y, size] = [221, 280, 2.12];
        if (crushed) {
          x = 169 + (i % 4) * 34 + 4 * Math.cos(i);
          y = 337 - Math.floor(i / 4) * 28 + 6 * Math.sin(i * 2);
          size = 0.38 + 0.17 * Math.abs(Math.sin(i * 7));
        }
        const tilt = crushed ? i * 47 : ([9, -16, -8, 23, 11][i] ?? 0);
        return (
          <IceCube
            key={i}
            turn={tilt + Math.sin(angle) * 12 + shift * 0.1}
            scale={size}
            fresh={fresh && i >= (ice - 1) * pieces}
            x={x + (Math.cos(angle) - 1) * (x - 220) + Math.sin(angle) * 13 - shift * 0.21}
            y={
              y -
              Math.min(1, scene.ml / scene.total) * (style === 'wine' ? 6 : 16) +
              Math.sin(angle) * (x - 220) * 0.19
            }
          />
        );
      })}
    </g>
  );
}

function Leaf({ x = 0, y = 0, turn, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path d="M0 0 C-22 -11 -17 -31 0 -45 C18 -32 22 -9 0 0Z" fill="#72c655" stroke="#d5ef9f" strokeWidth="1.2" />
      <path d="M0 0 L0 -44 Q-29 -19 0 0" fill="#1e935e" />
      <path
        d="M0 3 V-39 M-10 -27 L0 -18 L10 -26 M-10 -16 L0 -8 L10 -15"
        fill="none"
        stroke="#d6fcb7"
        strokeWidth="1.1"
      />
    </g>
  );
}

export function Garnish({ drinkId }) {
  switch (drinkId) {
    case 'negroni':
    case 'old-fashioned':
      return (
        <g transform="rotate(-18)">
          <path
            d="M-42 6Q-37 -14 -11 -14 Q19 -13 13 4 Q5 18 -5 6 Q-2 -8 20 -6 Q39 -4 43 -19"
            fill="none"
            stroke="#ffb128"
            strokeWidth="13"
            strokeLinecap="square"
          />
          <path
            d="M-45 1 Q-36 -20 -10 -19 Q13 -19 17 -5 M-7 4 Q-3 -12 17 -11 Q31 -8 37 -22"
            fill="none"
            stroke="#ffebaf"
            strokeWidth="3.5"
          />
        </g>
      );
    case 'espresso-martini':
      return (
        <g>
          {[
            [0, -6, 8],
            [-15, 4, -23],
            [15, 4, 27],
          ].map(([x, y, turn]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <ellipse rx="9" ry="6" fill="#442212" stroke="#ae7541" />
              <path d="M-7 1 Q-4 -2 0 0 T7 -1" fill="none" stroke="#c78a58" strokeWidth="1.3" />
            </g>
          ))}
        </g>
      );
    case 'mojito':
      return (
        <g>
          <path d="M3 33 Q3 -4 -5 -21" fill="none" stroke="#a5e76f" strokeWidth="3" />
          <Leaf turn={-54} scale={1.03} />
          <Leaf turn={-12} scale={1.29} />
          <Leaf turn={48} scale={1.1} />
          <Leaf turn={88} scale={0.88} />
        </g>
      );
    case 'dry-martini':
      return (
        <g transform="rotate(43)">
          <path d="M0 -95 V30" stroke="#ebdda6" strokeWidth="3" />
          <ellipse rx="19" ry="15" fill="#a2be47" stroke="#def29a" strokeWidth="1.5" />
          <ellipse cx="-8" cy="2" rx="7" ry="8" fill="#566322" />
          <ellipse cx="-8" cy="2" rx="5" ry="6" fill="#ca441c" />
          <path d="M-6 -9 Q3 -14 9 -8" stroke="#d7f586" strokeWidth="2" fill="none" />
        </g>
      );
    default: {
      const orange = ['aperol-spritz', 'garibaldi', 'tequila-sunrise'].includes(drinkId);
      const lemon = ['whisky-highball', 'john-collins'].includes(drinkId);
      return (
        <g transform={orange ? 'rotate(15)' : 'rotate(-37)'}>
          <path
            d={orange ? 'M-39 0 A39 39 0 1 1 39 0 A39 39 0 1 1 -39 0' : 'M-41 0 A41 41 0 0 1 41 0 Z'}
            fill="#fff1ba"
            stroke={orange ? '#fb7318' : lemon ? '#f4bd2b' : '#7cc42a'}
            strokeWidth="5"
          />
          {seq(orange ? 12 : 6, (i) => (
            <path
              key={i}
              d="M-34 -1 Q-33 -9 -30 -16 L-3 -1Z"
              transform={`rotate(${i * 30})`}
              fill={orange ? '#ff9615' : lemon ? '#ffe76f' : '#bbe84f'}
              opacity={i % 2 ? 0.78 : 1}
            />
          ))}
        </g>
      );
    }
  }
}

function BarSpoon({ shape, angle, lift }) {
  const dx = Math.cos(angle) * (shape.r - 34);
  const dy = Math.sin(angle) * 10;
  const length = shape.bottom - 83;
  return (
    <g
      className="bar-spoon"
      transform={`translate(${220 + dx} ${shape.bottom + dy - 26 - lift * 49}) rotate(${dx * 0.16})`}
    >
      <path d={`M0 0 V-${length}`} stroke="#bec5d9" strokeWidth="6" strokeLinecap="round" />
      <path d={`M0 0 V-${length}`} stroke="white" strokeWidth="3.5" strokeLinecap="round" />
      <path d={`M0 -45 V-${length - 29}`} stroke="#879bc6" strokeWidth="5" strokeDasharray="2 6" />
      <ellipse cx="0" cy="-1" rx="10" ry="18" fill="#ccd6eb" stroke="white" strokeWidth="1.5" />
      <ellipse cy={-length} rx="5" ry="8" fill="#f6f8ff" />
    </g>
  );
}

function PourTool({ action, id, rim, active, value, force, color, surface, sceneHasBigIce }) {
  const strain = action.kind === 'strain';
  const soda = action.bottled || action.kind === 'fizz';
  const steel = `url(#${id}steel)`;
  const rotation = active ? 78 + 12 * force : strain ? 53 : soda ? 41 : 51;
  const y = strain ? 65 : Math.max(75, rim - 55);
  const x = strain ? 222 : soda ? 176 : 193;
  const source = action.source === 'mixing' ? 'mixing' : 'shaker';
  const endX = soda ? 164 : sceneHasBigIce ? 152 : 217;
  return (
    <g>
      <g className="pour-tool" style={{ transform: `translate(${x}px,${y}px) rotate(${rotation}deg)` }}>
        {strain ? (
          <>
            <path
              data-source={source}
              d="M-52 0 L-45 123 Q-24 130 -7 123 L0 0 Z"
              fill={source === 'shaker' ? steel : '#bedcff47'}
              stroke="#f3f8ff"
              strokeWidth="1.7"
            />
            <path d="M-48 4L-43 120L-9 120L-4 4Z" fill={color} opacity={0.52 * (1 - value)} />
            <path d="M-50 2 H-2 M-43 108 H-10 M-38 19 v72" stroke="white" opacity=".65" strokeWidth="2" />
            <path d="M-55 -2h58" stroke="#e0ecff" strokeWidth="6" strokeDasharray="2 2" />
          </>
        ) : soda ? (
          <>
            <path
              d="M-21 0 H0 V36 Q2 48 16 54 V122 Q-10 132 -37 122 V54 Q-23 48 -21 36Z"
              fill="#c3ecff66"
              stroke="#fff"
              strokeWidth="1.5"
            />
            <path d="M-35 71H14V103H-35Z" fill="#fff" opacity=".8" />
            <path d="M-24 2H3 M-31 59 V111" stroke="#f1ffff" strokeWidth="4" />
            <circle cx="-10" cy="86" r="6" fill="#3558e5" />
          </>
        ) : (
          <>
            <path d="M-66 0 H0 L-23 63 L-8 99 H-58 L-43 63Z" stroke="#f6fbff" strokeWidth="1.6" fill={steel} />
            <path d="M-48 63H-18M-58 98H-8M-65 1H0" stroke="#eff7ff" strokeWidth="3" />
            <path d="M-43 15H-25 M-39 25H-27 M-39 35H-27" stroke="#405886" strokeWidth="1.5" />
            <ellipse cx="-33" rx="32" ry="4" fill={color} stroke="#f1f7ff" strokeWidth="1.5" />
          </>
        )}
      </g>
      {active && (
        <g className="liquid-stream" fill="none" strokeLinecap="round">
          <path d={`M${x} ${y} Q${endX} ${y + 8} ${endX} ${surface}`} stroke={color} strokeWidth={3 + force * 4} />
          <path
            d={`M${x} ${y} Q${endX} ${y + 8} ${endX} ${surface}`}
            stroke="white"
            opacity=".7"
            strokeWidth="1.8"
            strokeDasharray="18 12"
          />
          <ellipse cx={endX} cy={surface} rx="21" ry="5" stroke="#fff" strokeWidth="2" className="contact-ripple" />
        </g>
      )}
      {strain && action.source !== 'mixing' && (
        <g transform="translate(217 95)" stroke="#e9f1ff" fill="none">
          <path d="M-36 0Q0 50 36 0Z" fill="#cce0ff66" strokeWidth="2" />
          <ellipse rx="37" ry="5" strokeWidth="2" />
          <path d="M36 0l77 -8" strokeWidth="5" strokeLinecap="round" />
          {seq(9, (i) => (
            <path key={i} d={`M${(i - 4) * 7} 2l${(4 - i) * 4} ${i < 2 || i > 6 ? 13 : 20}`} />
          ))}
        </g>
      )}
    </g>
  );
}

function Liquid({ scene, shape, surface, id, shift }) {
  return (
    <g>
      <g transform={`rotate(${-shift * 0.21} 220 ${surface})`}>
        <rect x="60" y={surface} width="320" height="330" fill={`url(#${id}drink)`} />
        <ellipse
          cx="220"
          cy={surface}
          rx={shape.r - 4}
          ry="10"
          fill={scene.color}
          stroke="#fff"
          strokeOpacity=".48"
          strokeWidth="1.6"
        />
        <ellipse cx="220" cy={surface - 1} rx={shape.r * 0.83} ry="6" fill="white" opacity=".15" />
      </g>
      {scene.fizz && (
        <g className="fizz-bubbles" clipPath={`url(#${id}below)`} fill="none" stroke="#fff">
          {seq(34, (i) => (
            <circle
              key={i}
              cx={220 + Math.sin(i * 27) * shape.r * 0.88}
              cy={surface + (shape.bottom - surface) * (((i * 67) % 34) / 34)}
              r={1 + (i % 7) / 3}
              style={{ animationDelay: `-${i * 0.13}s`, animationDuration: `${1.1 + (i % 4) * 0.4}s` }}
            />
          ))}
        </g>
      )}
      {scene.foam && (
        <g className="drink-foam">
          <rect x="68" y={surface - 4} width="304" height="16" fill="#f3dbad" />
          <ellipse cx="220" cy={surface - 4} rx={shape.r} ry="11" fill="#fff3d9" />
          {seq(35, (i) => (
            <circle
              key={i}
              cx={220 + Math.cos(i * 13) * shape.r}
              cy={surface + 4 + (i % 8)}
              r={0.8 + (i % 4) * 0.5}
              fill="#fff9eb"
              opacity=".78"
            />
          ))}
        </g>
      )}
    </g>
  );
}

function Rim({ scene, shape: { y, r }, style }) {
  return (
    <g>
      <ellipse
        cx="220"
        cy={y}
        rx={r}
        ry="15"
        stroke="#fff"
        strokeOpacity=".88"
        strokeWidth="2.3"
        fill="#e3f8ff"
        fillOpacity=".045"
      />
      <path
        d={`M${225 - r} ${y - 5} Q${223 - r + 15} ${y - 12} 197 ${y - 14}`}
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {style === 'mixing' && (
        <path d="M133 113 L95 115 Q128 133 127 157" stroke="#eef5ff" strokeWidth="2" fill="#def1ff4c" />
      )}
      {scene.rim > 0 && (
        <g className="salt-rim-visual">
          <ellipse
            cx="220"
            cy={y}
            rx={r}
            ry="15"
            fill="none"
            stroke="#e8e9f3"
            strokeWidth="6"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - scene.rim}
          />
          {seq(Math.round(146 * scene.rim), (i) => {
            const rad = (i * tau) / 146;
            return (
              <circle
                key={i}
                cx={220 + Math.cos(rad) * r}
                cy={y + Math.sin(rad) * 15 + Math.sin(i * 45) * 3.5}
                r={1.6 + (i % 3) * 0.8}
                fill="white"
              />
            );
          })}
        </g>
      )}
    </g>
  );
}

function Extra({ recipe, scene, action, value, surface, shape, done }) {
  const { y, r } = shape;
  const coffee = recipe.id === 'espresso-martini';
  const olive = recipe.id === 'dry-martini';
  const top = ['negroni', 'old-fashioned', 'aperol-spritz', 'garibaldi', 'tequila-sunrise'].includes(recipe.id);
  const garnishX = coffee || olive ? 220 : top ? 259 : 220 + r * 0.8;
  const garnishY = coffee ? surface - 4 : olive ? surface + 18 : top ? surface - 8 : y - 7;
  return (
    <>
      {action?.kind === 'mint' && !value && (
        <g transform="translate(220 70)">
          <Leaf turn={-70} />
          <Leaf turn={10} />
          <Leaf turn={67} />
        </g>
      )}
      {action?.kind === 'muddle' && (
        <g>
          <g transform={`translate(220 345) scale(${1 - value * 0.14})`} fill="#ffedca" stroke="#fff">
            <rect x="-21" y="-33" width="40" height="33" rx="4" />
            <path d="M-21 -33 L-9 -41 H29 L19 -33Z M19 -33 L29 -41 V-10 L19 0Z" fill="#e9b184" />
            <path d="M-8 -37L6 -37L3 -20L-4 -26Z" stroke="none" fill="#a1481e" />
          </g>
          <g transform="rotate(12 220 305)" fill="#cf8858" stroke="#ffdfab" strokeWidth="2">
            <g key={value} className={value ? 'sugar-press' : undefined}>
              <path d="M202 300 L212 229 L204 70 Q204 55 220 55 Q236 55 236 70 L228 229 L238 300Z" />
              <path d="M214 68 L218 242 M203 290 H237" fill="none" opacity=".62" strokeWidth="4" />
            </g>
          </g>
        </g>
      )}
      {action?.kind === 'express' && (
        <g transform={`translate(220 98) scale(${done ? 0.74 : 1.24} 1)`}>
          <Garnish drinkId={recipe.id} />
          {done && (
            <g className="zest-spray" fill="#fff0b0">
              {seq(17, (i) => (
                <circle key={i} r={1.4 + (i % 3)} cx={Math.sin(i * 51) * 79} cy={25 + ((i * 29) % 100)} />
              ))}
            </g>
          )}
        </g>
      )}
      {action?.kind === 'drops' && !done && (
        <g transform="translate(220 111) rotate(25)">
          <path d="M-13 -62 H13V-14L6 0H-6L-13 -14Z" fill="#713710" stroke="#ffead8" strokeWidth="2" />
          <path d="M-10 -14H10 M-11 -52 H11V-25H-11Z" stroke="#fdf9ee" fill="#efe3be" strokeWidth="2" />
          <path d="M0 5 Q-10 20 0 20 Q10 20 0 5" fill="#ff8b37" />
        </g>
      )}
      {seq(scene.drops, (i) => (
        <g key={i} transform={`translate(${201 + i * 37} ${surface - 5})`}>
          <path className="ice-drop" d="M-9 -3 Q-5 -10 0 -3 Q7 -10 10 -3 Q11 2 0 6 Q-10 3 -9 -3" fill="#ac410e" />
        </g>
      ))}
      {scene.garnish && (
        <g transform={`translate(${garnishX} ${garnishY})`}>
          <g className="garnish-in">
            <Garnish drinkId={recipe.id} />
          </g>
        </g>
      )}
    </>
  );
}

export default function BarScene({
  recipe,
  scene,
  action,
  value = 0,
  active,
  force = 1,
  shift = 0,
  orbit = 0,
  done,
}) {
  const id = 'bar' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const style = scene.vessel === 'glass' ? styles[recipe.glass] || 'rocks' : scene.vessel;
  const shape = shapes[style];
  const { path, y, r, bottom, stem } = shape;
  const kind = action?.kind;
  const fraction = scene.total ? scene.ml / scene.total : 0;
  const displacement = scene.ice
    ? Math.min(1, scene.ice / (scene.iceVariant === 'large' ? 1 : scene.iceVariant === 'crushed' ? 3 : 5))
    : 0;
  const fill =
    style === 'shaker'
      ? scene.ml / 350 + displacement * 0.19
      : style === 'mixing'
        ? scene.ml / 310 + displacement * 0.5
        : stem && style !== 'wine'
          ? Math.cbrt(fraction) * 0.81
          : fraction * (0.53 + 0.265 * displacement) + displacement * 0.07 * Math.min(1, fraction * 6);
  const surface = bottom - (bottom - y) * Math.min(0.89, fill);
  const angle = kind === 'stir' ? orbit : 0;
  const shaking = kind === 'shake';
  const shaker = style === 'shaker';
  const isPour = ['pour', 'fizz', 'strain'].includes(kind);
  const steel = `url(#${id}steel)`;
  const unit = scene.iceVariant === 'crushed' ? '份碎冰' : '块冰';
  const label = `${scene.label}，${Math.floor(scene.ml * 10) / 10} 毫升${scene.ice ? '，' + scene.ice + unit : ''}`;
  return (
    <svg className={`bar-art art-${style}`} viewBox="0 0 440 440" role="img" aria-label={label}>
      <Materials id={id} shape={shape} color={scene.color} surface={surface} sunrise={scene.sunrise} />
      <ellipse cx={220 + shift} cy="377" rx={r * 1.35} ry="18" fill={`url(#${id}shade)`} />
      <g
        className={`vessel-body ${shaking ? 'vessel-shaking' : ''} ${done && kind === 'discard' ? 'emptying' : ''}`}
        transform={`translate(${shift} ${shaking ? -Math.abs(shift) * 0.18 : 0}) rotate(${shift * 0.3} 220 225)`}
      >
        {stem && (
          <g stroke="#e8f7ff">
            <path
              d="M211 265 Q220 285 216 346 Q216 366 160 366 Q220 381 280 366 Q224 366 224 346 Q220 285 229 265Z"
              fill={steel}
              strokeWidth="1.6"
            />
            <ellipse cx="220" cy="368" rx="65" ry="9" fill="#d9f3ff22" strokeWidth="2" />
          </g>
        )}
        <path d={path + 'Z'} fill={shaker ? steel : '#a1d6ff'} fillOpacity={shaker ? 0.93 : 0.11} />
        <g clipPath={`url(#${id}glass)`}>
          {!stem && (
            <ellipse
              cx="220"
              cy={bottom}
              rx={r - 8}
              ry="13"
              fill="#d8ebff"
              fillOpacity=".19"
              stroke="#f4ffff88"
              strokeWidth="2"
            />
          )}
          {scene.ml > 0 && <Liquid scene={scene} shape={shape} id={id} surface={surface} shift={shift} />}
          {scene.mint &&
            seq(8, (i) => (
              <Leaf
                key={i}
                x={185 + ((i * 29) % 79)}
                y={330 - ((i * 53) % (45 + scene.ml))}
                turn={(i * 115) % 360}
                scale={0.85}
              />
            ))}
          {scene.ice > 0 && (
            <Ice scene={scene} style={style} angle={angle} shift={shift} fresh={['ice', 'chill'].includes(kind)} />
          )}
          {style === 'mixing' && (
            <g fill="none" stroke="#e3f3ff" strokeWidth="1.4" opacity=".46">
              {seq(9, (i) => (
                <path key={i} d={`M${36 + i * 34} 248 l100 114 M${36 + i * 34} 362 l100 -114`} />
              ))}
            </g>
          )}
          {shaker && <path d={path} fill={steel} fillOpacity={shaking ? 0.65 : 0.3} />}
          <path d={path} fill={`url(#${id}shine)`} />
          <path
            d={`M${243 - r} ${y + 30} l12 ${bottom - y - 58} M${200 + r} ${y + 18} l-9 ${bottom - y - 50}`}
            stroke="white"
            strokeWidth="6"
            opacity=".38"
            fill="none"
            strokeLinecap="round"
          />
          <path d={`M${253 - r} ${y + 30} l9 ${bottom - y - 76}`} stroke="white" strokeWidth="2" opacity=".5" />
        </g>
        <path d={path} stroke="#f3fbff" strokeWidth="2.6" fill="none" opacity=".9" />
        {!stem && (
          <path
            d={`M${(shaker ? 248 : 240) - r} ${bottom + 6} Q220 374 ${(shaker ? 192 : 200) + r} ${bottom + 6}`}
            fill="none"
            stroke="#f2f9ff"
            strokeWidth="3.2"
            opacity=".74"
          />
        )}
        <Rim style={style} shape={shape} scene={scene} />
        {kind === 'cup' && !done && (
          <g>
            <ellipse cx="220" cy={y} rx={r + 5} ry="14" fill="#e7eef4" stroke="#9dacbb" strokeWidth="2" />
            <ellipse cx="220" cy={y - 1} rx={r - 8} ry="10" fill="none" stroke="#284bea" strokeWidth="2" />
          </g>
        )}
        {shaking && (
          <g className="shaker-cap">
            <path
              d="M137 113L149 52Q150 41 165 41H275Q290 41 291 52L303 113Q220 137 137 113Z"
              fill={steel}
              stroke="#ecf3ff"
              strokeWidth="2"
            />
            <ellipse cx="220" cy="44" rx="68" ry="10" fill="#b6c4e4" stroke="#fff" strokeWidth="2" />
            <path d="M145 70Q217 88 295 70 M139 104Q220 124 301 104" fill="none" stroke="#e6f2ff" strokeWidth="2" />
            {seq(Math.round(value * (action.dry ? 0 : 5)), (i) => (
              <circle
                key={i}
                cx={161 + ((i * 89) % 111)}
                cy={154 + ((i * 27) % 173)}
                r={1 + (i % 3)}
                fill="#eaf8ff"
                opacity=".65"
              />
            ))}
          </g>
        )}
        {['stir', 'lift'].includes(kind) && (
          <BarSpoon shape={shape} angle={angle} lift={kind === 'lift' ? value : 0} />
        )}
        <Extra
          recipe={recipe}
          scene={scene}
          action={action}
          value={value}
          shape={shape}
          done={done}
          surface={surface}
        />
      </g>
      {isPour && !done && (
        <PourTool
          id={id}
          action={action}
          sceneHasBigIce={scene.iceVariant === 'large' && kind !== 'strain'}
          rim={y}
          color={scene.streamColor || scene.color}
          surface={surface}
          active={active}
          value={value}
          force={force}
        />
      )}
      {['chill', 'ice'].includes(kind) && !done && (
        <g className="waiting-ice">
          <IceCube
            scale={scene.iceVariant === 'large' || action.iceVariant === 'large' ? 1.1 : 0.78}
            turn={-15}
            x={220}
            y={y - 66}
            hint
          />
          <path d={`M211 ${y - 22} l9 9 9 -9`} stroke="white" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
