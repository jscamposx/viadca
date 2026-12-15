import { definePlugin, defineRule } from "vite-plus/lint/plugins";

const FONT_SERIF_RE = /\bfont-serif\b/;

const noFontSerif = defineRule({
  meta: {
    messages: {
      noFontSerif:
        "El sistema de diseño es Inter, una sola familia: `font-serif` resuelve a Georgia/Times. Quita la clase y hereda `--default-font-family`.",
    },
  },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value === "string" && FONT_SERIF_RE.test(node.value)) {
          context.report({ node, messageId: "noFontSerif" });
        }
      },
      TemplateElement(node) {
        if (
          typeof node.value?.raw === "string" &&
          FONT_SERIF_RE.test(node.value.raw)
        ) {
          context.report({ node, messageId: "noFontSerif" });
        }
      },
    };
  },
});

export default definePlugin({
  meta: { name: "viadca" },
  rules: {
    "no-font-serif": noFontSerif,
  },
});
