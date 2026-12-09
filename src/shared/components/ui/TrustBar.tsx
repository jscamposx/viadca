import React from "react";
import { cn } from "@/shared/utils/cn";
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
  },
  {
    icon: FiHeadphones,
    title: "Soporte 24/7",
    subtitle: "Acompañamiento constante",
  },
  {
    icon: FiThumbsUp,
    title: "Calidad garantizada",
    subtitle: "Selección de confianza",
  },
  {
    icon: FiZap,
    title: "Respuesta rápida",
    subtitle: "Minutos, no horas",
  },
  {
    icon: FiCheckCircle,
    title: "Mejor precio",
    subtitle: "Transparencia total",
  },
];

export default function TrustBar({ className = "" }) {
  return (
    <section className={cn("relative py-8 sm:py-10 lg:py-12", className)}>
      <div className="absolute inset-0 bg-window" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
          {items.map(({ icon: Icon, title, subtitle }, i) => (
            <div
              key={i}
              className="group relative overflow-hidden rounded-card border border-border-subtle bg-card p-3 transition-all duration-300 sm:p-4"
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-card bg-accent-bg text-white sm:mb-3 sm:h-11 sm:w-11">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-fg sm:text-sm">
                  {title}
                </div>
                <div className="text-[11px] text-muted sm:text-xs">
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
