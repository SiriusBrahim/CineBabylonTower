import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "kurator", title: "Küratör / Sinema Tarihçisi", minFilms: 1500, maxFilms: 2499, capacity: 2500, layout: { units: 10, tiers: 10, dvdsPerRow: 25 } };
export default function RackKurator(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
