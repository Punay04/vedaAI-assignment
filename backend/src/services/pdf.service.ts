import puppeteer from 'puppeteer';
import type { GeneratedPaper } from '../types/index.js';

function buildHTML(paper: GeneratedPaper): string {
  const sectionsHTML = paper.sections
    .map((section) => {
      const questionsHTML = section.questions
        .map((q) => {
          let questionContent = `
            <div class="question">
              <div class="question-header">
                <span class="question-number">Q${q.number}.</span>
                <span class="question-marks">[${q.marks} Mark${q.marks > 1 ? 's' : ''}]</span>
              </div>
              <div class="question-text">${escapeHTML(q.text)}</div>`;

          if (q.type === 'mcq' && q.options && q.options.length > 0) {
            questionContent += `
              <div class="options">
                ${q.options.map((opt) => `<div class="option">${escapeHTML(opt)}</div>`).join('')}
              </div>`;
          }

          if (q.type === 'long_answer') {
            questionContent += `<div class="answer-space long"></div>`;
          } else if (q.type === 'short_answer') {
            questionContent += `<div class="answer-space short"></div>`;
          } else if (q.type === 'fill_blanks') {
            questionContent += `<div class="answer-line"></div>`;
          }

          questionContent += `</div>`;
          return questionContent;
        })
        .join('');

      return `
        <div class="section">
          <h2 class="section-title">${escapeHTML(section.title)}</h2>
          <h3 class="section-subtitle">${escapeHTML(section.subtitle)}</h3>
          <p class="section-instruction"><em>${escapeHTML(section.instruction)}</em></p>
          ${questionsHTML}
        </div>`;
    })
    .join('');

  const instructionsHTML = paper.instructions
    .map((inst, i) => `<li>${i + 1}. ${escapeHTML(inst)}</li>`)
    .join('');

  const answerKeyHTML = paper.answerKey
    .map(
      (ak) => `
      <tr>
        <td class="ak-number">Q${ak.number}</td>
        <td class="ak-answer">${escapeHTML(ak.answer)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHTML(paper.subject)} - Question Paper</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #1a1a1a;
      background: #ffffff;
    }

    .paper-container {
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm 15mm;
    }

    .header {
      text-align: center;
      border-bottom: 3px double #333;
      padding-bottom: 15px;
      margin-bottom: 20px;
    }

    .school-name {
      font-size: 18pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #1a365d;
      margin-bottom: 4px;
    }

    .exam-details {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 10px;
      padding: 8px 0;
      border-top: 1px solid #ddd;
    }

    .exam-details span {
      font-size: 11pt;
      font-weight: 500;
    }

    .subject-title {
      font-size: 14pt;
      font-weight: 600;
      margin: 5px 0;
      color: #2d3748;
    }

    .instructions {
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 25px;
    }

    .instructions h3 {
      font-size: 11pt;
      font-weight: 600;
      margin-bottom: 6px;
      color: #2d3748;
    }

    .instructions ul {
      list-style: none;
      padding: 0;
    }

    .instructions li {
      font-size: 10pt;
      padding: 2px 0;
      color: #4a5568;
    }

    .section {
      margin-bottom: 25px;
      page-break-inside: avoid;
    }

    .section-title {
      font-size: 13pt;
      font-weight: 700;
      color: #1a365d;
      border-bottom: 2px solid #3182ce;
      padding-bottom: 4px;
      margin-bottom: 4px;
    }

    .section-subtitle {
      font-size: 11pt;
      font-weight: 500;
      color: #4a5568;
      margin-bottom: 4px;
    }

    .section-instruction {
      font-size: 10pt;
      color: #718096;
      margin-bottom: 12px;
    }

    .question {
      margin-bottom: 16px;
      padding-left: 8px;
      page-break-inside: avoid;
    }

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 4px;
    }

    .question-number {
      font-weight: 600;
      color: #2d3748;
      font-size: 11pt;
    }

    .question-marks {
      font-size: 9pt;
      color: #718096;
      font-weight: 500;
    }

    .question-text {
      font-size: 11pt;
      line-height: 1.5;
      margin-bottom: 6px;
      padding-left: 24px;
    }

    .options {
      padding-left: 40px;
      margin-top: 4px;
    }

    .option {
      font-size: 10.5pt;
      padding: 2px 0;
      color: #4a5568;
    }

    .answer-space {
      border-bottom: 1px dashed #cbd5e0;
      margin: 8px 0 8px 24px;
    }

    .answer-space.short {
      height: 30px;
    }

    .answer-space.long {
      height: 80px;
    }

    .answer-line {
      border-bottom: 1px solid #a0aec0;
      width: 200px;
      height: 20px;
      margin: 4px 0 4px 24px;
      display: inline-block;
    }

    .answer-key-page {
      page-break-before: always;
      margin-top: 30px;
    }

    .answer-key-page h2 {
      font-size: 14pt;
      font-weight: 700;
      text-align: center;
      color: #1a365d;
      border-bottom: 2px solid #3182ce;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }

    .answer-key-table {
      width: 100%;
      border-collapse: collapse;
    }

    .answer-key-table th {
      background: #edf2f7;
      padding: 8px 12px;
      text-align: left;
      font-size: 10pt;
      font-weight: 600;
      border: 1px solid #e2e8f0;
      color: #2d3748;
    }

    .answer-key-table td {
      padding: 6px 12px;
      font-size: 10pt;
      border: 1px solid #e2e8f0;
      vertical-align: top;
    }

    .ak-number {
      font-weight: 600;
      width: 60px;
      color: #2d3748;
    }

    .ak-answer {
      color: #4a5568;
      line-height: 1.5;
    }

    .footer {
      margin-top: 30px;
      text-align: center;
      font-size: 9pt;
      color: #a0aec0;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
    }

    @media print {
      body { font-size: 11pt; }
      .paper-container { padding: 10mm; }
    }
  </style>
</head>
<body>
  <div class="paper-container">
    <div class="header">
      <div class="school-name">${escapeHTML(paper.schoolName)}</div>
      <div class="subject-title">${escapeHTML(paper.subject)} — Class ${escapeHTML(paper.grade)}</div>
      <div class="exam-details">
        <span>Total Marks: ${paper.totalMarks}</span>
        <span>Duration: ${escapeHTML(paper.duration)}</span>
      </div>
    </div>

    <div class="instructions">
      <h3>General Instructions:</h3>
      <ul>
        ${instructionsHTML}
      </ul>
    </div>

    ${sectionsHTML}

    <div class="answer-key-page">
      <h2>Answer Key</h2>
      <table class="answer-key-table">
        <thead>
          <tr>
            <th>Q. No.</th>
            <th>Answer</th>
          </tr>
        </thead>
        <tbody>
          ${answerKeyHTML}
        </tbody>
      </table>
    </div>

    <div class="footer">
      Generated by VedaAI Assessment Creator • ${escapeHTML(paper.schoolName)}
    </div>
  </div>
</body>
</html>`;
}

function escapeHTML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function generatePDF(paper: GeneratedPaper): Promise<Buffer> {
  const html = buildHTML(paper);

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  try {
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '10mm',
        right: '10mm',
        bottom: '10mm',
        left: '10mm',
      },
      displayHeaderFooter: false,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
