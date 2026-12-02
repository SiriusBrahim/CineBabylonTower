import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { resolveTierByCount, SHELF_TIERS } from "./shelves/shelfTiers";
import type { TierId } from "./shelves/shelfTiers";

const RackSeyirci = lazy(() => import("./shelves/RackSeyirci"));
const RackTutkun = lazy(() => import("./shelves/RackTutkun"));
const RackArsivci = lazy(() => import("./shelves/RackArsivci"));
const RackSinefil = lazy(() => import("./shelves/RackSinefil"));
const RackGurme = lazy(() => import("./shelves/RackGurme"));
const RackKurator = lazy(() => import("./shelves/RackKurator"));
const RackUstat = lazy(() => import("./shelves/RackUstat"));

type Point = { x: number; y: number };
type PointerPosition = Point & { id: number };
type OpenFilm = { title: string; index: number };
const INITIAL_ZOOM = 0.55;
const MIN_ZOOM = 0.08;
const MAX_ZOOM = 2.5;

function clampZoom(value: number) { return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)); }
function distance(a: Point, b: Point) { return Math.hypot(a.x - b.x, a.y - b.y); }

type FilmInfo = {
  year: number;
  genre: string;
  runtime: string;
  director: string;
  synopsis: string;
};

const filmInfo: Record<string, FilmInfo> = {
  "Interstellar": { year: 2014, genre: "Bilim Kurgu · Dram · Macera", runtime: "169 dk", director: "Christopher Nolan", synopsis: "İnsanlığın yaşanabilir bir gelecek arayışı, bir grup araştırmacıyı solucan deliğinden geçerek uzak yıldız sistemlerine götürür." },
  "The Matrix": { year: 1999, genre: "Bilim Kurgu · Aksiyon", runtime: "136 dk", director: "Lana ve Lilly Wachowski", synopsis: "Bir bilgisayar korsanı, yaşadığı dünyanın gerçekliğine dair sarsıcı gerçeği keşfeder ve insanlığın kaderini değiştirecek bir mücadelenin içine girer." },
  "Inception": { year: 2010, genre: "Bilim Kurgu · Aksiyon · Gerilim", runtime: "148 dk", director: "Christopher Nolan", synopsis: "Rüyalar aracılığıyla insanların zihnine giren bir ekip, bu kez bir fikri bilinçaltına yerleştirmek üzere tehlikeli bir göreve çıkar." },
  "Ex Machina": { year: 2014, genre: "Bilim Kurgu · Psikolojik Gerilim", runtime: "108 dk", director: "Alex Garland", synopsis: "Genç bir programcı, gelişmiş bir yapay zekânın insan benzeri bilincini sınamak için izole bir araştırma merkezine davet edilir." },
  "Arrival": { year: 2016, genre: "Bilim Kurgu · Dram · Gizem", runtime: "116 dk", director: "Denis Villeneuve", synopsis: "Dünyanın farklı noktalarına gelen uzay araçlarıyla iletişim kurmak için görevlendirilen bir dilbilimci, zaman ve algı üzerine bildiklerini sorgular." },
  "The Martian": { year: 2015, genre: "Bilim Kurgu · Macera · Dram", runtime: "144 dk", director: "Ridley Scott", synopsis: "Mars'ta mahsur kalan bir astronot, sınırlı kaynaklarla hayatta kalmanın ve Dünya'ya bir mesaj ulaştırmanın yollarını arar." },
  "Her": { year: 2013, genre: "Bilim Kurgu · Romantik · Dram", runtime: "126 dk", director: "Spike Jonze", synopsis: "Yalnız bir yazar, kendisini anlayan gelişmiş bir işletim sistemiyle beklenmedik ve sıra dışı bir bağ kurar." },
  "Gravity": { year: 2013, genre: "Bilim Kurgu · Gerilim", runtime: "91 dk", director: "Alfonso Cuarón", synopsis: "Uzay görevinde yaşanan felaketin ardından iki astronot, Dünya'ya dönebilmek için yörüngede hayatta kalma mücadelesi verir." },
  "District 9": { year: 2009, genre: "Bilim Kurgu · Aksiyon · Dram", runtime: "112 dk", director: "Neill Blomkamp", synopsis: "Dünya'ya gelen uzaylı mülteciler, Johannesburg'da tecrit altında yaşarken bir görevlinin hayatı beklenmedik biçimde değişir." },
  "Annihilation": { year: 2018, genre: "Bilim Kurgu · Korku · Gizem", runtime: "115 dk", director: "Alex Garland", synopsis: "Gizemli bir bölgeye giren bilim insanlarından oluşan ekip, doğa yasalarının değiştiği ve dönüşümün yayıldığı ürkütücü bir ortamla karşılaşır." },
  "Looper": { year: 2012, genre: "Bilim Kurgu · Aksiyon · Gerilim", runtime: "119 dk", director: "Rian Johnson", synopsis: "Gelecekten gönderilen hedefleri ortadan kaldıran bir tetikçi, bir gün kendi yaşlı hâlinin hedef olarak karşısına çıkmasıyla seçim yapmak zorunda kalır." },
  "Moon": { year: 2009, genre: "Bilim Kurgu · Dram · Gizem", runtime: "97 dk", director: "Duncan Jones", synopsis: "Ay'daki yalnız görevini tamamlamak üzere olan bir çalışan, istasyonunda yaşadığı tuhaf olaylarla kendi kimliğini sorgulamaya başlar." },
  "Children of Men": { year: 2006, genre: "Bilim Kurgu · Gerilim · Dram", runtime: "109 dk", director: "Alfonso Cuarón", synopsis: "İnsanlığın doğurganlığını kaybettiği karanlık bir gelecekte, hamile kalan son kadınlardan birini korumak için tehlikeli bir yolculuk başlar." },
  "Edge of Tomorrow": { year: 2014, genre: "Bilim Kurgu · Aksiyon", runtime: "113 dk", director: "Doug Liman", synopsis: "Uzaylı istilasına karşı savaşan bir asker, öldüğü günü tekrar tekrar yaşayarak savaşın gidişatını değiştirmeye çalışır." },
  "The Prestige": { year: 2006, genre: "Gizem · Dram · Bilim Kurgu", runtime: "130 dk", director: "Christopher Nolan", synopsis: "Birbirine rakip iki sihirbaz, kusursuz gösteriyi yaratmak uğruna takıntı, fedakârlık ve tehlikeli sırlarla dolu bir yarışa girer." },
  "Snowpiercer": { year: 2013, genre: "Bilim Kurgu · Aksiyon · Dram", runtime: "126 dk", director: "Bong Joon-ho", synopsis: "Dünyanın donduğu bir gelecekte hayatta kalan insanlar sürekli hareket eden bir trende sınıflara ayrılmıştır; arka vagonlardan başlayan isyan öne doğru ilerler." },
  "The Fifth Element": { year: 1997, genre: "Bilim Kurgu · Aksiyon · Macera", runtime: "126 dk", director: "Luc Besson", synopsis: "23. yüzyılda sıradan bir taksi şoförü, evreni tehdit eden kadim bir güce karşı yürütülen olağanüstü mücadelenin merkezine düşer." },
  "Minority Report": { year: 2002, genre: "Bilim Kurgu · Aksiyon · Gizem", runtime: "145 dk", director: "Steven Spielberg", synopsis: "Suçların işlenmeden önce tahmin edildiği bir gelecekte, özel polis biriminin yöneticisi işlemediği bir cinayetle suçlanır." },
  "Upgrade": { year: 2018, genre: "Bilim Kurgu · Aksiyon · Gerilim", runtime: "100 dk", director: "Leigh Whannell", synopsis: "Felç kaldığı saldırının ardından deneysel bir yapay zekâ implantı alan bir adam, bedenini yeniden kontrol etmeye başlar; ancak kontrolün kime ait olduğu belirsizleşir." },
  "2001: A Space Odyssey": { year: 1968, genre: "Bilim Kurgu · Gizem · Macera", runtime: "149 dk", director: "Stanley Kubrick", synopsis: "Gizemli bir monolitin izleri, insanlığın geçmişinden geleceğine uzanan kozmik bir keşif yolculuğunu başlatır." },
  "Dune": { year: 2021, genre: "Bilim Kurgu · Macera · Dram", runtime: "155 dk", director: "Denis Villeneuve", synopsis: "Çöl gezegeni Arrakis'in kontrolü için verilen mücadelede genç Paul Atreides, ailesinin ve kendi kaderinin ağırlığıyla yüzleşir." },
  "Dune: Part Two": { year: 2024, genre: "Bilim Kurgu · Macera · Dram", runtime: "166 dk", director: "Denis Villeneuve", synopsis: "Paul Atreides, Fremenlerle birlikte Arrakis'te yükselirken intikam ile evrenin geleceğini değiştirecek seçimler arasında kalır." },
  "Gattaca": { year: 1997, genre: "Bilim Kurgu · Dram · Gerilim", runtime: "106 dk", director: "Andrew Niccol", synopsis: "Genetik özelliklerin kaderi belirlediği bir toplumda, doğal yollarla doğmuş bir adam uzay yolculuğu hayalini gerçekleştirmek için kimliğini gizler." },
  "The Terminator": { year: 1984, genre: "Bilim Kurgu · Aksiyon · Gerilim", runtime: "107 dk", director: "James Cameron", synopsis: "Gelecekten gönderilen durdurulamaz bir makine, insan direnişinin gelecekteki liderinin annesini geçmişte ortadan kaldırmaya çalışır." },
  "Alien": { year: 1979, genre: "Bilim Kurgu · Korku", runtime: "117 dk", director: "Ridley Scott", synopsis: "Bir uzay gemisinin mürettebatı, bilinmeyen bir yaşam formunun gemiye taşınmasıyla kapalı bir ortamda ölüm kalım mücadelesine girer." },
  "Blade Runner 2049": { year: 2017, genre: "Bilim Kurgu · Dram · Gizem", runtime: "164 dk", director: "Denis Villeneuve", synopsis: "Bir replikant avcısı, toplumun ve kendi varlığının temellerini sarsabilecek eski bir sırrın izini sürer." },
  "The Truman Show": { year: 1998, genre: "Bilim Kurgu · Komedi · Dram", runtime: "103 dk", director: "Peter Weir", synopsis: "Sıradan hayatının aslında devasa bir televizyon yapımının parçası olduğundan şüphelenmeye başlayan bir adam, gerçek dünyaya ulaşmaya çalışır." },
  "Eternal Sunshine": { year: 2004, genre: "Bilim Kurgu · Romantik · Dram", runtime: "108 dk", director: "Michel Gondry", synopsis: "Acı veren anılarını sildiren iki eski sevgilinin hikâyesi, hafıza ve aşkın birbirinden ne kadar ayrılabileceğini sorgular." }
};


function FilmCaseDialog({ film, onClose }: { film: OpenFilm; onClose: () => void }) {
  const info = filmInfo[film.title];
  const hue = (film.index * 47 + 205) % 360;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="film-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="dvd-open-dialog" role="dialog" aria-modal="true" aria-labelledby="opened-film-title">
        <button type="button" className="dialog-close" aria-label="DVD kutusunu kapat" onClick={onClose}>×</button>
        <div className="open-case-inner">
          <div className="case-poster-background" data-film-title={film.title} style={{ "--poster-hue": hue } as React.CSSProperties} aria-hidden="true" />
          <div className="case-inside-left">
            <div className="movie-poster" style={{ "--poster-hue": hue } as React.CSSProperties}>
              <span className="poster-overline">CINE BABYLON COLLECTION</span>
              <span className="poster-art-orbit" />
              <strong>{film.title}</strong>
              <span className="poster-year">{info?.year ?? "FILM"}</span>
            </div>
            <span className="case-side-caption">ORİJİNAL FİLM POSTERİ</span>
          </div>
          <div className="open-case-hinge" aria-hidden="true"><span /></div>
          <div className="case-inside-right">
            <span className="detail-kicker">DVD KOLEKSİYONU · KUTU {String(film.index + 1).padStart(3, "0")}</span>
            <h2 id="opened-film-title">{film.title}</h2>
            <p className="detail-year">{info?.year ?? "Yıl bilgisi bekleniyor"} <span>·</span> Sinema filmi</p>
            <div className="detail-rating">
              <span>KOLEKSİYON KAYDI</span>
              <strong>{info ? "●" : "—"}</strong>
            </div>
            <dl className="film-metadata">
              <div><dt>Tür</dt><dd>{info?.genre ?? "Bilgi eklenecek"}</dd></div>
              <div><dt>Süre</dt><dd>{info?.runtime ?? "Bilgi eklenecek"}</dd></div>
              <div><dt>Yönetmen</dt><dd>{info?.director ?? "Bilgi eklenecek"}</dd></div>
              <div><dt>Kutu no.</dt><dd>{String(film.index + 1).padStart(3, "0")}</dd></div>
            </dl>
            <div className="detail-synopsis">
              <span>FİLMİN KONUSU</span>
              <p>{info?.synopsis ?? "Bu filmin açıklaması henüz koleksiyon kataloğuna eklenmedi. Film bilgileri bağlandığında özet, oyuncular ve diğer ayrıntılar burada gösterilecek."}</p>
            </div>
            <span className="case-side-caption">CINE BABYLON TOWER · FİLM ARŞİVİ</span>
          </div>
        </div>
      </section>
    </div>
  );
}


export default function PosterWall() {
  const [watchedCount, setWatchedCount] = useState(0);
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [gestureScale, setGestureScale] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [selectedFilm, setSelectedFilm] = useState<OpenFilm | null>(null);
  const pointers = useRef<PointerPosition[]>([]);
  const dragStart = useRef<{ point: Point; pan: Point } | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const gestureScaleRef = useRef(1);
  const wheelBase = useRef(INITIAL_ZOOM);
  const wheelFactor = useRef(1);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPinchAt = useRef(0);
  const moved = useRef(false);
  const suppressClick = useRef(false);

  const tier = resolveTierByCount(watchedCount);
  const handleSelectFilm = useCallback((title: string, index: number) => setSelectedFilm({ title, index }), []);
  const setLiveScale = (value: number) => { gestureScaleRef.current = value; setGestureScale(value); };
  const clearWheelTimer = () => { if (wheelTimer.current) clearTimeout(wheelTimer.current); wheelTimer.current = null; };

  const changeZoom = (next: number) => {
    clearWheelTimer();
    wheelFactor.current = 1;
    setLiveScale(1);
    setZoom(clampZoom(next));
  };
  const addDemoContent = (amount: number) => setWatchedCount(current => Math.min(5000, current + amount));
  const resetDemoContent = () => { setWatchedCount(0); setSelectedFilm(null); };

  useEffect(() => () => clearWheelTimer(), []);

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    const point = { x: event.clientX, y: event.clientY };
    pointers.current = [...pointers.current.filter(item => item.id !== event.pointerId), { ...point, id: event.pointerId }];
    if (pointers.current.length === 1) { moved.current = false; suppressClick.current = false; }
    if (pointers.current.length >= 2) {
      dragStart.current = null;
      pinchStart.current = { distance: distance(pointers.current[0], pointers.current[1]), zoom };
      setLiveScale(1);
      lastPinchAt.current = Date.now();
    } else dragStart.current = { point, pan };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const index = pointers.current.findIndex(item => item.id === event.pointerId);
    if (index < 0) return;
    const next = [...pointers.current];
    next[index] = { x: event.clientX, y: event.clientY, id: event.pointerId };
    pointers.current = next;
    if (next.length >= 2 && pinchStart.current) {
      const currentDistance = distance(next[0], next[1]);
      if (pinchStart.current.distance > 0) setLiveScale(currentDistance / pinchStart.current.distance);
      return;
    }
    if (dragStart.current) {
      if (Math.hypot(event.clientX - dragStart.current.point.x, event.clientY - dragStart.current.point.y) > 6) moved.current = true;
      setPan({ x: dragStart.current.pan.x + event.clientX - dragStart.current.point.x, y: dragStart.current.pan.y + event.clientY - dragStart.current.point.y });
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (moved.current || pinchStart.current) suppressClick.current = true;
    const pinch = pinchStart.current;
    if (pinch) { setZoom(clampZoom(pinch.zoom * gestureScaleRef.current)); setLiveScale(1); }
    pointers.current = pointers.current.filter(item => item.id !== event.pointerId);
    pinchStart.current = null;
    if (pointers.current.length === 1) {
      const remaining = pointers.current[0];
      dragStart.current = { point: { x: remaining.x, y: remaining.y }, pan };
    } else dragStart.current = null;
  };

  const resetView = () => { clearWheelTimer(); wheelFactor.current = 1; setLiveScale(1); setZoom(INITIAL_ZOOM); setPan({ x: 0, y: 0 }); };

  const Rack = {
    seyirci: RackSeyirci, tutkun: RackTutkun, arsivci: RackArsivci, sinefil: RackSinefil,
    gurme: RackGurme, kurator: RackKurator, ustat: RackUstat
  } satisfies Record<TierId, React.LazyExoticComponent<React.ComponentType<{ watchedCount: number; onSelect: (title: string, index: number) => void }>>>;
  const ActiveRack = Rack[tier.id];

  return (
    <main className={`cbt-page tier-theme-${tier.id}`}>
      <header className="cbt-header">
        <div className="cbt-brand">
          <span className="cbt-eyebrow">CINE BABYLON TOWER · RAF SİSTEMİ</span>
          <h1>{tier.title}</h1>
          <p>{watchedCount.toLocaleString("tr-TR")} / {tier.capacity.toLocaleString("tr-TR")} yuva · {tier.layout.units} ünite × {tier.layout.tiers} kat × {tier.layout.dvdsPerRow} DVD</p>
        </div>
        <div className="cbt-demo-panel" aria-label="Deneme içeriği kontrolleri">
          <span>DENEME İÇERİĞİ EKLE</span>
          {[1, 10, 50, 100].map(amount => (
            <button type="button" key={amount} onClick={() => addDemoContent(amount)} disabled={watchedCount >= 5000}>+{amount}</button>
          ))}
          <button type="button" className="cbt-reset-demo" onClick={resetDemoContent}>Sıfırla</button>
        </div>
      </header>

      <div className="cbt-tier-progress" aria-label="Raf seviyesi">
        {SHELF_TIERS.map(item => (
          <span key={item.id} className={item.id === tier.id ? "is-active" : item.minFilms < watchedCount ? "is-passed" : ""}>
            <i />{item.title.split(" / ")[0]}
          </span>
        ))}
      </div>

      <div className="cbt-view-controls" aria-label="Görünüm kontrolleri">
        <span>{Math.round(zoom * gestureScale * 100)}%</span>
        <button type="button" aria-label="Yakınlaştır" onClick={() => changeZoom(zoom + 0.1)}>+</button>
        <button type="button" aria-label="Uzaklaştır" onClick={() => changeZoom(zoom - 0.1)}>−</button>
        <button type="button" onClick={resetView}>Görünümü sıfırla</button>
      </div>

      <section
        className="cbt-viewport"
        aria-label="Raf görünümü. Sürükleyerek taşıyın, tekerlek veya iki parmakla yakınlaştırın."
        onWheel={event => {
          event.preventDefault();
          if (!wheelTimer.current) { wheelBase.current = zoom; wheelFactor.current = 1; }
          wheelFactor.current = clampZoom(wheelBase.current * wheelFactor.current * Math.exp(-event.deltaY * 0.001)) / Math.max(wheelBase.current, 0.001);
          setLiveScale(wheelFactor.current);
          clearWheelTimer();
          wheelTimer.current = setTimeout(() => { setZoom(clampZoom(wheelBase.current * wheelFactor.current)); wheelFactor.current = 1; setLiveScale(1); wheelTimer.current = null; }, 140);
        }}
        onClickCapture={event => {
          if (suppressClick.current || Date.now() - lastPinchAt.current < 450) {
            event.preventDefault(); event.stopPropagation(); suppressClick.current = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="cbt-pan-layer" style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}>
          <div className="cbt-zoom-layer" style={{ transform: `translate(-50%, -50%) scale(${gestureScale})`, zoom }}>
            <Suspense fallback={<div className="cbt-loading">Raf tasarımı yükleniyor…</div>}>
              <ActiveRack watchedCount={watchedCount} onSelect={handleSelectFilm} />
            </Suspense>
          </div>
        </div>
      </section>
      <footer className="cbt-footer">
        <span>{watchedCount === 0 ? "Raf henüz boş. Deneme içeriği ekleyerek başlayın." : `${watchedCount.toLocaleString("tr-TR")} deneme kaydı yerleştirildi.`}</span>
        <span>En fazla 5.000 test yuvası · Gerçek koleksiyon verisi kullanılmıyor</span>
      </footer>
      {selectedFilm && <FilmCaseDialog film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
    </main>
  );
}
