import React from "react";
import { ArrowRight } from "lucide-react";
import { useContactActions } from "../../../hooks/useContactActions";

const GetStartedSection = () => {
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();

  return (
    <>
      <section className="w-full border-t border-border-subtle bg-white px-6 py-24 md:px-12 md:py-40">
        <div className="mx-auto flex max-w-375 flex-col items-start justify-between gap-12 md:flex-row md:items-end">
          <div className="max-w-4xl">
            <h2 className="mb-4 font-serif text-6xl leading-[0.9] font-medium tracking-tight text-fg md:text-[100px]">
              Planea tu viaje con Viadca
            </h2>
            <p className="max-w-3xl text-lg text-muted md:text-xl">
              Cotiza por WhatsApp o agenda una llamada y nuestro equipo te ayuda
              a reservar vuelos, hoteles y traslados.
            </p>
          </div>

          <div className="flex w-full flex-col gap-4 sm:flex-row md:w-auto">
            <button
              type="button"
              onClick={() =>
                openWhatsApp("Hola, quiero cotizar mi viaje con Viadca.")
              }
              className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full bg-fg px-8 py-5 text-lg font-bold text-white transition-all duration-300 hover:scale-105 hover:bg-black hover:shadow-xl focus:ring-2 focus:ring-border-subtle focus:ring-offset-2 focus:outline-none sm:w-auto"
            >
              <span className="relative z-10 flex items-center">
                Cotizar por WhatsApp
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>

            <a
              href={getPhoneHref()}
              onClick={onPhoneClick}
              className="group inline-flex w-full items-center justify-center rounded-full border-2 border-border-subtle bg-white px-8 py-5 text-lg font-bold text-fg transition-all duration-300 hover:border-gray-900 hover:bg-window focus:ring-2 focus:ring-border-subtle focus:ring-offset-2 focus:outline-none sm:w-auto"
            >
              Llamar a Viadca
            </a>
          </div>
        </div>
      </section>
      <ToastPortal />
    </>
  );
};

export default GetStartedSection;
