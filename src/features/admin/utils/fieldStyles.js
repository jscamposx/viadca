/**
 * Cómo se ve un campo inválido del formulario de paquete.
 *
 * Estaba copiado en cada campo de `BasicInfoForm` y `PricingForm` como
 * un ternario dentro del `className`, que la regla 4.1 prohíbe. Vive en
 * `utils/` y no junto a `FieldError` porque un archivo que exporta un
 * componente no puede exportar nada más (`react-refresh`).
 */

const ACENTOS = {
  accent: "border-border-subtle focus:border-accent focus:ring-accent/30",
  success: "border-border-subtle focus:border-success focus:ring-success/30",
};

/**
 * El borde y el anillo de foco, según si el campo falló.
 *
 * `acento` es el color del foco cuando está bien: el azul de marca por
 * defecto, verde en los campos de descuento y anticipo, que es lo que ya
 * tenían.
 */
export const bordeDeCampo = (error, acento = "accent") =>
  error
    ? "border-destructive focus:border-destructive focus:ring-destructive/30"
    : ACENTOS[acento];
