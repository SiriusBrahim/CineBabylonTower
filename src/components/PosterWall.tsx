const films = [
  "The Extraordinary Adventures of a Time-Traveling Astronaut Across the Seven Forgotten Galaxies",
  "Interstellar",
  "The Matrix",
  "Inception",
  "Ex Machina",
  "Arrival",
  "The Martian",
  "Her",
  "Gravity",
  "District 9",
  "Annihilation",
  "Looper",
  "Moon",
  "Children of Men",
  "Edge of Tomorrow",
  "The Prestige",
  "Snowpiercer",
  "The Fifth Element",
  "Minority Report",
  "Upgrade",
  "2001: A Space Odyssey",
  "Dune",
  "Dune: Part Two",
  "Contact",
  "Solaris",
  "Gattaca",
  "12 Monkeys",
  "Source Code",
  "Oblivion",
  "Elysium",
  "Predestination",
  "The Terminator",
  "Terminator 2",
  "The Thing",
  "Alien",
  "Aliens",
  "Blade Runner",
  "A.I. Artificial Intelligence",
  "I, Robot",
  "Dark City",
  "Sunshine",
  "Coherence",
  "Primer",
  "The Truman Show",
  "Eternal Sunshine",
  "Donnie Darko",
  "The Butterfly Effect",
  "V for Vendetta",
  "In Time",
  "Ready Player One"
];

import { useLayoutEffect, useRef } from "react";

function MeasurementCase({ index, title }: { index: number; title: string }) {
  const caseRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const caseElement = caseRef.current;
    const titleElement = titleRef.current;
    if (!caseElement || !titleElement) return;

    const fitTitle = () => {
      const numberElement = caseElement.querySelector<HTMLElement>(".dvd-measurement-number");
      // Scale typography from the actual DVD-case height, not from fixed screen pixels.
      const baseFontSize = caseElement.clientHeight * 0.051;
      if (baseFontSize <= 0) return;
      const labelElement = caseElement.querySelector<HTMLElement>(".dvd-measurement-label");
      if (labelElement) labelElement.style.gap = baseFontSize * 0.28 + "px";
      if (numberElement) numberElement.style.fontSize = baseFontSize + "px";

      const availableLength = caseElement.clientHeight - (numberElement?.offsetWidth ?? 0) - 2;
      if (availableLength <= 0) return;

      // Keep the title proportional to the case and fit it into at most two lines.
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
    <div
      ref={caseRef}
      className="dvd-measurement-case"
      aria-label={`DVD kutusu ${index + 1}: ${title}`}
    >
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
  return (
    <main className="dvd-measurement-page" aria-label="Yan yana dizilmiş üç DVD rafı, toplam 150 kutu">
      <div className="dvd-measurement-rack-group">
        {Array.from({ length: 3 }, (_, rackIndex) => (
          <MeasurementRack key={rackIndex} rackIndex={rackIndex} />
        ))}
      </div>
    </main>
  );
}
