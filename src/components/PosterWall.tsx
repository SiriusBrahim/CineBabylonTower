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

const TEST_FILMS: Array<{ title: string; year: number | string; director: string; genre: string; runtime: string; rating: string; synopsis: string }> = [
  { title: "Blade Runner 2049", year: 2017, director: "Denis Villeneuve", genre: "Bilim Kurgu · Dram", runtime: "164 dk", rating: "8.0", synopsis: "İnsanlık ile yapay yaşam arasındaki sınırların bulanıklaştığı, hafıza ve kimlik üzerine görsel açıdan etkileyici bir bilim kurgu yolculuğu." },
  { title: "Interstellar", year: 2014, director: "Christopher Nolan", genre: "Bilim Kurgu · Macera", runtime: "169 dk", rating: "8.7", synopsis: "İnsanlığın geleceği için yıldızlararası bir yolculuğa çıkan bir ekibin, zaman ve aile bağlarıyla sınanan hikâyesi." },
  { title: "The Matrix", year: 1999, director: "Lana ve Lilly Wachowski", genre: "Bilim Kurgu · Aksiyon", runtime: "136 dk", rating: "8.7", synopsis: "Gerçekliğin doğasını sorgulayan bir bilgisayar korsanı, yaşadığı dünyanın ardındaki büyük yanılsamayla yüzleşir." },
  { title: "Arrival", year: 2016, director: "Denis Villeneuve", genre: "Bilim Kurgu · Dram", runtime: "116 dk", rating: "7.9", synopsis: "Dünya'ya gelen uzaylılarla iletişim kurmaya çalışan bir dilbilimci, zaman ve algı hakkındaki düşüncelerini yeniden şekillendirir." },
  { title: "Inception", year: 2010, director: "Christopher Nolan", genre: "Bilim Kurgu · Gerilim", runtime: "148 dk", rating: "8.8", synopsis: "Rüyalar yoluyla bilinçaltına sızan bir ekip, imkânsız görünen bir fikri zihne yerleştirmek için göreve çıkar." },
  { title: "Ex Machina", year: 2014, director: "Alex Garland", genre: "Bilim Kurgu · Gerilim", runtime: "108 dk", rating: "7.7", synopsis: "Genç bir programcı, gelişmiş bir yapay zekânın insan benzeri bilincini sınamak üzere izole bir tesise davet edilir." },
  { title: "The Prestige", year: 2006, director: "Christopher Nolan", genre: "Gizem · Dram", runtime: "130 dk", rating: "8.5", synopsis: "İki sihirbazın rekabeti, takıntı ve fedakârlıkla giderek tehlikeli bir mücadeleye dönüşür." },
  { title: "Moon", year: 2009, director: "Duncan Jones", genre: "Bilim Kurgu · Dram", runtime: "97 dk", rating: "7.8", synopsis: "Ay'daki yalnız görevini tamamlamak üzere olan bir astronot, kendisi ve görevi hakkında sarsıcı gerçeklerle karşılaşır." },
  { title: "Children of Men", year: 2006, director: "Alfonso Cuarón", genre: "Bilim Kurgu · Gerilim", runtime: "109 dk", rating: "7.9", synopsis: "İnsanlığın doğurganlığını kaybettiği karanlık bir gelecekte, beklenmedik bir umut tüm dünyanın kaderini değiştirebilir." },
  { title: "Her", year: 2013, director: "Spike Jonze", genre: "Bilim Kurgu · Romantik", runtime: "126 dk", rating: "8.0", synopsis: "Yalnız bir adam, gelişmiş bir işletim sistemiyle kurduğu ilişki üzerinden sevgi ve insan olmanın anlamını keşfeder." },
];

function getShelfProgress(count: number, from: number, to: number) {
  return Math.max(0, Math.min(1, (count - from) / (to - from)));
}

function getShelfFilmCount(count: number, from: number, to: number) {
  return Math.max(0, Math.min(count - from, to - from));
}

function getFilmForCase(collectionIndex: number) {
  if (collectionIndex < TEST_FILMS.length) return TEST_FILMS[collectionIndex];
  return {
    title: `Koleksiyon Filmi #${collectionIndex + 1}`,
    year: "—",
    director: "Gerçek veri bağlantısı bekleniyor",
    genre: "Bilgi henüz eklenmedi",
    runtime: "—",
    rating: "—",
    synopsis: "Bu kutu, test modunda koleksiyondaki gerçek film adedini temsil eder. CineTrack/TMDB bağlantısı kurulduğunda bu alanlar ilgili filmin gerçek bilgileriyle doldurulacaktır.",
  };
}

export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);
  const [selectedFilm, setSelectedFilm] = useState<{ film: typeof TEST_FILMS[number]; shelfId: number; caseNumber: number } | null>(null);

  const activeShelf = useMemo(
    () => Math.max(0, SHELVES.findIndex((shelf, index) => watchedCount < shelf.to || index === SHELVES.length - 1)),
    [watchedCount],
  );
  const current = SHELVES[activeShelf];
  const overallProgress = watchedCount / MAX_TEST_COUNT;
  const visibleShelves = SHELVES.filter((shelf) => shelf.from === 0 || watchedCount >= shelf.from);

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
          <button type="button" className="collection-reset" onClick={() => { setWatchedCount(0); setSelectedFilm(null); }}>Sıfırla</button>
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
          <div><span className="summary-kicker">KOLEKSİYON DUVARI</span><h2>Film Arşivi</h2></div>
          <span className="room-note">{visibleShelves.length} / {SHELVES.length} raf açıldı</span>
        </div>

        <div className="dvd-cabinet">
          <div className="cabinet-top"><span>CINE BABYLON</span><span>HOME VIDEO COLLECTION</span></div>
          {visibleShelves.map((shelf) => {
            const shelfIndex = shelf.id - 1;
            const progress = getShelfProgress(watchedCount, shelf.from, shelf.to);
            const completed = watchedCount >= shelf.to;
            const unlocked = watchedCount >= shelf.from;
            const shelfFilmCount = getShelfFilmCount(watchedCount, shelf.from, shelf.to);

            return (
              <article className={`dvd-shelf ${completed ? "shelf-complete" : ""} ${unlocked ? "shelf-unlocked" : ""} ${shelfIndex === activeShelf ? "shelf-active" : ""}`} key={shelf.id}>
                <div className="shelf-label">
                  <div className="shelf-number">{String(shelf.id).padStart(2, "0")}</div>
                  <div className="shelf-name"><h3>{shelf.title}</h3><p>{shelf.subtitle}</p></div>
                  <div className="shelf-count">
                    <strong>{completed ? "TAMAMLANDI" : `%${Math.round(progress * 100)}`}</strong>
                    <span>{shelfFilmCount.toLocaleString("tr-TR")} / {shelf.range}</span>
                  </div>
                </div>

                <div className="dvd-rack-canvases" aria-label={`${shelf.title}: ${shelfFilmCount} film kutusu`}>
                  {Array.from({ length: Math.ceil(shelfFilmCount / 50) }, (_, rackIndex) => (
                    <div className="dvd-rack-canvas" key={rackIndex}>
                      <div className="rack-canvas-label">KOLEKSİYON MODÜLÜ {String(rackIndex + 1).padStart(2, "0")}</div>
                      <div className="dvd-row">
                        {Array.from({ length: Math.min(50, shelfFilmCount - rackIndex * 50) }, (_, slotIndex) => {
                          const collectionIndex = shelf.from + rackIndex * 50 + slotIndex;
                          const film = getFilmForCase(collectionIndex);
                          return (
                            <button
                              type="button"
                              className="dvd-case case-filled"
                              key={collectionIndex}
                              aria-label={`${film.title} film bilgilerini aç`}
                              onClick={() => setSelectedFilm({ film, shelfId: shelf.id, caseNumber: collectionIndex + 1 })}
                            >
                              <span className="case-top-mark">CB</span>
                              <span className="case-spine-title">{film.title}</span>
                              <span className="case-index">{String(collectionIndex + 1).padStart(2, "0")}</span>
                              <i />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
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

      {selectedFilm && (
        <div className="film-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedFilm(null); }}>
          <section className="dvd-open-dialog" role="dialog" aria-modal="true" aria-label={`${selectedFilm.film.title} film kutusu`}>
            <button className="dialog-close" type="button" onClick={() => setSelectedFilm(null)} aria-label="Kapat">×</button>
            <div className="open-case-hinge"><span /></div>
            <div className="open-case-inner">
              <div className="case-inside-left">
                <div className={`movie-poster poster-art-${(selectedFilm.shelfId + selectedFilm.caseNumber) % 5}`}>
                  <span className="poster-overline">CINE BABYLON COLLECTION</span>
                  <strong>{selectedFilm.film.title}</strong>
                  <span className="poster-year">{selectedFilm.film.year}</span>
                  <i className="poster-art-orbit" />
                </div>
                <span className="case-side-caption">SOL KAPAK · ORİJİNAL POSTER</span>
              </div>
              <div className="case-inside-right">
                <span className="detail-kicker">KOLEKSİYON KAYDI · #{String(selectedFilm.caseNumber).padStart(2, "0")}</span>
                <h2>{selectedFilm.film.title}</h2>
                <p className="detail-year">{selectedFilm.film.year} <span>·</span> {selectedFilm.film.runtime}</p>
                <div className="detail-rating"><span>TMDB / IMDb puanı</span><strong>★ {selectedFilm.film.rating}</strong></div>
                <dl className="film-metadata">
                  <div><dt>Yönetmen</dt><dd>{selectedFilm.film.director}</dd></div>
                  <div><dt>Tür</dt><dd>{selectedFilm.film.genre}</dd></div>
                  <div><dt>Raf</dt><dd>{SHELVES[selectedFilm.shelfId - 1].title}</dd></div>
                </dl>
                <div className="detail-synopsis"><span>FİLM HAKKINDA</span><p>{selectedFilm.film.synopsis}</p></div>
                <span className="case-side-caption">SAĞ KAPAK · FİLM BİLGİLERİ</span>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
