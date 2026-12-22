// Builds the two CV PDFs in public/documents. Run from the repo root: node art/cv/build.mjs
import fs from "node:fs";
import { chromium } from "@playwright/test";

const font = (w, set, range) => {
  const data = fs.readFileSync(`node_modules/@fontsource/mona-sans/files/mona-sans-${set}-${w}-normal.woff2`).toString("base64");
  return `@font-face{font-family:Mona;font-weight:${w};src:url(data:font/woff2;base64,${data}) format("woff2");unicode-range:${range}}`;
};
const EXT = "U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB";
const LAT = "U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122";
const fonts = [400, 600, 800].flatMap((w) => [font(w, "latin-ext", EXT), font(w, "latin", LAT)]).join("");

const link = (url) => `<a href="https://${url}">${url}</a>`;

const CV = {
  en: {
    file: "Cem_Yildiz_CV.pdf",
    title: "Cem Yıldız, CV",
    role: "AI agents, machine learning and robotics software",
    place: "Eskişehir, Türkiye",
    profile:
      "Third-year Mathematics and Computer Science student who wants to specialise in AI agents, machine learning and deep learning. I build projects that run, measure them and write down where they fail. I use AI coding tools heavily; the decisions, checks and releases are mine. Looking for an internship in Eskişehir or remote.",
    sections: [
      ["Projects", [
        ["ExoMind, open-source memory for AI agents", "2026 to present", [
          "Gives Claude Code, Codex, Cursor and other agents one shared memory in plain Markdown files, with SQLite full-text search, lifecycle hooks and an MCP server with 13 tools.",
          "Ranked the right note at 0.858 MRR on 3,257 questions, against 0.671 for semantic search alone.",
          "Version 1.0.5 is on PyPI and the MCP Registry under the MIT license, tested on Linux, Windows and macOS.",
        ], `${link("www.exomind.tr")}, ${link("github.com/cemyildizcy/exomind")}`],
        ["Dipses, a neural network for earthquake recordings", "2026", [
          "Trained a 564,547-parameter PyTorch model that finds the first wave of an earthquake, live in the browser.",
          "On 2,211 recordings from Türkiye: F1 0.570 and 0.606 (classic method 0.459 and 0.416), level with PhaseNet.",
        ], `${link("dipses.cemyildiz.net")}, ${link("github.com/cemyildizcy/dipses")}`],
        ["GündemAI, Android news app", "2026 to present", [
          "Collects the day's news and summarises it in Turkish with links to the sources. Published on Google Play.",
          "Writing version two with my own Node.js, Fastify and PostgreSQL server; not released yet.",
        ], link("cemyildiz.net/work/gundem-ai")],
        ["Machine learning studies", "2026", [
          "Neural network with backpropagation written in plain NumPy: 87.03% on the Fashion-MNIST test set, against 83.56% for a linear model.",
          "Hourly bike demand with a strict time-ordered split: test error (MAE) 77.79, against a baseline of 103.54.",
        ], `${link("github.com/cemyildizcy/fashion-mnist-numpy-capacity")}, ${link("github.com/cemyildizcy/bike-demand-temporal-ml")}`],
      ]],
      ["Teams", [
        ["Software team member, IEEE ESTÜ Earendil Rover Team", "October 2026 to present", [
          "Wrote the ROS 2 package for the ARC'27 autonomous mission, a mission memory that survives crashes and a Gazebo test bed. All were merged into the team's main code.",
          "Built the control station whose single safety layer handles speed limits, lost links and emergency stop. It scored 200/200 with no collisions in our ARC'26 mission simulation; field tests are still ahead.",
        ], link("cemyildiz.net/rover")],
        ["Software team member, ESTÜ Blockchain Community", "December 2026 to present", [], ""],
      ]],
      ["Education", [
        ["Eskişehir Osmangazi University, BSc Mathematics and Computer Science", "2025 to 2028 (expected)", [], ""],
        ["Nevşehir Hacı Bektaş Veli University, Mathematics (first year, then transferred)", "2024 to 2025", [], ""],
      ]],
    ],
    skillsTitle: "Tools",
    skills: [
      ["Languages", "Python, C++, TypeScript, Kotlin, SQL, MATLAB"],
      ["AI and data", "PyTorch, ONNX, NumPy, scikit-learn, pandas, MCP, Simulink"],
      ["Robotics", "ROS 2 Jazzy, Gazebo Harmonic, ESP32"],
      ["Apps and web", "Jetpack Compose, Next.js, Three.js, Fastify, PostgreSQL, SQLite"],
      ["Systems and testing", "Linux, Docker, Git, pytest, Playwright"],
      ["Spoken", "Turkish (native), English (technical reading)"],
    ],
  },
  tr: {
    file: "Cem_Yildiz_CV_TR.pdf",
    title: "Cem Yıldız, Özgeçmiş",
    role: "Yapay zekâ ajanları, makine öğrenmesi ve robotik yazılım",
    place: "Eskişehir",
    profile:
      "Matematik ve Bilgisayar Bilimleri 3. sınıf öğrencisiyim; yapay zekâ ajanları, makine öğrenmesi ve derin öğrenmede uzmanlaşmak istiyorum. Çalışan projeler yapıyor, ölçüyor ve nerede başarısız olduklarını yazıyorum. Kod yazarken yapay zekâ araçlarını yoğun kullanıyorum; kararlar, kontroller ve yayın bana ait. Eskişehir'de veya uzaktan staj arıyorum.",
    sections: [
      ["Projeler", [
        ["ExoMind, yapay zekâ ajanları için açık kaynak hafıza", "2026, sürüyor", [
          "Claude Code, Codex, Cursor ve diğer ajanlara düz Markdown dosyalarında ortak bir hafıza veriyor. SQLite tam metin araması, yaşam döngüsü kancaları ve 13 araçlı bir MCP sunucusu var.",
          "3.257 soruda doğru notu bulma puanı (MRR) 0,858; yalnız anlam aramasında 0,671.",
          "1.0.5 sürümü MIT lisansıyla PyPI ve MCP Registry'de; Linux, Windows ve macOS'ta test ediliyor.",
        ], `${link("www.exomind.tr")}, ${link("github.com/cemyildizcy/exomind")}`],
        ["Dipses, deprem kayıtları için sinir ağı", "2026", [
          "Depremin ilk dalgasını bulan 564.547 parametreli bir PyTorch modeli eğittim; tarayıcıda canlı çalışıyor.",
          "2.211 Türkiye kaydında F1 0,570 ve 0,606 (klasik yöntem 0,459 ve 0,416), PhaseNet ile başa baş.",
        ], `${link("dipses.cemyildiz.net")}, ${link("github.com/cemyildizcy/dipses")}`],
        ["GündemAI, Android haber uygulaması", "2026, sürüyor", [
          "Günün haberlerini toplayıp kaynak bağlantılarıyla Türkçe özetliyor. Google Play'de yayında.",
          "İkinci sürümü kendi Node.js, Fastify ve PostgreSQL sunucumla yazıyorum; henüz yayınlanmadı.",
        ], link("cemyildiz.net/work/gundem-ai")],
        ["Makine öğrenmesi çalışmaları", "2026", [
          "Geri yayılımı yalnız NumPy ile yazılmış sinir ağı: Fashion-MNIST testinde %87,03 doğruluk, doğrusal modelde %83,56.",
          "Zaman sırasını koruyan ayrımla saatlik bisiklet talebi: test hatası (MAE) 77,79, taban çizgisi 103,54.",
        ], `${link("github.com/cemyildizcy/fashion-mnist-numpy-capacity")}, ${link("github.com/cemyildizcy/bike-demand-temporal-ml")}`],
      ]],
      ["Takımlar", [
        ["Yazılım ekibi üyesi, IEEE ESTÜ Earendil Rover Team", "Ekim 2026, sürüyor", [
          "ARC'27 otonom görevi için ROS 2 paketini, çökmeye dayanıklı görev hafızasını ve Gazebo test ortamını yazdım. Hepsi takımın ana koduna girdi.",
          "Hız sınırı, bağlantı kopması ve acil durdurmayı tek güvenlik katmanında toplayan kontrol istasyonunu geliştirdim. ARC'26 görev simülasyonumuzda 200/200 puan aldı, çarpışma olmadı; arazi testi sırada.",
        ], link("cemyildiz.net/rover")],
        ["Yazılım ekibi üyesi, ESTÜ Blockchain Topluluğu", "Aralık 2026, sürüyor", [], ""],
      ]],
      ["Eğitim", [
        ["Eskişehir Osmangazi Üniversitesi, Matematik ve Bilgisayar Bilimleri (lisans)", "2025 - 2028 (beklenen)", [], ""],
        ["Nevşehir Hacı Bektaş Veli Üniversitesi, Matematik (birinci sınıf, ardından yatay geçiş)", "2024 - 2025", [], ""],
      ]],
    ],
    skillsTitle: "Araçlar",
    skills: [
      ["Diller", "Python, C++, TypeScript, Kotlin, SQL, MATLAB"],
      ["Yapay zekâ ve veri", "PyTorch, ONNX, NumPy, scikit-learn, pandas, MCP, Simulink"],
      ["Robotik", "ROS 2 Jazzy, Gazebo Harmonic, ESP32"],
      ["Uygulama ve web", "Jetpack Compose, Next.js, Three.js, Fastify, PostgreSQL, SQLite"],
      ["Sistem ve test", "Linux, Docker, Git, pytest, Playwright"],
      ["Konuşulan", "Türkçe (ana dil), İngilizce (teknik okuma)"],
    ],
  },
};

const css = `${fonts}@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;width:210mm;height:297mm;padding:11.5mm 15mm 0;font:400 9.15pt/1.42 Mona;color:#0e1640}
h1,h2,h3,p,ul{margin:0;padding:0}a{color:inherit;text-decoration:none}h1{font-size:27pt;font-weight:800;letter-spacing:-.03em;line-height:1}.role{font-size:11.5pt;font-weight:600;margin-top:2mm}.contact{margin-top:1.6mm;color:#3c456b}
.bar{display:flex;height:2.2mm;margin:4mm 0 3.6mm}.bar i{flex:1}h2{font-size:12.5pt;font-weight:800;letter-spacing:-.015em;margin:3.5mm 0 1.4mm}
.item+.item{margin-top:2.3mm}.head{display:flex;justify-content:space-between;gap:6mm;align-items:baseline}h3{font-size:9.8pt;font-weight:800}.head span{white-space:nowrap;color:#3c456b}
ul{list-style:none}li{padding-left:3.6mm;position:relative;margin-top:.5mm}li::before{content:"";position:absolute;left:0;top:1.75mm;width:1.3mm;height:1.3mm;background:#0e1640}.links{padding-left:3.6mm;color:#1b2a78;font-weight:600;margin-top:.5mm}
.skills{display:grid;grid-template-columns:1fr 1fr;gap:.9mm 9mm}.skills b{font-weight:800}`;

const html = (c, lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${c.title}</title><meta name="author" content="Cem Yıldız"><style>${css}</style></head><body>
<h1>Cem Yıldız</h1><p class="role">${c.role}</p><p class="contact">${c.place} | <a href="mailto:cemyildizcy@hotmail.com">cemyildizcy@hotmail.com</a> | ${link("cemyildiz.net")} | ${link("github.com/cemyildizcy")} | ${link("linkedin.com/in/cemyildizcy")}</p>
<div class="bar">${["#1b2a78", "#86c5ec", "#14693f", "#f5bd1f", "#ff6f4d"].map((x) => `<i style="background:${x}"></i>`).join("")}</div><p>${c.profile}</p>
${c.sections.map(([h, items]) => `<h2>${h}</h2>${items.map(([t, d, li, l]) => `<div class="item"><div class="head"><h3>${t}</h3><span>${d}</span></div>${li.length ? `<ul>${li.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}${l ? `<p class="links">${l}</p>` : ""}</div>`).join("")}`).join("")}
<h2>${c.skillsTitle}</h2><div class="skills">${c.skills.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join("")}</div></body></html>`;

const exe = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {});
for (const [lang, c] of Object.entries(CV)) {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.setContent(html(c, lang));
  await page.evaluate(() => document.fonts.ready);
  const bottom = await page.evaluate(() => document.querySelector(".skills").getBoundingClientRect().bottom);
  if (bottom > 1123 - 38) throw new Error(`${lang}: too long for one page (${Math.round(bottom)} px)`);
  await page.pdf({ path: `public/documents/${c.file}`, preferCSSPageSize: true, printBackground: true, tagged: true });
  console.log(c.file, "ends at", Math.round(bottom), "of 1123 px");
  if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/cv-${lang}.png` });
}
await browser.close();
