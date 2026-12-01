export type TierId = "seyirci" | "tutkun" | "arsivci" | "sinefil" | "gurme" | "kurator" | "ustat";

export type TierConfig = {
  id: TierId;
  title: string;
  minFilms: number;
  maxFilms: number | null;
  capacity: number;
  layout: { units: number; tiers: number; dvdsPerRow: number };
};

export const SHELF_TIERS: TierConfig[] = [
  { id: "seyirci", title: "Seyirci", minFilms: 0, maxFilms: 49, capacity: 50, layout: { units: 1, tiers: 5, dvdsPerRow: 10 } },
  { id: "tutkun", title: "Film Tutkunu", minFilms: 50, maxFilms: 149, capacity: 150, layout: { units: 3, tiers: 5, dvdsPerRow: 10 } },
  { id: "arsivci", title: "Arşivci / Koleksiyoner", minFilms: 150, maxFilms: 399, capacity: 400, layout: { units: 4, tiers: 10, dvdsPerRow: 10 } },
  { id: "sinefil", title: "Sinefil", minFilms: 400, maxFilms: 799, capacity: 800, layout: { units: 8, tiers: 10, dvdsPerRow: 10 } },
  { id: "gurme", title: "Sinema Gurmesi / Eleştirmen", minFilms: 800, maxFilms: 1499, capacity: 1500, layout: { units: 10, tiers: 10, dvdsPerRow: 15 } },
  { id: "kurator", title: "Küratör / Sinema Tarihçisi", minFilms: 1500, maxFilms: 2499, capacity: 2500, layout: { units: 10, tiers: 10, dvdsPerRow: 25 } },
  { id: "ustat", title: "Üstat / Auteur Koleksiyoner", minFilms: 2500, maxFilms: null, capacity: 5000, layout: { units: 20, tiers: 10, dvdsPerRow: 25 } }
];

export function resolveTierByCount(watchedCount: number): TierConfig {
  const safeCount = Math.max(0, Math.floor(Number.isFinite(watchedCount) ? watchedCount : 0));
  return SHELF_TIERS.find(tier => safeCount >= tier.minFilms && (tier.maxFilms === null || safeCount <= tier.maxFilms)) ?? SHELF_TIERS[0];
}
