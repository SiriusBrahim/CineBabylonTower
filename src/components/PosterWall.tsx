import { useMemo, useState } from "react";

const MAX_TEST_COUNT = 3000;

const SHELVES = [
  { id: 1, title: "Seyirci", subtitle: "Patlamış Mısır İzleyicisi", from: 0, to: 50, range: "0–49 film" },
  { id: 2, title: "Film Tutkunu", subtitle: "Sinemaya ilgi duyan izleyici", from: 50, to: 150, range: "50–149 film" },
  { id: 3, title: "Arşivci / Koleksiyoner", subtitle: "Kendi film arşivini oluşturan", from: 150, to: 400, range: "150–399 film" },
  { id: 4, title: "Sinefil", subtitle: "Sinemayı derinlemesine takip eden", from: 400, to: 800, range: "400–799 film" },
  { id: 5, title: "Sinema Gurmesi", subtitle: "Seçici ve bilinçli film izleyicisi", from: 800, to: 1500, range: "800–1.499 film" },
  { id: 6, title: "Küratör / Sinema Tarihçisi", subtitle: "Geniş bir sinema belleği", from: 1500, to: 2500, range: "1.500–2.499 film" },
  { id: 7, title: "Üstat / Auteur Koleksiyoner", subtitle: "Ustalık düzeyinde sinema koleksiyonu", from: 2500, to: MAX_TEST_COUNT, range: "2.500+ film" },
];

function getShelfProgress(count: number, from: number, to: number) {
  return Math.max(0, Math.min(1, (count - from) / (to - from)));
}

export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);

  const activeShelf = useMemo(
    () => SHELVES.findIndex((shelf, index) =>
      watchedCount < shelf.to || index === SHELVES.length - 1
    ),
    [watchedCount],
  );
  const current = SHELVES[Math.max(0, activeShelf)];
  const overallProgress = watchedCount / MAX_TEST_COUNT;

  return (
    <main className="collection-page">
      <header className="collection-header">
        <div className="collection-brand">
          <span className="collection-eyebrow">CINE BABYLON · FILM KOLEKSİYONU</span>
          <h1>Sinema Koleksiyonum</h1>
          <p>Her film, koleksiyonunda kendine bir yer açar.</p>
        </div>

        <div className="collection-controls" aria-label="Test kontrolleri">
          <span className="collection-test-label">TEST MODU</span>
          <button type="button" onClick={() => setWatchedCount((count) => Math.min(MAX_TEST_COUNT, count + 1))} disabled={watchedCount >= MAX_TEST_COUNT}>+1 Film</button>
          <button type="button" onClick={() => setWatchedCount((count) => Math.min(MAX_TEST_COUNT, count + 10))} disabled={watchedCount >= MAX_TEST_COUNT}>+10 Film</button>
          <button type="button" className="collection-reset" onClick={() => setWatchedCount(0)}>Sıfırla</button>
        </div>
      </header>

      <section className="collection-summary" aria-live="polite">
        <div>
          <span className="summary-kicker">İZLENEN FİLM</span>
          <strong>{watchedCount.toLocaleString("tr-TR")}</strong>
        </div>
        <div className="summary-rank">
          <span className="summary-kicker">MEVCUT KOLEKSİYON SEVİYESİ</span>
          <strong>{current.title}</strong>
          <small>{current.subtitle}</small>
        </div>
        <div className="summary-progress">
          <div className="summary-progress-label"><span>Test ilerlemesi</span><span>{Math.round(overallProgress * 100)}%</span></div>
          <div className="summary-track"><span style={{ width: `${overallProgress * 100}%` }} /></div>
          <small>{watchedCount.toLocaleString("tr-TR")} / {MAX_TEST_COUNT.toLocaleString("tr-TR")} film</small>
        </div>
      </section>

      <section className="dvd-room" aria-label="İzlenen filmlere göre koleksiyon rafları">
        <div className="room-heading">
          <div>
            <span className="summary-kicker">KOLEKSİYON DUVARI</span>
            <h2>Film Arşivi</h2>
          </div>
          <span className="room-note">Raflar izlenen film sayısına göre açılır</span>
        </div>

        <div className="dvd-cabinet">
          <div className="cabinet-top"><span>CINE BABYLON</span><span>HOME VIDEO COLLECTION</span></div>
          {SHELVES.map((shelf, index) => {
            const progress = getShelfProgress(watchedCount, shelf.from, shelf.to);
            const completed = watchedCount >= shelf.to;
            const unlocked = watchedCount >= shelf.from;
            const filledCases = Math.round(progress * 10);

            return (
              <article className={`dvd-shelf ${completed ? "shelf-complete" : ""} ${unlocked ? "shelf-unlocked" : "shelf-locked"} ${index === activeShelf ? "shelf-active" : ""}`} key={shelf.id}>
                <div className="shelf-label">
                  <div className="shelf-number">{String(shelf.id).padStart(2, "0")}</div>
                  <div className="shelf-name">
                    <h3>{shelf.title}</h3>
                    <p>{shelf.subtitle}</p>
                  </div>
                  <div className="shelf-count">
                    <strong>{completed ? "TAMAMLANDI" : unlocked ? `%${Math.round(progress * 100)}` : "KİLİTLİ"}</strong>
                    <span>{shelf.range}</span>
                  </div>
                </div>

                <div className="dvd-row" aria-label={`${shelf.title}: ${filledCases} / 10 görsel doluluk`}>
                  {Array.from({ length: 10 }, (_, caseIndex) => {
                    const isFilled = caseIndex < filledCases;
                    const hue = (shelf.id * 29 + caseIndex * 13 + 24) % 42;
                    return (
                      <div className={`dvd-case ${isFilled ? "case-filled" : "case-empty"}`} key={caseIndex}>
                        <span className="case-top-mark">{isFilled ? "CB" : "—"}</span>
                        <span className="case-spine-title">{isFilled ? "CINEMA" : ""}</span>
                        <span className="case-index">{String(caseIndex + 1).padStart(2, "0")}</span>
                        <i style={{ "--case-hue": hue } as React.CSSProperties} />
                      </div>
                    );
                  })}
                </div>
                <div className="shelf-board"><span /><span /></div>
              </article>
            );
          })}
          <div className="cabinet-base"><span>THE CINEMA COLLECTION</span><span>EST. 2026</span></div>
        </div>
      </section>

      <footer className="collection-footer">
        <span>DVD KOLEKSİYON RAFI · YALNIZCA İZLENEN FİLMLER</span>
        <span>TEST VERİSİ · GERÇEK KOLEKSİYONA KAYDEDİLMEZ</span>
      </footer>
    </main>
  );
}
