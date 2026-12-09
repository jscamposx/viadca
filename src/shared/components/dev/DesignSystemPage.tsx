import { useState } from "react";
import { cn } from "@/shared/utils/cn";
import {
  Badge,
  BoxedList,
  BoxedListRow,
  Button,
  Card,
  Divider,
  Input,
} from "@/shared/components/ui";

// Nombres completos: Tailwind escanea texto, no resuelve `bg-${var}`.
const SURFACES = [
  ["window", "bg-window"],
  ["view", "bg-view"],
  ["headerbar", "bg-headerbar"],
  ["card", "bg-card"],
];
// `as const` para que cada entrada conserve su literal: así `tone={t}` y
// `variant={v}` encajan con lo que cva declara en vez de ser `string`.
const TONES = [
  "neutral",
  "accent",
  "destructive",
  "warning",
  "success",
] as const;
const VARIANTS = ["default", "suggested", "destructive", "flat"] as const;

/**
 * Escaparate del sistema de diseño. Solo en desarrollo (ver App.jsx): es la
 * forma de revisar las primitivas en claro y oscuro durante las fases 2-4,
 * antes de que el barrido de paleta permita activar prefers-color-scheme.
 */
export default function DesignSystemPage() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );

  const toggle = () => {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "";
    setDark(next);
  };

  return (
    <main className="min-h-screen bg-window p-8 text-fg">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sistema de diseño</h1>
        <Button variant="suggested" onClick={toggle}>
          {dark ? "Cambiar a claro" : "Cambiar a oscuro"}
        </Button>
      </header>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-medium text-muted">Superficies</h2>
        <div className="flex flex-wrap gap-3">
          {SURFACES.map(([name, bg]) => (
            <div
              key={name}
              className={cn(
                "flex h-20 w-32 items-center justify-center rounded-card border border-border-subtle text-xs",
                bg,
              )}
            >
              {name}
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-medium text-muted">Botones</h2>
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
          <Button variant="suggested" pill>
            pill
          </Button>
          <Button size="sm">sm</Button>
          <Button size="lg">lg</Button>
          <Button disabled>disabled</Button>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-medium text-muted">Badges</h2>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Badge key={t} tone={t}>
              {t}
            </Badge>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted">Boxed list</h2>
          <BoxedList>
            <BoxedListRow>
              <span className="flex-1">Fila simple</span>
              <Badge tone="accent">nuevo</Badge>
            </BoxedListRow>
            <BoxedListRow as="button">
              <span className="flex-1">Fila interactiva (botón real)</span>
              <span className="text-muted">›</span>
            </BoxedListRow>
            <BoxedListRow>
              <span className="flex-1">Con control</span>
              <Input className="w-40" placeholder="escribe…" />
            </BoxedListRow>
          </BoxedList>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-muted">
            Tarjetas, campos y divisor
          </h2>
          <Card className="mb-4">
            <p className="mb-1 font-medium">Tarjeta por defecto</p>
            <p className="text-sm text-muted">Borde de 1px, sin sombra.</p>
            <Divider className="my-3" />
            <p className="text-sm text-muted">Separado por un divisor.</p>
          </Card>
          <Card variant="elevated">
            <p className="font-medium">Elevada</p>
            <p className="text-sm text-muted">Solo para lo que flota.</p>
          </Card>
          <div className="mt-4 space-y-2">
            <Input placeholder="Campo normal" />
            <Input invalid defaultValue="Campo inválido" />
          </div>
        </section>
      </div>
    </main>
  );
}
