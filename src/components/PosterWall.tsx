import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

const TOTAL_POSTERS = 100;
const TURNS = 5;
const CX = 500;

type HelixPoint = { x: number; y: number; depth: number; theta: number; radius: number; t: number; };

function helixPoint(index: number): HelixPoint {
  const t = index / 99;
  const theta = t * TURNS * Math.PI * 2;
  const radius = 350 * (1 - t * 0.70);
  const depth = Math.cos(theta);
  return {
    x: CX + Math.sin(theta) * radius,
    y: 790 - t * 650 + depth * 18,
    depth, theta, radius, t,
  };
}

function visibleSegments(samples = 1800, limit = 1) {
  const segments: HelixPoint[][] = [];
  let current: HelixPoint[] = [];
  for (let i = 0; i <= Math.floor(samples * limit); i++) {
    const t = i / samples;
    const theta = t * TURNS * Math.PI * 2;
    const radius = 350 * (1 - t * .70);
    const depth = Math.cos(theta);
    if (depth >= -0.05) {
      current.push({ x: CX + Math.sin(theta) * radius, y: 790 - t * 650 + depth * 18, depth, theta, radius, t });
    } else if (current.length) {
      if (current.length > 1) segments.push(current);
      current = [];
    }
  }
  if (current.length > 1) segments.push(current);
  return segments;
}

function ribbonPath(points: HelixPoint[], halfHeight: number) {
  const upper = points.map(p => `${p.x.toFixed(1)},${(p.y - halfHeight).toFixed(1)}`);
  const lower = [...points].reverse().map(p => `${p.x.toFixed(1)},${(p.y + halfHeight).toFixed(1)}`);
  return `M ${upper.join(" L ")} L ${lower.join(" L ")} Z`;
}

function rampLine(points: HelixPoint[], offset: number) {
  return points.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${(p.y + offset).toFixed(1)}`).join(" ");
}

function Niches({ watchedCount }: { watchedCount: number }) {
  return <g className="niche-layer">
    {Array.from({ length: TOTAL_POSTERS }, (_, i) => {
      const p = helixPoint(i);
      if (p.depth < -0.05) return null;
      const width = 38 * Math.max(.32, p.depth);
      const height = 43;
      const watched = i < watchedCount;
      const hue = (i * 19 + 28) % 360;
      const y = p.y - 4;
      return <g key={i} transform={`translate(${p.x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(.32, p.depth).toFixed(3)} 1)`} className={watched ? "niche watched-niche" : "niche"}>
        <path d={`M ${-width/2-5} 23 V -5 Q ${-width/2-5} -27 0 -29 Q ${width/2+5} -27 ${width/2+5} -5 V 23 Z`} className="niche-stone" />
        <path d={`M ${-width/2} 19 V -5 Q ${-width/2} -21 0 -23 Q ${width/2} -21 ${width/2} -5 V 19 Z`} className="niche-recess" />
        {watched ? <>
          <path d={`M ${-width/2+2} 17 V -5 Q ${-width/2+2} -18 0 -20 Q ${width/2-2} -18 ${width/2-2} -5 V 17 Z`} fill={`url(#poster-${hue})`} className="niche-art" />
          <path d={`M ${-width/2+3} 7 Q 0 -9 ${width/2-3} 5 V 17 H ${-width/2+3}Z`} fill="rgba(15,12,9,.55)" />
          <circle cx="0" cy="-6" r="3.5" fill="#ffe7b0" />
          <path d={`M ${-width/2+4} 18 H ${width/2-4}`} stroke="#ffe0a0" strokeWidth="1.4" />
          <path d={`M ${-width/2-8} -8 Q 0 -38 ${width/2+8} -8`} className="niche-glow" />
        </> : <path d={`M ${-width/2+4} 12 Q 0 -4 ${width/2-4} 12`} className="empty-niche-mark" />}
        <path d={`M ${-width/2-5} 23 H ${width/2+5}`} className="niche-sill" />
        <text x="0" y="34" textAnchor="middle" className="niche-number">{String(i+1).padStart(2,"0")}</text>
      </g>;
    })}
  </g>;
}

function TowerArtwork({ watchedCount }: { watchedCount: number }) {
  const segments = useMemo(() => visibleSegments(), []);
  const progressSegments = useMemo(() => visibleSegments(1800, watchedCount > 1 ? (watchedCount - 1) / 99 : 0), [watchedCount]);
  return <svg className="babylon-svg" viewBox="0 0 1000 900" role="img" aria-label={`Teraslı Babil Sinema Kulesi, ${watchedCount} / 100 izlenen içerik`}>
    <defs>
      <linearGradient id="basalt" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#161412"/><stop offset=".48" stopColor="#2d251e"/><stop offset="1" stopColor="#12100e"/>
      </linearGradient>
      <linearGradient id="terrace-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#907452"/><stop offset=".22" stopColor="#4b3a2b"/><stop offset="1" stopColor="#211a15"/>
      </linearGradient>
      <linearGradient id="walkway" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d0b184"/><stop offset=".22" stopColor="#806448"/><stop offset="1" stopColor="#30251c"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0bb"/><stop offset=".5" stopColor="#c69a56"/><stop offset="1" stopColor="#6c4825"/>
      </linearGradient>
      {Array.from({length:360},(_,h)=><linearGradient key={h} id={`poster-${h}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={`hsl(${h},62%,62%)`}/><stop offset="1" stopColor={`hsl(${(h+36)%360},65%,13%)`}/></linearGradient>)}
      <filter id="amber-glow" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="tower-shadow" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>

    <g className="sky-stars">{Array.from({length:54},(_,i)=><circle key={i} cx={(i*173+41)%940+30} cy={(i*97+23)%290+18} r={i%5===0?1.8:.9} className="sky-star"/>)}</g>
    <g className="tower-clouds"><path d="M0 340 Q100 285 205 326 T410 320 T620 326 T820 310 T1000 335 V500 H0Z"/><path d="M0 425 Q140 365 270 408 T520 395 T770 410 T1000 385 V530 H0Z"/></g>

    <ellipse cx="500" cy="830" rx="425" ry="42" className="tower-ground-shadow"/>
    <path d="M100 815 L900 815 L858 858 L142 858Z" className="tower-foundation"/>
    <path d="M110 815 H890" className="tower-foundation-line"/>

    {/* Solid, opaque truncated-cone masonry core */}
    <path d="M145 814 C190 650 265 495 330 350 C390 220 430 160 500 145 C570 160 610 220 670 350 C735 495 810 650 855 814Z" fill="url(#basalt)" stroke="#72583e" strokeWidth="4"/>
    <path d="M190 790 C245 630 305 495 365 360 C420 235 450 185 500 175 C550 185 580 235 635 360 C695 495 755 630 810 790" fill="none" stroke="#080706" strokeWidth="18" opacity=".55"/>
    <g className="masonry-course">
      <path d="M185 735 Q500 775 815 735 M225 645 Q500 687 775 645 M270 555 Q500 595 730 555 M310 465 Q500 505 690 465 M355 375 Q500 413 645 375 M400 285 Q500 315 600 285" />
      <path d="M250 680 L285 690 M715 680 L750 690 M300 590 L335 600 M665 590 L700 600 M345 500 L375 508 M625 500 L655 508 M390 410 L420 418 M580 410 L610 418" />
    </g>

    {/* Each visible front-facing helix section is a thick terrace: wall + projecting elliptical walkway */}
    {segments.map((points,i)=><g key={i} className="terrace-segment">
      <path d={ribbonPath(points,35)} className="terrace-wall"/>
      <path d={rampLine(points,-34)} className="terrace-upper-edge"/>
      <path d={rampLine(points,34)} className="terrace-lower-edge"/>
      <path d={rampLine(points,24)} className="terrace-shadow-line"/>
      <path d={rampLine(points,-35)} className="walkway-top"/>
      <path d={rampLine(points,-28)} className="walkway-highlight"/>
      {points.filter((_,j)=>j%36===0).map((p,j)=><path key={j} d={`M ${p.x-7} ${p.y-36} l 0 -9 q 7 -5 14 0 l 0 9`} className="terrace-baluster"/> )}
    </g>)}

    {/* Front face niches are embedded into the stone wall, never floating in front of the whole tower */}
    <Niches watchedCount={watchedCount}/>

    {progressSegments.map((points,i)=><path key={i} d={rampLine(points,31)} className="terrace-progress"/> )}

    {/* Unified elliptical perspective for the upper temple and its terrace */}
    <g className="summit-temple">
      <ellipse cx="500" cy="160" rx="100" ry="25" className="temple-shadow"/>
      <path d="M400 150 Q500 181 600 150 L586 119 Q500 145 414 119Z" className="temple-terrace"/>
      <ellipse cx="500" cy="119" rx="86" ry="22" className="temple-drum"/>
      <path d="M414 119 Q420 76 500 62 Q580 76 586 119 Q500 145 414 119Z" className="temple-dome"/>
      <ellipse cx="500" cy="75" rx="65" ry="17" className="temple-dome-ring"/>
      <path d="M430 107 Q500 127 570 107 M420 124 Q500 149 580 124" className="temple-bands"/>
      <path d="M435 116 V86 Q442 77 450 86 V119 M470 123 V81 Q478 72 486 81 V126 M514 126 V81 Q522 72 530 81 V123 M550 119 V86 Q558 77 565 86 V116" className="temple-columns"/>
      <path d="M500 61 V39" className="temple-finial"/>
    </g>

    {watchedCount === 100 && <g className="completion-beam"><path d="M500 42 L500 -35" /><path d="M500 42 L484 -28 L516 -28Z"/></g>}
  </svg>;
}

export default function PosterWall() {
  const [watchedCount,setWatchedCount]=useState(0);
  const progress=watchedCount/TOTAL_POSTERS;
  const atmosphereStyle={
    "--earth-opacity":1-progress*.92,
    "--cloud-opacity":.12+progress*.55,
    "--space-opacity":progress,
    "--star-opacity":.2+progress*.8,
  } as CSSProperties;
  return <main className="babylon-page helix-page" style={atmosphereStyle}>
    <div className="atmosphere-earth"/><div className="atmosphere-clouds"/><div className="atmosphere-space"/>
    <header className="babylon-header">
      <div className="brand-block"><span className="eyebrow">CINE BABYLON TOWER · YOUR FILM JOURNEY</span><h1>Babil Sinema Kulesi</h1><p>Her izleme, taş teraslarda zirveye doğru yeni bir kat oluşturur.</p></div>
      <div className="test-controls" aria-label="Kule test kontrolleri"><span className="test-label">TEST KONTROLÜ</span>
        <button type="button" onClick={()=>setWatchedCount(c=>Math.min(100,c+1))} disabled={watchedCount===100}>+1 İçerik İzle</button>
        <button type="button" onClick={()=>setWatchedCount(c=>Math.min(100,c+10))} disabled={watchedCount===100}>+10 İçerik İzle</button>
        <button type="button" className="reset-button" onClick={()=>setWatchedCount(0)}>Sıfırla</button>
      </div>
    </header>
    <section className="tower-scene">
      <div className="tower-caption"><span>SARMAL YÜKSELİŞ</span><strong>{String(watchedCount).padStart(3,"0")} <i>/ 100</i></strong><div className="progress-track"><span style={{width:`${progress*100}%`}}/></div><small>{Math.floor(watchedCount/10)} / 10 TAM TUR DİLİMİ</small></div>
      <div className="tower-visual"><TowerArtwork watchedCount={watchedCount}/></div>
      <div className="tower-legend"><span><i className="legend-empty"/> BOŞ NİŞ</span><span><i className="legend-poster"/> İZLENEN POSTER</span><span><i className="legend-gold"/> TAŞ TERAS IŞIĞI</span></div>
    </section>
    <footer className="babylon-footer"><span>100 POSTER · 5 HELİS TURU · TERASLI TAŞ MİMARİ</span><span>{watchedCount===100?"KULE TAMAMLANDI · ZİRVE IŞIĞI YANDI":`${100-watchedCount} İÇERİK DAHA · İNŞAAT SÜRÜYOR`}</span></footer>
  </main>;
}
