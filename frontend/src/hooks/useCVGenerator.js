import { jsPDF } from 'jspdf';
import {
  personalInfo,
  projects,
  experience,
  education,
  cvData
} from '../data/portfolioData';

export function generateCV() {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const W = 210;
  const M = 18;
  const cw = W - M * 2;

  let y = 0;

  // Colors
  const ACCENT = [181, 242, 61];   // green accents only
  const BLACK = [20, 20, 20];     // headings
  const BODY = [55, 55, 55];     // paragraph text
  const GRAY = [110, 110, 110];  // company, dates, tags, schools
  const LIGHT = [242, 242, 242];  // header text

  const addPage = () => {
    doc.addPage();
    y = M;
  };

  const checkY = (needed = 10) => {
    if (y + needed > 270) addPage();
  };

  // ==========================================
  // HEADER
  // ==========================================
  doc.setFillColor(11, 11, 11);
  doc.rect(0, 0, W, 42, 'F');

  doc.setFillColor(...ACCENT);
  doc.rect(0, 42, W, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...LIGHT);
  doc.text(cvData.name, M, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...ACCENT);
  doc.text(personalInfo.title, M, 24);

  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);

  const contactLine = `${cvData.email}  |  ${cvData.phone}  |  ${cvData.location}`;

  doc.text(contactLine, M, 31);
  doc.text(`github.com/Rana5070  |  ${cvData.linkedin}`, M, 37);

  y = 52;

  // ==========================================
  // SECTION HEADER
  // ==========================================
  const sectionHeader = (title) => {
    checkY(14);

    doc.setFillColor(...ACCENT);
    doc.rect(M, y, 3, 7, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...BLACK);
    doc.text(title.toUpperCase(), M + 6, y + 5.5);

    doc.setDrawColor(220, 220, 220);
    doc.line(M, y + 9, M + cw, y + 9);

    y += 14;
  };

  // ==========================================
  // BODY TEXT
  // ==========================================
  const bodyText = (text, indent = 0) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...BODY);

    const lines = doc.splitTextToSize(text, cw - indent);

    checkY(lines.length * 5 + 2);

    doc.text(lines, M + indent, y);

    y += lines.length * 5 + 3;
  };

  // ==========================================
  // BULLET ITEM
  // ==========================================
  const greenDot = (text, ty) => {
    doc.setFillColor(...ACCENT);
    doc.circle(M + 2, ty - 1.2, 1.2, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...BODY);

    doc.text(text, M + 6, ty);
  };

  // ==========================================
  // SUMMARY
  // ==========================================
  sectionHeader('Professional Summary');
  bodyText(cvData.summary);

  // ==========================================
  // SKILLS
  // ==========================================
  sectionHeader('Technical Skills');

  cvData.skills.forEach(skill => {
    greenDot(skill, y);
    y += 6;
    checkY(6);
  });

  y += 2;

  // ==========================================
  // PROJECTS
  // ==========================================
  sectionHeader('Projects');

  projects.forEach(project => {
    checkY(22);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BLACK);
    doc.text(project.title, M, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...GRAY);
    doc.text(project.tags.join(' · '), M, y + 5);

    y += 8;

    bodyText(project.desc);

    y += 2;
  });

  // ==========================================
  // EXPERIENCE
  // ==========================================
  sectionHeader('Experience');

  experience.forEach(exp => {
    checkY(24);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BLACK);
    doc.text(exp.role, M, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...GRAY);
    doc.text(
      `${exp.company} · ${exp.period} · ${exp.type}`,
      M,
      y + 5
    );

    y += 9;

    bodyText(exp.desc);

    y += 2;
  });

  // ==========================================
  // EDUCATION
  // ==========================================
  sectionHeader('Education');

  education.forEach(ed => {
    checkY(18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BLACK);
    doc.text(ed.degree, M, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...GRAY);
    doc.text(ed.school, M, y + 5);

    doc.text(
      `${ed.period} — ${ed.note}`,
      M,
      y + 10
    );

    y += 16;
  });

  // ==========================================
  // LANGUAGES
  // ==========================================
  sectionHeader('Languages');

  cvData.languages.forEach(lang => {
    greenDot(lang, y);
    y += 6;
  });

  // ==========================================
  // FOOTER
  // ==========================================
  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    doc.setFontSize(8);
    doc.setTextColor(...GRAY);

    doc.text(
      `Rana Hamad Iftikhar — Page ${i} of ${totalPages}`,
      W / 2,
      290,
      { align: 'center' }
    );
  }

  doc.save('Rana_Hamad_Iftikhar_CV.pdf');
}