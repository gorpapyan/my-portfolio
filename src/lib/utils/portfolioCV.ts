import { jsPDF } from 'jspdf';

// A compact English version for when the hosted document is unavailable.
export function portfolioCV() {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  // Fixed edition metadata keeps reviewed bytes stable across devices and time zones.
  doc.setCreationDate("D:20261231000000+00'00'");
  doc.setFileId('9A1CBF65CFA14C40B775E4DF12079AEB');
  doc.setProperties({ title: 'Gor Papyan | QA Automation Engineer', author: 'Gor Papyan' });
  let y = 62;
  function line(text: string, size = 11, bold = false, color = '#203344') {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setTextColor(color).setFontSize(size);
    const lines: string[] = doc.splitTextToSize(text, 493);
    doc.text(lines, 51, y, { lineHeightFactor: 1.4 });
    y += size * 1.4 * lines.length + 5;
  }
  function section(title: string) {
    y += 16;
    doc.setDrawColor('#abcac4').line(51, y - 18, 544, y - 18);
    line(title, 12, true, '#11655f');
  }
  line('Gor Papyan', 29, true);
  line('QA Automation Engineer', 16, true, '#11655f');
  line('Kapan, Armenia   /   gorpapyan2@gmail.com   /   +374 98 500 501');
  line('github.com/gorpapyan    |    linkedin.com/in/gorpapyan');
  section('EXPERIENCE');
  line('Zealous Tech    /    QA Automation Engineer    /    Started October 2022', 12, true);
  line('Built end-to-end web tests with Playwright and TypeScript and REST API tests with Python and pytest. Integrated automation into CI and investigated unstable runs.');
  line('Isolated test data for parallel workers and verified service integrations across API, Kafka and database boundaries.');
  line('Tested native and hybrid mobile applications on Android and iOS, including exploratory testing, regression coverage and iOS automation with XCUITest.');
  section('OPEN SOURCE');
  line('Quality Engineering Lab', 12, true);
  line('Built a synthetic marketplace to test checkout recovery and payment event replay. Verified persisted effects with PostgreSQL and evaluated proposed test plans using scripted scenarios and controlled faults.');
  line('github.com/gorpapyan/quality-engineering-lab', 10, false, '#11655f');
  line('Playwright test data isolation', 12, true);
  line('Reproduced a reservation collision with two workers and compared shared records with test-owned data under identical retry settings.');
  line('github.com/gorpapyan/playwright-ci-isolation-demo', 10, false, '#11655f');
  section('EDUCATION AND LANGUAGES');
  line('Information Technology, National Polytechnic University of Armenia');
  line('Armenian, Russian and English');
  return doc.output('blob');
}
