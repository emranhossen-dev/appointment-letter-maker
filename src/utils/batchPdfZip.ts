import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import JSZip from 'jszip';

/**
 * Download every batch letter as its own name-wise PDF inside one ZIP.
 * Letters are the .print-page-break sheets already rendered in the print area.
 */
export const exportBatchPdfsZip = async (names: string[]) => {
  const sheets = Array.from(
    document.querySelectorAll<HTMLElement>('#appointment-letter-print-area .print-page-break .a4-sheet'),
  );
  if (sheets.length === 0) throw new Error('No batch letters found to download.');

  const zip = new JSZip();
  const used = new Map<string, number>();

  for (let i = 0; i < sheets.length; i++) {
    const canvas = await html2canvas(sheets[i], {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1200,
      onclone: (doc) => {
        // The batch sheets live in a print-only (hidden) container on screen.
        doc.querySelectorAll<HTMLElement>('.hidden').forEach((el) => {
          el.style.display = 'block';
        });
        doc.querySelectorAll<HTMLElement>('.print-page-break').forEach((el) => {
          el.style.visibility = 'visible';
        });
      },
    });

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');

    const base = (names[i] || `Employee_${i + 1}`).trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '_') || `Employee_${i + 1}`;
    const count = (used.get(base) || 0) + 1;
    used.set(base, count);
    const fileName = count > 1 ? `${base}_${count}_Appointment_Letter.pdf` : `${base}_Appointment_Letter.pdf`;
    zip.file(fileName, pdf.output('blob'));
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Appointment_Letters.zip';
  a.click();
  URL.revokeObjectURL(url);
};
