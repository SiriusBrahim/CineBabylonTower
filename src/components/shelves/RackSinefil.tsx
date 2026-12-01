import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "sinefil", title: "Sinefil", minFilms: 400, maxFilms: 799, capacity: 800, layout: { units: 8, tiers: 10, dvdsPerRow: 10 } };
export default function RackSinefil(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
