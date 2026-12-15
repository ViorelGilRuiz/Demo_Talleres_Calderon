import lighthouse from "lighthouse";
import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  args: [
    "--remote-debugging-port=9389",
    "--remote-debugging-address=127.0.0.1",
  ],
});
try {
  const { lhr } = await lighthouse("http://127.0.0.1:3410/", {
    port: 9389,
    logLevel: "error",
    output: "json",
  });
  const scores = Object.fromEntries(
    Object.entries(lhr.categories).map(([k, v]) => [k, v.score * 100]),
  );
  for (const k of [
    "largest-contentful-paint",
    "cumulative-layout-shift",
    "total-blocking-time",
    "interactive",
    "speed-index",
  ])
    scores[k] = lhr.audits[k]?.numericValue;
  console.log(scores);
  await writeFile(
    "docs/lighthouse.json",
    JSON.stringify(
      {
        version: lhr.lighthouseVersion,
        mode: lhr.configSettings.formFactor,
        scores,
        issues: Object.values(lhr.audits)
          .filter((a) => a.score !== null && a.score < 0.9)
          .map((a) => a.id),
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
