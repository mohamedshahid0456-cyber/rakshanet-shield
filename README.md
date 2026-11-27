<div align="center">

<img src="https://img.shields.io/badge/🛡️_RAKSHANET-SHIELD-FF2E93?style=for-the-badge&labelColor=090A10" alt="RakshaNet Shield" />

# RakshaNet Shield

**Autonomous Multi-Agent AI Cyber Defense Platform for Indian Citizens**

*Detect UPI traps, fake KYC links, APK spyware, and digital arrest scams in seconds — backed by OpenRouter LLM, VirusTotal (90+ engines), and court-ready Section 154 CrPC FIR PDF generation.*

<p>
  <a href="https://rakshanet-shield-kappa.vercel.app">
    <img src="https://img.shields.io/badge/LIVE_DEMO-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/OpenRouter-Llama_3.3_70B-8B5CF6?style=for-the-badge" alt="OpenRouter AI" />
  <img src="https://img.shields.io/badge/VirusTotal-API_v3-394EFF?style=for-the-badge&logo=virustotal&logoColor=white" alt="VirusTotal API v3" />
  <img src="https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome MV3" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License" />
  </a>
</p>

**[🌐 Open Live Web App](https://rakshanet-shield-kappa.vercel.app)** · **[🧩 Chrome Extension](#-chrome-extension-manifest-v3)** · **[⚡ Quick Start](#-local-development)** · **[🐛 Report Issue](https://github.com/mohamedshahid0456-cyber/rakshanet-shield/issues)**

</div>

---

## 📸 Platform Preview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/hero-3d-shield.png" alt="Hero 3D Orbital Galaxy Shield" />
      <br />
      <b>Hero & 3D Orbital Galaxy Shield</b>
      <br />
      <sub>Interactive CSS 3D holographic shield, instant threat bar & live radar ticker</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/command-center.png" alt="Cyber Threat Command Center" />
      <br />
      <b>Cyber Threat Command Center</b>
      <br />
      <sub>Real-time telemetry feed, 5-agent operational matrix & attack vector breakdown</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/ai-cyber-cop.png" alt="AI Cyber Cop Consultation" />
      <br />
      <b>AI Cyber Cop (Streaming LLM)</b>
      <br />
      <sub>Live OpenRouter assistant trained on IPC 419/420, IT Act 66C/66D & 1930 protocol</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/threat-radar.png" alt="Threat Radar & VirusTotal Sandbox" />
      <br />
      <b>Threat Radar & VirusTotal Sandbox</b>
      <br />
      <sub>Live 90+ engine URL, domain, IP & SHA-256 consensus lookup</sub>
    </td>
  </tr>
</table>

---

## 🧠 5-Agent Autonomous Pipeline Architecture

Unlike single-prompt wrappers, RakshaNet Shield orchestrates **5 specialized agents** sequentially, fusing LLM semantic reasoning, regex entity extraction, Levenshtein brand-impersonation detection, and live VirusTotal consensus into an explainable risk score and formal Police FIR.

```mermaid
flowchart LR
    A["📥 Suspicious Input<br/>(SMS / URL / APK Hash)"] --> B["00 · EvidenceAnalysisAgent<br/>Sanitization & SHA-256 + VT File Lookup"]
    B --> C["01 · TextAnalysisAgent<br/>OpenRouter LLM + Urgency/Threat NLP"]
    C --> D["02 · EntityExtractionAgent<br/>UPI VPAs, +91 Phones, URLs, Crypto"]
    D --> E["03 · URLThreatAgent<br/>Levenshtein Typosquatting + VirusTotal v3"]
    E --> F["04 · RiskScoringAgent<br/>Weighted Risk Fusion (0–100)"]
    F --> G["05 · ReportGenerationAgent<br/>Section 154 CrPC FIR PDF + 1930 Action"]
```

---

## ✨ Key Features

| Module | What It Does |
| :--- | :--- |
| **🤖 5-Agent Scam Wizard** | Step-by-step forensic pipeline classifying 11 Indian scam categories (Phishing, Banking/UPI Fraud, KYC, Electricity Bill, APK Malware, QR, Job, Crypto, Lottery). |
| **🧬 OpenRouter AI Integration** | Uses `meta-llama/llama-3.3-70b-instruct` via secure server-side proxy for semantic scam classification and real-time streaming **AI Cyber Cop** chat, with seamless offline fallback. |
| **🛡️ VirusTotal API v3 Consensus** | Scans suspicious URLs, domains, IPs, and uploaded APK/file SHA-256 hashes against **90+ global antivirus engines**. |
| **📄 Direct Section 154 CrPC FIR PDF** | Generates and directly downloads a court-admissible **Police Complaint PDF** (`jsPDF`) citing **IPC 419/420** and **IT Act 66C/66D**, ready for `cybercrime.gov.in`. |
| **🧩 Chrome Extension (MV3)** | Real-time browser guard (`extension/`) that scans active tabs against VirusTotal + OpenRouter AI and injects warning banners on high-risk KYC phishing pages. |
| **📱 Android & iOS Friendly UI** | Touch-swipeable navigation rail with native momentum scrolling, 4 persistent **Gen-Z Cyber Palettes** (`Neon Pink`, `Cyber Cyan`, `Matrix Emerald`, `Electric Purple`), and Web Audio cyber haptics. |

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, Canvas Confetti, jsPDF
- **Backend / Serverless Proxy:** Vercel Serverless Functions (`api/`) + Node.js HTTP Server (`serve.mjs`)
- **AI & Threat Intel:** OpenRouter API (`meta-llama/llama-3.3-70b-instruct`), VirusTotal API v3
- **Browser Extension:** Chrome Manifest V3 (`service_worker`, `content_scripts`, `action` popup)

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
├── extension/                   # Chrome Manifest V3 Extension
│   ├── manifest.json
│   ├── background.js            # Service worker calling deployed HTTPS backend
│   ├── content.js               # Phishing page warning banner injector
│   ├── popup.html & popup.js    # One-click tab scanner UI
├── src/
│   ├── components/
│   │   ├── common/              # CyberShield3D, RiskDial, ThreatTicker, CursorParticles
│   │   ├── layout/              # Touch-swipeable Navbar
│   │   ├── modals/              # ExtensionSimulatorModal
│   │   └── views/               # Landing, Dashboard, ReportScam, Assistant, Analytics, Community, ThreatRadar, ReportsCenter, Settings
│   ├── services/                # aiPipeline.ts, openrouter.ts, virustotal.ts, mockData.ts
│   └── utils/                   # pdfGenerator.ts, audio.ts, theme.ts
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

4. **Build & run:**
   ```bash
   npm run build
   node serve.mjs
   ```
   Open **http://127.0.0.1:5173/** in your browser.

---

## 🧩 Chrome Extension (Manifest V3)

1. Open Google Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the `extension/` folder
4. Pin **RakshaNet Shield** to your toolbar and click **Scan Tab (AI + VirusTotal)** on any webpage!
   > By default, [`extension/background.js`](extension/background.js) connects to `https://rakshanet-shield-kappa.vercel.app`, and you can also change the backend URL directly inside the extension popup.

---

## 🚨 Emergency Cyber Fraud Helpline (India)

If you or someone you know has been targeted by financial cyber fraud:
- **Call `1930` immediately** (National Cyber Crime Helpline) within the Golden Hour to freeze fraudulent bank/UPI transactions.
- File an official complaint at **[cybercrime.gov.in](https://cybercrime.gov.in)** using the FIR PDF generated by RakshaNet Shield.

---

<div align="center">
  <sub>Built with ❤️ for Indian Cyber Defense • Licensed under the <a href="./LICENSE">MIT License</a></sub>
</div>
