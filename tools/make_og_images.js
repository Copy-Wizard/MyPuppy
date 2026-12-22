// Makes the 1200x630 social preview images in assets/og/, one per guide plus home.png.
// Run after adding a guide or changing a guide's h1:  node tools/make_og_images.js
// Needs Playwright with Chromium. Then run tools/build_guides.py so pages point at the images.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "assets", "og");
fs.mkdirSync(outDir, { recursive: true });
const icon = fs.readFileSync(path.join(root, "assets", "icon.svg"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const cards = [{ slug: "home", eyebrow: "Puppy training app", title: "Get your puppy trained in 90 days, 3 short tasks a day" }];
const sources = fs.readdirSync(path.join(root, "tools", "guides")).sort().map((f) => path.join("guides", f)).concat(["about.html"]);
for (const f of sources) {
  if (!f.endsWith(".html")) continue;
  const raw = fs.readFileSync(path.join(root, "tools", f), "utf8");
  const m = raw.match(/<!--meta\s*(\{[\s\S]*?\})\s*-->/);
  if (!m) continue;
  const meta = JSON.parse(m[1]);
  cards.push({ slug: meta.slug, eyebrow: meta.cluster || meta.eyebrow || "Puppy training guide", title: meta.h1 });
}

const page = (c) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@700;800&family=Inter:wght@600&display=swap">
<style>
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:630px;background:#0C3B30;color:#fff;font-family:Inter,Arial,sans-serif;position:relative;overflow:hidden}
.paws{position:absolute;inset:0;opacity:.07;background-image:radial-gradient(circle at 20px 20px,#fff 6px,transparent 7px),radial-gradient(circle at 40px 12px,#fff 5px,transparent 6px),radial-gradient(circle at 58px 22px,#fff 5px,transparent 6px),radial-gradient(circle at 38px 40px,#fff 11px,transparent 12px);background-size:120px 110px}
.wrap{position:absolute;inset:72px 80px 64px 80px;display:flex;flex-direction:column}
.eyebrow{font:600 24px Inter,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#D9F25B}
h1{font:800 68px/1.08 Manrope,Arial,sans-serif;letter-spacing:-.025em;margin:26px 0 0;max-width:1000px;text-wrap:balance}
.foot{margin-top:auto;display:flex;align-items:center;gap:18px;font:700 32px Manrope,Arial,sans-serif}
.foot svg{width:56px;height:56px}.url{margin-left:auto;font:600 24px Inter,Arial,sans-serif;color:#A9C7BC}
.bar{position:absolute;left:0;right:0;bottom:0;height:12px;background:#D9F25B}
</style></head><body><div class="paws"></div><div class="wrap">
<div class="eyebrow">${esc(c.eyebrow)}</div><h1>${esc(c.title)}</h1>
<div class="foot">${icon}<span>MyPuppy</span><span class="url">trymypuppy.com</span></div></div><div class="bar"></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const c of cards) {
    await tab.setContent(page(c), { waitUntil: "networkidle" });
    await tab.evaluate(() => document.fonts.ready);
    // Shrink long titles until they fit above the footer.
    await tab.evaluate(() => {
      const h = document.querySelector("h1"), foot = document.querySelector(".foot");
      let size = 68;
      while (h.getBoundingClientRect().bottom > foot.getBoundingClientRect().top - 24 && size > 40) { size -= 2; h.style.fontSize = size + "px"; }
    });
    await tab.screenshot({ path: path.join(outDir, c.slug + ".png"), type: "png" });
    console.log("assets/og/" + c.slug + ".png");
  }
  await browser.close();
})();
