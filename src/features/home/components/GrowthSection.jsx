import React, { useState } from "react";

const GROWTH_DATA = [
  {
    id: 1,
    title: "Inspírate y elige",
    description:
      "Curamos destinos y rutas populares cada semana para darte ideas claras según tu presupuesto.",
    image: "/HomePage/grow-inspirate.avif",
  },
  {
    id: 2,
    title: "Promos y bloqueos anticipados",
    description:
      "Te avisamos de tarifas especiales y bloqueamos lugares mientras confirmas con tu equipo o familia.",
    image: "/HomePage/grow-bloqueos.avif",
  },
  {
    id: 3,
    title: "Acompañamiento en ruta",
    description:
      "Equipo Viadca para cambios, reacomodos y tips locales mientras viajas.",
    image: "/HomePage/grow-ruta.avif",
  },
  {
    id: 4,
    title: "Pagos y seguros flexibles",
    description:
      "Pagos en meses con costo financiero, anticipos y seguros de viaje para proteger tu inversión.",
    image: "/HomePage/grow-meses.avif",
  },
];

const GrowthSection = () => {
  const [activeId, setActiveId] = useState(1);

  return (
    <section className="w-full bg-white px-6 py-16 font-sans md:px-12 md:py-24 lg:py-32">
      <div className="mx-auto max-w-375">
        <div className="mb-12 max-w-4xl lg:mb-24">
          <h2 className="font-serif text-4xl leading-[1.05] font-medium tracking-tight text-gray-900 md:text-[56px] lg:text-[64px]">
            Viaja informado y con respaldo
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-x-12 lg:grid-cols-12 xl:gap-x-24">
          <div className="flex w-full flex-col pt-0 lg:col-span-5 lg:pt-4">
            {GROWTH_DATA.map((item) => {
              const isOpen = activeId === item.id;

              return (
                <div
                  key={item.id}
                  className="border-t border-gray-200 first:border-t-0 md:first:border-t"
                >
                  <button
                    onClick={() => setActiveId(item.id)}
                    className="group flex w-full cursor-pointer items-start justify-between py-6 text-left focus:outline-none md:py-8"
                  >
                    <h3
                      className={`pr-6 text-xl font-bold transition-colors md:text-[19px] ${isOpen ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}
                    >
                      {item.title}
                    </h3>

                    <div className="relative mt-2 h-3.5 w-3.5 shrink-0 md:mt-1.5">
                      <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 bg-black" />
                      <span
                        className={`absolute top-0 left-1/2 h-full w-0.5 origin-center -translate-x-1/2 bg-black transition-transform duration-300 ease-out ${isOpen ? "scale-y-0" : "scale-y-100"}`}
                      />
                    </div>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${isOpen ? "grid-rows-[1fr] pb-8" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <p className="mb-6 max-w-[90%] text-[17px] leading-relaxed text-gray-600">
                        {item.description}
                      </p>

                      <div className="block w-full lg:hidden">
                        <div className="flex items-center justify-center rounded-2xl bg-[#EAF0F6] p-8">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-auto max-h-75 w-full object-cover drop-shadow-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sticky top-12 hidden lg:col-span-7 lg:block">
            <div
              className="max-w-216relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-4xl bg-[#EAF0F6] p-12 lg:mx-0"
              style={{ aspectRatio: "864 / 692" }}
            >
              {GROWTH_DATA.map((item) => (
                <div
                  key={item.id}
                  className={`absolute inset-0 flex h-full w-full items-center justify-center transition-all duration-700 ease-in-out ${activeId === item.id ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover drop-shadow-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GrowthSection;
