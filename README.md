<div align="center">

<img src="https://img.shields.io/badge/🛡️_RAKSHANET-SHIELD-FF2E93?style=for-the-badge&labelColor=090A10" alt="RakshaNet Shield" />

# RakshaNet Shield

**Autonomous Multi-Agent AI Cyber Defense Platform for Indian Citizens**

*Real-time 3D orbital threat intelligence platform that dissects UPI traps, fake KYC phishing links, APK spyware, and digital arrest scams — combining OpenRouter LLM reasoning, live VirusTotal (90+ engines) scans, interactive state threat matrices, and court-admissible Section 154 CrPC FIR PDF generation.*

<p>
  <a href="https://rakshanet-shield-kappa.vercel.app">
    <img src="https://img.shields.io/badge/LIVE_DEMO-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-WebGL_60FPS-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js WebGL" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/OpenRouter-Llama_3.3_70B-8B5CF6?style=for-the-badge" alt="OpenRouter AI" />
  <img src="https://img.shields.io/badge/VirusTotal-API_v3-394EFF?style=for-the-badge&logo=virustotal&logoColor=white" alt="VirusTotal API v3" />
  <img src="https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome MV3" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License" />
  </a>
</p>

**[🌐 Open Live Web App](https://rakshanet-shield-kappa.vercel.app)** · **[📸 Platform Preview](#-platform-preview)** · **[🧩 Chrome Extension](#-chrome-extension-manifest-v3)** · **[⚡ Local Setup](#-local-development)**

</div>

---

## 📸 Platform Preview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/hero-3d-shield.png" alt="RakshaNet 3D Orbital Shield Hero" />
      <br />
      <b>3D Orbital Shield Hero & Adaptive WebGL Scene</b>
      <br />
      <sub>Custom dark/light 3D shield artwork with GPU shader particles, 4 inclined WebGL elliptical orbits & pointer parallax</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/command-center.png" alt="Cyber Threat Command Center & Orbital Status" />
      <br />
      <b>Command Center & Orbital Defense Status</b>
      <br />
      <sub>Live telemetry KPIs and deterministic 5-agent orbital synchronization topology</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/step4-ai-terminal.png" alt="Step 4 Sequential 5-Agent AI Terminal Topology" />
      <br />
      <b>Step 4 Sequential AI Terminal Pipeline</b>
      <br />
      <sub>Smooth ~4-second GPU-composited multi-agent SVG path drawing & live telemetry mesh</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/threat-heatmap.png" alt="India State x Threat Category Severity Matrix Heatmap" />
      <br />
      <b>State × Threat Category Severity Matrix</b>
      <br />
      <sub>Interactive 8-territory × 6-vector regional risk heatmap with 4-tier severity inspector</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/ai-cyber-cop.png" alt="AI Cyber Cop Consultation" />
      <br />
      <b>AI Cyber Cop (Streaming LLM)</b>
      <br />
      <sub>Live OpenRouter assistant trained on IPC 419/420, IT Act 66C/66D & Helpline 1930 protocol</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/threat-radar.png" alt="Threat Radar & VirusTotal Sandbox" />
      <br />
      <b>Threat Radar & VirusTotal Sandbox</b>
      <br />
      <sub>Live 90+ antivirus engine lookup for URLs, domains, IPs, UPI handles & SHA-256 hashes</sub>
    </td>
  </tr>
</table>

---

## 🧠 5-Agent Autonomous Pipeline Architecture

Unlike single-prompt wrappers, RakshaNet Shield orchestrates **5 specialized autonomous agents** around a central defense core, fusing OpenRouter LLM semantic reasoning, India-specific regex entity extraction, Levenshtein brand-impersonation detection, and live VirusTotal consensus into an explainable risk score and court-ready Police FIR.

<p align="center">
  <img src="architecture-3d-orbits.svg" alt="RakshaNet Shield 5-Agent Orbital Architecture" width="100%" />
</p>

---

## ✨ Key Features

| Module | What It Does |
| :--- | :--- |
| **🛡️ 3D Shield & 60 FPS Adaptive WebGL Engine** | Pairs high-resolution 3D shield artwork (`rakshanet-orbit-shield.webp`) with a transparent React Three Fiber WebGL layer using GPU vertex-shader particles, shared sphere geometry, demand-driven parallax, and hysteresis-based adaptive DPR scaling for smooth 60 FPS performance on both laptops and mobile devices. |
| **🤖 5-Agent Scam Wizard & 4s AI Terminal** | Classifies 11 Indian scam categories (Phishing, Banking/UPI Fraud, KYC, Electricity Bill, APK Malware, QR, Job, Crypto, Investment, Lottery, Romance) with sequential Step 4 animated SVG agent connections (`PipelineTerminalVisualizer`) and client-side SHA-256 evidence hashing. |
| **🗺️ State × Category Severity Matrix** | Structured, responsive territorial threat matrix (`ThreatHeatmapMatrix`) mapping 8 Indian states/UTs against 6 attack vectors across 4 coherent severity levels (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`) with live drill-down telemetry. |
| **🧬 OpenRouter AI Cyber Cop** | Real-time streaming cybercrime advisor powered by `meta-llama/llama-3.3-70b-instruct` via serverless API proxy (`/api/openrouter/chat`), with seamless offline heuristic fallback. |
| **🔍 VirusTotal API v3 Consensus** | Scans suspicious URLs, domains, IPs, and uploaded APK/screenshot SHA-256 checksums across **90+ security vendors**. |
| **📄 Direct Section 154 CrPC FIR PDF** | Generates and exports court-admissible **Police Complaint PDFs** (`jsPDF`) citing **IPC 419/420** and **IT Act 66C/66D** for `cybercrime.gov.in`. |
| **🧩 Chrome Extension (Manifest V3)** | Real-time browser guard (`extension/`) featuring passive URL warnings, WhatsApp Web message link scanning (`whatsapp_guard.js`), and AI + VirusTotal background checks. |
| **🌓 High-Contrast Dark & Light Themes** | WCAG AA+ dark obsidian and crisp slate-light themes with system-preference detection, bright high-contrast pink community indicator pills, and cross-viewport responsiveness (`360px` to `1920px+`). |

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Three.js, React Three Fiber (`@react-three/fiber`), Lucide Icons, Canvas Confetti, jsPDF
- **Backend / Serverless Proxy:** Vercel Serverless Functions (`api/`) + standalone Node.js server (`serve.mjs`)
- **AI & Threat Intel:** OpenRouter API (`meta-llama/llama-3.3-70b-instruct`), VirusTotal API v3
- **Browser Extension:** Chrome Manifest V3 (`background.js`, `content.js`, `whatsapp_guard.js`, `popup.html`)

---

## 📁 Project Structure

```text
rakshanet-shield/
├── api/                         # Vercel Serverless API proxies (keeps keys secret)
│   ├── openrouter/
│   │   ├── chat.js              # POST /api/openrouter/chat (streaming & JSON)
│   │   └── status.js            # GET  /api/openrouter/status
│   └── virustotal/
│       ├── scan.js              # POST /api/virustotal/scan
│       └── status.js            # GET  /api/virustotal/status
├── docs/screenshots/            # Verified platform UI & workflow screenshots
├── extension/                   # Chrome Manifest V3 Extension + WhatsApp Guard
│   ├── manifest.json
│   ├── background.js            # Service worker calling deployed HTTPS backend
│   ├── content.js               # Phishing page warning banner injector
│   ├── whatsapp_guard.js        # Real-time WhatsApp Web suspicious link scanner
│   └── popup.html & popup.js    # One-click tab scanner UI
├── public/
│   └── images/rakshanet-orbit-shield.webp
├── src/
│   ├── components/
│   │   ├── common/              # PipelineTerminalVisualizer, OrbitalDefenseStatus, ThreatHeatmapMatrix, OrbitalDataStage, RiskDial, ThreatTicker, CursorParticles
│   │   ├── layout/              # Responsive Navbar
│   │   ├── modals/              # ExtensionSimulatorModal
│   │   ├── three/               # CyberBackground, OrbitalSystem, OrbitalRing, OrbitalParticles, InteractiveCamera, ShieldLighting, ThemeAwareScene
│   │   └── views/               # Landing, Dashboard, ReportScam, Assistant, Analytics, Community, ThreatRadar, ReportsCenter, Settings
│   ├── services/                # aiPipeline.ts, openrouter.ts, virustotal.ts, mockData.ts
│   └── utils/                   # pdfGenerator.ts, audio.ts, theme.ts
├── tests/
│   └── visibility-and-pipeline.test.mjs
├── serve.mjs                    # Standalone Node.js production server + API proxy
├── vercel.json                  # Vercel build & SPA rewrite configuration
└── .env.example                 # Environment variable template
```

---

## ⚡ Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mohamedshahid0456-cyber/rakshanet-shield.git
   cd rakshanet-shield
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your keys (never commit `.env`):
   ```env
   VIRUSTOTAL_API_KEY=your_virustotal_api_key
   OPENROUTER_API_KEY=your_openrouter_api_key
   ```

4. **Build, verify, and run:**
   ```bash
   npm run build
   node tests/visibility-and-pipeline.test.mjs
   node serve.mjs
   ```
   Open **http://127.0.0.1:5173/** in your browser.

---

## 🧩 Chrome Extension (Manifest V3)

1. Open Google Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the `extension/` folder
4. Pin **RakshaNet Shield** to your toolbar and click **Scan Tab (AI + VirusTotal)** on any webpage, or open WhatsApp Web for automatic link alerts!
   > By default, [`extension/background.js`](extension/background.js) connects to `https://rakshanet-shield-kappa.vercel.app`, and you can adjust the backend URL directly inside the extension popup.

---

## 🚨 Emergency Cyber Fraud Helpline (India)

If you or someone you know has been targeted by financial cyber fraud:
- **Call `1930` immediately** (National Cyber Crime Helpline) within the Golden Hour to freeze fraudulent bank/UPI transactions.
- File an official complaint at **[cybercrime.gov.in](https://cybercrime.gov.in)** using the FIR PDF generated by RakshaNet Shield.

---

<div align="center">
  <sub>Built with ❤️ for Indian Cyber Defense • Licensed under the <a href="./LICENSE">MIT License</a></sub>
</div>
