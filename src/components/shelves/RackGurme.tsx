import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "gurme", title: "Sinema Gurmesi / Eleştirmen", minFilms: 800, maxFilms: 1499, capacity: 1500, layout: { units: 10, tiers: 10, dvdsPerRow: 15 } };

export default function RackGurme(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-gurme">
      <div className="cbt-rack-sign" aria-label="Sinema Gurmesi">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Sinema Gurmesi</strong>
          <small>ELEŞTİRMEN · SEÇKİ</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
