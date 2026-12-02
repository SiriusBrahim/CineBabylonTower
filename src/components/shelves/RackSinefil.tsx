import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";

const config: TierConfig = { id: "sinefil", title: "Sinefil", minFilms: 400, maxFilms: 799, capacity: 800, layout: { units: 8, tiers: 10, dvdsPerRow: 10 } };

export default function RackSinefil(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) {
  return (
    <div className="cbt-rack-mount tier-sign-sinefil">
      <div className="cbt-rack-sign" aria-label="Sinefil">
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
        <span className="cbt-rack-sign-copy">
          <strong>Sinefil</strong>
          <small>SİNEMA SANATI · FİLM ARŞİVİ</small>
        </span>
        <span className="cbt-rack-sign-mark" aria-hidden="true">✦</span>
      </div>
      <RackFrame config={config} {...props} />
    </div>
  );
}
