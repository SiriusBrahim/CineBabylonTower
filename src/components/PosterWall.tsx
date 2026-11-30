export default function PosterWall() {
  return (
    <main className="dvd-measurement-page" aria-label="50 DVD kutusu ve yan raf ölçü alanı">
      <div className="dvd-measurement-canvas">
        <div className="dvd-measurement-side-shelf" aria-label="Sol raf tahtası" />
        <div className="dvd-measurement-side-gap" aria-hidden="true" />
        <div className="dvd-measurement-cases">
          {Array.from({ length: 50 }, (_, index) => (
            <div className="dvd-measurement-case" key={index} aria-label={`DVD kutusu ${index + 1}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
          ))}
        </div>
        <div className="dvd-measurement-side-gap" aria-hidden="true" />
        <div className="dvd-measurement-side-shelf" aria-label="Sağ raf tahtası" />
      </div>
    </main>
  );
}
