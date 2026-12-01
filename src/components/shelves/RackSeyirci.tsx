import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "seyirci", title: "Seyirci", minFilms: 0, maxFilms: 49, capacity: 50, layout: { units: 1, tiers: 5, dvdsPerRow: 10 } };
export default function RackSeyirci(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
