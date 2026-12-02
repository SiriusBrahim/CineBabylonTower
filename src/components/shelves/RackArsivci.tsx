import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "arsivci", title: "Arşivci / Koleksiyoner", minFilms: 150, maxFilms: 399, capacity: 400, layout: { units: 4, tiers: 10, dvdsPerRow: 10 } };

export default function RackArsivci(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-arsivci">
      <div className="cbt-rack-sign" aria-label="Arşivci">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Arşivci</strong>
          <small>KOLEKSİYONER · FİLM ARŞİVİ</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
