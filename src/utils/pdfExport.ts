import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

/**
 * Single-letter PDF export. Uses html-to-image (browser rendering)
 * instead of html2canvas, which cannot parse Tailwind v4 oklch() colors.
 */
export const exportToPdf = async (elementId: string, filename: string = 'Appointment_Letter.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const sheet = element.querySelector<HTMLElement>('.a4-sheet') || element;
    const imgData = await toPng(sheet, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    pdf.save(filename);
  } catch (error) {
    console.error('Failed to generate PDF:', error);
    window.print();
  }
};
