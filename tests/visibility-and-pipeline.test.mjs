import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
const orbital = fs.readFileSync(path.join(root, 'src/components/common/OrbitalDefenseStatus.tsx'), 'utf8');
const heatmap = fs.readFileSync(path.join(root, 'src/components/common/ThreatHeatmapMatrix.tsx'), 'utf8');
const themeUtil = fs.readFileSync(path.join(root, 'src/utils/theme.ts'), 'utf8');
const landing = fs.readFileSync(path.join(root, 'src/components/views/LandingView.tsx'), 'utf8');
const community = fs.readFileSync(path.join(root, 'src/components/views/CommunityView.tsx'), 'utf8');

// 1. Ensure NEXT-GEN 3D is completely absent across source files
function walk(dir) {
  let files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walk(full));
    else if (/\.(ts|tsx|js|jsx|html|css)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

const allSrcFiles = [...walk(path.join(root, 'src')), path.join(root, 'index.html')];
for (const f of allSrcFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  assert.ok(!/next[-\s\u00a0]*gen\s*3d/i.test(txt), `Found forbidden NEXT-GEN 3D string in ${f}`);
}
assert.ok(!landing.includes('NEXT-GEN 3D'), 'LandingView must not include NEXT-GEN 3D');

// 2. Verify stable entrance animation & high-contrast theme tokens
assert.match(css, /@keyframes\s+stableReveal/, 'stableReveal keyframes must exist');
assert.match(css, /\.rn-nav-tab-active/, 'Dark/Light navigation pink token must exist');
assert.match(css, /\.rn-community-pink-box/, 'Community high-contrast pink box token must exist');
assert.ok(community.includes('rn-community-pink-box'), 'CommunityView must apply readable pink box class');

// 3. Verify all 5 real agents & GitHub SVG orbital curves in OrbitalDefenseStatus
for (const name of [
  'TextAnalysisAgent',
  'EntityExtractionAgent',
  'URLThreatAgent',
  'RiskScoringAgent',
  'ReportGenerationAgent'
]) {
  assert.ok(orbital.includes(name), `Missing real agent: ${name}`);
}
assert.ok(orbital.includes('ghOrbit1') && orbital.includes('ORBITAL_RING_LINKS'), 'Must include GitHub SVG 3-orbit + curved orbital links');

// 4. Verify Threat Heatmap 4-level severity palette & real data binding
for (const sev of ['LOW', 'MODERATE', 'HIGH', 'CRITICAL']) {
  assert.ok(heatmap.includes(sev), `Heatmap missing severity level: ${sev}`);
}
assert.ok(heatmap.includes('STATE_HEATMAP_DATA'), 'Heatmap must bind to real STATE_HEATMAP_DATA');

// 5. Verify theme persistence & system fallback
assert.ok(themeUtil.includes('rakshanet_mode'), 'Theme mode persistence key must exist');

// 6. Verify actual uploaded 3D shield image & transparent WebGL orbit canvas
const shieldImgPath = path.join(root, 'public/images/rakshanet-orbit-shield.webp');
assert.ok(fs.existsSync(shieldImgPath), 'Uploaded shield image public/images/rakshanet-orbit-shield.webp must exist');
const cyberBg = fs.readFileSync(path.join(root, 'src/components/three/CyberBackground.tsx'), 'utf8');
assert.ok(cyberBg.includes('/images/rakshanet-orbit-shield.webp'), 'CyberBackground must render uploaded shield image');
assert.ok(cyberBg.includes('alpha: true'), 'CyberBackground Three.js Canvas must use alpha: true over uploaded image');

// 7. Verify Report Scam Step 4 4-second sequential AI Terminal Visualizer
const reportScam = fs.readFileSync(path.join(root, 'src/components/views/ReportScamView.tsx'), 'utf8');
const step4Vis = fs.readFileSync(path.join(root, 'src/components/common/PipelineTerminalVisualizer.tsx'), 'utf8');
assert.ok(reportScam.includes('PipelineTerminalVisualizer'), 'ReportScamView Step 4 must use PipelineTerminalVisualizer');
assert.ok(step4Vis.includes('4050'), 'PipelineTerminalVisualizer must use ~4s sequential timeline');
assert.ok(step4Vis.includes('strokeDashoffset') && step4Vis.includes('animateMotion'), 'PipelineTerminalVisualizer must draw paths and animate pulses');

// 8. Verify removed unused template/superseded files are absent
for (const removedRel of [
  'src/App.css',
  'src/assets/hero.png',
  'src/assets/react.svg',
  'src/assets/vite.svg',
  'public/icons.svg',
  'public/favicon.svg',
  'src/components/three/Shield3D.tsx',
  'src/components/three/SecurityCore.tsx',
  'src/components/three/ReflectiveGround.tsx',
  'src/components/common/CyberShield3D.tsx'
]) {
  assert.ok(!fs.existsSync(path.join(root, removedRel)), `Removed file still exists: ${removedRel}`);
}

console.log('ALL DESIGN SYSTEM, UPLOADED 3D SHIELD, STEP 4 ANIMATION, CLEANUP & PIPELINE CHECKS PASSED.');
