export default function PosterWall() {
  return (
    <main className="dvd-measurement-page" aria-label="50 DVD kutusu ve raf ölçü alanı">
      <div className="dvd-measurement-canvas">
        <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-left" aria-label="Sol dikey raf tahtası" />
        <div className="dvd-measurement-side-shelf dvd-measurement-side-shelf-right" aria-label="Sağ dikey raf tahtası" />

        <div className="dvd-measurement-horizontal-shelf" aria-label="Üst yatay raf tahtası" />
        {Array.from({ length: 5 }, (_, rowIndex) => (
          <div className="dvd-measurement-case-row" key={rowIndex}>
            {Array.from({ length: 10 }, (_, columnIndex) => {
              const index = rowIndex * 10 + columnIndex;
              return (
                <div className="dvd-measurement-case" key={index} aria-label={`DVD kutusu ${index + 1}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
              );
            })}
          </div>
        ))}
        {Array.from({ length: 4 }, (_, index) => (
          <div
            className="dvd-measurement-horizontal-shelf"
            key={index}
            aria-label={`DVD sıraları arasındaki yatay raf tahtası ${index + 1}`}
          />
        ))}
        <div className="dvd-measurement-horizontal-shelf" aria-label="Alt yatay raf tahtası" />
      </div>
    </main>
  );
}
