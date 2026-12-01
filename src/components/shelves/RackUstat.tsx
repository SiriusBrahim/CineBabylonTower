import RackFrame from "./RackFrame";
import type { TierConfig } from "./shelfTiers";
const config: TierConfig = { id: "ustat", title: "Üstat / Auteur Koleksiyoner", minFilms: 2500, maxFilms: null, capacity: 5000, layout: { units: 20, tiers: 10, dvdsPerRow: 25 } };
export default function RackUstat(props: { watchedCount: number; onSelect: (title: string, index: number) => void }) { return <RackFrame config={config} {...props} />; }
