import { afterEach, expect, it } from "vite-plus/test";

import { conexionLenta } from "@/shared/utils/conexionLenta";

afterEach(() => {
  Reflect.deleteProperty(navigator, "connection");
});

it.each([
  ["un navegador que no lo dice, como Safari", undefined, false],
  ["4G", { effectiveType: "4g", saveData: false }, false],
  ["3G", { effectiveType: "3g", saveData: false }, true],
  ["2G", { effectiveType: "slow-2g", saveData: false }, true],
  ["ahorro de datos", { effectiveType: "4g", saveData: true }, true],
])("%s", (_, connection, lenta) => {
  Object.defineProperty(navigator, "connection", {
    configurable: true,
    value: connection,
  });
  expect(conexionLenta()).toBe(lenta);
});
