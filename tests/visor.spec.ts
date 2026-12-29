import { expect, test, type Page } from "@playwright/test";
import { createHash } from "node:crypto";

test.describe.configure({ mode: "parallel" });
test.setTimeout(90000);
test.use({
  baseURL: process.env.BASE_URL || "http://localhost:3410",
  launchOptions: { args: ["--enable-gpu", "--ignore-gpu-blocklist"] },
});

const open = async (page: Page, path = "/servicios#nave") => {
  await page.goto(path);
  await page.locator(".model").scrollIntoViewIfNeeded();
  await expect(page.locator(".model")).toHaveAttribute("data-ready", "true", {
    timeout: 20000,
  });
};
const calm = (page: Page) =>
  expect(page.locator(".model")).toHaveAttribute("data-still", "true", {
    timeout: 15000,
  });
/** Huella de la imagen dibujada, una vez quieta. */
const look = async (page: Page) => {
  // Siempre centrado, para que la cabecera fija no tape el modelo
  await page
    .locator(".stage")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await calm(page);
  return createHash("sha1")
    .update(await page.locator(".stage canvas").screenshot())
    .digest("hex");
};

test("Los tres aspectos y las cuatro vistas cambian la imagen", async ({
  page,
}) => {
  const bad: string[] = [];
  page.on("pageerror", (e) => bad.push(e.message));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const seen = new Set([await look(page)]);
  for (const name of ["Técnico", "Explosionado", "Realista"]) {
    const button = page.getByRole("button", { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    seen.add(await look(page));
  }
  // Realista repite la imagen inicial: el modelo vuelve exactamente a su sitio
  expect(seen.size).toBe(3);
  for (const name of ["Frente", "Lado", "Planta"]) {
    await page.getByRole("button", { name, exact: true }).click();
    seen.add(await look(page));
  }
  expect(seen.size).toBe(6);
  await page.getByRole("button", { name: "Restablecer cámara" }).click();
  seen.add(await look(page));
  expect(seen.size).toBe(6);
  expect(bad).toEqual([]);
});

test("La cámara se mueve con ratón, teclado y botones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/servicios#torno");
  const seen = new Set([await look(page)]);
  const box = (await page.locator(".stage").boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y + 20, { steps: 5 });
  await page.mouse.up();
  seen.add(await look(page));
  await page.getByRole("button", { name: "Acercar", exact: true }).click();
  seen.add(await look(page));
  await page.locator(".stage canvas").focus();
  await page.keyboard.press("ArrowLeft");
  seen.add(await look(page));
  // Elegir una fase respeta la cámara que ha dejado la persona
  expect(seen.size).toBe(4);
  // La rueda sigue desplazando la página
  const before = await page.evaluate(() => scrollY);
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, 160);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
});

test("El modelo se monta, se pausa y se desmonta", async ({ page }) => {
  await open(page, "/servicios#union");
  await open(page, "/servicios#escalera");
  const advance = () =>
    page
      .locator(".steps")
      .evaluate((el) => +getComputedStyle(el).getPropertyValue("--p"));
  const pause = page.getByRole("button", { name: "Pausar modelo" });
  await expect(pause).toBeVisible();
  await expect.poll(advance).toBeGreaterThan(0.3);
  await pause.click();
  const held = await advance();
  await page.waitForTimeout(500);
  expect(await advance()).toBeCloseTo(held, 1);
  await page.locator(".steps button").nth(1).click();
  await expect.poll(advance, { timeout: 9000 }).toBe(2);
  await page.getByRole("button", { name: "Desmontar" }).click();
  await expect.poll(advance, { timeout: 9000 }).toBe(0);
  await page.getByRole("button", { name: "Reanudar modelo" }).click();
  await expect.poll(advance).toBeGreaterThan(0.1);
});

test("Las explicaciones se abren, se cierran y se ocultan", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/servicios#union");
  await open(page, "/servicios#contenedor");
  await calm(page);
  const dots = page.locator(".dots button:not([hidden])");
  await expect(dots).toHaveCount(4);
  await page.getByRole("button", { name: "Nervio", exact: true }).click();
  await expect(page.locator(".note")).toContainText("Chapa plegada");
  await page.getByRole("button", { name: "Cerrar explicación" }).click();
  await expect(page.locator(".note")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Mostrar explicaciones de las piezas" })
    .click();
  await expect(page.locator(".dots")).toBeHidden();
});

test("El visor se abre y se cierra a pantalla completa", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Pantalla completa" }).click();
  await expect(page.locator(".model")).toHaveAttribute("data-full", "true");
  const size = page.viewportSize()!;
  await expect
    .poll(async () => (await page.locator(".model").boundingBox())!.width)
    .toBeGreaterThanOrEqual(size.width - 1);
  await page
    .getByRole("button", { name: "Salir de pantalla completa" })
    .click();
  await expect(page.locator(".model")).toHaveAttribute("data-full", "false");
});

test("Sin WebGL queda la imagen del modelo y se leen las fases", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/servicios#laser");
  await page.locator(".model").scrollIntoViewIfNeeded();
  await expect(page.getByText("Vista estática")).toBeVisible();
  await expect(page.locator(".stage img")).toBeVisible();
  await page.locator(".steps button").first().click();
  await expect(page.locator(".now")).toContainText("Chapa");
});

test("En móvil los mandos caben y se pueden tocar", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
    baseURL: process.env.BASE_URL || "http://localhost:3410",
  });
  const page = await context.newPage();
  await open(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  for (const b of await page
    .locator(".model button:visible:not(.dots button)")
    .all()) {
    const r = (await b.boundingBox())!;
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(r.x + r.width).toBeLessThanOrEqual(360);
  }
  await page.getByRole("button", { name: "Técnico" }).tap();
  await expect(page.getByRole("button", { name: "Técnico" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await context.close();
});
