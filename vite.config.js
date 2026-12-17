// vp migrate: merged .oxlintrc.json (d5cd6b04f38902c33ea693d38c447421).
import { fileURLToPath, URL } from "node:url";
import { defineConfig, lazyPlugins } from "vite-plus";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import viteCompression from "vite-plugin-compression";

// https://vite.dev/config/
export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  lint: {
    plugins: ["oxc", "typescript", "unicorn"],
    jsPlugins: [
      "@tanstack/eslint-plugin-query",
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
    categories: {
      correctness: "off",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    env: {
      builtin: true,
    },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "shared", pattern: "src/shared/**" },
        { type: "feature", pattern: "src/features/*/**", capture: ["nombre"] },
        { type: "test", pattern: "src/test/**" },
      ],
      "boundaries/include": ["src/**"],
      "import/resolver": {
        typescript: { alwaysTryTypes: true, project: "./tsconfig.json" },
      },
    },
    ignorePatterns: ["dist"],
    rules: {
      "@tanstack/query/exhaustive-deps": "error",
      "@tanstack/query/no-rest-destructuring": "warn",
      "@tanstack/query/stable-query-client": "error",
      "@tanstack/query/no-unstable-deps": "error",
      "@tanstack/query/infinite-query-property-order": "error",
      "@tanstack/query/no-void-query-fn": "error",
      "@tanstack/query/mutation-property-order": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        files: ["*.js", "scripts/**/*.js"],
        rules: {
          "constructor-super": "error",
          "for-direction": "error",
          "getter-return": "error",
          "no-async-promise-executor": "error",
          "no-case-declarations": "error",
          "no-class-assign": "error",
          "no-compare-neg-zero": "error",
          "no-cond-assign": "error",
          "no-const-assign": "error",
          "no-constant-binary-expression": "error",
          "no-constant-condition": "error",
          "no-control-regex": "error",
          "no-debugger": "error",
          "no-delete-var": "error",
          "no-dupe-class-members": "error",
          "no-dupe-else-if": "error",
          "no-dupe-keys": "error",
          "no-duplicate-case": "error",
          "no-empty": "error",
          "no-empty-character-class": "error",
          "no-empty-pattern": "error",
          "no-empty-static-block": "error",
          "no-ex-assign": "error",
          "no-extra-boolean-cast": "error",
          "no-fallthrough": "error",
          "no-func-assign": "error",
          "no-global-assign": "error",
          "no-import-assign": "error",
          "no-invalid-regexp": "error",
          "no-irregular-whitespace": "error",
          "no-loss-of-precision": "error",
          "no-misleading-character-class": "error",
          "no-new-native-nonconstructor": "error",
          "no-nonoctal-decimal-escape": "error",
          "no-obj-calls": "error",
          "no-prototype-builtins": "error",
          "no-redeclare": "off",
          "no-regex-spaces": "error",
          "no-self-assign": "error",
          "no-setter-return": "error",
          "no-shadow-restricted-names": "error",
          "no-sparse-arrays": "error",
          "no-this-before-super": "error",
          "no-undef": "off",
          "no-unexpected-multiline": "off",
          "no-unreachable": "error",
          "no-unsafe-finally": "error",
          "no-unsafe-negation": "error",
          "no-unsafe-optional-chaining": "error",
          "no-unused-labels": "error",
          "no-unused-private-class-members": "error",
          "no-unused-vars": [
            "error",
            {
              varsIgnorePattern: "^_",
            },
          ],
          "no-useless-backreference": "error",
          "no-useless-catch": "error",
          "no-useless-escape": "error",
          "no-with": "error",
          "require-yield": "error",
          "use-isnan": "error",
          "valid-typeof": "error",
          curly: "off",
          "unicorn/empty-brace-spaces": "off",
          "unicorn/no-nested-ternary": "off",
          "unicorn/number-literal-case": "off",
        },
        plugins: [],
        jsPlugins: [],
        env: {
          es2026: true,
          node: true,
        },
        globals: {
          AsyncDisposableStack: "readonly",
          DisposableStack: "readonly",
          SuppressedError: "readonly",
        },
      },
      {
        files: ["**/*.{ts,tsx}"],
        rules: {
          "constructor-super": "error",
          "for-direction": "error",
          "getter-return": "error",
          "no-async-promise-executor": "error",
          "no-case-declarations": "error",
          "no-class-assign": "error",
          "no-compare-neg-zero": "error",
          "no-cond-assign": "error",
          "no-const-assign": "error",
          "no-constant-binary-expression": "error",
          "no-constant-condition": "error",
          "no-control-regex": "error",
          "no-debugger": "error",
          "no-delete-var": "error",
          "no-dupe-class-members": "error",
          "no-dupe-else-if": "error",
          "no-dupe-keys": "error",
          "no-duplicate-case": "error",
          "no-empty": "error",
          "no-empty-character-class": "error",
          "no-empty-pattern": "error",
          "no-empty-static-block": "error",
          "no-ex-assign": "error",
          "no-extra-boolean-cast": "error",
          "no-fallthrough": "error",
          "no-func-assign": "error",
          "no-global-assign": "error",
          "no-import-assign": "error",
          "no-invalid-regexp": "error",
          "no-irregular-whitespace": "error",
          "no-loss-of-precision": "error",
          "no-misleading-character-class": "error",
          "no-new-native-nonconstructor": "error",
          "no-nonoctal-decimal-escape": "error",
          "no-obj-calls": "error",
          "no-prototype-builtins": "error",
          "no-redeclare": "off",
          "no-regex-spaces": "error",
          "no-self-assign": "error",
          "no-setter-return": "error",
          "no-shadow-restricted-names": "error",
          "no-sparse-arrays": "error",
          "no-this-before-super": "error",
          "no-undef": "off",
          "no-unexpected-multiline": "off",
          "no-unreachable": "error",
          "no-unsafe-finally": "error",
          "no-unsafe-negation": "error",
          "no-unsafe-optional-chaining": "error",
          "no-unused-labels": "error",
          "no-unused-private-class-members": "error",
          "no-unused-vars": [
            "error",
            {
              argsIgnorePattern: "^_",
              varsIgnorePattern: "^_",
              caughtErrorsIgnorePattern: "^_",
            },
          ],
          "no-useless-backreference": "error",
          "no-useless-catch": "error",
          "no-useless-escape": "error",
          "no-with": "error",
          "require-yield": "error",
          "use-isnan": "error",
          "valid-typeof": "error",
          "no-array-constructor": "error",
          "no-implied-eval": "off",
          "no-unused-expressions": "error",
          "no-throw-literal": "off",
          "prefer-promise-reject-errors": "off",
          "require-await": "off",
          "typescript/await-thenable": "error",
          "typescript/ban-ts-comment": "error",
          "typescript/no-array-delete": "error",
          "typescript/no-base-to-string": "error",
          "typescript/no-duplicate-enum-values": "error",
          "typescript/no-duplicate-type-constituents": "error",
          "typescript/no-empty-object-type": "error",
          "typescript/no-explicit-any": "warn",
          "typescript/no-extra-non-null-assertion": "error",
          "typescript/no-floating-promises": "error",
          "typescript/no-for-in-array": "error",
          "typescript/no-implied-eval": "error",
          "typescript/no-misused-new": "error",
          "typescript/no-misused-promises": [
            "error",
            {
              checksVoidReturn: {
                attributes: false,
              },
            },
          ],
          "typescript/no-namespace": "error",
          "typescript/no-non-null-asserted-optional-chain": "error",
          "typescript/no-redundant-type-constituents": "error",
          "typescript/no-require-imports": "error",
          "typescript/no-this-alias": "error",
          "typescript/no-unnecessary-type-assertion": "error",
          "typescript/no-unnecessary-type-constraint": "error",
          "typescript/no-unsafe-argument": "error",
          "typescript/no-unsafe-assignment": "error",
          "typescript/no-unsafe-call": "error",
          "typescript/no-unsafe-declaration-merging": "error",
          "typescript/no-unsafe-enum-comparison": "error",
          "typescript/no-unsafe-function-type": "error",
          "typescript/no-unsafe-member-access": "error",
          "typescript/no-unsafe-return": "error",
          "typescript/no-unsafe-unary-minus": "error",
          "typescript/no-wrapper-object-types": "error",
          "typescript/only-throw-error": "error",
          "typescript/prefer-as-const": "error",
          "typescript/prefer-namespace-keyword": "error",
          "typescript/prefer-promise-reject-errors": "error",
          "typescript/require-await": "error",
          "typescript/restrict-plus-operands": "error",
          "typescript/restrict-template-expressions": "error",
          "typescript/triple-slash-reference": "error",
          "typescript/unbound-method": "error",
          "react/rules-of-hooks": "error",
          "react/exhaustive-deps": "error",
          "react/only-export-components": [
            "error",
            {
              allowConstantExport: true,
            },
          ],
          curly: "off",
          "unicorn/empty-brace-spaces": "off",
          "unicorn/no-nested-ternary": "off",
          "unicorn/number-literal-case": "off",
          "boundaries/dependencies": [
            "error",
            {
              default: "disallow",
              policies: [
                {
                  from: [
                    {
                      element: {
                        type: "app",
                      },
                    },
                  ],
                  allow: [
                    {
                      to: {
                        element: {
                          type: "app",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "shared",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "feature",
                        },
                      },
                    },
                  ],
                },
                {
                  from: [
                    {
                      element: {
                        type: "shared",
                      },
                    },
                  ],
                  allow: [
                    {
                      to: {
                        element: {
                          type: "shared",
                        },
                      },
                    },
                  ],
                },
                {
                  from: [
                    {
                      element: {
                        type: "feature",
                      },
                    },
                  ],
                  allow: [
                    {
                      to: {
                        element: {
                          type: "app",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "shared",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "feature",
                        },
                      },
                    },
                  ],
                },
                {
                  from: [
                    {
                      element: {
                        type: "test",
                      },
                    },
                  ],
                  allow: [
                    {
                      to: {
                        element: {
                          type: "app",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "shared",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "feature",
                        },
                      },
                    },
                    {
                      to: {
                        element: {
                          type: "test",
                        },
                      },
                    },
                  ],
                },
              ],
            },
          ],
          "jsx-a11y/alt-text": [
            "error",
            {
              elements: ["img"],
              img: ["OptimizedImage"],
            },
          ],
          "jsx-a11y/anchor-is-valid": "error",
          "jsx-a11y/heading-has-content": "error",
          "jsx-a11y/interactive-supports-focus": "error",
          "jsx-a11y/aria-props": "error",
          "jsx-a11y/aria-role": "error",
          "jsx-a11y/role-has-required-aria-props": "error",
          "jsx-a11y/click-events-have-key-events": "error",
          "jsx-a11y/no-static-element-interactions": "error",
          "jsx-a11y/no-noninteractive-element-interactions": [
            "error",
            {
              handlers: [
                "onClick",
                "onMouseDown",
                "onMouseUp",
                "onKeyPress",
                "onKeyDown",
                "onKeyUp",
              ],
            },
          ],
          "jsx-a11y/label-has-associated-control": [
            "error",
            {
              depth: 4,
            },
          ],
        },
        plugins: ["react", "jsx-a11y"],
        jsPlugins: ["eslint-plugin-boundaries"],
        env: {
          browser: true,
          es2022: true,
        },
      },
      {
        files: ["src/**/*.{js,jsx,ts,tsx}"],
        excludeFiles: ["src/shared/api/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              paths: [
                {
                  name: "axios",
                  message:
                    "No uses axios fuera de src/shared/api/. Crea una función en el servicio correspondiente y consúmela con TanStack Query (regla 2.1).",
                },
                {
                  name: "@/shared/api/axiosConfig",
                  message:
                    "No importes axiosConfig fuera de src/shared/api/. Expón la operación desde un servicio en src/shared/api/ (regla 2.1).",
                },
              ],
              patterns: [
                {
                  group: ["**/axiosConfig", "**/axiosConfig.*"],
                  message:
                    "axiosConfig es interno de src/shared/api/ (regla 2.1).",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["src/**/*.{ts,tsx}"],
        jsPlugins: ["./scripts/oxlint-viadca.js"],
        rules: {
          "viadca/no-font-serif": "error",
        },
      },
      {
        files: [
          "**/index.{js,jsx,ts,tsx}",
          "src/main.tsx",
          "src/shared/hooks/useScrollAnimations.tsx",
        ],
        rules: {
          "react/only-export-components": "off",
        },
        plugins: ["react"],
      },
    ],
  },
  fmt: {
    printWidth: 80,
    sortPackageJson: false,
    sortTailwindcss: {
      stylesheet: "./src/index.css",
      functions: ["cn", "cva", "clsx", "twMerge"],
    },
    ignorePatterns: [
      "dist",
      "node_modules",
      "pnpm-lock.yaml",
      "public/data",
      "public/sitemap.xml",
      "index.html",
    ],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: lazyPlugins(() => [
    react(),
    tailwindcss(),
    // Plugin de compresión gzip
    viteCompression({
      algorithm: "gzip",
      ext: ".gz",
      threshold: 1024, // Solo comprimir archivos mayores a 1KB
      deleteOriginFile: false, // Mantener archivos originales
    }),
    // También generar archivos Brotli para mejor compresión
    viteCompression({
      algorithm: "brotliCompress",
      ext: ".br",
      threshold: 1024,
      deleteOriginFile: false,
    }),
  ]),
  build: {
    // Objetivo moderno: sólo navegadores actuales (sin polyfills legacy)
    target: "es2018",
    // Prioridad mayor en vendor para que Rolldown no arrastre react/react-dom dentro de maps o ui
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor",
              test: /node_modules\/(react|react-dom|scheduler)\//,
              priority: 20,
            },
            {
              name: "maps",
              test: /node_modules\/(leaflet|react-leaflet|@react-leaflet\/core)\//,
              priority: 10,
            },
            {
              name: "ui",
              test: /node_modules\/react-icons\//,
              priority: 10,
            },
          ],
        },
      },
    },
    // Habilitar sourcemaps comprimidos
    sourcemap: true,
    // Configuración de compresión
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true, // Eliminar console.logs en producción
        drop_debugger: true,
      },
    },
  },
});
