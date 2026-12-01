import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "tutkun", title: "Film Tutkunu", minFilms: 50, maxFilms: 149, capacity: 150, layout: { units: 3, tiers: 5, dvdsPerRow: 10 } };
export default function RackTutkun(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
