import { test, expect } from "@playwright/test";
test.use({
  baseURL: process.env.BASE_URL || "http://localhost:3410",
  reducedMotion: "reduce",
});
test("El pie enlaza al plano, a la fachada y a la misma ruta", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/clientes");
  await page.locator('footer a[href="/contacto#ubicacion"]').click();
  await expect(page.locator("#ubicacion")).toBeInViewport();
  const route = await page.locator(".endRoute").getAttribute("href");
  expect(route).toContain("destination_place_id=ChIJ61P89R_eWw0RBP__Tu684ME");
  await expect(page.locator(".arrivalRoute:not(.dialogRoute)")).toHaveAttribute(
    "href",
    route!,
  );
  await expect(page.locator(".arrivalPin:not(.dialogPin)")).toHaveAttribute(
    "href",
    route!,
  );
  await page.getByLabel("Ampliar plano").click();
  await expect(page.locator(".locationDialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Ampliar plano")).toBeFocused();
  const plus = page.getByLabel("Acercar plano");
  await plus.click();
  await plus.click();
  await expect(plus).toBeDisabled();
  await page.getByLabel("Alejar plano").click();
  await expect(plus).toBeEnabled();
  await page.getByRole("button", { name: "Fachada" }).click();
  await expect(page.locator(".arrivalView:not(.expanded) img")).toHaveAttribute(
    "src",
    "/fotos/fachada.webp",
  );
  await page.getByRole("button", { name: "Plano", exact: true }).click();
  await expect(page.locator(".arrivalPin:not(.dialogPin)")).toBeVisible();
  await page.getByLabel("Volver arriba").click();
  await expect(page.locator("h1")).toBeInViewport();
});
