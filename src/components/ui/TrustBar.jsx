import React from "react";
import { cn } from "../../shared/utils/cn";
import {
  FiShield,
  FiHeadphones,
  FiThumbsUp,
  FiZap,
  FiCheckCircle,
} from "react-icons/fi";

const items = [
  {
    icon: FiShield,
    title: "Pago seguro",
    subtitle: "Transacciones protegidas",
    gradient: "from-emerald-500 to-green-600",
  },
  {
    icon: FiHeadphones,
    title: "Soporte 24/7",
    subtitle: "Acompañamiento constante",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    icon: FiThumbsUp,
    title: "Calidad garantizada",
    subtitle: "Selección de confianza",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    icon: FiZap,
    title: "Respuesta rápida",
    subtitle: "Minutos, no horas",
    gradient: "from-fuchsia-500 to-pink-600",
  },
  {
    icon: FiCheckCircle,
    title: "Mejor precio",
    subtitle: "Transparencia total",
    gradient: "from-cyan-500 to-sky-600",
  },
];

export default function TrustBar({ className = "" }) {
  return (
    <section className={cn("relative py-8 sm:py-10 lg:py-12", className)}>
      <div
        className="absolute inset-0 bg-gradient-to-b from-slate-50/90 via-white/95 to-slate-50/90 sm:bg-gradient-to-r sm:from-slate-50 sm:via-white sm:to-slate-50"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
          {items.map(({ icon: Icon, title, subtitle, gradient }, i) => (
            <div
              key={i}
              className="group relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-3 shadow-sm backdrop-blur-sm transition-all duration-300 sm:p-4 md:hover:shadow-lg"
            >
              <div
                className={`h-10 w-10 rounded-xl bg-gradient-to-br sm:h-11 sm:w-11 ${gradient} mb-2 flex items-center justify-center text-white shadow-md sm:mb-3`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-slate-800 sm:text-sm">
                  {title}
                </div>
                <div className="text-[11px] text-slate-600 sm:text-xs">
                  {subtitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
