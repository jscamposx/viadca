/** Una pregunta con su respuesta, tal como la quiere schema.org. */
export type ItemDeFaq = { question: string; answer: string };

// Componente que inyecta el JSON-LD FAQPage para SEO.
export default function FaqSchema({ items = [] }: { items?: ItemDeFaq[] }) {
  if (!items.length) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: it.answer,
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
