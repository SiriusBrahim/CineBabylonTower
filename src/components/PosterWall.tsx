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

function SelectedFilmDialog({ film, onClose }: { film: OpenFilm; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="cbt-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cbt-film-dialog" role="dialog" aria-modal="true" aria-labelledby="cbt-film-title">
        <button type="button" className="cbt-dialog-close" onClick={onClose} aria-label="Kapat">×</button>
        <span className="cbt-dialog-kicker">CINE BABYLON · DENEME KAYDI · KUTU {String(film.index + 1).padStart(4, "0")}</span>
        <h2 id="cbt-film-title">{film.title}</h2>
        <p>Bu kayıt yalnızca raf düzenini ve kutu seçimini denemek için oluşturulmuştur.</p>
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
      {selectedFilm && <SelectedFilmDialog film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
    </main>
  );
}
