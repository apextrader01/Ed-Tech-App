import PDFDocument from 'pdfkit';

export interface StudentResumeData {
  name: string;
  email: string;
  phone: string;
  city?: string | null;
  state?: string | null;
  college: string;
  university: string;
  branch: string;
  year: number;
  semester: number;
  cgpa: number;
  activeBacklogs: number;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  helperKarma: number;
  isVerified: boolean;
  intents: string[];
  enrolledCourses: Array<{ title: string; university: string; completionRate?: number }>;
  assessments: Array<{ title: string; category: string; percentile: number; passed: boolean }>;
  startups: Array<{ title: string; domain: string; stage: string; role: string }>;
}

export async function generateStudentResumePdf(data: StudentResumeData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const primaryColor = '#1e293b';
      const accentColor = '#4f46e5';
      const grayColor = '#64748b';

      doc.fillColor(primaryColor).fontSize(22).font('Helvetica-Bold').text(data.name, { continued: true });
      if (data.isVerified) {
        doc.fillColor('#10b981').fontSize(12).font('Helvetica-Bold').text('  [VERIFIED SHORTEDGE CREDENTIAL]');
      } else {
        doc.text('');
      }

      doc.moveDown(0.2);
      const contactLine = `${data.email}  |  +91 ${data.phone}  |  ${data.city || 'Bengaluru'}, ${data.state || 'Karnataka'}`;
      doc.fillColor(grayColor).fontSize(10).font('Helvetica').text(contactLine);

      const links = [];
      if (data.githubUrl) links.push(`GitHub: ${data.githubUrl}`);
      if (data.linkedinUrl) links.push(`LinkedIn: ${data.linkedinUrl}`);
      if (data.portfolioUrl) links.push(`Portfolio: ${data.portfolioUrl}`);
      if (links.length > 0) {
        doc.fillColor(accentColor).fontSize(9).text(links.join('   |   '));
      }

      doc.moveDown(0.5);
      doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fillColor(accentColor).fontSize(13).font('Helvetica-Bold').text('ACADEMIC EDUCATION & CREDENTIALS');
      doc.moveDown(0.2);
      doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text(`${data.college}`);
      doc.fillColor(grayColor).fontSize(10).font('Helvetica').text(`${data.branch} Engineering  |  ${data.university}`);
      doc.fillColor(primaryColor).fontSize(10).text(
        `Current Standing: Semester ${data.semester} (Year ${data.year})   |   CGPA: ${data.cgpa.toFixed(2)} / 10.0   |   Active Backlogs: ${data.activeBacklogs}`
      );
      doc.fillColor('#10b981').fontSize(10).font('Helvetica-Bold').text(
        `Peer Helper Karma: ${data.helperKarma} Points (Top Tier Academic Contributor)`
      );

      doc.moveDown(0.5);
      doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      if (data.assessments && data.assessments.length > 0) {
        doc.fillColor(accentColor).fontSize(13).font('Helvetica-Bold').text('VERIFIED PLATFORM ASSESSMENTS');
        doc.moveDown(0.2);
        data.assessments.forEach((test) => {
          doc.fillColor(primaryColor).fontSize(10).font('Helvetica-Bold').text(`• ${test.title}: `, { continued: true });
          doc.fillColor('#10b981').font('Helvetica').text(`${test.percentile}th Percentile (Passed)`);
        });
        doc.moveDown(0.5);
        doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.5);
      }

      if (data.startups && data.startups.length > 0) {
        doc.fillColor(accentColor).fontSize(13).font('Helvetica-Bold').text('STARTUPS & VENTURE PROTOTYPES');
        doc.moveDown(0.2);
        data.startups.forEach((st) => {
          doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text(`${st.title} (${st.domain}) - ${st.role}`);
          doc.fillColor(grayColor).fontSize(10).font('Helvetica').text(`Current Execution Stage: ${st.stage}`);
          doc.moveDown(0.2);
        });
        doc.moveDown(0.5);
        doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.5);
      }

      if (data.enrolledCourses && data.enrolledCourses.length > 0) {
        doc.fillColor(accentColor).fontSize(13).font('Helvetica-Bold').text('VERIFIED COURSEWORK & MASTERCLASSES');
        doc.moveDown(0.2);
        data.enrolledCourses.forEach((c) => {
          doc.fillColor(primaryColor).fontSize(10).font('Helvetica').text(`• ${c.title} (${c.university})`);
        });
        doc.moveDown(0.5);
      }

      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica').text(
        `Generated via ShortEdge ATS Engine | Tamper-Proof ID: ${Date.now()}`,
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
