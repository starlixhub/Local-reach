import jsPDF from 'jspdf';
import type { DealPackData } from './data';

export function downloadDealPackPDF(data: DealPackData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryR = 20;
  const primaryG = 83;
  const primaryB = 45;

  const darkR = 17;
  const darkG = 24;
  const darkB = 39;

  const grayR = 75;
  const grayG = 85;
  const grayB = 99;

  // Header banner
  doc.setFillColor(primaryR, primaryG, primaryB);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LocalReach — Standard Creator Collaboration Deal Pack', 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Zero-Ops Micro Contract · ASCI Compliant · Instant Verification', 14, 22);

  // Deal Meta Box
  doc.setFillColor(243, 244, 246);
  doc.roundedRect(14, 33, 182, 14, 2, 2, 'F');
  doc.setTextColor(darkR, darkG, darkB);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Deal ID: ${data.deal_id}`, 18, 41);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date Generated: ${data.created_at}`, 120, 41);

  // Section 1: The Parties
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryR, primaryG, primaryB);
  doc.text('1. Participating Parties', 14, 56);

  doc.setLineWidth(0.4);
  doc.setDrawColor(229, 231, 235);
  doc.line(14, 58, 196, 58);

  // Shop Column
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkR, darkG, darkB);
  doc.text('Local Shop / Brand:', 14, 66);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${data.shop.name}`, 14, 72);
  doc.text(`City: ${data.shop.city}`, 14, 77);
  doc.text(`Contact: ${data.shop.phone}`, 14, 82);
  doc.text(`Shop Perk / In-Store Offer: ${data.shop.offer || 'N/A'}`, 14, 87);

  // Creator Column
  doc.setFont('helvetica', 'bold');
  doc.text('Nano Creator:', 110, 66);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${data.creator.name}`, 110, 72);
  doc.text(`Handle: ${data.creator.handle}`, 110, 77);
  doc.text(`City: ${data.creator.city}`, 110, 82);
  doc.text(`Followers: ${data.creator.followers >= 1000 ? `${(data.creator.followers / 1000).toFixed(1)}k` : data.creator.followers}`, 110, 87);

  // Section 2: Deliverables & Financial Terms
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryR, primaryG, primaryB);
  doc.text('2. Deliverables & Commercial Compensation', 14, 100);
  doc.line(14, 102, 196, 102);

  // Commercial terms table box
  doc.setFillColor(240, 253, 244);
  doc.roundedRect(14, 107, 182, 30, 2, 2, 'F');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkR, darkG, darkB);
  doc.text('Deliverable Type:', 18, 115);
  doc.setFont('helvetica', 'normal');
  doc.text(`1 x ${data.deliverable}`, 58, 115);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Agreed Compensation:', 18, 123);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(180, 83, 9);
  doc.text(`Rs ${data.total_amount.toLocaleString()}/- (INR)`, 72, 123);

  doc.setTextColor(darkR, darkG, darkB);
  doc.setFont('helvetica', 'bold');
  doc.text('Target Post Date:', 18, 131);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.date_needed}`, 58, 131);

  // Section 3: Legal, Usage Rights & ASCI Compliance
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryR, primaryG, primaryB);
  doc.text('3. Terms, Payment & Statutory Disclosures', 14, 148);
  doc.line(14, 150, 196, 150);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkR, darkG, darkB);
  doc.text('Payment Schedule (50 / 50 Standard):', 14, 158);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(grayR, grayG, grayB);
  doc.text(doc.splitTextToSize(data.payment_terms, 180), 14, 163);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkR, darkG, darkB);
  doc.text('Organic Usage Rights:', 14, 175);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(grayR, grayG, grayB);
  doc.text(doc.splitTextToSize(data.usage_rights, 180), 14, 180);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkR, darkG, darkB);
  doc.text('Mandatory ASCI Influencer Guidelines:', 14, 192);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(grayR, grayG, grayB);
  doc.text(doc.splitTextToSize(data.asci_disclosure, 180), 14, 197);

  // Section 4: Red Flag Checks
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryR, primaryG, primaryB);
  doc.text('4. Quality & Compliance Red-Flag Checks', 14, 214);
  doc.line(14, 216, 196, 216);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(darkR, darkG, darkB);
  let yPos = 223;
  data.red_flag_checks.forEach((check) => {
    doc.text(`[OK] ${check}`, 18, yPos);
    yPos += 6;
  });

  // Footer Signature Line
  doc.setDrawColor(156, 163, 175);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(14, 252, 90, 252);
  doc.line(120, 252, 196, 252);

  doc.setFontSize(8.5);
  doc.setTextColor(grayR, grayG, grayB);
  doc.text('Authorized Shop Confirmation', 25, 257);
  doc.text('Creator Acceptance (via WhatsApp/DM)', 128, 257);

  doc.setFontSize(7.5);
  doc.setTextColor(156, 163, 175);
  doc.text('Generated via LocalReach Deal Engine — AWS Techfest IIT Bombay 2026-27 Free Tier Architecture', 35, 280);

  doc.save(`LocalReach-DealPack-${data.deal_id}.pdf`);
}
