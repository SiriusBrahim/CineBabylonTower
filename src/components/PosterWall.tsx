import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

const TOTAL_SLOTS = 100;
const TURNS = 5; // Kule etrafında 5 tam sarmal turu

// Posterler ve rampa şeritleri için TEK ORTAK MATEMATİK FORMÜLÜ
function getSpiralPosition(t: number) {
  // t: 0 (taban) -> 1 (zirve)
  const theta = -Math.PI * 0.48 + t * TURNS * Math.PI * 2;
  const depth = Math.cos(theta); // +1: tam ön merkez, 0: kenar, -1: arka
  const radius = 340 * (1 - t * 0.72);
  const x = 500 + Math.sin(theta) * radius;
  // Elips kavisi hem rampada hem posterde birebir aynı hesaplanır
  const y = 785 - t * 610 + Math.cos(theta) * 16 * (1 - t * 0.5);

  return { x, y, theta, depth, radius };
}

export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);
  const progress = watchedCount / TOTAL_SLOTS;
  const completedFloors = Math.floor(watchedCount / 10);

  // İnşa edilen aktif yükseklik: İzlenen içerik + önde bekleyen 4 inşaat yuvası
  const builtLimit = Math.min(TOTAL_SLOTS, watchedCount + 4);
  const maxBuiltT = Math.max(0.04, (builtLimit - 1) / (TOTAL_SLOTS - 1));
  const currentTopY = 785 - maxBuiltT * 610; // Kulenin şu an ulaştığı en üst Y noktası

  // 1. Ön yüzdeki aktif poster yuvaları (Sadece inşa edilen seviyeye kadar üretilir)
  const visibleSlots = useMemo(() => {
    const slots = [];

    for (let i = 0; i < builtLimit; i++) {
      const t = i / (TOTAL_SLOTS - 1);
      const { x, y, theta, depth } = getSpiralPosition(t);

      // Sadece kulenin ön yarısındakileri çiz
      if (depth >= -0.06) {
        const perspective = Math.max(0.18, depth);
        const width = 40 * (1 - t * 0.36);
        const height = 52 * (1 - t * 0.34);

        // Rampanın o noktadaki gerçek eğimi (türevi) ile birebir aynı skewY
        const skewY = -6.5 * perspective;

        slots.push({
          index: i,
          x,
          y,
          scaleX: perspective,
          width,
          height,
          skewY,
          depth,
          hue: (i * 31 + 24) % 360,
        });
      }
    }

    // Arkadan öne doğru sırala
    return slots.sort((a, b) => a.depth - b.depth);
  }, [builtLimit]);

  // 2. Rampalar ve Taş Gövde Katmanları (Posterlerle %100 aynı formülü kullanır)
  const { spiralRibbons, towerBodySegments } = useMemo(() => {
    const ribbons: { d: string; key: number; isScaffold: boolean }[] = [];
    const segments: { d: string; key: number }[] = [];
    const totalSteps = 240;

    // Kule gövdesini sadece inşa edilen \`maxBuiltT\` yüksekliğine kadar adım adım ör
    const activeSteps = Math.max(8, Math.floor(totalSteps * maxBuiltT));

    for (let s = 0; s < activeSteps; s++) {
      const t1 = s / totalSteps;
      const t2 = (s + 1) / totalSteps;
      const r1 = 344 * (1 - t1 * 0.72);
      const r2 = 344 * (1 - t2 * 0.72);
      const y1 = 795 - t1 * 610;
      const y2 = 795 - t2 * 610;

      segments.push({
        key: s,
        d: \`M \${(500 - r1).toFixed(1)} \${y1.toFixed(1)} L \${(500 - r2).toFixed(1)} \${y2.toFixed(1)} L \${(500 + r2).toFixed(1)} \${y2.toFixed(1)} L \${(500 + r1).toFixed(1)} \${y1.toFixed(1)} Z\`,
      });
    }

    // Her sarmal tur için posterlerin tam altından geçen rampa şeridi
    for (let turn = 0; turn < TURNS; turn++) {
      const topPts: string[] = [];
      const botPts: string[] = [];
      const steps = 40;
      let hasAnyPoint = false;

      for (let s = 0; s <= steps; s++) {
        // Ön yüz açısı: -PI/2 (sol kenar) -> +PI/2 (sağ kenar)
        const angle = -Math.PI / 2 + (s / steps) * Math.PI;
        // Bu açının karşılık geldiği t değeri
        const t = (turn + (angle + Math.PI * 0.48) / (Math.PI * 2)) / TURNS;

        if (t < 0 || t > maxBuiltT) continue;
        hasAnyPoint = true;

        const { x, y } = getSpiralPosition(t);
        const thickness = 13 * (1 - t * 0.38);

        topPts.push(\`\${x.toFixed(1)},\${(y + 1).toFixed(1)}\`);
        botPts.unshift(\`\${x.toFixed(1)},\${(y + 1 + thickness).toFixed(1)}\`);
      }

      if (hasAnyPoint && topPts.length > 2) {
        ribbons.push({
          key: turn,
          isScaffold: turn * 20 >= watchedCount,
          d: \`M \${topPts.join(" L ")} L \${botPts.join(" L ")} Z\`,
        });
      }
    }

    return { spiralRibbons: ribbons, towerBodySegments: segments };
  }, [maxBuiltT, watchedCount]);

  const atmosphereStyle = {
    "--tower-progress": progress,
    "--sky-warmth": 1 - progress,
  } as CSSProperties;

  return (
    <main className="babylon-page" style={atmosphereStyle}>
      <div className="atmosphere-earth" />
      <div className="atmosphere-clouds" />
      <div className="atmosphere-space" />

      <header className="babylon-header">
        <div className="brand-block">
          <span className="eyebrow">CINE BABYLON TOWER · YOUR FILM JOURNEY</span>
          <h1>Babil Sinema Kulesi</h1>
          <p>Kuleni sıfırdan inşa et. Her izlediğin içerik yeni bir taş koyar ve zirveye yükseltir.</p>
        </div>
        <div className="test-controls" aria-label="Kule test kontrolleri">
          <span className="test-label">TEST KONTROLÜ</span>
          <button
            type="button"
            onClick={() => setWatchedCount((c) => Math.min(TOTAL_SLOTS, c + 1))}
            disabled={watchedCount === TOTAL_SLOTS}
          >
            +1 İçerik İzle
          </button>
          <button
            type="button"
            onClick={() => setWatchedCount((c) => Math.min(TOTAL_SLOTS, c + 10))}
            disabled={watchedCount === TOTAL_SLOTS}
          >
            +10 İçerik İzle
          </button>
          <button
            type="button"
            className="reset-button"
            onClick={() => setWatchedCount(0)}
          >
            Sıfırla
          </button>
        </div>
      </header>

      <section className="tower-scene">
        <div className="tower-caption">
          <span>İNŞA EDİLEN YÜKSEKLİK</span>
          <strong>
            {String(watchedCount).padStart(3, "0")} <i>/ 100</i>
          </strong>
          <div className="progress-track">
            <span style={{ width: \`\${progress * 100}%\` }} />
          </div>
          <small>
            {watchedCount === 0
              ? "TEMEL ATILDI · İLK İÇERİĞİNİ İZLE"
              : \`\${completedFloors} / 10 KAT TAMAMLANDI\`}
          </small>
        </div>

        <div className="tower-visual">
          <svg
            className="babylon-svg"
            viewBox="0 0 1000 880"
            role="img"
            aria-label={\`Yükselen Babil Sinema Kulesi. \${watchedCount} / 100 katman inşa edildi.\`}
          >
            <defs>
              <clipPath id="tower-cone-clip">
                <path d="M 148 815 L 402 155 L 598 155 L 852 815 Z" />
              </clipPath>

              <linearGradient id="babylon-body-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0d0b0a" />
                <stop offset="22%" stopColor="#261f19" />
                <stop offset="50%" stopColor="#3b3026" />
                <stop offset="78%" stopColor="#221c16" />
                <stop offset="100%" stopColor="#0b0908" />
              </linearGradient>

              <linearGradient id="terrace-ledge-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3d3022" />
                <stop offset="50%" stopColor="#d4ad72" />
                <stop offset="100%" stopColor="#33281c" />
              </linearGradient>

              <linearGradient id="crown-gold-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe7b3" />
                <stop offset="55%" stopColor="#c59449" />
                <stop offset="100%" stopColor="#5c4018" />
              </linearGradient>

              <filter id="slot-amber-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Gelecekteki Hedef Kule Silüeti (Hayalet Rehber Çizgisi - Kullanıcı nereye ulaşacağını görür) */}
            <path
              d="M 150 815 L 404 155 L 596 155 L 850 815 Z"
              fill="rgba(255, 225, 175, 0.02)"
              stroke="rgba(201, 155, 82, 0.16)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />

            {/* Zemin Gölgesi ve Taş Kaide (Her zaman görünür) */}
            <ellipse cx="500" cy="825" rx="410" ry="26" fill="rgba(0,0,0,0.65)" />
            <path d="M 120 815 L 880 815 L 910 838 L 90 838 Z" fill="#1b1612" stroke="#6e563b" strokeWidth="1.4" />

            {/* İnşa Edilen Kule Gövdesi (İzlenen içerik arttıkça aşağıdan yukarı yükselir) */}
            <g clipPath="url(#tower-cone-clip)">
              {towerBodySegments.map((seg) => (
                <path
                  key={seg.key}
                  d={seg.d}
                  fill="url(#babylon-body-grad)"
                />
              ))}

              {/* 1. Poster Yuvaları (Tam olarak rampa çizgisinin üzerine oturur) */}
              {visibleSlots.map((slot) => {
                const isWatched = slot.index < watchedCount;
                const w = slot.width;
                const h = slot.height;
                const archR = w / 2;
                const bodyH = h - archR;
                const archPath = \`M \${-w / 2} 0 L \${-w / 2} \${-bodyH} A \${archR} \${archR} 0 0 1 \${w / 2} \${-bodyH} L \${w / 2} 0 Z\`;

                return (
                  <g
                    key={slot.index}
                    transform={\`translate(\${slot.x.toFixed(1)}, \${slot.y.toFixed(1)}) skewY(\${slot.skewY.toFixed(2)}) scale(\${slot.scaleX.toFixed(3)}, 1)\`}
                    opacity={0.45 + slot.depth * 0.55}
                  >
                    <path
                      d={archPath}
                      fill={isWatched ? \`hsl(\${slot.hue}, 58%, 42%)\` : "rgba(18, 15, 13, 0.65)"}
                      stroke={isWatched ? "#ffd88a" : "#8a6d4b"}
                      strokeWidth={isWatched ? 1.8 : 1.1}
                      strokeDasharray={isWatched ? undefined : "3 2"}
                      filter={isWatched ? "url(#slot-amber-glow)" : undefined}
                    />

                    {isWatched ? (
                      <g>
                        <path d={archPath} fill="url(#crown-gold-grad)" opacity="0.28" />
                        <circle cx="0" cy={-h * 0.48} r={w * 0.22} fill="#fff3d1" opacity="0.85" />
                      </g>
                    ) : (
                      /* Sıradaki inşaat yuvası işareti (+) */
                      <text
                        x="0"
                        y={-h * 0.35}
                        textAnchor="middle"
                        fill="#a8865c"
                        fontSize={Math.max(10, w * 0.35)}
                        opacity="0.85"
                      >
                        +
                      </text>
                    )}
                  </g>
                );
              })}

              {/* 2. Sarmal Taş Yürüme Yolları (Poster tabanlarıyla %100 çakışık) */}
              {spiralRibbons.map((ribbon) => (
                <path
                  key={ribbon.key}
                  d={ribbon.d}
                  fill="url(#terrace-ledge-grad)"
                  stroke="#241c14"
                  strokeWidth="1"
                  opacity={ribbon.isScaffold ? 0.55 : 1}
                />
              ))}

              {/* İnşaat İskelesi / Aktif Zirve Işık Çizgisi (Kule yükseldikçe yukarı çıkar) */}
              {watchedCount < TOTAL_SLOTS && (
                <g transform={\`translate(500, \${currentTopY.toFixed(1)})\`}>
                  <line
                    x1="-350"
                    y1="0"
                    x2="350"
                    y2="0"
                    stroke="#ffd280"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                </g>
              )}
            </g>

            {/* Zirve Gözlem Tapınağı (Kule 100/100 olduğunda zirveye oturur, öncesinde silüet olarak bekler) */}
            <g
              transform="translate(500, 155)"
              opacity={watchedCount === TOTAL_SLOTS ? 1 : 0.14}
            >
              <ellipse cx="0" cy="0" rx="102" ry="16" fill="#292018" stroke="#c99b52" strokeWidth="1.8" />
              <path
                d="M -86 -2 L -74 -48 L 74 -48 L 86 -2 A 86 14 0 0 1 -86 -2 Z"
                fill="url(#babylon-body-grad)"
                stroke="#b88942"
                strokeWidth="1.4"
              />
              <path
                d="M -74 -48 Q 0 -105 74 -48 A 74 12 0 0 1 -74 -48 Z"
                fill="url(#crown-gold-grad)"
              />
              <line x1="0" y1="-76" x2="0" y2="-106" stroke="#ffe5a3" strokeWidth="2.5" />
              <circle
                cx="0"
                cy="-110"
                r={watchedCount === TOTAL_SLOTS ? 8 : 4}
                fill="#fff2cc"
                filter={watchedCount === TOTAL_SLOTS ? "url(#slot-amber-glow)" : undefined}
              />
            </g>
          </svg>
        </div>

        <div className="tower-legend">
          <span><i className="legend-empty" /> SIRADAKİ İNŞAAT YUVASI</span>
          <span><i className="legend-poster" /> İZLENEN İÇERİK</span>
          <span><i className="legend-gold" /> YÜKSELEN SARMAL</span>
        </div>
      </section>

      <footer className="babylon-footer">
        <span>0'DAN 100'E İNŞA · SARMAL BABİL KULESİ</span>
        <span>
          {watchedCount === TOTAL_SLOTS
            ? "KULE TAMAMLANDI · ZİRVE TAPINAĞI AÇILDI"
            : \`ZİRVEYE \${TOTAL_SLOTS - watchedCount} İÇERİK KALDI\`}
        </span>
      </footer>
    </main>
  );
}
