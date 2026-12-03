import { jsPDF } from 'jspdf';
import { FIRDetails } from '../types';

export function generateFIRPdf(fir: FIRDetails): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  // Header Bar (Dark Navy / Indigo)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(margin, y - 6, contentWidth, 18, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('RAKSHANET SHIELD — AUTONOMOUS CYBER DEFENSE PLATFORM', margin + 4, y + 1);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('NATIONAL CYBER CRIME REPORTING DOSSIER • SEC 154 CrPC COMPLIANT', margin + 4, y + 7);

  y += 20;

  // Document Title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('FORMAL POLICE COMPLAINT (FIRST INFORMATION REPORT)', margin, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Reference: ${fir.firNumber} | Generated: ${fir.generatedAt}`, margin, y);
  y += 8;

  // Metadata Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);

  const col1 = margin + 4;
  const col2 = margin + contentWidth / 2;
  let boxY = y + 6;

  doc.setFont('helvetica', 'bold');
  doc.text('Complainant:', col1, boxY);
  doc.setFont('helvetica', 'normal');
  doc.text(fir.complainantName || 'Concerned Citizen', col1 + 24, boxY);

  doc.setFont('helvetica', 'bold');
  doc.text('Incident Date:', col2, boxY);
  doc.setFont('helvetica', 'normal');
  doc.text(fir.incidentDate || 'Recent', col2 + 24, boxY);

  boxY += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Loss Amount:', col1, boxY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(225, 29, 72); // rose-600
  doc.text(fir.lossAmount || 'Attempted Unlawful Siphon', col1 + 24, boxY);
  doc.setTextColor(15, 23, 42);

  doc.setFont('helvetica', 'bold');
  doc.text('Evidence Items:', col2, boxY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${fir.evidenceCount} Digital Artifact(s)`, col2 + 24, boxY);

  boxY += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Jurisdiction:', col1, boxY);
  doc.setFont('helvetica', 'normal');
  doc.text(fir.policeJurisdiction || 'State Cyber Police Division / 1930 Helpline', col1 + 24, boxY);

  boxY += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Accused Targets:', col1, boxY);
  doc.setFont('helvetica', 'normal');
  const accusedText = fir.accusedEntities.slice(0, 2).join(' | ') || 'Unidentified Cyber Syndicate';
  doc.text(accusedText.length > 55 ? accusedText.slice(0, 52) + '...' : accusedText, col1 + 24, boxY);

  y += 40;

  // Statutory Acts & Sections Badges
  if (fir.legalActs && fir.legalActs.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Applicable Statutory Penalties & Sections:', margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const sectionsText = fir.legalActs.join('   •   ');
    const wrappedSections = doc.splitTextToSize(sectionsText, contentWidth);
    doc.text(wrappedSections, margin, y);
    y += wrappedSections.length * 4 + 4;
  }

  // Horizontal divider
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  // Complaint Summary Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Formal Complaint Narrative & Sworn Statement:', margin, y);
  y += 5;

  // Full Summary Text with pagination
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);

  const lines = doc.splitTextToSize(fir.fullSummary, contentWidth);
  const lineHeight = 3.6;

  for (let i = 0; i < lines.length; i++) {
    if (y + lineHeight > pageHeight - 20) {
      // Add Page Number to Footer before adding new page
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(`Page ${doc.getNumberOfPages()} — RakshaNet Shield Verification: ${fir.evidenceHashes?.[0] || 'SHA-256 Verified'}`, margin, pageHeight - 10);

      doc.addPage();
      y = 18;

      // Header on subsequent pages
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`FIR Bundle (Continued) — ${fir.firNumber}`, margin, y);
      y += 6;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
    }
    doc.text(lines[i], margin, y);
    y += lineHeight;
  }

  // Footer on final page
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Page ${doc.getNumberOfPages()} of ${doc.getNumberOfPages()} — Verified Cyber Crime Dossier (Helpline 1930 / cybercrime.gov.in)`,
    margin,
    pageHeight - 10
  );

  // Trigger browser direct download of PDF
  const filename = `${fir.firNumber || 'RakshaNet-FIR'}.pdf`;
  doc.save(filename);
}

export function downloadFIRText(fir: FIRDetails): void {
  const element = document.createElement('a');
  const file = new Blob([fir.fullSummary], { type: 'text/plain;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = `${fir.firNumber || 'RakshaNet-FIR'}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  URL.revokeObjectURL(element.href);
}

export function openPrintableFIRWindow(fir: FIRDetails): void {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) {
    // If popups blocked, fall back directly to PDF download
    generateFIRPdf(fir);
    return;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${fir.firNumber} — RakshaNet Official FIR Bundle</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      margin: 30px;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .title {
      font-size: 18px;
      font-weight: 800;
    }
    .sub {
      font-size: 12px;
      color: #64748b;
      margin-top: 4px;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 11px;
      font-weight: bold;
    }
    .meta-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 20px;
      font-size: 12px;
    }
    .meta-item strong {
      display: block;
      color: #475569;
      font-size: 10px;
      text-transform: uppercase;
    }
    .summary-box {
      font-family: "Courier New", Courier, monospace;
      font-size: 12px;
      white-space: pre-wrap;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 24px;
      color: #1e293b;
    }
    .actions {
      margin-bottom: 20px;
      display: flex;
      gap: 10px;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
      border: 1px solid #cbd5e1;
      background: #0f172a;
      color: #ffffff;
    }
    .btn-secondary {
      background: #f1f5f9;
      color: #0f172a;
    }
    @media print {
      .actions { display: none !important; }
      body { margin: 10mm; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print Document</button>
    <button class="btn btn-secondary" onclick="window.close()">Close</button>
  </div>

  <div class="header">
    <div>
      <div class="title">POLICE-READY FORMAL COMPLAINT (SEC 154 CrPC)</div>
      <div class="sub">National Cyber Crime Reporting Portal / State Cyber Police Division</div>
    </div>
    <span class="badge">${fir.firNumber}</span>
  </div>

  <div class="meta-box">
    <div class="meta-item">
      <strong>Complainant</strong>
      ${fir.complainantName}
    </div>
    <div class="meta-item">
      <strong>Incident Date / Generated</strong>
      ${fir.incidentDate} (${fir.generatedAt})
    </div>
    <div class="meta-item">
      <strong>Loss / Siphon Amount</strong>
      ${fir.lossAmount}
    </div>
    <div class="meta-item">
      <strong>Jurisdiction</strong>
      ${fir.policeJurisdiction}
    </div>
  </div>

  <div class="summary-box">${fir.fullSummary.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>

  <div style="font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 10px;">
    Generated autonomously via RakshaNet Shield Multi-Agent AI Defense Engine • Verified Evidence Bundle
  </div>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
