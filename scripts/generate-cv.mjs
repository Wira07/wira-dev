import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

const profile = readJson("src/content/data/profile.json");
const capabilities = readJson("src/content/data/capabilities.json").items;
const certificates = readJson("src/content/data/certificates.json").items;

const portraitBuf = fs.readFileSync(path.join(root, "public/images/projects/wira-portrait.png"));
const portraitDataUri = `data:image/png;base64,${portraitBuf.toString("base64")}`;

function parseWorkFrontmatter(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fm = match[1];
  const getStr = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*"([^"]*)"`, "m"));
    return m ? m[1] : "";
  };
  const getNum = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(\\d+)`, "m"));
    return m ? Number(m[1]) : 99;
  };
  const stackMatch = fm.match(/^stack:\s*\[([^\]]*)\]/m);
  const stack = stackMatch
    ? [...stackMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
    : [];
  return {
    title: getStr("title"),
    slug: getStr("slug"),
    year: getNum("year"),
    order: getNum("order"),
    client: getStr("client"),
    summary: getStr("summary"),
    stack
  };
}

const workDir = path.join(root, "src/content/work/id");
const works = fs
  .readdirSync(workDir)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => parseWorkFrontmatter(path.join(workDir, f)))
  .filter(Boolean)
  .sort((a, b) => a.order - b.order);

const featuredCerts = certificates.filter((c) => c.category === "featured");
const dicodingCerts = certificates.filter((c) => c.category === "dicoding");
const unikuAward = profile.certifications.find((c) => !c.certId);

const experienceBullets = {
  "PT. Hadiscada Inovasindo": [
    "Merancang dan mengembangkan sistem web korporat serta portal monitoring industri multi-tenant dengan kontrol akses berbasis peran (RBAC).",
    "Mengintegrasikan aliran telemetri perangkat lapangan melalui protokol MQTT/WebSockets ke antarmuka dashboard operasional real-time dan basis data MySQL."
  ],
  "Jobnation.id": [
    "Membangun aplikasi Android produksi dengan Kotlin & Jetpack Compose secara sinkron dengan design system Figma untuk menjaga konsistensi UI dan kode.",
    "Mengoptimalkan alur pengguna dan iterasi usability testing guna meningkatkan kelancaran navigasi serta keandalan rilis fitur mobile."
  ],
  "Independen / Klien Pendidikan & Bisnis": [
    "Mengembangkan aplikasi Android berbasis Kotlin & Jetpack Compose dengan arsitektur MVVM, Room DB, CameraX, dan integrasi REST API.",
    "Mengimplementasikan Firebase Authentication, Cloud Messaging (FCM), serta model AI edge TensorFlow Lite (YOLO11 terkuantisasi) dengan peningkatan efisiensi hingga 30%."
  ],
  "Startup, UMKM & Agensi Digital": [
    "Menyusun arsitektur informasi, wireframe, design system modular berbasis token, dan prototipe interaktif Figma sesuai standar aksesibilitas WCAG 2.2 AA.",
    "Menyerahkan dokumentasi hand-off teknis terstruktur lengkap untuk mempercepat implementasi oleh tim engineering."
  ]
};

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>CV — ${esc(profile.ownerName)}</title>
<style>
  @page {
    size: A4;
    margin: 0;
  }
  * {
    box-sizing: border-box;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #111827;
    font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 12mm 14.5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    position: relative;
  }
  .page-break {
    break-after: page;
    page-break-after: always;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    padding-bottom: 9px;
    border-bottom: 2px solid #0F3A68;
  }
  .header-info {
    flex: 1;
    min-width: 0;
  }
  .name {
    margin: 0;
    font-size: 21pt;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #0F3A68;
    line-height: 1.08;
  }
  .headline {
    margin: 3px 0 0;
    font-size: 9.8pt;
    font-weight: 700;
    color: #1F2937;
  }
  .subhead {
    margin: 2px 0 0;
    font-size: 8.6pt;
    color: #4B5563;
  }
  .contact-row {
    margin-top: 6px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: 8pt;
    color: #374151;
  }
  .contact-row span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .portrait-wrap {
    width: 86px;
    height: 86px;
    border-radius: 9999px;
    overflow: hidden;
    border: 2.5px solid #0F3A68;
    flex-shrink: 0;
    background: #ffffff;
  }
  .portrait-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 14%;
    display: block;
  }
  .section {
    margin-top: 9.5px;
  }
  .section-title {
    margin: 0 0 5px;
    font-size: 9.2pt;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #0F3A68;
    border-bottom: 1.2px solid #CBD5E1;
    padding-bottom: 2.5px;
  }
  .summary-text {
    margin: 0;
    font-size: 8.7pt;
    line-height: 1.44;
    color: #1F2937;
    text-align: justify;
  }
  .cap-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px 12px;
  }
  .cap-card {
    border: 1px solid #E5E7EB;
    border-left: 3px solid #0F3A68;
    border-radius: 4px;
    padding: 5px 7px;
    background: #F8FAFC;
  }
  .cap-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
  }
  .cap-name {
    font-size: 8.5pt;
    font-weight: 700;
    color: #0F3A68;
  }
  .cap-code {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 7pt;
    color: #64748B;
  }
  .cap-stack {
    margin-top: 2px;
    font-size: 7.7pt;
    line-height: 1.32;
    color: #374151;
  }
  .exp-item {
    margin-bottom: 7.5px;
  }
  .exp-item:last-child {
    margin-bottom: 0;
  }
  .exp-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .exp-role {
    font-size: 9pt;
    font-weight: 700;
    color: #111827;
  }
  .exp-org {
    font-weight: 600;
    color: #0F3A68;
  }
  .exp-period {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 7.8pt;
    font-weight: 600;
    color: #4B5563;
    white-space: nowrap;
  }
  .exp-list {
    margin: 2.5px 0 0;
    padding-left: 14px;
  }
  .exp-list li {
    font-size: 8.3pt;
    line-height: 1.38;
    color: #1F2937;
    margin-bottom: 1.5px;
  }
  .edu-box {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    border: 1px solid #E5E7EB;
    border-radius: 5px;
    padding: 6.5px 9px;
    background: #F8FAFC;
  }
  .edu-degree {
    font-size: 9pt;
    font-weight: 700;
    color: #111827;
  }
  .edu-inst {
    font-size: 8.3pt;
    font-weight: 600;
    color: #0F3A68;
    margin-top: 1px;
  }
  .edu-note {
    font-size: 7.9pt;
    color: #374151;
    margin-top: 2px;
    line-height: 1.35;
  }
  .work-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 4.5px;
  }
  .work-row {
    border-bottom: 1px solid #F1F5F9;
    padding-bottom: 4px;
  }
  .work-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .work-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .work-title {
    font-size: 8.5pt;
    font-weight: 700;
    color: #111827;
  }
  .work-stack {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 7.1pt;
    color: #0F3A68;
    white-space: nowrap;
  }
  .work-summary {
    margin-top: 1.5px;
    font-size: 7.8pt;
    line-height: 1.32;
    color: #374151;
  }
  .cert-featured-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.5px 12px;
  }
  .cert-feat-item {
    font-size: 7.7pt;
    line-height: 1.3;
    color: #1F2937;
    padding-left: 8px;
    border-left: 2px solid #93C5FD;
  }
  .cert-feat-title {
    font-weight: 700;
    color: #111827;
  }
  .cert-feat-meta {
    font-size: 7.1pt;
    color: #4B5563;
  }
  .dicoding-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2.5px 12px;
  }
  .dicoding-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
    min-width: 0;
    font-size: 6.95pt;
    line-height: 1.25;
    padding: 2px 0;
    border-bottom: 1px dotted #E5E7EB;
  }
  .dicoding-title {
    min-width: 0;
    flex: 1;
    color: #1F2937;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dicoding-meta {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 6.4pt;
    color: #6B7280;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .page-footer {
    margin-top: 6px;
    padding-top: 4px;
    border-top: 1px solid #E5E7EB;
    display: flex;
    justify-content: space-between;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 7pt;
    color: #6B7280;
  }
</style>
</head>
<body>
  <!-- PAGE 1 -->
  <div class="page page-break">
    <div>
      <header class="header">
        <div class="header-info">
          <h1 class="name">${esc(profile.ownerName.toUpperCase())}</h1>
          <p class="headline">Software &amp; Product Engineer · Full-Stack Web, Android, IoT &amp; Computer Vision</p>
          <p class="subhead">S1 Teknik Informatika — Universitas Kuningan (Lulus Cum Laude · IPK 3,61–4,00)</p>
          <div class="contact-row">
            <span><strong>Domisili:</strong> ${esc(profile.location.id)}</span>
            <span><strong>Telp / WA:</strong> ${esc(profile.whatsappDisplay)}</span>
            <span><strong>Email:</strong> ${esc(profile.email)}</span>
            <span><strong>GitHub:</strong> github.com/wira07</span>
            <span><strong>LinkedIn:</strong> linkedin.com/in/wira-sukma-saputra</span>
          </div>
        </div>
        <div class="portrait-wrap">
          <img src="${portraitDataUri}" alt="Foto Formal ${esc(profile.ownerName)}" />
        </div>
      </header>

      <section class="section">
        <h2 class="section-title">Ringkasan Profesional</h2>
        <p class="summary-text">
          Software &amp; Product Engineer independen dengan rekam jejak membangun sistem produksi end-to-end — dari perangkat sensor dan broker MQTT hingga aplikasi mobile Android dan portal web multi-tenant. Berpengalaman di PT. Hadiscada Inovasindo, Jobnation.id, serta proyek kolaborasi pendidikan dan industri menggunakan Kotlin, Jetpack Compose, Flutter, PHP/Laravel, JavaScript/TypeScript, Astro, serta Computer Vision (YOLO11 &amp; TensorFlow Lite). Lulusan Bangkit Academy 2023 (Mobile Development) bersertifikat BNSP Network Administrator Muda, Certiport HTML5 Specialist, dan 20 sertifikasi terverifikasi Dicoding Indonesia.
        </p>
      </section>

      <section class="section">
        <h2 class="section-title">Kompetensi Inti &amp; Stack Teknis</h2>
        <div class="cap-grid">
          ${capabilities
            .map(
              (cap) => `
            <div class="cap-card">
              <div class="cap-head">
                <span class="cap-name">${esc(cap.title.id)}</span>
                <span class="cap-code">${esc(cap.code)}</span>
              </div>
              <div class="cap-stack">${esc(cap.stack.join(" · "))}</div>
            </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Pengalaman Kerja</h2>
        ${profile.experience
          .map((exp) => {
            const bullets = experienceBullets[exp.org] || [exp.summary.id];
            return `
          <div class="exp-item">
            <div class="exp-top">
              <div class="exp-role">${esc(exp.role)} — <span class="exp-org">${esc(exp.org)}</span></div>
              <div class="exp-period">${esc(exp.period)}</div>
            </div>
            <ul class="exp-list">
              ${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
          </div>`;
          })
          .join("")}
      </section>
    </div>

    <footer class="page-footer">
      <span>CV · ${esc(profile.ownerName)}</span>
      <span>Portofolio: https://wirasukma.dev · Halaman 1 / 2</span>
    </footer>
  </div>

  <!-- PAGE 2 -->
  <div class="page">
    <div>
      <section class="section" style="margin-top: 0;">
        <h2 class="section-title">Pendidikan Formal</h2>
        ${profile.education
          .map(
            (ed) => `
          <div class="edu-box">
            <div>
              <div class="edu-degree">${esc(ed.degree.id)}</div>
              <div class="edu-inst">${esc(ed.institution)}</div>
              <div class="edu-note">${esc(ed.note.id)} · Predikat Lulus Dengan Pujian (Cum Laude, IPK 3,61–4,00).</div>
            </div>
            <div class="exp-period">${esc(ed.period)}</div>
          </div>`
          )
          .join("")}
      </section>

      <section class="section">
        <h2 class="section-title">Proyek Produksi &amp; Studi Kasus Pilihan</h2>
        <div class="work-list">
          ${works
            .map(
              (w) => `
            <div class="work-row">
              <div class="work-top">
                <span class="work-title">${esc(w.title)} <span style="font-weight:500;color:#4B5563;">(${esc(w.year)}${w.client ? ` · ${esc(w.client)}` : ""})</span></span>
                <span class="work-stack">${esc(w.stack.slice(0, 4).join(" · "))}</span>
              </div>
              <div class="work-summary">${esc(w.summary)}</div>
            </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Program Nasional, Sertifikasi Kompetensi &amp; Penghargaan</h2>
        <div class="cert-featured-grid">
          ${featuredCerts
            .map(
              (c) => `
            <div class="cert-feat-item">
              <div class="cert-feat-title">${esc(c.title)}</div>
              <div class="cert-feat-meta">${esc(c.org)} · ${esc(c.date)}${c.credentialId ? ` · ID: ${esc(c.credentialId)}` : ""}</div>
            </div>`
            )
            .join("")}
          ${
            unikuAward
              ? `
            <div class="cert-feat-item">
              <div class="cert-feat-title">${esc(unikuAward.title)}</div>
              <div class="cert-feat-meta">${esc(unikuAward.org)} · ${esc(unikuAward.year)}</div>
            </div>`
              : ""
          }
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Sertifikasi Dicoding Indonesia (${dicodingCerts.length} Kelas Terverifikasi)</h2>
        <div class="dicoding-grid">
          ${dicodingCerts
            .map(
              (c) => `
            <div class="dicoding-row">
              <span class="dicoding-title">• ${esc(c.title)}</span>
              <span class="dicoding-meta">${esc(c.date)} · ${esc(c.credentialId)}</span>
            </div>`
            )
            .join("")}
        </div>
      </section>
    </div>

    <footer class="page-footer">
      <span>CV · ${esc(profile.ownerName)} · Referensi &amp; Lampiran Sertifikat Lengkap Tersedia di Halaman Tentang</span>
      <span>Halaman 2 / 2</span>
    </footer>
  </div>
</body>
</html>`;

const chromePaths = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
];
const executablePath = chromePaths.find((p) => fs.existsSync(p));
if (!executablePath) {
  throw new Error("Chrome or Edge executable not found for PDF rendering.");
}

const outPdf = path.join(root, "public/cv.pdf");
const browser = await chromium.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.pdf({
    path: outPdf,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" }
  });
  const stat = fs.statSync(outPdf);
  console.log(`Generated ${outPdf} (${(stat.size / 1024).toFixed(1)} KB) with ${works.length} works and ${certificates.length} certificates.`);
} finally {
  await browser.close();
}
