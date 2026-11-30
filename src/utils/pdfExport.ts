import { jsPDF } from 'jspdf';
import { C_COMPLEXITY_TABLE, C_SAMPLE_IO, C_SOURCE_CODE } from '../data/cProgramSource';
import { StudentRecord } from '../dsa/types';

const INSTITUTION_NAME = 'BGS College of Engineering and Technology';
const DEPARTMENT_NAME = 'Computer Science and Engineering';

function addPageFooter(doc: jsPDF): void {
  const pageCount = doc.getNumberOfPages();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`${INSTITUTION_NAME} · Data Structures and Applications`, 14, pageHeight - 10);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
  }
}

export function downloadCCodePdf(): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const maxWidth = pageWidth - margin * 2;
  let y = 16;

  // Title Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('Student Record Management System — C Source Code', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`${INSTITUTION_NAME} | ${DEPARTMENT_NAME} | Singly Linked List`, margin, y);
  y += 4;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // C Source Code
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);

  const lines = C_SOURCE_CODE.split('\n');
  lines.forEach((rawLine, index) => {
    const numbered = `${String(index + 1).padStart(3, ' ')} | ${rawLine}`;
    const wrapped = doc.splitTextToSize(numbered, maxWidth) as string[];
    for (const segment of wrapped) {
      if (y > pageHeight - 18) {
        doc.addPage();
        y = 16;
      }
      doc.text(segment, margin, y);
      y += 4.2;
    }
  });

  // Complexity Table Section
  if (y > pageHeight - 55) {
    doc.addPage();
    y = 16;
  } else {
    y += 6;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Time & Space Complexity Summary', margin, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Operation', margin, y);
  doc.text('Time', margin + 62, y);
  doc.text('Space', margin + 82, y);
  doc.text('Notes', margin + 102, y);
  y += 2;
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  for (const row of C_COMPLEXITY_TABLE) {
    if (y > pageHeight - 18) {
      doc.addPage();
      y = 16;
    }
    doc.text(row.operation, margin, y);
    doc.text(row.time, margin + 62, y);
    doc.text(row.space, margin + 82, y);
    const noteLines = doc.splitTextToSize(row.note, maxWidth - 102) as string[];
    doc.text(noteLines, margin + 102, y);
    y += Math.max(5, noteLines.length * 4.2);
  }

  // Sample Console I/O
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 16;
  } else {
    y += 6;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Sample Console Input & Output', margin, y);
  y += 6;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  const ioLines = C_SAMPLE_IO.split('\n');
  for (const ioLine of ioLines) {
    const wrapped = doc.splitTextToSize(ioLine || ' ', maxWidth) as string[];
    for (const seg of wrapped) {
      if (y > pageHeight - 18) {
        doc.addPage();
        y = 16;
      }
      doc.text(seg, margin, y);
      y += 4.2;
    }
  }

  addPageFooter(doc);
  doc.save('student_linked_list_c_program.pdf');
}

export function downloadRecordsPdf(records: StudentRecord[], subtitle?: string): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  const title = subtitle
    ? `Student Records Report — ${subtitle}`
    : 'Student Records Report (Singly Linked List)';
  doc.text(title, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${INSTITUTION_NAME} · Total Records: ${records.length} · Generated ${new Date().toLocaleDateString()}`,
    margin,
    y
  );
  y += 4;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  if (records.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.text('Linked list has 0 matching records.', margin, y);
  } else {
    // Table header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y - 4, pageWidth - margin * 2, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text('Pos', margin + 2, y);
    doc.text('USN', margin + 15, y);
    doc.text('Student Name', margin + 45, y);
    doc.text('Sem', margin + 98, y);
    doc.text('Dept', margin + 112, y);
    doc.text('Node Addr', margin + 134, y);
    doc.text('Next Ptr', margin + 160, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);

    for (const rec of records) {
      if (y > pageHeight - 18) {
        doc.addPage();
        y = 18;
      }
      doc.setTextColor(15, 23, 42);
      doc.text(`#${rec.position}`, margin + 2, y);
      doc.text(rec.usn, margin + 15, y);
      doc.text(rec.name.slice(0, 26), margin + 45, y);
      doc.text(String(rec.semester), margin + 100, y);
      doc.text(rec.department.slice(0, 10), margin + 112, y);
      doc.setFont('courier', 'normal');
      doc.text(rec.address, margin + 134, y);
      doc.text(rec.nextAddress ?? 'NULL', margin + 160, y);
      doc.setFont('helvetica', 'normal');

      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 2, pageWidth - margin, y + 2);
      y += 6.5;
    }
  }

  addPageFooter(doc);
  const slug = subtitle
    ? subtitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
    : 'linked_list';
  doc.save(`student_records_${slug}.pdf`);
}
