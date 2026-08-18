import jsPDF from "jspdf";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";
import { skillsByCategory, type ResumeContent, type TemplateId } from "./resume";

const ACCENT: Record<TemplateId, [number, number, number]> = {
  modern: [37, 99, 235],
  classic: [31, 41, 55],
  minimal: [71, 85, 105],
  executive: [30, 58, 138],
  professional: [15, 118, 110],
  creative: [124, 58, 237],
  ats: [17, 24, 39],
  corporate: [30, 64, 175],
  graduate: [13, 148, 136],
  technical: [8, 145, 178],
  academic: [55, 65, 81],
  elegant: [120, 53, 15],
};


export function safeFileName(title: string) {
  return (title || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function exportResumeToPdf(
  resume: ResumeContent,
  template: TemplateId,
  fileName: string,
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  const accent = ACCENT[template] ?? ACCENT.modern;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeParagraph = (
    text: string,
    size: number,
    style: "normal" | "bold" | "italic",
    color: [number, number, number] = [31, 41, 55],
    indent = 0,
  ) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin + indent, y);
      y += size + 4;
    }
  };

  const sectionTitle = (title: string) => {
    y += 10;
    ensureSpace(28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...accent);
    doc.text(title.toUpperCase(), margin, y);
    y += 6;
    doc.setDrawColor(...accent);
    doc.setLineWidth(template === "creative" ? 1.6 : 0.8);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const p = resume.personal;
  if (template === "modern" || template === "executive") {
    doc.setFillColor(...accent);
    doc.rect(0, 0, pageWidth, 96, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.text(p.fullName || "Your Name", margin, 46);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    if (p.headline) doc.text(p.headline, margin, 66);
    doc.setFontSize(9);
    doc.text(
      [p.email, p.phone, p.location, p.linkedin].filter(Boolean).join("  •  "),
      margin,
      84,
    );
    y = 128;
  } else {
    writeParagraph(p.fullName || "Your Name", 22, "bold", accent);
    if (p.headline) writeParagraph(p.headline, 12, "normal", [71, 85, 105]);
    writeParagraph(
      [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join("  •  "),
      9,
      "normal",
      [100, 116, 139],
    );
    y += 6;
  }

  if (resume.summary) {
    sectionTitle("Professional Summary");
    writeParagraph(resume.summary, 10, "normal");
  }

  if (resume.experience.length) {
    sectionTitle("Work Experience");
    for (const job of resume.experience) {
      writeParagraph(`${job.role}${job.company ? ` — ${job.company}` : ""}`, 11, "bold");
      writeParagraph(
        [job.location, `${job.startDate} – ${job.current ? "Present" : job.endDate}`]
          .filter(Boolean)
          .join("  •  "),
        9,
        "italic",
        [100, 116, 139],
      );
      [...job.bullets, ...job.achievements]
        .filter(Boolean)
        .forEach((b) => writeParagraph(`•  ${b}`, 10, "normal", [31, 41, 55], 12));
      y += 6;
    }
  }

  if (resume.education.length) {
    sectionTitle("Education");
    for (const ed of resume.education) {
      writeParagraph(`${ed.degree}${ed.school ? ` — ${ed.school}` : ""}`, 11, "bold");
      writeParagraph(
        [ed.location, `${ed.startDate} – ${ed.endDate}`].filter(Boolean).join("  •  "),
        9,
        "italic",
        [100, 116, 139],
      );
      if (ed.details) writeParagraph(ed.details, 10, "normal");
      y += 4;
    }
  }

  if (resume.skills.length) {
    sectionTitle("Skills");
    skillsByCategory(resume).forEach((group) =>
      writeParagraph(
        `${group.category}: ${group.items.map((i) => i.name).join(", ")}`,
        10,
        "normal",
      ),
    );
  }

  if (resume.certifications.length) {
    sectionTitle("Certifications");
    resume.certifications.forEach((c) =>
      writeParagraph(
        `${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`,
        10,
        "normal",
      ),
    );
  }

  if (resume.projects.length) {
    sectionTitle("Projects");
    resume.projects.forEach((pr) => {
      writeParagraph(`${pr.name}${pr.link ? ` — ${pr.link}` : ""}`, 11, "bold");
      if (pr.description) writeParagraph(pr.description, 10, "normal");
    });
  }

  if (resume.languages.length) {
    sectionTitle("Languages");
    writeParagraph(resume.languages.map((l) => `${l.name} (${l.level})`).join("  •  "), 10, "normal");
  }

  if (resume.references.length) {
    sectionTitle("References");
    resume.references.forEach((r) =>
      writeParagraph(
        `${r.name} — ${r.relation}${r.contact ? `, ${r.contact}` : ""}`,
        10,
        "normal",
      ),
    );
  }

  doc.save(`${safeFileName(fileName)}.pdf`);
}

export async function exportResumeToDocx(resume: ResumeContent, fileName: string) {
  const heading = (text: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: "2563EB", space: 2 },
      },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22, color: "2563EB" })],
    });

  const body: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      children: [
        new TextRun({ text: resume.personal.fullName || "Your Name", bold: true, size: 44 }),
      ],
    }),
  ];

  if (resume.personal.headline) {
    body.push(
      new Paragraph({ children: [new TextRun({ text: resume.personal.headline, size: 24, color: "475569" })] }),
    );
  }

  body.push(
    new Paragraph({
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: [
            resume.personal.email,
            resume.personal.phone,
            resume.personal.location,
            resume.personal.website,
            resume.personal.linkedin,
          ]
            .filter(Boolean)
            .join("  |  "),
          size: 18,
          color: "64748B",
        }),
      ],
    }),
  );

  if (resume.summary) {
    body.push(heading("Professional Summary"));
    body.push(new Paragraph({ children: [new TextRun({ text: resume.summary, size: 21 })] }));
  }

  if (resume.experience.length) {
    body.push(heading("Work Experience"));
    for (const job of resume.experience) {
      body.push(
        new Paragraph({
          spacing: { before: 120 },
          children: [
            new TextRun({ text: `${job.role}${job.company ? ` — ${job.company}` : ""}`, bold: true, size: 23 }),
          ],
        }),
      );
      body.push(
        new Paragraph({
          children: [
            new TextRun({
              text: [job.location, `${job.startDate} – ${job.current ? "Present" : job.endDate}`]
                .filter(Boolean)
                .join("  |  "),
              italics: true,
              size: 19,
              color: "64748B",
            }),
          ],
        }),
      );
      [...job.bullets, ...job.achievements].filter(Boolean).forEach((b) =>
        body.push(
          new Paragraph({
            numbering: { reference: "resume-bullets", level: 0 },
            children: [new TextRun({ text: b, size: 21 })],
          }),
        ),
      );
    }
  }

  if (resume.education.length) {
    body.push(heading("Education"));
    for (const ed of resume.education) {
      body.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${ed.degree}${ed.school ? ` — ${ed.school}` : ""}`, bold: true, size: 23 }),
          ],
        }),
      );
      body.push(
        new Paragraph({
          children: [
            new TextRun({
              text: [ed.location, `${ed.startDate} – ${ed.endDate}`].filter(Boolean).join("  |  "),
              italics: true,
              size: 19,
              color: "64748B",
            }),
          ],
        }),
      );
      if (ed.details) body.push(new Paragraph({ children: [new TextRun({ text: ed.details, size: 21 })] }));
    }
  }

  if (resume.skills.length) {
    body.push(heading("Skills"));
    skillsByCategory(resume).forEach((group) =>
      body.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${group.category}: ${group.items.map((i) => i.name).join(", ")}`,
              size: 21,
            }),
          ],
        }),
      ),
    );
  }

  if (resume.certifications.length) {
    body.push(heading("Certifications"));
    resume.certifications.forEach((c) =>
      body.push(
        new Paragraph({
          numbering: { reference: "resume-bullets", level: 0 },
          children: [
            new TextRun({
              text: `${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`,
              size: 21,
            }),
          ],
        }),
      ),
    );
  }

  if (resume.projects.length) {
    body.push(heading("Projects"));
    resume.projects.forEach((pr) => {
      body.push(
        new Paragraph({
          children: [new TextRun({ text: `${pr.name}${pr.link ? ` — ${pr.link}` : ""}`, bold: true, size: 22 })],
        }),
      );
      if (pr.description)
        body.push(new Paragraph({ children: [new TextRun({ text: pr.description, size: 21 })] }));
    });
  }

  if (resume.languages.length) {
    body.push(heading("Languages"));
    body.push(
      new Paragraph({
        children: [
          new TextRun({ text: resume.languages.map((l) => `${l.name} (${l.level})`).join("  •  "), size: 21 }),
        ],
      }),
    );
  }

  if (resume.references.length) {
    body.push(heading("References"));
    resume.references.forEach((r) =>
      body.push(
        new Paragraph({
          numbering: { reference: "resume-bullets", level: 0 },
          children: [
            new TextRun({
              text: `${r.name} — ${r.relation}${r.contact ? `, ${r.contact}` : ""}`,
              size: 21,
            }),
          ],
        }),
      ),
    );
  }

  const document = new Document({
    styles: { default: { document: { run: { font: "Arial", size: 21 } } } },
    numbering: {
      config: [
        {
          reference: "resume-bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 520, hanging: 260 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          },
        },
        children: body,
      },
    ],
  });

  const blob = await Packer.toBlob(document);
  saveAs(blob, `${safeFileName(fileName)}.docx`);
}
