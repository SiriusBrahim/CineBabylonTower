import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "arsivci", title: "Arşivci / Koleksiyoner", minFilms: 150, maxFilms: 399, capacity: 400, layout: { units: 4, tiers: 10, dvdsPerRow: 10 } };
export default function RackArsivci(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
