import { useLayoutEffect, useRef, useState } from "react";

const films = [
  "The Extraordinary Adventures of a Time-Traveling Astronaut Across the Seven Forgotten Galaxies",
  "Interstellar", "The Matrix", "Inception", "Ex Machina", "Arrival", "The Martian", "Her",
  "Gravity", "District 9", "Annihilation", "Looper", "Moon", "Children of Men",
  "Edge of Tomorrow", "The Prestige", "Snowpiercer", "The Fifth Element", "Minority Report",
  "Upgrade", "2001: A Space Odyssey", "Dune", "Dune: Part Two", "Contact", "Solaris",
  "Gattaca", "12 Monkeys", "Source Code", "Oblivion", "Elysium", "Predestination",
  "The Terminator", "Terminator 2", "The Thing", "Alien", "Aliens", "Blade Runner",
  "A.I. Artificial Intelligence", "I, Robot", "Dark City", "Sunshine", "Coherence",
  "Primer", "The Truman Show", "Eternal Sunshine", "Donnie Darko", "The Butterfly Effect",
  "V for Vendetta", "In Time", "Ready Player One"
];

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;
const INITIAL_ZOOM = 0.55;

type Point = { x: number; y: number };
type PointerPosition = Point & { id: number };

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function MeasurementCase({ index, title }: { index: number; title: string }) {
  const caseRef = useRef<HTMLDivElement>(null);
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
    <div ref={caseRef} className="dvd-measurement-case" aria-label={`DVD kutusu ${index + 1}: ${title}`}>
      <span className="dvd-measurement-label">
        <span className="dvd-measurement-number">{String(index + 1).padStart(2, "0")} ·</span>
        <span ref={titleRef} className="dvd-measurement-title">{title}</span>
      </span>
    </div>
  );
}

function MeasurementRack({ rackIndex }: { rackIndex: number }) {
  return (
    <div className="dvd-measurement-canvas" aria-label={`DVD rafı ${rackIndex + 1}, 50 kutu`}>
      <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-left" aria-label="Sol dikey raf tahtası" />
      <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-right" aria-label="Sağ dikey raf tahtası" />
      <div className="dvd-measurement-horizontal-shelf" aria-label="Üst yatay raf tahtası" />
      {Array.from({ length: 5 }, (_, rowIndex) => (
        <div className="dvd-measurement-case-row" key={rowIndex}>
          {Array.from({ length: 10 }, (_, columnIndex) => {
            const localIndex = rowIndex * 10 + columnIndex;
            return (
              <MeasurementCase
                key={localIndex}
                index={rackIndex * 50 + localIndex}
                title={films[localIndex]}
              />
            );
          })}
        </div>
      ))}
      {Array.from({ length: 4 }, (_, index) => (
        <div className="dvd-measurement-horizontal-shelf" key={index} aria-label={`DVD sıraları arasındaki yatay raf tahtası ${index + 1}`} />
      ))}
      <div className="dvd-measurement-horizontal-shelf" aria-label="Alt yatay raf tahtası" />
    </div>
  );
}

export default function PosterWall() {
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const pointers = useRef<PointerPosition[]>([]);
  const dragStart = useRef<{ point: Point; pan: Point } | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);

  const changeZoom = (next: number) => setZoom(current => clampZoom(next || current));

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    pointers.current = [...pointers.current.filter(pointer => pointer.id !== event.pointerId), { ...point, id: event.pointerId }];

    if (pointers.current.length === 2) {
      dragStart.current = null;
      pinchStart.current = {
        distance: distance(pointers.current[0], pointers.current[1]),
        zoom
      };
    } else {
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
      if (pinchStart.current.distance > 0) {
        setZoom(clampZoom(pinchStart.current.zoom * currentDistance / pinchStart.current.distance));
      }
      return;
    }

    if (dragStart.current) {
      setPan({
        x: dragStart.current.pan.x + event.clientX - dragStart.current.point.x,
        y: dragStart.current.pan.y + event.clientY - dragStart.current.point.y
      });
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    pointers.current = pointers.current.filter(pointer => pointer.id !== event.pointerId);
    pinchStart.current = null;
    if (pointers.current.length === 1) {
      const remaining = pointers.current[0];
      dragStart.current = { point: { x: remaining.x, y: remaining.y }, pan };
    } else {
      dragStart.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const resetView = () => {
    setZoom(INITIAL_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  return (
    <main className="dvd-measurement-page" aria-label="Yan yana dizilmiş üç DVD rafı, toplam 150 kutu">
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
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={event => {
          pointers.current = pointers.current.filter(pointer => pointer.id !== event.pointerId);
          dragStart.current = null;
          pinchStart.current = null;
        }}
      >
        <div
          className="dvd-measurement-rack-group"
          style={{ transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})` }}
        >
          {Array.from({ length: 3 }, (_, rackIndex) => (
            <MeasurementRack key={rackIndex} rackIndex={rackIndex} />
          ))}
        </div>
      </section>
    </main>
  );
}
