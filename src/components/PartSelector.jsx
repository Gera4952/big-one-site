import { useState } from 'react';
import './body-guide.css';

const front = 'M104 170a37 37 0 1 0 74 0a37 37 0 1 0-74 0M118 170a23 23 0 1 0 46 0a23 23 0 1 0-46 0';
const rear = 'M508 170a37 37 0 1 0 74 0a37 37 0 1 0-74 0M522 170a23 23 0 1 0 46 0a23 23 0 1 0-46 0';
export const carParts = {
  front: { id: 'front', x: 141, y: 170, path: front },
  rear: { id: 'rear', x: 545, y: 170, path: rear },
  axles: { id: 'axles', x: 340, y: 125, path: front + rear },
  jack: { id: 'jack', x: 223, y: 195, path: 'M205 184H248V196H239L232 204H214V197H205Z' },
  body: { id: 'body', x: 409, y: 50, path: 'M18 170L21 139 34 121Q46 108 83 102L194 86Q277 33 318 28Q397 18 465 30Q497 35 585 74L650 81L667 85L665 126L677 139L671 166L606 183C620 86 475 85 485 190H202C210 87 69 88 80 185L23 181ZM202 86Q284 36 320 34Q397 26 457 35Q499 43 562 75L475 81Z' },
  flex: { id: 'flex', x: 225, y: 180, path: 'M179 140L221 177H260V190H217L174 151ZM205 154L233 176L219 193L191 168Z' },
  pipe: { id: 'pipe', x: 365, y: 183, path: 'M246 179H313V171H415V179H488V188H415V196H313V188H246Z' },
  muffler: { id: 'muffler', x: 626, y: 154, path: 'M478 181L540 146H589V137H656V155L685 172V183L650 171H589V158H544L483 194Z' },
  sill: { id: 'sill', label: 'Порог', x: 232, y: 183, path: 'M202 174L486 174L483 190H204Z' },
  arch: { id: 'arch', label: 'Задняя арка', x: 549, y: 99, path: 'M475 177C469 71 622 65 619 177L603 181C613 90 482 87 488 180Z' },
  floor: { id: 'floor', label: 'Днище', x: 423, y: 206, path: 'M211 195H479L462 206H230Z' },
  bumper: { id: 'bumper', label: 'Бампер', x: 42, y: 157, path: 'M19 139L84 138L78 185L23 181L15 170Z' },
  door: { id: 'door', label: 'Дверь', x: 309, y: 125, path: 'M222 94L365 86L368 169L224 170Q211 139 222 94Z' },
  wing: { id: 'wing', label: 'Крыло', x: 147, y: 102, path: 'M85 138L77 109L219 94Q208 131 219 170H202C202 104 117 83 85 138Z' },
};

function Wheel({ x }) {
  return <g transform={`translate(${x} 170)`}>
    <circle r="54" fill="#141513" stroke="#74766f" strokeWidth="2" />
    <circle r="48" stroke="#383b38" />
    <circle r="37" stroke="#b7b8b0" strokeWidth="2.5" fill="#282b2a" />
    <circle r="32" stroke="#525652" />
    <circle r="22" stroke="#444844" strokeWidth="5" />
    {Array.from({ length: 10 }, (_, i) =>
      <path key={i} d="M-3 -8L-1 -35L4 -35L1 -9Z" transform={`rotate(${i * 36})`} fill="#737771" stroke="#a5aaa2" strokeWidth=".7" />)}
    <circle r="10" stroke="#9a9d96" fill="#252725" />
    <circle r="5" stroke="#747770" />
  </g>;
}

// Original, side-on body diagram. The buttons below map the 700 × 246 drawing onto any screen.
function BodyDrawing({ areas, area, preview, controls }) {
  return <div className="car-figure">
    <svg viewBox="0 0 700 246" aria-hidden="true" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id="enamel" x1="0" y1="0" x2=".07" y2="1">
          <stop stopColor="#555855" /><stop offset=".34" stopColor="#363936" />
          <stop offset=".51" stopColor="#565956" /><stop offset=".60" stopColor="#393c3a" />
          <stop offset=".88" stopColor="#232524" /><stop offset="1" stopColor="#40433e" />
        </linearGradient>
        <linearGradient id="glass" x2=".35" y2="1"><stop stopColor="#424b4c"/><stop offset="1" stopColor="#161917"/></linearGradient>
        <radialGradient id="ground"><stop stopOpacity=".7"/><stop offset="1" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse fill="url(#ground)" cx="350" cy="219" rx="335" ry="14" />
      <path d="M30 225H667" stroke="#c9c7bc" opacity=".22" />
      <path stroke="#c5c6be" strokeWidth="2.2" fill="url(#enamel)" d="M16 170L19 139L32 122Q46 108 83 102L194 86C234 66 277 33 318 28Q397 18 465 30Q497 35 585 74L650 81L667 85L665 126L677 139L671 166L650 178L606 183C620 86 475 85 485 190H202C210 87 69 88 80 185L23 181Z"/>
      <path d="M202 86Q284 36 320 34Q397 26 457 35Q499 43 562 75L475 81Z" fill="url(#glass)" stroke="#a0a39b" strokeWidth="1.6" />
      <path d="M370 34L365 84M468 40L492 80" stroke="#252826" strokeWidth="10" />
      <path d="M210 91L476 85L573 79M215 95Q206 135 220 173L463 172L494 114L487 85M365 87L368 172M30 136L95 135M605 130L666 124" stroke="#181a19" strokeWidth="1.7" />
      <path d="M82 112L197 100L535 88L626 93M223 164L454 163L475 149M208 181H479" stroke="#b3b7ae" strokeWidth="1.2" opacity=".72" />
      <path d="M72 173C63 84 207 75 210 166M475 165C487 76 612 78 613 169" stroke="#93998e" strokeWidth="1.8" />
      <path d="M29 126L86 115L76 126L25 132ZM27 154L64 153L55 168L21 167Z" fill="#191c1b" stroke="#9e9f98"/>
      <path d="M32 124L80 117" stroke="#f5f3e9" strokeWidth="3.5"/>
      <path d="M612 96L666 95L665 111L644 110Z" fill="#8c382f" stroke="#b76656"/>
      <path d="M626 99L662 99" stroke="#fa9886" strokeWidth="2.5"/>
      <path d="M221 87L238 76L259 80L261 89L247 93L220 93Z" fill="#383936" stroke="#aeafa8"/>
      <path d="M331 104L348 103M450 101L466 100" stroke="#181917" strokeWidth="6"/>
      <path d="M331 103L348 102M450 100L466 99" stroke="#afb1a8" strokeWidth="2"/>
      <Wheel x={141} /><Wheel x={545} />
      {areas.map(zone => <path key={zone.id} fillRule="evenodd" d={zone.path} className={zone === area ? 'panel selected' : zone === preview ? 'panel preview' : 'panel'}/>)}
    </svg>
    {areas.map(zone => <button key={zone.id} type="button" className="part-point" aria-label={zone.label}
      title={zone.label} {...controls(zone)}
      style={{ left: `${zone.x / 7}%`, top: `${zone.y / 2.46}%` }} />)}
  </div>;
}

export function PartSelector({ areas, area, pick, label }) {
  const [preview, setPreview] = useState(null);
  const controls = zone => ({
    'aria-pressed': area === zone,
    'data-preview': preview === zone || undefined,
    onPointerEnter: event => { if (event.pointerType === 'mouse') setPreview(zone); },
    onPointerLeave: () => setPreview(null),
    onFocus: event => { if (event.currentTarget.matches(':focus-visible')) setPreview(zone); },
    onBlur: () => setPreview(null),
    onClick: () => pick(zone),
  });
  return <>
    <BodyDrawing areas={areas} area={area} preview={preview} controls={controls} />
    <div className="part-options" role="group" aria-label={label}>
      {areas.map(zone => <button type="button" key={zone.id} {...controls(zone)}>{zone.label}</button>)}
    </div>
  </>;
}
