import { test, expect } from "@playwright/test";
test.use({ baseURL: process.env.BASE_URL || "http://localhost:3410" });
test("Privacidad, teléfono y borrador actualizado", async ({ page }) => {
  await page.goto("/contacto");
  const check = page.getByRole("checkbox", { name: /política de privacidad/ });
  await expect(check).not.toBeChecked();
  await expect(page.locator('.consent a[href="/privacidad"]')).toHaveAttribute(
    "target",
    "_blank",
  );
  await page.getByLabel("Nombre").fill("Prueba local");
  const tel = page.getByLabel("Teléfono");
  await tel.fill("123      ");
  expect(await tel.evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(
    false,
  );
  await tel.fill("+34 600 000 000");
  await page.getByLabel("Correo electrónico").fill("prueba@example.org");
  await page.getByLabel("¿Qué necesitas?").selectOption("Corte láser");
  const project = page.getByLabel("Medidas, material y plazo");
  await project.fill("Consulta ficticia de prueba");
  const send = page.getByRole("button", { name: "Preparar correo" });
  await send.click();
  await expect(check).toBeFocused();
  const copy = page.getByText("¿No se abre el correo? Copia el mensaje");
  await expect(copy).toHaveCount(0);
  await check.check();
  await send.click();
  await expect(copy).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    }),
  );
  await copy.click();
  await expect(page.getByLabel("Mensaje preparado")).toHaveValue(
    /Consulta ficticia/,
  );
  await check.uncheck();
  await expect(copy).toHaveCount(0);
  await expect(page.getByLabel("Mensaje preparado")).toHaveCount(0);
  await check.check();
  await send.click();
  await project.fill("Otro proyecto ficticio");
  await expect(copy).toHaveCount(0);
});
test("Las dos filas respetan el movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/clientes");
  await expect(page.locator(".lane")).toHaveCount(2);
  await expect(page.locator(".wall img:visible")).toHaveCount(11);
  for (const row of await page.locator(".lane").all())
    await expect(row).toHaveCSS("animation-name", "none");
});
