import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import JSZip from 'jszip';

/**
 * Download every batch letter as its own name-wise PDF inside one ZIP.
 * Uses html-to-image (browser rendering) instead of html2canvas, which
 * cannot parse Tailwind v4 oklch() colors.
 */
export const exportBatchPdfsZip = async (names: string[]) => {
  const sheets = Array.from(
    document.querySelectorAll<HTMLElement>('#appointment-letter-print-area .print-page-break .a4-sheet'),
  );
  if (sheets.length === 0) throw new Error('No batch letters found to download.');

  const zip = new JSZip();
  const used = new Map<string, number>();

  // Off-screen stage: batch sheets live in a print-only hidden container.
  const stage = document.createElement('div');
  stage.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff;';
  document.body.appendChild(stage);

  try {
    for (let i = 0; i < sheets.length; i++) {
      const clone = sheets[i].cloneNode(true) as HTMLElement;
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      stage.replaceChildren(clone);

      const imgData = await toPng(clone, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
      });

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

      const base = (names[i] || `Employee_${i + 1}`).trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '_') || `Employee_${i + 1}`;
      const count = (used.get(base) || 0) + 1;
      used.set(base, count);
      const fileName = count > 1 ? `${base}_${count}_Appointment_Letter.pdf` : `${base}_Appointment_Letter.pdf`;
      zip.file(fileName, pdf.output('blob'));
    }
  } finally {
    stage.remove();
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Appointment_Letters.zip';
  a.click();
  URL.revokeObjectURL(url);
};
