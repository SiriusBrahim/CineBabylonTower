import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

const TOTAL_SLOTS = 100;
const TURNS = 5; // Kule etrafında 5 tam sarmal turu

interface SlotData {
  index: number;
  x: number;
  y: number;
  scaleX: number;
  width: number;
  height: number;
  skewY: number;
  depth: number;
  hue: number;
}

export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);
  const progress = watchedCount / TOTAL_SLOTS;
  const completedFloors = Math.floor(watchedCount / 10);

  // 100 posterin silindirik koni üzerindeki kesin sarmal koordinatları
  const { visibleSlots, spiralRibbons } = useMemo(() => {
    const slots: SlotData[] = [];

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const t = i / (TOTAL_SLOTS - 1); // 0 (taban) -> 1 (zirve)
      // Başlangıç açısı -Math.PI/2 (sol kenar) ile sağa doğru döner
      const theta = -Math.PI * 0.45 + t * TURNS * Math.PI * 2;
      const depth = Math.cos(theta); // +1: tam ön merkez, 0: kenar, -1: arka

      // Sadece ön yüzeydeki (kulenin bize bakan yarısındaki) yuvaları çiz
      if (depth >= -0.08) {
        // Tabanda 340 yarıçap, zirvede 95 yarıçap
        const radius = 340 * (1 - t * 0.72);
        const x = 500 + Math.sin(theta) * radius;
        const y = 785 - t * 610;

        // Perspektif daralması: kenarlara kıvrıldıkça yatayda incelir
        const perspective = Math.max(0.18, depth);
        const baseWidth = 42 * (1 - t * 0.38);
        const baseHeight = 56 * (1 - t * 0.35);

        // Rampanın yukarı tırmanış eğimi (soldan sağa hafif yukarı)
        const skewY = -5.5 * perspective;

        slots.push({
          index: i,
          x,
          y,
          scaleX: perspective,
          width: baseWidth,
          height: baseHeight,
          skewY,
          depth,
          hue: (i * 31 + 24) % 360,
        });
      }
    }

    // Arkadan öne doğru sırala (kenardakiler altta, tam ortadakiler en üstte)
    slots.sort((a, b) => a.depth - b.depth);

    // Her tur için taş teras yürüme yolu şeritleri (5 ön şerit)
    const ribbons: { d: string; key: number }[] = [];
    for (let turn = 0; turn < TURNS; turn++) {
      const pointsTop: string[] = [];
      const pointsBottom: string[] = [];
      const steps = 36;

      for (let s = 0; s <= steps; s++) {
        const localFrac = s / steps; // 0 (sol kenar) -> 1 (sağ kenar)
        const t = (turn + localFrac * 0.5) / TURNS;
        if (t > 1) break;

        const angle = -Math.PI / 2 + localFrac * Math.PI;
        const r = 344 * (1 - t * 0.72);
        const px = 500 + Math.sin(angle) * r;
        const py = 792 - t * 610 + Math.cos(angle) * 14; // Hafif aşağı bombeli elips kavisi
        const thickness = 14 * (1 - t * 0.4);

        pointsTop.push(`${px.toFixed(1)},${py.toFixed(1)}`);
        pointsBottom.unshift(`${px.toFixed(1)},${(py + thickness).toFixed(1)}`);
      }

      if (pointsTop.length > 2) {
        ribbons.push({
          key: turn,
          d: `M ${pointsTop.join(" L ")} L ${pointsBottom.join(" L ")} Z`,
        });
      }
    }

    return { visibleSlots: slots, spiralRibbons: ribbons };
  }, []);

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
          <p>Her izlenen içerik sarmal taş teraslarda zirveye doğru yeni bir ışık yakar.</p>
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
          <span>SARMAL YÜKSELİŞ</span>
          <strong>
            {String(watchedCount).padStart(3, "0")} <i>/ 100</i>
          </strong>
          <div className="progress-track">
            <span style={{ width: `${progress * 100}%` }} />
          </div>
          <small>{completedFloors} / 10 KATMAN AYDINLANDI</small>
        </div>

        <div className="tower-visual">
          <svg
            className="babylon-svg"
            viewBox="0 0 1000 880"
            role="img"
            aria-label={`Sarmal Babil Sinema Kulesi. ${watchedCount} / 100 yuva dolu.`}
          >
            <defs>
              {/* Kule konisi dışına taşmayı %100 engelleyen kesin kırpma maskesi */}
              <clipPath id="tower-cone-clip">
                <path d="M 145 815 L 402 155 L 598 155 L 855 815 Z" />
              </clipPath>

              {/* Silindirik derinlik veren 3 boyutlu taş gövde gradyanı */}
              <linearGradient id="babylon-body-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0d0b0a" />
                <stop offset="22%" stopColor="#261f19" />
                <stop offset="50%" stopColor="#3b3026" />
                <stop offset="78%" stopColor="#221c16" />
                <stop offset="100%" stopColor="#0b0908" />
              </linearGradient>

              {/* Taş teras yürüme yolu gradyanı */}
              <linearGradient id="terrace-ledge-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3d3022" />
                <stop offset="50%" stopColor="#c9a36b" />
                <stop offset="100%" stopColor="#33281c" />
              </linearGradient>

              {/* Zirve tapınağı altın gradyanı */}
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

            {/* Zemin Gölgesi ve Kaide */}
            <ellipse cx="500" cy="825" rx="410" ry="26" fill="rgba(0,0,0,0.65)" />
            <path d="M 120 815 L 880 815 L 910 838 L 90 838 Z" fill="#1b1612" stroke="#594631" strokeWidth="1.2" />

            {/* Kule Ana Taş Gövdesi (Kesik Koni) */}
            <path
              d="M 150 815 L 404 155 L 596 155 L 850 815 Z"
              fill="url(#babylon-body-grad)"
              stroke="#4a3b2c"
              strokeWidth="1.5"
            />

            {/* Kule İçindeki Tüm Sarmal Teras ve Posterler (Koniden taşmaz) */}
            <g clipPath="url(#tower-cone-clip)">
              {/* 1. Poster Yuvaları (Kemerli Taş Nişler) */}
              {visibleSlots.map((slot) => {
                const isWatched = slot.index < watchedCount;
                const w = slot.width;
                const h = slot.height;
                const archR = w / 2;
                const bodyH = h - archR;
                // Kemer yolu (altı düz, üstü yarım daire Babil kemeri)
                const archPath = `M ${-w / 2} 0 L ${-w / 2} ${-bodyH} A ${archR} ${archR} 0 0 1 ${w / 2} ${-bodyH} L ${w / 2} 0 Z`;

                return (
                  <g
                    key={slot.index}
                    transform={`translate(${slot.x.toFixed(1)}, ${slot.y.toFixed(1)}) skewY(${slot.skewY.toFixed(2)}) scale(${slot.scaleX.toFixed(3)}, 1)`}
                    opacity={0.45 + slot.depth * 0.55}
                  >
                    {/* Dış Taş Kemer Çerçevesi */}
                    <path
                      d={archPath}
                      fill={isWatched ? `hsl(${slot.hue}, 58%, 42%)` : "#120f0d"}
                      stroke={isWatched ? "#ffd88a" : "#6b553c"}
                      strokeWidth={isWatched ? 1.8 : 1.1}
                      filter={isWatched ? "url(#slot-amber-glow)" : undefined}
                    />

                    {/* İzlenen içerik varsa iç parıltı ve poster detayı */}
                    {isWatched ? (
                      <g>
                        <path
                          d={archPath}
                          fill="url(#crown-gold-grad)"
                          opacity="0.28"
                        />
                        <circle
                          cx="0"
                          cy={-h * 0.48}
                          r={w * 0.22}
                          fill="#fff3d1"
                          opacity="0.85"
                        />
                      </g>
                    ) : (
                      /* Boş yuva iç derinlik çizgisi */
                      <line
                        x1="0"
                        y1={-h * 0.2}
                        x2="0"
                        y2={-h * 0.72}
                        stroke="#2e251c"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                    )}
                  </g>
                );
              })}

              {/* 2. Sarmal Taş Yürüme Yolları (Posterlerin hemen altından geçen pervazlar) */}
              {spiralRibbons.map((ribbon) => (
                <path
                  key={ribbon.key}
                  d={ribbon.d}
                  fill="url(#terrace-ledge-grad)"
                  stroke="#241c14"
                  strokeWidth="1"
                />
              ))}
            </g>

            {/* Zirve Gözlem Tapınağı (Uyumlu Aşağı Bombeli Elips Perspektifi) */}
            <g transform="translate(500, 155)">
              {/* Tapınak Taban Halkası */}
              <ellipse
                cx="0"
                cy="0"
                rx="102"
                ry="16"
                fill="#292018"
                stroke="#c99b52"
                strokeWidth="1.8"
              />
              {/* Tapınak Gövdesi */}
              <path
                d="M -86 -2 L -74 -48 L 74 -48 L 86 -2 A 86 14 0 0 1 -86 -2 Z"
                fill="url(#babylon-body-grad)"
                stroke="#b88942"
                strokeWidth="1.4"
              />
              {/* Tapınak Üst Kubbesi */}
              <path
                d="M -74 -48 Q 0 -105 74 -48 A 74 12 0 0 1 -74 -48 Z"
                fill="url(#crown-gold-grad)"
                opacity={watchedCount === TOTAL_SLOTS ? 1 : 0.72}
              />
              {/* Zirve Alemi ve Tamamlanma Işığı */}
              <line x1="0" y1="-76" x2="0" y2="-106" stroke="#ffe5a3" strokeWidth="2.5" />
              <circle
                cx="0"
                cy="-110"
                r={watchedCount === TOTAL_SLOTS ? 7 : 4}
                fill="#fff2cc"
                filter={watchedCount === TOTAL_SLOTS ? "url(#slot-amber-glow)" : undefined}
              />
            </g>
          </svg>
        </div>

        <div className="tower-legend">
          <span><i className="legend-empty" /> BOŞ NİŞ</span>
          <span><i className="legend-poster" /> İZLENEN POSTER</span>
          <span><i className="legend-gold" /> SARMAL TAŞ TERAS</span>
        </div>
      </section>

      <footer className="babylon-footer">
        <span>100 POSTER YUVASI · 5 SARMAL TUR · BABİL MİMARİSİ</span>
        <span>
          {watchedCount === TOTAL_SLOTS
            ? "KULE TAMAMLANDI · ZİRVE TAPINAĞI AYDINLANDI"
            : `${TOTAL_SLOTS - watchedCount} İÇERİK DAHA · YÜKSELİŞ SÜRÜYOR`}
        </span>
      </footer>
    </main>
  );
}
