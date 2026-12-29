import { test, expect, webkit } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { all } from "../app/data";
const base = "http://127.0.0.1:3410";
test.setTimeout(180000);
test.describe.configure({ mode: "parallel" });
test("rutas, navegación, accesibilidad y formulario", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const p of all) {
      const response = await page.goto(base + "/" + p.slug);
      expect(response?.status()).toBe(200);
      expect(response?.headers()["x-robots-tag"]).toContain("noindex");
      await expect(page.locator("h1")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.slug,
      ).toBeTruthy();
      for (const path of await page
        .locator('a[href^="/"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute("href"))))
        expect(
          all.some((q) => "/" + q.slug === path),
          String(path),
        ).toBeTruthy();
      if (
        [
          "",
          "empresa",
          "calidad",
          "clientes",
          "novedades",
          "medios-productivos",
          "trabajos",
          "presupuesto",
          "servicios",
          "contacto",
          all.at(-1)?.slug,
        ].includes(p.slug)
      ) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images].map((i) => {
              i.loading = "eager";
              return i.decode();
            }),
          );
        });
        await page.screenshot({
          path:
            "docs/screenshots/" +
            (p.slug || "inicio").replace("/", "-") +
            "-" +
            width +
            ".jpg",
          quality: 85,
          fullPage: true,
        });
        const a = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        if (a.violations.length)
          console.log(
            width,
            p.slug,
            a.violations.map((v) => [v.id, v.nodes[0].html.slice(0, 100)]),
          );
        expect.soft(a.violations.length).toBe(0);
      }
    }
  }
  await page.goto(base);
  await page.getByLabel("Abrir menú").click();
  await page.locator("dialog.menu").getByText("Trabajos realizados").click();
  await page
    .getByRole("button", { name: "Depuradoras de agua", exact: true })
    .click();
  await expect(page.locator(".cards a")).toHaveCount(4);
  await page.locator(".cards a").first().click();
  await page.getByLabel("Ampliar imagen").click();
  await page.getByLabel("Siguiente", { exact: true }).click();
  await page.keyboard.press("Escape");
  await page.goto(base + "/presupuesto");
  await page.locator("form button").click();
  await expect(page.getByRole("status")).toContainText("Revisa");
  await page.getByLabel("Nombre y").fill("Demo Demo");
  await page.getByLabel("Correo").fill("demo@example.org");
  await page.getByLabel("Teléfono").fill("123456789");
  await page.locator("select").selectOption({ index: 1 });
  await page.locator("textarea").fill("Prueba de simulación");
  await page.waitForLoadState("networkidle");
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url()));
  await page.locator("form button").click();
  await expect(page.getByRole("status")).toContainText("preparado");
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatch(/^mailto:info@tallerescalderon\.com\?/);
  expect(errors.slice(0, 4)).toEqual([]);
  expect((await page.goto(base + "/inexistente"))?.status()).toBe(404);
});
test("WebKit móvil", async () => {
  const browser = await webkit.launch();
  const p = await browser.newPage({
    viewport: { width: 320, height: 700 },
    isMobile: true,
  });
  for (const path of ["", "servicios", "trabajos", "presupuesto"]) {
    await p.goto(base + "/" + path);
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    ).toBeTruthy();
  }
  await browser.close();
});
test("Cabecera, vídeos del taller y clientes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base);
  await page.getByLabel("Categorías de trabajos").click();
  await expect(page.locator("nav .directory a")).toHaveCount(23);
  await page.keyboard.press("Escape");
  await expect(page.locator(".call976")).toHaveAttribute(
    "href",
    "tel:+34976603870",
  );
  for (const [title, file] of [
    ["Fresado", "fresa"],
    ["Soldadura", "soldadura"],
    ["Plegado", "plegado"],
    ["Torneado", "torno"],
  ]) {
    await page.locator(".filmTabs").getByText(title, { exact: true }).click();
    const video = page.locator(".cinema video");
    await expect(video.locator("source")).toHaveAttribute(
      "src",
      "/videos/" + file + ".mp4",
    );
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.1);
  }
  for (const name of ["Cargobull", "ASCH", "FCC", "SMR"])
    await expect(
      page.locator(".clientTrack li").getByText(name, { exact: true }).first(),
    ).toBeAttached();
  await expect(page.locator("body")).not.toContainText(/idecasa/i);
  await page.getByLabel("Detener el banner").click();
  await expect(page.locator(".clientTrack")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await page.locator(".placeList").getByText("Cariñena").click();
  await expect(page.locator(".placeWorks a")).toHaveAttribute(
    "href",
    "/trabajos/edar-carinena",
  );
});
test("Portada, especialidades y visita al taller", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  const clip = page.locator(".buildFilm video");
  await expect(clip).toHaveJSProperty("paused", true);
  await page.locator(".pause").click();
  await expect(clip).toHaveJSProperty("paused", false);
  await page.locator(".pause").click();
  await expect(clip).toHaveJSProperty("paused", true);
  await page.locator(".reels button").nth(1).click();
  await expect(page.locator(".cutControls")).toContainText("00:10");
  await expect(page.locator(".siteMap .mapPin")).toHaveAttribute(
    "href",
    /41.591612/,
  );
  await page.locator(".picker button").nth(2).click();
  await expect(page.locator(".preview a")).toHaveAttribute(
    "href",
    "/servicios/mecanizados",
  );
  await page.locator(".areaList button").nth(1).click();
  await expect(page.locator(".explain")).toContainText("Láser");
});

test("Retícula y márgenes en móvil, tableta y escritorio", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "",
    "servicios",
    "contacto",
    "presupuesto",
    "trabajos",
    "empresa",
    "calidad",
    "clientes",
    "novedades",
    "medios-productivos",
  ]) {
    await page.goto(base + "/" + path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [
      320, 375, 430, 768, 801, 1024, 1121, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const issues = await page.evaluate(() => {
        const result: string[] = [];
        const x = document
          .querySelector("header .original")!
          .getBoundingClientRect().left;
        for (const elem of document.querySelectorAll(
          "main .pad,footer,.hero",
        )) {
          const css = getComputedStyle(elem);
          if (
            Math.abs(parseFloat(css.paddingLeft) - x) > 1 ||
            Math.abs(parseFloat(css.paddingRight) - x) > 1
          )
            result.push(elem.className);
        }
        for (const elem of document.querySelectorAll(
          ".selector,.cards,.mosaic,.director,form,.story .stats,.footTop,.newsList,.call h2,.formTitle h2,.street",
        )) {
          const rect = elem.getBoundingClientRect();
          if (
            !elem.matches(".street") &&
            !elem.closest(".desk") &&
            Math.abs(rect.left + rect.right - innerWidth) > 2
          )
            result.push(elem.className + " descentrado");
          if (elem.scrollWidth > elem.clientWidth + 1)
            result.push(elem.className + " ancho");
        }
        const desk = document
          .querySelector(".desk form")
          ?.getBoundingClientRect();
        if (desk && Math.abs(innerWidth - x - desk.right) > 2)
          result.push("Margen del formulario");
        const rows = Array.from(
          document.querySelectorAll(".story .stats > div"),
          (el) => Math.round(el.getBoundingClientRect().top),
        );
        if (new Set(rows).size > 1) result.push("Cifras desalineadas");
        if (document.documentElement.scrollWidth > innerWidth)
          result.push("desbordamiento");
        return result;
      });
      expect.soft(issues, path + " " + width).toEqual([]);
    }
  }
});
test("Visita a las siete secciones", async ({ page }) => {
  await page.goto(base + "/calidad");
  await page.locator(".qrow button").last().click();
  await expect(page.locator(".answer")).toContainText("imprimación");
  await page.goto(base + "/clientes");
  await page.getByRole("button", { name: "Particulares" }).click();
  await expect(page.locator(".sectorCard")).toContainText("barandillas");
  await page.goto(base + "/novedades");
  await page.getByRole("button", { name: "2012" }).click();
  await expect(page.locator(".stories article")).toHaveCount(2);
  await page.goto(base + "/servicios");
  await expect(page.locator(".serviceDeck a")).toHaveCount(9);
  await page.goto(base + "/medios-productivos");
  await page.locator(".areaList button").nth(2).click();
  await expect(page.locator(".explain")).toContainText("Torno");
  await page.goto(base + "/contacto");
  await page.locator('a[href="#ubicacion"]').click();
  await expect(page.locator(".siteMap")).toBeInViewport();
  await page.goto(base + "/trabajos");
  const video = page.locator(".mast video");
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.1);
  await page.locator(".mast .round").click();
  await expect(video).toHaveJSProperty("paused", true);
});
