import React from 'react';

export function BrandMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <path d="M7 10.5h29L23 24.5v12h7M15 36.5h15M20 24.5 7 10.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m12 16 17 .1L22.5 22c-.6.7-1.6.7-2.2 0L12 16Z" fill="currentColor" opacity=".65" />
      <circle cx="29.5" cy="8" r="4" fill="#e9a566" />
      <path d="m28.9 8 3.9-4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function InventoryIcon({ type = 'bottle', color = '#a9ba88', size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 42 46" fill="none" aria-hidden="true">
      {type === 'bottle' && <>
        <path d="M17 4h8v10l4.5 5.5v21c0 1.1-.9 2-2 2h-13c-1.1 0-2-.9-2-2v-21L17 14V4Z" fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.3" />
        <path d="M17 8h8M13 24h16v13H13z" fill={color} fillOpacity=".6" /><path d="M16 28h4M16 31h7" stroke="#1d211d" strokeOpacity=".6" />
      </>}
      {type === 'citrus' && <>
        <circle cx="21" cy="25" r="15" fill={color} fillOpacity=".9" stroke={color} />
        <circle cx="21" cy="25" r="11" stroke="#fff9df" strokeOpacity=".65" />
        <path d="M21 14v22M10 25h22m-19-8 16 16m0-16L13 33" stroke="#fff9df" strokeOpacity=".65" />
        <path d="M21 9c1-5 6-6 9-4-1 4-4 5-9 4Z" fill="#8da77a" />
      </>}
      {type === 'jar' && <>
        <path d="M12 12h18l3 5v23c0 1.1-.9 2-2 2H11c-1.1 0-2-.9-2-2V17l3-5Z" fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.3" />
        <path d="M10 7h22v6H10zM10 25h22v13H10z" fill={color} fillOpacity=".65" /><path d="M16 30h10" stroke="#1d211d" strokeOpacity=".5" />
      </>}
      {type === 'can' && <>
        <path d="M12 7h18l2 5v28c0 1.1-.9 2-2 2H12c-1.1 0-2-.9-2-2V12l2-5Z" fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.3" />
        <path d="M11 11h20M11 37h20" stroke={color} /><path d="m15 19 12 13m0-13L15 32" stroke={color} strokeWidth="1.3" />
      </>}
      {type === 'leaf' && <>
        <path d="M21 41V16m0 15c-11 0-15-7-13-15 9-1 14 6 13 15Zm0-8c9 1 15-5 15-14-10-1-16 6-15 14Z" fill={color} fillOpacity=".7" stroke={color} />
        <path d="m10 19 11 12 13-14" stroke={color} />
      </>}
      {type === 'ice' && <>
        <path d="m8 17 12-8 11 7-12 9-11-8Zm0 0v13l11 8V25m12-9v14l-12 8M14 10l7-5 12 7-2 4M31 12l7-4 1 14-8 7" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
      </>}
    </svg>
  );
}

export default function CocktailVisual({
  fill = 0, color = '#b56c43', glass = '古典杯', ice = false, garnish = false,
  shake = false, pouring = false, fizz = false, foam = false, id = 'cocktail', drinkId = '',
  saltRim = 0, iceVariant = '', iceCount = 3,
}) {
  const tall = ['柯林杯', '高球杯'].includes(glass);
  const stemmed = ['马天尼杯', '玛格丽特杯'].includes(glass);
  const wine = glass === '葡萄酒杯';
  const clipId = `glass-clip-${id}`;
  const gradientId = `liquid-${id}`;
  const top = stemmed ? 79 : tall ? 48 : wine ? 75 : 85;
  const bottom = stemmed ? 207 : 294;
  const liquidY = bottom - (fill / 100) * (bottom - top - 10);
  const isCitrus = !['espresso-martini', 'dry-martini'].includes(drinkId);

  const bodyPath = tall
    ? 'M111 38 L118 287 Q119 306 136 308 H224 Q241 306 242 287 L249 38'
    : stemmed
      ? 'M65 70 Q74 130 164 218 Q180 233 196 218 Q286 130 295 70'
      : wine
        ? 'M90 64 Q86 177 154 218 Q180 234 206 218 Q274 177 270 64'
        : 'M83 76 L105 289 Q107 308 127 310 H233 Q253 308 255 289 L277 76';

  return (
    <div className={`cocktail-visual ${shake ? 'is-shaking' : ''} ${pouring ? 'is-pouring' : ''}`}>
      <svg viewBox="0 0 360 375" role="img" aria-label={fill > 0 ? '倒入酒液的调酒杯' : '一只空的调酒杯'}>
        <defs>
          <clipPath id={clipId}><path d={`${bodyPath} Z`} /></clipPath>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} stopOpacity=".82" />
            <stop offset=".55" stopColor={color} stopOpacity=".98" />
            <stop offset="1" stopColor={color} stopOpacity=".65" />
          </linearGradient>
          <linearGradient id={`shine-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity=".18" />
            <stop offset=".14" stopColor="white" stopOpacity=".02" />
            <stop offset=".8" stopColor="white" stopOpacity=".01" />
            <stop offset="1" stopColor="white" stopOpacity=".16" />
          </linearGradient>
        </defs>
        <ellipse cx="180" cy={stemmed || wine ? 339 : 327} rx="88" ry="11" fill="#101810" opacity=".27" />
        <ellipse cx="180" cy={stemmed || wine ? 337 : 324} rx="65" ry="5" fill="#101810" opacity=".18" />
        {pouring && <g className="pouring-bottle">
          <path d="m45 41 34-26 13 18-34 26z" fill="#a6b387" fillOpacity=".65" stroke="#c7d1b4" />
          <path d="m80 15 5-14 17 12-10 20Z" fill="#7b8e68" stroke="#bbc6aa" />
          <path d="m49 40 15-11 18 13-14 11Z" fill="#d4ddb7" opacity=".65" />
          <path className="pour-stream" d="M91 32 Q113 53 135 88" stroke={color} strokeWidth="4" strokeLinecap="round" opacity=".8" />
        </g>}
        {(stemmed || wine) && <>
          <path d="M180 222v99" stroke="#e5e9dc" strokeWidth="3" strokeOpacity=".75" />
          <ellipse cx="180" cy="330" rx="51" ry="7" fill="#dce6d5" fillOpacity=".06" stroke="#e5e9dc" strokeWidth="2" strokeOpacity=".7" />
        </>}
        <g clipPath={`url(#${clipId})`}>
          {fill > 0 && <>
            <rect x="70" y={liquidY} width="220" height={bottom - liquidY + 15} fill={`url(#${gradientId})`} />
            <ellipse cx="180" cy={liquidY} rx={stemmed ? '82' : tall ? '63' : '86'} ry="8" fill={color} opacity=".9" />
            <path className="liquid-wave" d={`M75 ${liquidY} Q140 ${liquidY - 8} 180 ${liquidY} T285 ${liquidY}`} stroke="#ffe6b6" strokeOpacity=".25" strokeWidth="2" fill="none" />
          </>}
          {ice && <g className="ice-cubes" stroke="#e8f1e4" strokeWidth="1.5" fill="#e8f1e4" fillOpacity=".12">
            {iceVariant === 'large' ? <><path d="m125 187 58-28 37 61-58 42-37-75Z" /><path d="m125 187 35 15 23-43m-23 43 2 60m21-103 37 61-58 42m-2-60 60-42" /><path d="m140 193 36-16 21 38-35 27-22-49Z" fillOpacity=".09" /></> : iceVariant === 'crushed' ? <g>{[[125,253],[151,264],[181,251],[211,260],[231,238],[137,230],[169,229],[203,227],[155,203],[186,204],[217,195],[144,176],[181,176],[204,159]].map(([x, y], index) => <path key={index} d="m-10-7 14-7 11 9-5 15-16 1-9-9Z" transform={`translate(${x} ${y}) rotate(${index * 23 % 70})`} fillOpacity={index % 2 ? '.14' : '.24'} />)}</g> : iceVariant === 'cubes' ? <g>{[[132,241,-14],[194,257,12],[153,193,-19],[214,207,20],[119,171,-11],[194,148,17]].slice(0, iceCount).map(([x, y, rotation], index) => <g key={index} transform={`translate(${x} ${y}) rotate(${rotation})`}><path d="m-20-18 34-12 20 29-34 24L-20-18Z" /><path d="m-20-18 20 10 14-22M0-8 0 23m14-53L34 1 0 23" /></g>)}</g> : stemmed ? <>
              <path d="m123 154 24-13 22 17-22 19-24-23Z" /><path d="m176 163 26-14 22 16-24 21-24-23Z" />
            </> : <>
              <path d="m116 225 44-20 23 38-43 28-24-46Z" /><path d="m116 225 22 10 22-30m-22 30 2 36" />
              <path d="m174 243 39-24 29 31-40 28-28-35Z" /><path d="m174 243 26 11 13-35m-13 35-2 24" />
              <path d="m140 165 42-17 22 34-40 28-24-45Z" /><path d="m140 165 24 10 18-27m-18 27v35" />
            </>}
          </g>}
          {foam && fill > 0 && <>
            <rect x="70" y={liquidY - 1} width="220" height="16" fill="#efe6c9" opacity=".92" />
            <ellipse cx="180" cy={liquidY} rx="82" ry="6" fill="#fff5dc" opacity=".9" />
          </>}
          {fizz && fill > 0 && <g fill="#f7f3d7" opacity=".65" className="bubbles">
            <circle cx="144" cy="255" r="3" /><circle cx="173" cy="235" r="2" /><circle cx="220" cy="270" r="3" />
            <circle cx="205" cy="198" r="2.5" /><circle cx="151" cy="190" r="2" /><circle cx="190" cy="146" r="2" />
            <circle cx="133" cy="130" r="1.5" /><circle cx="236" cy="220" r="2.5" />
          </g>}
          <path d={`${bodyPath} Z`} fill={`url(#shine-${id})`} />
        </g>
        <path d={bodyPath} fill="none" stroke="#e2e8da" strokeWidth="2.3" strokeOpacity=".72" strokeLinejoin="round" />
        <ellipse cx="180" cy={tall ? 38 : stemmed || wine ? 70 : 76} rx={tall ? 69 : stemmed ? 115 : wine ? 90 : 97} ry={stemmed || wine ? 14 : 12} fill="#edf1e5" fillOpacity=".025" stroke="#e2e8da" strokeWidth="2" strokeOpacity=".65" />
        {saltRim > 0 && <ellipse className="salt-rim-visual" cx="180" cy={stemmed || wine ? 70 : tall ? 38 : 76} rx={tall ? 69 : stemmed ? 115 : wine ? 90 : 97} ry={stemmed || wine ? 14 : 12} fill="none" stroke="#f5f3e4" strokeWidth="5" strokeDasharray="100" strokeDashoffset={100 - saltRim * 100} pathLength="100" strokeLinecap="round" opacity=".93" />}
        <path d={tall ? 'M121 62l9 218' : stemmed ? 'M88 88q15 60 74 119' : 'M98 99l18 176'} stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".13" />
        {garnish && <>
          {drinkId === 'mojito' ? <g className="garnish-in" transform="translate(217 58) rotate(12)">
            <path d="M0 25c-22-2-32-18-26-36C-3-14 9-1 0 25Z" fill="#8eaa67" /><path d="M0 25C7 3 23-3 36 4c-1 21-16 31-36 21Z" fill="#abc283" />
            <path d="M-20-4 2 30 30 9M2 30l-5 24" stroke="#cad8a4" strokeWidth="1.5" />
          </g> : drinkId === 'espresso-martini' ? <g className="garnish-in" fill="#583d2a" stroke="#a1805b">
            <ellipse cx="161" cy={liquidY - 3} rx="6" ry="4" transform="rotate(20 161 171)" /><ellipse cx="179" cy={liquidY + 2} rx="6" ry="4" /><ellipse cx="197" cy={liquidY - 4} rx="6" ry="4" transform="rotate(-20 197 171)" />
          </g> : drinkId === 'dry-martini' ? <g className="garnish-in">
            <path d="m129 127 78 128" stroke="#c2cbb2" strokeWidth="2" /><circle cx="161" cy="188" r="12" fill="#a5b578" /><circle cx="185" cy="220" r="12" fill="#91a763" />
          </g> : isCitrus && <g className="garnish-in" transform="translate(243 78) rotate(20)">
            <circle r="33" fill={drinkId === 'mojito' || drinkId === 'gin-tonic' ? '#a9b96a' : '#d79a4f'} stroke="#e7bc79" strokeWidth="2" />
            <circle r="26" fill="#edc584" stroke="#f4dfa9" strokeWidth="2" />
            {Array.from({ length: 8 }).map((_, i) => <path key={i} d="M0-24 0 0 17-17Z" fill={i % 2 ? '#e9b46e' : '#df9e56'} transform={`rotate(${i * 45})`} stroke="#f4dfa9" strokeWidth="1" />)}
            <circle r="3" fill="#f4dfa9" />
          </g>}
        </>}
        <g stroke="#c9d3b4" strokeLinecap="round" opacity=".52">
          <path d="M56 190v20M46 200h20" /><path d="M302 125v13M296 131h12" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}
