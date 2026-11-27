# 🛡️ RakshaNet Shield

**Autonomous Multi-Agent AI Cyber Defense Platform for Indian Citizens**

Live Deployment: https://rakshanet-shield-kappa.vercel.app

## Features
- **5-Agent Autonomous Scam Detection Pipeline** (`EvidenceAnalysisAgent`, `TextAnalysisAgent`, `EntityExtractionAgent`, `URLThreatAgent`, `RiskScoringAgent`, `ReportGenerationAgent`)
- **OpenRouter LLM Integration** (`meta-llama/llama-3.3-70b-instruct`) for deep semantic scam analysis and real-time streaming AI Cyber Cop chat
- **VirusTotal API v3 Integration** (90+ security vendors) for URL, domain, IP, and SHA-256 APK/file scanning
- **Direct Section 154 CrPC FIR PDF Generator** (`jsPDF`) ready for `cybercrime.gov.in` and 1930 Helpline
- **Manifest V3 Chrome Extension** (`extension/`) with live tab scanning & phishing warning banner
- **Mobile-Friendly Gen-Z UI** with touch-sliding navigation rail (Android & iOS), 3D Orbital Galaxy Shield, and persistent Cyber Palette themes

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your keys:
   ```env
   VIRUSTOTAL_API_KEY=your_key_here
   OPENROUTER_API_KEY=your_key_here
   ```
3. Build and start the server:
   ```bash
   npm run build
   node serve.mjs
   ```
4. Open `http://127.0.0.1:5173/`

## Chrome Extension
1. Open `chrome://extensions/` and enable **Developer mode**
2. Click **Load unpacked** and select the `extension/` folder
