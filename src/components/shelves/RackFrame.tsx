import { memo, useMemo } from "react";
import type { TierConfig } from "./shelfTiers";

const DEMO_FILMS = [
  "Interstellar", "The Matrix", "Inception", "Ex Machina", "Arrival", "The Martian",
  "Blade Runner 2049", "Her", "Gravity", "District 9", "Annihilation", "Looper",
  "Moon", "Children of Men", "Edge of Tomorrow", "The Prestige", "Snowpiercer",
  "Dune", "Gattaca", "Minority Report", "Alien", "The Truman Show"
];

type Props = { config: TierConfig; watchedCount: number; onSelect: (title: string, index: number) => void };

const RackUnit = memo(function RackUnit({ unitIndex, config, watchedCount, onSelect }: {
  unitIndex: number; config: TierConfig; watchedCount: number; onSelect: Props["onSelect"];
}) {
  const { tiers, dvdsPerRow } = config.layout;
  const unitCapacity = tiers * dvdsPerRow;
  const firstIndex = unitIndex * unitCapacity;
  const rowWidth = dvdsPerRow * 20 - 5;
  const unitWidth = rowWidth + 40;
  const centered = unitIndex - (config.layout.units - 1) / 2;
  const angle = config.layout.units === 1 ? 0 : Math.max(-22, Math.min(22, centered * (config.layout.units >= 10 ? 2.35 : 5.2)));
  const depth = Math.abs(centered) * Math.min(20, config.layout.units * 1.15);
  const xOffset = centered * (unitWidth + 5);

  return (
    <div className="cbt-rack-unit" style={{
      width: unitWidth,
      height: 15 + tiers * 155,
      gridTemplateColumns: `15px 5px ${rowWidth}px 5px 15px`,
      gridTemplateRows: `15px repeat(${tiers}, 140px 15px)`,
      transform: `translate(-50%, -50%) translateX(${xOffset}px) translateZ(${depth}px) rotateY(${-angle}deg)`,
      zIndex: 1000 - Math.round(Math.abs(centered) * 10)
    }} aria-label={`Raf ünitesi ${unitIndex + 1}, ${unitCapacity} yuva`}>
      <div className="cbt-rack-side cbt-rack-side-left" />
      <div className="cbt-rack-side cbt-rack-side-right" />
      <div className="cbt-rack-top" />
      {Array.from({ length: tiers }, (_, rowIndex) => {
        const rowStart = firstIndex + rowIndex * dvdsPerRow;
        return (
          <div className="cbt-rack-row" key={rowIndex} style={{ gridRow: rowIndex * 2 + 2, gridTemplateColumns: `repeat(${dvdsPerRow}, 15px)` }}>
            {Array.from({ length: dvdsPerRow }, (_, columnIndex) => {
              const slotIndex = rowStart + columnIndex;
              const filled = slotIndex < watchedCount;
              const title = filled ? DEMO_FILMS[slotIndex % DEMO_FILMS.length] : "";
              return (
                <button
                  type="button"
                  key={columnIndex}
                  className={`cbt-dvd-slot${filled ? " is-filled" : " is-empty"}`}
                  style={{ width: 15, height: 140 }}
                  aria-label={filled ? `Kutu ${slotIndex + 1}: ${title}` : `Boş DVD yuvası ${slotIndex + 1}`}
                  title={filled ? `${String(slotIndex + 1).padStart(4, "0")} · ${title}` : `Boş yuva ${slotIndex + 1}`}
                  onClick={() => filled && onSelect(title, slotIndex)}
                  disabled={!filled}
                >
                  {filled && <span className="cbt-dvd-spine"><b>{String(slotIndex + 1).padStart(4, "0")}</b><i>{title}</i></span>}
                </button>
              );
            })}
          </div>
        );
      })}
      {Array.from({ length: tiers }, (_, rowIndex) => (
        <div className="cbt-rack-shelf" key={rowIndex} style={{ gridRow: rowIndex * 2 + 3 }} />
      ))}
    </div>
  );
});

export default memo(function RackFrame({ config, watchedCount, onSelect }: Props) {
  const { units, tiers, dvdsPerRow } = config.layout;
  const rowWidth = dvdsPerRow * 20 - 5;
  const unitWidth = rowWidth + 40;
  const totalWidth = units * unitWidth + Math.max(0, units - 1) * 5;
  const totalHeight = 15 + tiers * 155;
  const racks = useMemo(() => Array.from({ length: units }, (_, index) => index), [units]);

  return (
    <div className="cbt-rack-scene" style={{ width: totalWidth, height: totalHeight, minWidth: totalWidth, minHeight: totalHeight }}>
      <div className="cbt-rack-sign" role="img" aria-label={config.title}>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>{config.title.split(" / ")[0]}</strong>
          <small>{config.title.includes(" / ") ? config.title.split(" / ")[1] : "CINE BABYLON · KOLEKSİYON RAFI"}</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      {racks.map(index => (
        <RackUnit key={index} unitIndex={index} config={config} watchedCount={watchedCount} onSelect={onSelect} />
      ))}
    </div>
  );
});
