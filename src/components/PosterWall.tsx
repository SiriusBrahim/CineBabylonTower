import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

const TOTAL_POSTERS = 100;
const HELIX_TURNS = 5;

type Point = { x: number; y: number; depth: number; theta: number; radius: number; scaleX: number; skew: number };

function helixPoint(index: number): Point {
  const t = index / (TOTAL_POSTERS - 1);
  const theta = t * HELIX_TURNS * 2 * Math.PI;
  const radius = 360 * (1 - t * 0.72);
  const depth = Math.cos(theta);
  const x = 500 + Math.sin(theta) * radius;
  const y = 780 - t * 650;
  const t0 = Math.max(0, t - 0.001);
  const t1 = Math.min(1, t + 0.001);
  const x0 = 500 + Math.sin(t0 * HELIX_TURNS * 2 * Math.PI) * (360 * (1 - t0 * 0.72));
  const x1 = 500 + Math.sin(t1 * HELIX_TURNS * 2 * Math.PI) * (360 * (1 - t1 * 0.72));
  const y0 = 780 - t0 * 650;
  const y1 = 780 - t1 * 650;
  const slope = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  const skew = Math.max(-6, Math.min(6, slope * 0.12));
  return { x, y, depth, theta, radius, scaleX: Math.max(0.25, depth), skew };
}

function frontRoute(limit = 1): string {
  const parts: string[] = [];
  const samples = 1600;
  let drawing = false;
  for (let i = 0; i <= Math.floor(samples * limit); i += 1) {
    const t = i / samples;
    const theta = t * HELIX_TURNS * 2 * Math.PI;
    const depth = Math.cos(theta);
    if (depth >= -0.05) {
      const radius = 360 * (1 - t * 0.72);
      const x = 500 + Math.sin(theta) * radius;
      const y = 780 - t * 650;
      parts.push(`${drawing ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      drawing = true;
    } else {
      drawing = false;
    }
  }
  return parts.join(" ");
}

function TowerPoster({ index, watched, latest }: { index: number; watched: boolean; latest: boolean }) {
  const p = helixPoint(index);
  const width = 43 * p.scaleX;
  const height = 49;
  const hue = (index * 19 + 28) % 360;
  const edgeShade = 0.58 + Math.max(0, p.depth) * 0.42;
  const transform = `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) skewY(${p.skew.toFixed(2)}) scale(${p.scaleX.toFixed(3)} 1)`;

  return (
    <g
      className={`helix-poster ${watched ? "is-watched" : "is-empty"} ${latest ? "is-latest" : ""}`}
      transform={transform}
      style={{ opacity: 0.72 + Math.max(0, p.depth) * 0.28, filter: `brightness(${edgeShade})` }}
    >
      {watched && <rect x={-width / 2 - 8} y={-height / 2 - 7} width={width + 16} height={height + 14} rx="5" className="poster-halo" />}
      <rect x={-width / 2 - 3} y={-height / 2 - 4} width={width + 6} height={height + 8} rx="3" className="poster-stone-frame" />
      {watched ? (
        <g>
          <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="1.5" fill={`url(#poster-${hue})`} stroke="#f7d9a1" strokeWidth="1" />
          <path d={`M ${-width / 2 + 2} ${-height / 2 + height * .62} Q 0 ${-height / 2 + height * .18} ${width / 2 - 2} ${-height / 2 + height * .55} V ${height / 2 - 2} H ${-width / 2 + 2}Z`} fill="rgba(13,18,27,.48)" />
          <circle cx="0" cy={-height * .08} r={Math.max(2, width * .1)} fill="#fff0c8" opacity=".9" />
          <path d={`M ${-width * .3} ${height * .32} H ${width * .3}`} stroke="#ffe7bd" strokeWidth="1" opacity=".85" />
        </g>
      ) : (
        <g className="poster-placeholder">
          <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="1.5" />
          <path d={`M ${-width * .28} 0 H ${width * .28}`} />
          <path d={`M ${-width * .28} 9 H ${width * .28}`} />
        </g>
      )}
      <text x="0" y={height / 2 + 10} textAnchor="middle" className="poster-index">{String(index + 1).padStart(2, "0")}</text>
    </g>
  );
}

function StoneSupports() {
  const supports = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const y = 220 + i * 105;
    const half = 90 + i * 42;
    return { y, half };
  }), []);
  return (
    <g className="stone-supports">
      {supports.map(({ y, half }, i) => (
        <g key={i}>
          <path d={`M ${500 - half} ${y + 72} V ${y + 25} Q ${500 - half} ${y - 18} 500 ${y - 18} Q ${500 + half} ${y - 18} ${500 + half} ${y + 25} V ${y + 72}`} className="support-arch" />
          <path d={`M ${500 - half - 13} ${y + 72} H ${500 + half + 13}`} className="support-cap" />
        </g>
      ))}
      <path d="M500 150 C430 250 420 350 500 450 C580 550 570 650 500 790" className="rear-spine" />
      <path d="M500 150 C570 250 580 350 500 450 C420 550 430 650 500 790" className="rear-spine rear-spine-alt" />
    </g>
  );
}

function TowerArtwork({ watchedCount }: { watchedCount: number }) {
  const posters = useMemo(() => Array.from({ length: TOTAL_POSTERS }, (_, i) => i), []);
  const route = useMemo(() => frontRoute(), []);
  const progress = watchedCount > 1 ? (watchedCount - 1) / (TOTAL_POSTERS - 1) : 0;
  const progressRoute = useMemo(() => frontRoute(progress), [progress]);

  return (
    <svg className="babylon-svg" viewBox="0 0 1000 900" role="img" aria-label={`Beş turlu sarmal Babil Sinema Kulesi. ${watchedCount} / 100 poster yuvası dolu.`}>
      <defs>
        <linearGradient id="stone-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1e1b18" />
          <stop offset=".5" stopColor="#3a3127" />
          <stop offset="1" stopColor="#1e1b18" />
        </linearGradient>
        <linearGradient id="ramp-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a58a68" />
          <stop offset=".35" stopColor="#594735" />
          <stop offset="1" stopColor="#211d1b" />
        </linearGradient>
        <linearGradient id="poster-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0c6" stopOpacity=".95" />
          <stop offset="1" stopColor="#e89b4b" stopOpacity="0" />
        </linearGradient>
        {Array.from({ length: 360 }, (_, hue) => (
          <linearGradient key={hue} id={`poster-${hue}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${hue}, 62%, 58%)`} />
            <stop offset="1" stopColor={`hsl(${(hue + 34) % 360}, 66%, 14%)`} />
          </linearGradient>
        ))}
        <filter id="warm-halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="gold-halo" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      <g className="sky-stars">
        {Array.from({ length: 54 }, (_, i) => {
          const x = (i * 173 + 41) % 940 + 30;
          const y = (i * 97 + 23) % 290 + 18;
          return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.8 : .9} className="sky-star" style={{ animationDelay: `${(i % 9) * .35}s` }} />;
        })}
      </g>
      <g className="tower-clouds">
        <path d="M0 330 Q90 285 190 325 T390 320 T590 325 T800 310 T1000 330 V470 H0Z" />
        <path d="M0 405 Q130 350 260 395 T510 380 T760 398 T1000 370 V510 H0Z" />
      </g>

      <ellipse cx="500" cy="832" rx="440" ry="42" className="tower-ground-shadow" />
      <path d="M90 815 L910 815 L865 856 L135 856Z" className="tower-foundation" />
      <path d="M105 815 H895" className="tower-foundation-line" />

      <g className="tower-mass">
        <path d="M105 820 Q145 650 245 470 Q330 300 410 170 Q500 75 590 170 Q670 300 755 470 Q855 650 895 820Z" className="tower-silhouette" />
        <path d="M160 810 Q205 650 285 500 Q365 330 435 190 Q500 120 565 190 Q635 330 715 500 Q795 650 840 810Z" className="tower-inner-shadow" />
        <StoneSupports />
      </g>

      <g className="helix-route helix-route-front">
        <path d={route} className="ramp-shadow" />
        <path d={route} className="ramp-band" />
        <path d={route} className="ramp-edge ramp-edge-lower" />
        <path d={route} className="ramp-edge ramp-edge-upper" />
      </g>
      <g className="helix-progress"><path d={progressRoute} className="ramp-progress" /></g>

      <g className="poster-layer poster-layer-front">
        {posters.map((index) => {
          const p = helixPoint(index);
          return p.depth >= -0.05 ? <TowerPoster key={index} index={index} watched={index < watchedCount} latest={index === watchedCount - 1} /> : null;
        })}
      </g>

      <g className="tower-crown">
        <ellipse cx="500" cy="145" rx="92" ry="23" className="crown-base-shadow" />
        <path d="M408 142 Q410 105 438 91 Q500 66 562 91 Q590 105 592 142 Q500 169 408 142Z" className="crown-dome" />
        <ellipse cx="500" cy="91" rx="62" ry="17" className="crown-upper-ring" />
        <ellipse cx="500" cy="142" rx="92" ry="23" className="crown-ring" />
        <path d="M432 112 Q500 132 568 112 M420 128 Q500 151 580 128" className="crown-terrace-lines" />
        <path d="M445 91 V70 M475 82 V62 M525 82 V62 M555 91 V70" className="crown-columns" />
        <circle cx="500" cy="67" r="6" />
      </g>
      <path d="M100 820 Q500 860 900 820" className="tower-outline" />
    </svg>
  );
}

export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);
  const progress = watchedCount / TOTAL_POSTERS;
  const atmosphereStyle = {
    "--earth-opacity": 1 - progress * .92,
    "--cloud-opacity": .12 + progress * .55,
    "--space-opacity": progress,
    "--star-opacity": .2 + progress * .8,
  } as CSSProperties;

  return (
    <main className="babylon-page helix-page" style={atmosphereStyle}>
      <div className="atmosphere-earth" />
      <div className="atmosphere-clouds" />
      <div className="atmosphere-space" />
      <header className="babylon-header">
        <div className="brand-block">
          <span className="eyebrow">CINE BABYLON TOWER · YOUR FILM JOURNEY</span>
          <h1>Babil Sinema Kulesi</h1>
          <p>Her film sarmala eklenen bir taş; her izleme zirveye doğru bir dönüş.</p>
        </div>
        <div className="test-controls" aria-label="Kule test kontrolleri">
          <span className="test-label">TEST KONTROLÜ</span>
          <button type="button" onClick={() => setWatchedCount((count) => Math.min(TOTAL_POSTERS, count + 1))} disabled={watchedCount === TOTAL_POSTERS}>+1 İçerik İzle</button>
          <button type="button" onClick={() => setWatchedCount((count) => Math.min(TOTAL_POSTERS, count + 10))} disabled={watchedCount === TOTAL_POSTERS}>+10 İçerik İzle</button>
          <button type="button" className="reset-button" onClick={() => setWatchedCount(0)}>Sıfırla</button>
        </div>
      </header>

      <section className="tower-scene">
        <div className="tower-caption">
          <span>SARMAL YÜKSELİŞ</span>
          <strong>{String(watchedCount).padStart(3, "0")} <i>/ 100</i></strong>
          <div className="progress-track"><span style={{ width: `${progress * 100}%` }} /></div>
          <small>{Math.floor(watchedCount / 10)} / 10 TAM TUR DİLİMİ</small>
        </div>
        <div className="tower-visual"><TowerArtwork watchedCount={watchedCount} /></div>
        <div className="tower-legend">
          <span><i className="legend-empty" /> BOŞ YUVA</span>
          <span><i className="legend-poster" /> İZLENEN POSTER</span>
          <span><i className="legend-gold" /> IŞIKLI RAMPA</span>
        </div>
      </section>

      <footer className="babylon-footer">
        <span>100 POSTER · 5 HELİS TURU · TEK KESİNTİSİZ ROTA</span>
        <span>{watchedCount === TOTAL_POSTERS ? "KULE TAMAMLANDI · ZİRVEYE ULAŞTIN" : `${TOTAL_POSTERS - watchedCount} İÇERİK DAHA · SARMAL YÜKSELİŞ SÜRÜYOR`}</span>
      </footer>
    </main>
  );
}
