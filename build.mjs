// Builds public/*.html from site-src/ bodies + the shared head, nav and footer below.
// Run: node build.mjs   (no dependencies)
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

export const SITE = "https://ayishyi.com"; // placeholder domain: change before launch
const BRAND_EN = "Ayishyi";
const BRAND_AR = "أي شي";

const pages = JSON.parse(readFileSync("site-src/pages.json", "utf8"));

const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lalezar&family=Manrope:wght@400;500;600;700;800&family=Poppins:wght@500;600;700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">`;

const arPath = (p) => (p === "/" ? "/ar" : "/ar" + p);
function head(p, lang) {
  const AR = lang === "ar";
  const enUrl = SITE + p.path, arUrl = SITE + arPath(p.path);
  const url = AR ? arUrl : enUrl;
  const img = SITE + (p.image || "/img/og.jpg");
  const ld = (p.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n");
  return `<!doctype html>
<html lang="${lang}" dir="${AR ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title data-en="${p.title}" data-ar="${p.titleAr}">${AR ? p.titleAr : p.title}</title>
<meta name="description" content="${AR ? p.descAr : p.desc}" data-en="${p.desc}" data-ar="${p.descAr}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="ar" href="${arUrl}">
<link rel="alternate" hreflang="x-default" href="${enUrl}">
<meta property="og:type" content="${p.ogType || "website"}">
<meta property="og:site_name" content="${BRAND_EN} | ${BRAND_AR}">
<meta property="og:title" content="${AR ? p.titleAr : p.title}">
<meta property="og:description" content="${AR ? p.descAr : p.desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:locale" content="${AR ? "ar_SA" : "en_SA"}">
<meta property="og:locale:alternate" content="${AR ? "en_SA" : "ar_SA"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f6f1e9">
<meta name="geo.region" content="SA-01">
<meta name="geo.placename" content="Riyadh">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
${fonts}
<link rel="stylesheet" href="/css/site.css">
${ld}
</head>`;
}

const nav = (active) => `
<a class="skip" href="#main"><span class="en">Skip to content</span><span class="ar" lang="ar">تخطَّ إلى المحتوى</span></a>
<header class="nav">
  <div class="container nav__in">
    <a class="brand" href="/" aria-label="${BRAND_EN} home"><svg class="brand__logo" viewBox="0 0 40 40" aria-hidden="true"><rect class="logo__back" x="5" y="6" width="21" height="28" rx="6" transform="rotate(-12 15.5 20)"/><rect class="logo__front" x="13" y="5" width="22" height="29" rx="6.5" transform="rotate(8 24 19.5)"/><path class="logo__heart" transform="translate(17.2 13.4) scale(0.56) rotate(8 12 12)" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span class="en">${BRAND_EN}</span><span class="ar" lang="ar">${BRAND_AR}</span></a>
    <ul class="nav__links" id="nav-links">
      <li><a href="/app"${active === "app" ? ' aria-current="page"' : ""}><span class="en">Explore</span><span class="ar" lang="ar">استكشف</span></a></li>
      <li><a href="/restaurants"${active === "restaurants" ? ' aria-current="page"' : ""}><span class="en">For restaurants</span><span class="ar" lang="ar">للمطاعم</span></a></li>
      <li><a href="/blog"${active === "blog" ? ' aria-current="page"' : ""}><span class="en">Blog</span><span class="ar" lang="ar">المدونة</span></a></li>
    </ul>
    <div class="nav__actions">
      <button class="lang" type="button" data-lang-toggle><span class="en" lang="ar">عربي</span><span class="ar" lang="en">English</span></button>
      <a class="btn btn--primary btn--sm" href="/app"><span class="en">Start swiping</span><span class="ar" lang="ar">ابدأ السحب</span></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav-links" data-i18n-attr="aria-label" data-en-aria-label="Menu" data-ar-aria-label="القائمة" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
</header>`;

const credits = `Photographs (stand-ins, Wikimedia Commons): <a href="https://commons.wikimedia.org/wiki/User:Andy_Li">Andy Li</a> (CC0), <a href="https://commons.wikimedia.org/wiki/File:Shawarma_at_Restaurante_S%C3%ADria,_S%C3%A3o_Paulo,_Brazil.jpg">Tet</a> (CC0), <a href="https://commons.wikimedia.org/wiki/File:Plate_Shawarma_-_variant.jpg">Vis M</a> (CC BY-SA 4.0), <a href="https://commons.wikimedia.org/wiki/File:Loaded_Shawarma.jpg">Dr. Chinchu C.</a> (CC BY 4.0), <a href="https://commons.wikimedia.org/wiki/File:Beef_shawarma_Rice_servings.jpg">P1898</a> (CC BY 4.0)`;

const footer = `
<footer class="footer">
  <div class="container">
    <p class="footer__mast" aria-hidden="true"><span class="en">${BRAND_EN}</span><span class="ar">${BRAND_AR}</span></p>
    <div class="footer__grid">
      <div>
        <p><span class="en">Swipe through Riyadh's food, dish by dish, and order straight from the restaurant.</span><span class="ar" lang="ar">اسحب بين أكلات الرياض طبق طبق، واطلب من المطعم مباشرة.</span></p>
        <p class="muted" style="margin-top: var(--space-sm)"><span class="en">Made in Riyadh.</span><span class="ar" lang="ar">صُنع في الرياض.</span></p>
      </div>
      <nav aria-label="Product"><h3><span class="en">Product</span><span class="ar" lang="ar">المنتج</span></h3><ul>
        <li><a href="/app"><span class="en">Explore dishes</span><span class="ar" lang="ar">استكشف الأطباق</span></a></li>
        <li><a href="/#how"><span class="en">How it works</span><span class="ar" lang="ar">كيف يشتغل</span></a></li>
        <li><a href="/#faq"><span class="en">Questions</span><span class="ar" lang="ar">الأسئلة</span></a></li>
      </ul></nav>
      <nav aria-label="Restaurants"><h3><span class="en">Restaurants</span><span class="ar" lang="ar">المطاعم</span></h3><ul>
        <li><a href="/restaurants"><span class="en">List your restaurant</span><span class="ar" lang="ar">سجّل مطعمك</span></a></li>
        <li><a href="/blog/why-the-first-100-are-free"><span class="en">Why it's free</span><span class="ar" lang="ar">ليش مجاني</span></a></li>
        <li><a href="/blog"><span class="en">Blog</span><span class="ar" lang="ar">المدونة</span></a></li>
      </ul></nav>
      <nav aria-label="Legal"><h3><span class="en">Legal</span><span class="ar" lang="ar">قانوني</span></h3><ul>
        <li><a href="/terms"><span class="en">Terms of use</span><span class="ar" lang="ar">شروط الاستخدام</span></a></li>
        <li><a href="/privacy"><span class="en">Privacy policy</span><span class="ar" lang="ar">سياسة الخصوصية</span></a></li>
      </ul></nav>
    </div>
    <div class="footer__base">
      <span>© <span data-year>2026</span> ${BRAND_EN}. <span class="en">Riyadh, Saudi Arabia.</span><span class="ar" lang="ar">الرياض، المملكة العربية السعودية.</span></span>
      <span>${credits}</span>
    </div>
  </div>
</footer>`;

const scripts = (extra = []) => ["/js/data.js", "/js/site.js", ...extra, "/js/dev.js"].map((s) => `<script src="${s}"></script>`).join("\n");

const toAr = (html) => html
  .replaceAll('href="/"', 'href="/ar"')
  .replaceAll('href="/#', 'href="/ar#')
  .replace(new RegExp('href="/(?!ar[/"#]|css/|js/|img/|favicon|manifest)', "g"), 'href="/ar/');
for (const p of pages) {
  const body = readFileSync(join("site-src", p.src), "utf8");
  const chrome = p.chrome !== "app";
  for (const lang of ["en", "ar"]) {
    let inner = `${chrome ? nav(p.active) : ""}
${body}
${chrome ? footer : ""}`;
    if (lang === "ar") inner = toAr(inner);
    const out = `${head(p, lang)}
<body${p.bodyClass ? ` class="${p.bodyClass}"` : ""}>
${inner}
${scripts(p.scripts)}
</body>
</html>
`;
    const file = join("public", lang === "ar" ? "ar" : "", p.out);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, out);
    console.log("wrote", file);
  }
}

// sitemap
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => p.sitemap !== false).flatMap((p) => [p.path, arPath(p.path)].map((loc) => `  <url>
    <loc>${SITE}${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${p.path}"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE}${arPath(p.path)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.path}"/>
    <lastmod>${today}</lastmod>
  </url>`)).join("\n");
writeFileSync("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`);
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log("wrote sitemap.xml, robots.txt");
