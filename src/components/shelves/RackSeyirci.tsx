import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "seyirci", title: "Seyirci", minFilms: 0, maxFilms: 49, capacity: 50, layout: { units: 1, tiers: 5, dvdsPerRow: 10 } };

export default function RackSeyirci(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-seyirci">
      <div className="cbt-rack-sign" aria-label="Seyirci">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Seyirci</strong>
          <small>İLK ADIM · FİLM KOLEKSİYONU</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
