import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "tutkun", title: "Film Tutkunu", minFilms: 50, maxFilms: 149, capacity: 150, layout: { units: 3, tiers: 5, dvdsPerRow: 10 } };

export default function RackTutkun(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-tutkun">
      <div className="cbt-rack-sign" aria-label="Film Tutkunu">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Film Tutkunu</strong>
          <small>SİNEMA TUTKUSU · FİLM KOLEKSİYONU</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
