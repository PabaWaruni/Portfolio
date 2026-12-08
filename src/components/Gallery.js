import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gallery } from "../data/content";
import { useReveal } from "../hooks/useReveal";

const icon = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

// Full-screen viewer. Rendered into <body> so the section's reveal transform
// cannot trap the fixed overlay inside it.
const Lightbox = ({ index, onClose, onStep }) => {
  const closeRef = useRef(null);
  const item = gallery[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, onStep]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox__btn lightbox__close"
        aria-label="Close"
        onClick={onClose}
      >
        <svg {...icon}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      {gallery.length > 1 && (
        <>
          <button
            type="button"
            className="lightbox__btn lightbox__prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              onStep(-1);
            }}
          >
            <svg {...icon}>
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="lightbox__btn lightbox__next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              onStep(1);
            }}
          >
            <svg {...icon}>
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
        <img src={item.src} alt={item.alt} />
        <figcaption>
          {item.caption}
          <span className="lightbox__count">
            {index + 1} / {gallery.length}
          </span>
        </figcaption>
      </figure>
    </div>,
    document.body
  );
};

export const Gallery = () => {
  const [ref, visible] = useReveal();
  const [open, setOpen] = useState(null);
  const lastTrigger = useRef(null);

  const close = useCallback(() => {
    setOpen(null);
    lastTrigger.current?.focus();
  }, []);

  const step = useCallback(
    (d) => setOpen((i) => (i + d + gallery.length) % gallery.length),
    []
  );

  return (
    <section className="section section--alt" id="gallery" ref={ref}>
      <div className={`container reveal ${visible ? "is-in" : ""}`}>
        <h2 className="section__title">
          Moments from
          <span className="grad"> along the way.</span>
        </h2>

        <ul className="gallery">
          {gallery.map((g, i) => (
            <li className="gallery__item" key={g.src}>
              <figure>
                <button
                  type="button"
                  className="gallery__open"
                  aria-label={`View photo: ${g.caption}`}
                  onClick={(e) => {
                    lastTrigger.current = e.currentTarget;
                    setOpen(i);
                  }}
                >
                  <img src={g.src} alt={g.alt} loading="lazy" />
                  <span className="gallery__zoom" aria-hidden="true">
                    <svg {...icon} width={20} height={20}>
                      <circle cx="11" cy="11" r="6.5" />
                      <path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5" />
                    </svg>
                  </span>
                </button>
                <figcaption>{g.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      {open !== null && <Lightbox index={open} onClose={close} onStep={step} />}
    </section>
  );
};
