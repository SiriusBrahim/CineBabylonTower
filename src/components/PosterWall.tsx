export default function PosterWall() {
  return (
    <main className="dvd-measurement-page" aria-label="50 DVD kutusu yerleşim alanı">
      <div className="dvd-measurement-canvas">
        {Array.from({ length: 50 }, (_, index) => (
          <div className="dvd-measurement-case" key={index} aria-label={`DVD kutusu ${index + 1}`}>
            <span>{String(index + 1).padStart(2, "0")}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
