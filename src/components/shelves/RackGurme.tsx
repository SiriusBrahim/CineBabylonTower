import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "gurme", title: "Sinema Gurmesi / Eleştirmen", minFilms: 800, maxFilms: 1499, capacity: 1500, layout: { units: 10, tiers: 10, dvdsPerRow: 15 } };
export default function RackGurme(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
