import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "ustat", title: "Üstat / Auteur Koleksiyoner", minFilms: 2500, maxFilms: null, capacity: 5000, layout: { units: 20, tiers: 10, dvdsPerRow: 25 } };

export default function RackUstat(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-ustat">
      <div className="cbt-rack-sign" aria-label="Üstat">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Üstat</strong>
          <small>AUTEUR KOLEKSİYONER · USTA ARŞİVİ</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
