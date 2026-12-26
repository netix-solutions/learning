/**
 * SunSharp's own flat artwork, drawn in code so it stays sharp at any size and
 * always matches the palette. Shapes are filled, never outlined.
 */
const INK = '#17164a';
const SUN = '#ffc91f';
const CORAL = '#ff5a3c';
const BLUE = '#2f55f0';
const LEAF = '#12a865';
const PAPER = '#fffdf6';

/** A closed ring of rounded rays. Coordinates are rounded so server and browser agree. */
function rays(count: number, inner: number, outer: number) {
  const point = (angle: number, radius: number) => `${(100 + Math.cos(angle) * radius).toFixed(1)} ${(100 + Math.sin(angle) * radius).toFixed(1)}`;
  const step = (Math.PI * 2) / count;
  let path = `M${point(-step / 2, inner)}`;
  for (let i = 0; i < count; i++) path += `Q${point(i * step - step * 0.22, outer)} ${point(i * step, outer)}Q${point(i * step + step * 0.22, outer)} ${point((i + 0.5) * step, inner)}`;
  return `${path}Z`;
}
const RAYS = rays(14, 72, 100);

/** The SunSharp sun. `rayColor` changes when it sits on a yellow field. */
export function Sun({ className = '', face = true, body = SUN, rayColor = '#ff9d1c', spin = false }: { className?: string; face?: boolean; body?: string; rayColor?: string; spin?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 200 200" className={className}>
    <path d={RAYS} fill={rayColor} className={spin ? 'sun-rays' : undefined} />
    <circle cx="100" cy="100" r="66" fill={body} />
    {face && <g>
      <circle cx="64" cy="113" r="10" fill={CORAL} opacity=".55" /><circle cx="136" cy="113" r="10" fill={CORAL} opacity=".55" />
      <g className="sun-eyes"><ellipse cx="78" cy="93" rx="7.5" ry="10" fill={INK} /><ellipse cx="122" cy="93" rx="7.5" ry="10" fill={INK} /><circle cx="80.5" cy="89" r="2.6" fill="#fff" /><circle cx="124.5" cy="89" r="2.6" fill="#fff" /></g>
      <path d="M80 111c4 19 36 19 40 0Z" fill={INK} /><path d="M89 122.5c5-5 17-5 22 0-5 4-17 4-22 0Z" fill={CORAL} />
    </g>}
  </svg>;
}

/** Brand emblem: the sun rising out of an open book. */
export function SunBook({ className = '', ...size }: { className?: string; width?: number; height?: number }) {
  return <svg aria-hidden="true" viewBox="-7 -16 214 214" className={className} {...size}>
    <g transform="translate(0 -14)"><path d={RAYS} fill="#ff9d1c" /><circle cx="100" cy="100" r="66" fill={SUN} />
      <ellipse cx="79" cy="88" rx="7.5" ry="10" fill={INK} /><ellipse cx="121" cy="88" rx="7.5" ry="10" fill={INK} /><path d="M82 105c4 15 32 15 36 0Z" fill={INK} /></g>
    <path d="M100 137c-20-17-50-21-86-16v56c36-5 66-1 86 15 20-16 50-20 86-15v-56c-36-5-66-1-86 16Z" fill={BLUE} />
    <path d="M100 137c-18-15-44-19-74-16v43c30-3 56 1 74 15 18-14 44-18 74-15v-43c-30-3-56 1-74 16Z" fill={PAPER} />
    <path d="M100 137v42" stroke="#c7d2f5" strokeWidth="5" />
  </svg>;
}

function MathArt() {
  return <><rect x="22" y="92" width="76" height="76" rx="14" fill={INK} /><path d="M60 112v36M42 130h36" stroke={SUN} strokeWidth="11" strokeLinecap="round" />
    <circle cx="138" cy="130" r="38" fill={CORAL} /><path d="M122 130h32" stroke={PAPER} strokeWidth="11" strokeLinecap="round" />
    <path d="M96 22 140 86H52Z" fill={PAPER} stroke={PAPER} strokeWidth="14" strokeLinejoin="round" /><path d="M80 56h32M80 72h32" stroke={INK} strokeWidth="9" strokeLinecap="round" /></>;
}
function ReadingArt() {
  return <><path d="M100 62C82 46 52 42 18 47v104c34-5 64-1 82 15 18-16 48-20 82-15V47c-34-5-64-1-82 15Z" fill={INK} />
    <path d="M100 58C84 44 58 40 28 44v94c30-4 56 0 72 14 16-14 42-18 72-14V44c-30-4-56 0-72 14Z" fill={PAPER} /><path d="M100 58v94" stroke="#d9d6ea" strokeWidth="4" />
    <path d="M44 66c14-1 26 0 38 5M44 86c14-1 26 0 38 5M44 106c14-1 26 0 38 5" stroke="#b9b6d8" strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="m137 62 9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3Z" fill={SUN} /><path d="M118 28h22v28l-11-9-11 9Z" fill={BLUE} /></>;
}
function ScienceArt() {
  return <><path d="M76 24h48v14h-6v38l44 74a18 18 0 0 1-15 27H53a18 18 0 0 1-15-27l44-74V38h-6Z" fill={PAPER} /><path d="M66 108h68l28 46a15 15 0 0 1-13 23H51a15 15 0 0 1-13-23Z" fill={CORAL} />
    <rect x="70" y="20" width="60" height="18" rx="9" fill={INK} /><circle cx="86" cy="142" r="11" fill={SUN} /><circle cx="118" cy="128" r="7" fill={PAPER} /><circle cx="124" cy="156" r="9" fill={INK} />
    <circle cx="156" cy="62" r="11" fill={INK} /><circle cx="40" cy="78" r="8" fill={SUN} /></>;
}
function GeographyArt() {
  return <><circle cx="94" cy="106" r="70" fill={BLUE} /><path d="M50 70c18-10 34-6 40 6s-10 18-8 32-18 12-26 2-22-26-6-40ZM98 126c14-8 34-6 38 6s-10 34-24 36-20-32-14-42Z" fill="#5fe0a0" />
    <path d="M142 22c-20 0-33 14-33 32 0 24 33 50 33 50s33-26 33-50c0-18-13-32-33-32Z" fill={CORAL} /><circle cx="142" cy="54" r="12" fill={PAPER} /></>;
}
function HistoryArt() {
  return <><rect x="44" y="20" width="112" height="24" rx="12" fill={INK} /><rect x="44" y="156" width="112" height="24" rx="12" fill={INK} />
    <path d="M58 44h84c0 30-14 42-30 56 16 14 30 26 30 56H58c0-30 14-42 30-56-16-14-30-26-30-56Z" fill={PAPER} /><path d="M70 66h60c-4 12-16 22-30 32-14-10-26-20-30-32Z" fill={CORAL} /><path d="M66 156c2-18 20-26 34-32 14 6 32 14 34 32Z" fill={CORAL} /><path d="M100 98v26" stroke={CORAL} strokeWidth="7" /></>;
}
function CivicsArt() {
  return <><path d="M100 18 178 66H22Z" fill={INK} stroke={INK} strokeWidth="10" strokeLinejoin="round" /><circle cx="100" cy="50" r="10" fill={SUN} />
    <path d="M42 80h22v66H42zM89 80h22v66H89zM136 80h22v66h-22z" fill={PAPER} /><rect x="24" y="146" width="152" height="16" rx="6" fill={PAPER} /><rect x="14" y="162" width="172" height="18" rx="8" fill={CORAL} /></>;
}
function EconomicsArt() {
  return <>{[150, 126, 102].map((y) => <g key={y}><rect x="22" y={y} width="86" height="26" rx="13" fill={INK} /><rect x="22" y={y - 5} width="86" height="24" rx="12" fill={PAPER} /></g>)}
    <circle cx="128" cy="78" r="52" fill={INK} /><circle cx="124" cy="74" r="50" fill={CORAL} /><circle cx="124" cy="74" r="35" fill={PAPER} /><path d="m124 50 7 15 16 2-12 11 3 17-14-8-14 8 3-17-12-11 16-2Z" fill={CORAL} /></>;
}
function MixArt() {
  return <><rect x="24" y="96" width="70" height="70" rx="16" fill={BLUE} /><path d="M59 114v34M42 131h34" stroke={PAPER} strokeWidth="10" strokeLinecap="round" /><circle cx="140" cy="132" r="36" fill={LEAF} /><circle cx="130" cy="124" r="8" fill={PAPER} /><circle cx="148" cy="142" r="6" fill={PAPER} /><path d="M100 24 142 88H58Z" fill={CORAL} stroke={CORAL} strokeWidth="14" strokeLinejoin="round" /></>;
}
const SUBJECT_ART: Record<string, () => React.JSX.Element> = { math: MathArt, reading: ReadingArt, science: ScienceArt, geography: GeographyArt, history: HistoryArt, civics: CivicsArt, economics: EconomicsArt };

export function SubjectArt({ subject, className = '' }: { subject: string; className?: string }) {
  const Shape = SUBJECT_ART[subject] ?? MixArt;
  return <svg aria-hidden="true" viewBox="0 0 200 200" className={className}><Shape /></svg>;
}

/** The practice token kids earn, used wherever a balance is shown. */
export function Token({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" className={`shrink-0 ${className}`}><circle cx="20" cy="20" r="19" fill="#f0a500" /><circle cx="20" cy="20" r="14.5" fill={SUN} /><path d="m20 10.5 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" fill={PAPER} /></svg>;
}
