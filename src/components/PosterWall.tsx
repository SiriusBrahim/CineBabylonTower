import { useEffect, useLayoutEffect, useRef, useState } from "react";

const films = [
  "Interstellar", "The Matrix", "Inception", "Ex Machina", "Arrival", "The Martian", "Her",
  "Gravity", "District 9", "Annihilation", "Looper", "Moon", "Children of Men",
  "Edge of Tomorrow", "The Prestige", "Snowpiercer", "The Fifth Element", "Minority Report",
  "Upgrade", "2001: A Space Odyssey", "Dune", "Dune: Part Two", "Contact", "Solaris",
  "Gattaca", "12 Monkeys", "Source Code", "Oblivion", "Elysium", "Predestination",
  "The Terminator", "Terminator 2", "The Thing", "Alien", "Aliens", "Blade Runner",
  "Blade Runner 2049", "A.I. Artificial Intelligence", "I, Robot", "Dark City",
  "Sunshine", "Coherence", "Primer", "The Truman Show", "Eternal Sunshine",
  "Donnie Darko", "The Butterfly Effect", "V for Vendetta", "In Time", "Ready Player One"
];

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

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;
const INITIAL_ZOOM = 0.55;

type Point = { x: number; y: number };
type PointerPosition = Point & { id: number };
type SelectedFilm = { index: number; title: string };

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function MeasurementCase({ index, title, onSelect }: { index: number; title: string; onSelect: () => void }) {
  const caseRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const caseElement = caseRef.current;
    const titleElement = titleRef.current;
    if (!caseElement || !titleElement) return;

    const fitTitle = () => {
      const numberElement = caseElement.querySelector<HTMLElement>(".dvd-measurement-number");
      const baseFontSize = caseElement.clientHeight * 0.051;
      if (baseFontSize <= 0) return;
      const labelElement = caseElement.querySelector<HTMLElement>(".dvd-measurement-label");
      if (labelElement) labelElement.style.gap = baseFontSize * 0.28 + "px";
      if (numberElement) numberElement.style.fontSize = baseFontSize + "px";
      const availableLength = caseElement.clientHeight - (numberElement?.offsetWidth ?? 0) - 2;
      if (availableLength <= 0) return;
      titleElement.style.width = availableLength + "px";
      let fontSize = baseFontSize;
      titleElement.style.fontSize = fontSize + "px";
      while (fontSize > baseFontSize * 0.5) {
        const lineHeight = parseFloat(getComputedStyle(titleElement).lineHeight) || fontSize * 1.05;
        if (titleElement.scrollHeight <= lineHeight * 2 + 1) break;
        fontSize -= Math.max(0.25, baseFontSize * 0.07);
        titleElement.style.fontSize = fontSize + "px";
      }
    };

    fitTitle();
    const observer = new ResizeObserver(fitTitle);
    observer.observe(caseElement);
    return () => observer.disconnect();
  }, [title]);

  return (
    <button
      ref={caseRef}
      type="button"
      className="dvd-measurement-case"
      aria-label={`DVD kutusunu aç: ${title}`}
      title={`${String(index + 1).padStart(2, "0")} · ${title}`}
      onClick={event => { event.stopPropagation(); onSelect(); }}
    >
      <span className="dvd-measurement-label">
        <span className="dvd-measurement-number">{String(index + 1).padStart(2, "0")} ·</span>
        <span ref={titleRef} className="dvd-measurement-title">{title}</span>
      </span>
    </button>
  );
}

function MeasurementRack({ rackIndex, onSelect }: { rackIndex: number; onSelect: (film: SelectedFilm) => void }) {
  const side = rackIndex < 3 ? "dvd-rack-wing-left" : rackIndex > 4 ? "dvd-rack-wing-right" : "dvd-rack-center";
  return (
    <div className={`dvd-measurement-canvas ${side}`} aria-label={`DVD raf bloğu ${rackIndex + 1}, 100 kutu`}>
      <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-left" aria-label="Sol dikey raf tahtası" />
      <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-right" aria-label="Sağ dikey raf tahtası" />
      <div className="dvd-measurement-horizontal-shelf" style={{ gridRow: 1 }} aria-label="Üst yatay raf tahtası" />
      {Array.from({ length: 10 }, (_, rowIndex) => (
        <div className="dvd-measurement-case-row" style={{ gridRow: rowIndex * 2 + 2 }} key={rowIndex}>
          {Array.from({ length: 10 }, (_, columnIndex) => {
            const localIndex = rowIndex * 10 + columnIndex;
            const title = films[localIndex % films.length];
            const globalIndex = rackIndex * 100 + localIndex;
            return (
              <MeasurementCase
                key={localIndex}
                index={globalIndex}
                title={title}
                onSelect={() => onSelect({ index: globalIndex, title })}
              />
            );
          })}
        </div>
      ))}
      {Array.from({ length: 9 }, (_, index) => (
        <div className="dvd-measurement-horizontal-shelf" style={{ gridRow: index * 2 + 3 }} key={index} aria-label={`DVD sıraları arasındaki yatay raf tahtası ${index + 1}`} />
      ))}
      <div className="dvd-measurement-horizontal-shelf" style={{ gridRow: 21 }} aria-label="Alt yatay raf tahtası" />
    </div>
  );
}
function FilmCaseDialog({ film, onClose }: { film: SelectedFilm; onClose: () => void }) {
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
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [selectedFilm, setSelectedFilm] = useState<SelectedFilm | null>(null);
  const pointers = useRef<PointerPosition[]>([]);
  const dragStart = useRef<{ point: Point; pan: Point } | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);

  const changeZoom = (next: number) => setZoom(current => clampZoom(next || current));

  const lastPinchAt = useRef(0);
  const dragMoved = useRef(false);
  const suppressNextClick = useRef(false);

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    const point = { x: event.clientX, y: event.clientY };
    pointers.current = [...pointers.current.filter(pointer => pointer.id !== event.pointerId), { ...point, id: event.pointerId }];
    if (pointers.current.length === 1) {
      dragMoved.current = false;
      suppressNextClick.current = false;
    }
    if (pointers.current.length >= 2) {
      dragStart.current = null;
      pinchStart.current = { distance: distance(pointers.current[0], pointers.current[1]), zoom };
      lastPinchAt.current = Date.now();
    } else {
      // Allow one-finger panning even when the gesture starts on a DVD spine.
      // A click without meaningful movement still opens the selected case.
      dragStart.current = { point, pan };
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const index = pointers.current.findIndex(pointer => pointer.id === event.pointerId);
    if (index < 0) return;
    const nextPointers = [...pointers.current];
    nextPointers[index] = { x: event.clientX, y: event.clientY, id: event.pointerId };
    pointers.current = nextPointers;
    if (nextPointers.length >= 2 && pinchStart.current) {
      const currentDistance = distance(nextPointers[0], nextPointers[1]);
      if (pinchStart.current.distance > 0) setZoom(clampZoom(pinchStart.current.zoom * currentDistance / pinchStart.current.distance));
      return;
    }
    if (dragStart.current) {
      if (Math.hypot(event.clientX - dragStart.current.point.x, event.clientY - dragStart.current.point.y) > 6) {
        dragMoved.current = true;
      }
      setPan({
        x: dragStart.current.pan.x + event.clientX - dragStart.current.point.x,
        y: dragStart.current.pan.y + event.clientY - dragStart.current.point.y
      });
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (dragMoved.current || pinchStart.current) suppressNextClick.current = true;
    pointers.current = pointers.current.filter(pointer => pointer.id !== event.pointerId);
    pinchStart.current = null;
    if (pointers.current.length === 1) {
      const remaining = pointers.current[0];
      dragStart.current = { point: { x: remaining.x, y: remaining.y }, pan };
    } else {
      dragStart.current = null;
    }
  };

  const resetView = () => {
    setZoom(INITIAL_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  return (
    <main className="dvd-measurement-page" aria-label="Yan yana dizilmiş sekiz DVD raf bloğu, toplam 800 kutu">
      <div className="dvd-measurement-controls" aria-label="Görünüm kontrolleri">
        <span className="dvd-zoom-value">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Yakınlaştır" onClick={() => changeZoom(zoom + 0.1)}>+</button>
        <button type="button" aria-label="Uzaklaştır" onClick={() => changeZoom(zoom - 0.1)}>−</button>
        <button type="button" className="dvd-zoom-reset" onClick={resetView}>Sıfırla</button>
      </div>
      <section
        className="dvd-measurement-viewport"
        aria-label="DVD rafı görünümü. Yakınlaştırmak için tekerlek veya iki parmak, taşımak için sürükleme kullanın."
        onWheel={event => {
          event.preventDefault();
          changeZoom(zoom * Math.exp(-event.deltaY * 0.001));
        }}
        onClickCapture={event => {
          if (suppressNextClick.current || Date.now() - lastPinchAt.current < 500) {
            event.preventDefault();
            event.stopPropagation();
            suppressNextClick.current = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={event => {
          pointers.current = pointers.current.filter(pointer => pointer.id !== event.pointerId);
          if (pointers.current.length >= 2) {
            pinchStart.current = { distance: distance(pointers.current[0], pointers.current[1]), zoom };
            dragStart.current = null;
          } else if (pointers.current.length === 1) {
            const remaining = pointers.current[0];
            pinchStart.current = null;
            dragStart.current = { point: { x: remaining.x, y: remaining.y }, pan };
          } else {
            dragStart.current = null;
            pinchStart.current = null;
          }
        }}
      >
        <div className="dvd-measurement-rack-group" style={{ transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})` }}>
          {Array.from({ length: 8 }, (_, rackIndex) => (
            <MeasurementRack key={rackIndex} rackIndex={rackIndex} onSelect={setSelectedFilm} />
          ))}
        </div>
      </section>
      {selectedFilm && <FilmCaseDialog film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
    </main>
  );
}
