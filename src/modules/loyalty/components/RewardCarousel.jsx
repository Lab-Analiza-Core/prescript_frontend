import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

// Fila horizontal con desplazamiento táctil; las flechas solo ayudan en escritorio.
export function RewardCarousel({ children, title }) {
  const trackRef = useRef(null);
  const scroll = (direction) => {
    const track = trackRef.current;
    if (track) track.scrollBy({ behavior: "smooth", left: direction * track.clientWidth * 0.85 });
  };

  return (
    <section aria-label={title} className="loyalty-carousel">
      <header className="loyalty-carousel-header">
        <h2>{title}</h2>
        <div className="loyalty-carousel-controls">
          <button aria-label="Anterior" className="icon-button" onClick={() => scroll(-1)} type="button">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button aria-label="Siguiente" className="icon-button" onClick={() => scroll(1)} type="button">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="loyalty-carousel-track" ref={trackRef}>
        {children}
      </div>
    </section>
  );
}
