/** Encabezado de la página de contacto. Plano: sin degradados ni blobs. */
const ContactHero = () => (
  <section className="border-b border-border-subtle bg-view px-4 pt-28 pb-16 text-center sm:px-6 lg:px-8">
    <div className="mx-auto max-w-3xl">
      <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-accent uppercase">
        <span
          className="h-1.5 w-1.5 rounded-full bg-accent"
          aria-hidden="true"
        />
        Estamos aquí para ayudarte
      </p>
      <h1 className="mb-5 text-4xl leading-tight font-semibold tracking-tight text-fg md:text-5xl">
        Conectemos tu próxima aventura
      </h1>
      <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted">
        Diseñamos experiencias únicas. Contáctanos y comencemos a planear el
        viaje perfecto para ti.
      </p>
    </div>
  </section>
);

export default ContactHero;
