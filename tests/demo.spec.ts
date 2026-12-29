import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { all, contact, clients, pages, services, works } from "../app/data";
import { models } from "../app/pasos";
test.describe.configure({ mode: "parallel" });
test.setTimeout(90000);
test.use({
  baseURL: process.env.BASE_URL || "http://localhost:3410",
  launchOptions: { args: ["--enable-gpu", "--ignore-gpu-blocklist"] },
});
const sizes = [
  [1440, 900],
  [390, 844],
];
const errors = (page: Page) => {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
  page.on(
    "response",
    (r) => r.status() >= 400 && list.push(r.status() + " " + r.url()),
  );
  return list;
};
for (const [width, height] of sizes)
  test(`Páginas, accesibilidad e imágenes a ${width}`, async ({ page }) => {
    const bad = errors(page);
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const seen = new Map<string, string>();
    for (const { slug } of all) {
      await page.goto("/" + slug);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        scrollTo(0, 0);
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        slug,
      ).toBeLessThanOrEqual(0);
      // Las imágenes diferidas se piden ya para comprobar que todas existen
      await page.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll<HTMLImageElement>("main img")]
            .filter((i) => !i.closest("dialog"))
            .map((i) => {
              i.loading = "eager";
              return i.decode().catch(() => {});
            }),
        ),
      );
      const photos = await page
        .locator('main img[src*="/fotos/"]')
        .evaluateAll((all) =>
          (all as HTMLImageElement[])
            .filter((i) => !i.closest("dialog"))
            .map((i) => [i.getAttribute("src")!, i.naturalWidth] as const),
        );
      for (const [src, natural] of photos) {
        expect(natural, src).toBeGreaterThan(0);
        expect(seen.get(src), `${src} se repite en /${slug}`).toBeUndefined();
        seen.set(src, slug);
      }
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => [slug, v.id, v.nodes[0].html])).toEqual(
        [],
      );
    }
    expect(bad).toEqual([]);
  });
test("Los nueve modelos 3D se dibujan y cambian de paso", async ({ page }) => {
  const bad = errors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const drawn = async () => {
    await page.locator(".stage").scrollIntoViewIfNeeded();
    await expect(page.locator(".model")).toHaveAttribute("data-still", "true", {
      timeout: 15000,
    });
    const shot = await page.locator(".stage").screenshot();
    return createHash("sha1").update(shot).digest("hex");
  };
  await page.goto("/servicios");
  await expect(page.locator(".model")).toHaveAttribute("data-ready", "true", {
    timeout: 20000,
  });
  const shots = new Set<string>();
  for (const s of services) {
    await page.getByRole("button", { name: s.title, exact: true }).click();
    await expect(page.locator(".model")).toHaveAttribute("data-model", s.id);
    await expect(page.locator(".steps li")).toHaveCount(
      models[s.id].steps.length,
    );
    await expect(page.locator(".about p")).toHaveText(s.text);
    shots.add(await drawn());
    await page.locator(".steps button").first().click();
    await expect(page.locator(".steps button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    shots.add(await drawn());
  }
  expect(shots.size).toBe(services.length * 2);
  await page.goto("/servicios#torno");
  await expect(page.locator(".about h2")).toHaveText("Mecanizado");
  await page.goto("/");
  await page.getByRole("button", { name: "Unión atornillada" }).click();
  await expect(page.locator(".model")).toHaveAttribute("data-model", "union");
  expect(bad).toEqual([]);
});
test("Clientes muestra solo los logotipos y el banner se detiene", async ({
  page,
}) => {
  await page.goto("/clientes");
  await expect(page.locator("h1")).toHaveText(
    "Clientes que confían en nosotros",
  );
  await expect(page.locator(".wall ul:not([aria-hidden]) img")).toHaveCount(
    clients.length,
  );
  await page.getByRole("button", { name: "Detener logotipos" }).click();
  await expect(page.locator(".lane").first()).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await expect(page.locator("main p")).toHaveCount(0);
  await page.goto("/");
  const belt = page.locator(".belt");
  await page.getByRole("button", { name: "Detener logotipos" }).click();
  await expect(belt).toHaveCSS("animation-play-state", "paused");
  await expect(belt.locator("ul").first().locator("img")).toHaveCount(
    clients.length,
  );
  for (const { slug } of pages) {
    await page.goto("/" + slug);
    const text = (await page.locator("body").innerText()).toLowerCase();
    expect(text).not.toContain("el taller de épila");
    expect(text).not.toContain("ideconsa");
  }
});
test("Portada, menú móvil y galería", async ({ page }) => {
  await page.goto("/");
  const video = page.locator(".hero video");
  await page.getByRole("button", { name: "Montaje", exact: true }).click();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(24);
  await page.goto("/trabajos");
  await expect(page.locator(".gallery button")).toHaveCount(works.length);
  await page.locator(".gallery button").first().click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.locator(".lightbox strong span")).toHaveText(
    works[1].title,
  );
  await expect(page.locator(".lightbox strong small")).toHaveText(
    "2 / " + works.length,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".lightbox")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await page.locator(".menu a", { hasText: "Contacto" }).click();
  await expect(page).toHaveURL(/contacto/);
  await expect(page.locator(".menu")).toBeHidden();
});
test("Contacto prepara el correo y las direcciones antiguas funcionan", async ({
  page,
}) => {
  await page.goto("/presupuesto");
  await expect(page).toHaveURL(/\/contacto$/);
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url()));
  await page.getByLabel("Nombre").fill("Prueba local");
  await page.getByLabel("Teléfono").fill("600 000 000");
  await page.getByLabel("Correo electrónico").fill("prueba@example.com");
  await page.getByLabel("¿Qué necesitas?").selectOption("Corte láser");
  await page
    .getByLabel("Medidas, material y plazo")
    .fill("Veinte placas de 200 mm en acero");
  const send = page.getByRole("button", { name: "Preparar correo" });
  const consent = page.getByRole("checkbox", {
    name: /política de privacidad/,
  });
  await expect(consent).not.toBeChecked();
  await send.click();
  expect(sent.filter((u) => u.startsWith("mailto:"))).toEqual([]);
  await consent.check();
  await send.click();
  await expect(
    page.getByRole("status").filter({ hasText: "Hemos preparado" }),
  ).toBeVisible();
  expect(
    sent.filter(
      (u) =>
        !u.startsWith("mailto:" + contact.mail) &&
        new URL(u).origin !== new URL(page.url()).origin,
    ),
  ).toEqual([]);
  for (const [from, to] of [
    ["/servicios/corte-laser", "/servicios"],
    ["/medios-productivos", "/empresa"],
    ["/trabajos/otros-trabajos", "/trabajos"],
  ]) {
    await page.goto(from);
    expect(new URL(page.url()).pathname).toBe(to);
  }
});
test("Al elegir un paso, el modelo lo monta y se detiene", async ({ page }) => {
  await page.goto("/servicios");
  await expect(page.locator(".model")).toHaveAttribute("data-ready", "true", {
    timeout: 20000,
  });
  const look = async () =>
    createHash("sha1")
      .update(await page.locator(".stage").screenshot())
      .digest("hex");
  await page.locator(".steps button").nth(2).click();
  const start = await look();
  await expect(page.locator(".model")).toHaveAttribute("data-still", "true", {
    timeout: 15000,
  });
  const end = await look();
  expect(end).not.toBe(start);
  await page.waitForTimeout(600);
  expect(await look()).toBe(end);
  await expect(page.locator(".steps button").nth(2)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("La página de error y el icono están en su sitio", async ({ page }) => {
  expect((await page.goto("/no-existe"))?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Aquí falta una pieza");
  const icon = await page.locator('link[rel="icon"]').getAttribute("href");
  expect((await page.request.get(icon!)).status()).toBe(200);
});
