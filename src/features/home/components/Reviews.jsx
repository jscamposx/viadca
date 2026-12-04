import React, { useEffect, useRef, useState } from "react";
import { Star, Quote } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_REVIEWS = [
  {
    id: "fallback-1",
    name: "Viadca",
    role: "Agencia de viajes",
    quote:
      "Planeamos tus viajes con atención personalizada, desde vuelos y hospedaje hasta traslados y seguros.",
    score: 5,
  },
];

const Reviews = () => {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/data/testimonials.json");
        if (!res.ok) throw new Error("No se pudieron cargar testimonios");
        const data = await res.json();
        const normalized = Array.isArray(data)
          ? data.map((item, idx) => ({
              id: item.name || `rev-${idx}`,
              name: item.name || "Cliente",
              role: item.location || "",
              quote: item.quote || "",
              score: 5,
              avatar: item.avatar,
            }))
          : [];
        if (active && normalized.length) {
          setReviews(normalized);
        }
      } catch (err) {
        console.error("Testimonios: fallback por error", err);
        if (active) setReviews(FALLBACK_REVIEWS);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      const ctx = gsap.context(() => {
        gsap.from(".review-card", {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 78%",
          },
        });
      }, containerRef);

      return () => ctx.revert();
    },
    { scope: containerRef },
  );

  const renderStars = (score) => {
    const rounded = Math.round(score);

    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={`star-${i}`}
        className={`h-4 w-4 ${i < rounded ? "fill-black text-black" : "text-gray-300"}`}
        aria-hidden="true"
      />
    ));
  };

  const initials = (name = "") => {
    const parts = name.trim().split(" ");
    const first = parts[0]?.[0] || "";
    const second = parts[1]?.[0] || "";
    return `${first}${second}`.toUpperCase();
  };

  const scroll = (direction) => {
    const node = trackRef.current;
    if (!node) return;
    const cardWidth = 360;
    const gap = 24;
    const amount = direction === "left" ? -(cardWidth + gap) : cardWidth + gap;
    node.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section
      ref={containerRef}
      className="w-full bg-white px-6 py-24 md:px-12"
      aria-labelledby="reviews-heading"
    >
      <style>{`
        .review-track::-webkit-scrollbar { display: none; }
        .review-track { scrollbar-width: none; -ms-overflow-style: none; }
      `}</style>
      <div className="mx-auto grid max-w-375 grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-8 lg:col-span-4">
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-[0.22em] text-black uppercase">
              Testimonios
            </p>
            <h2
              id="reviews-heading"
              className="font-serif text-4xl leading-[1.05] font-medium tracking-tight text-gray-900 md:text-[56px]"
            >
              Lo que dicen nuestros clientes.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-gray-800 md:text-lg">
              Experiencias reales de viajeros que eligieron Viadca para planear
              sus vacaciones y viajes de trabajo.
            </p>
          </div>
        </div>

        <div className="relative lg:col-span-8">
          <div className="mb-4 flex items-center justify-between md:mb-6">
            <p className="text-sm text-gray-800">Historias recientes</p>
            <div className="hidden gap-3 md:flex">
              <button
                type="button"
                onClick={() => scroll("left")}
                className="h-10 w-10 rounded-full border border-black bg-white text-black transition hover:bg-black hover:text-white hover:shadow-sm"
                aria-label="Ver anteriores"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                className="h-10 w-10 rounded-full border border-black bg-white text-black transition hover:bg-black hover:text-white hover:shadow-sm"
                aria-label="Ver siguientes"
              >
                →
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            className="review-track flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 md:pb-6 lg:gap-8"
          >
            {reviews.map((review) => (
              <article
                key={review.id}
                className="review-card relative flex w-[88vw] flex-none snap-start flex-col gap-6 rounded-3xl border border-black/10 bg-white p-7 shadow-[0_25px_80px_-40px_rgba(0,0,0,0.2)] sm:w-90 md:p-8 lg:w-105"
              >
                <Quote
                  className="absolute top-6 right-6 h-6 w-6 fill-black text-black"
                  aria-hidden="true"
                />

                <div className="flex items-center gap-4">
                  {review.avatar ? (
                    <img
                      src={review.avatar}
                      alt={review.name}
                      className="h-12 w-12 rounded-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/5 text-sm font-semibold text-black">
                      {initials(review.name)}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-base leading-tight font-semibold text-gray-900">
                      {review.name}
                    </p>
                    {review.role && (
                      <p className="mt-0.5 text-sm leading-snug text-gray-800">
                        {review.role}
                      </p>
                    )}
                  </div>
                </div>

                <p className="flex-1 text-[17px] leading-relaxed text-gray-900">
                  {review.quote}
                </p>

                <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`Calificación ${review.score} de 5`}
                  >
                    {renderStars(review.score)}
                  </div>
                  <span className="ml-1 text-gray-900">{review.score}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
