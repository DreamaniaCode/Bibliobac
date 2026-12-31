import {jsPDF} from 'jspdf';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {NOVEL_MAP, NOVELS, TOTAL_CHAPTERS} from '../data/novels';
import {
  CONNECTORS_BANK,
  OFFICIAL_RUBRIC,
  OPINION_VERBS,
  SAMPLE_TOPICS_BY_TYPE,
  WRITING_PLANS,
  type WritingFormatGuide,
} from '../data/productionEcrite';
import type {ExamPaper} from '../data/exams';
import type {ChapterItem, Novel, QuizQuestion, StudentProgress} from '../types';

const INDIGO_HEX = '1E3A5F';
const TERRACOTTA_HEX = '9A3412';
const INK_HEX = '1C1917';
const MUTED_HEX = '574F46';
const PARCHMENT_HEX = 'F3EEE6';
const BORDER_HEX = 'DDD4C6';

// Normalize typographic symbols unsupported by standard PDF WinAnsi font
function pdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u2192/g, '->')
    .replace(/\u00AB\s?/g, '"')
    .replace(/\s?\u00BB/g, '"')
    .replace(/\u00A0/g, ' ');
}

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Helper for crisp educational PDF generation
function createPDFCursor(title: string, subtitle: string) {
  const doc = new jsPDF({unit: 'mm', format: 'a4'});
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentW = pageWidth - marginX * 2;
  let y = 18;

  const addHeaderBanner = () => {
    doc.setFillColor(30, 58, 95);
    doc.rect(0, 0, pageWidth, 34, 'F');
    doc.setFillColor(154, 52, 18);
    doc.rect(0, 34, pageWidth, 1.8, 'F');

    doc.setTextColor(251, 249, 245);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('BIBLIOBAC  |  PROGRAMME OFFICIEL 1ERE BAC MAROC', marginX, 11);

    doc.setFontSize(17);
    doc.text(pdfText(title), marginX, 21);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(235, 227, 215);
    doc.text(pdfText(subtitle), marginX, 28.5);
    y = 44;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionTitle = (text: string) => {
    ensureSpace(14);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 58, 95);
    doc.text(pdfText(text), marginX, y);
    y += 2;
    doc.setDrawColor(154, 52, 18);
    doc.setLineWidth(0.5);
    doc.line(marginX, y, marginX + 28, y);
    doc.setDrawColor(221, 212, 198);
    doc.setLineWidth(0.2);
    doc.line(marginX + 28, y, pageWidth - marginX, y);
    y += 6;
  };

  const addSubTitle = (text: string) => {
    ensureSpace(9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(154, 52, 18);
    doc.text(pdfText(text), marginX, y);
    y += 5;
  };

  const addParagraph = (text: string, opts?: {italic?: boolean; muted?: boolean; size?: number; indent?: number}) => {
    const size = opts?.size ?? 9.5;
    const indent = opts?.indent ?? 0;
    doc.setFont('helvetica', opts?.italic ? 'italic' : 'normal');
    doc.setFontSize(size);
    if (opts?.muted) doc.setTextColor(87, 79, 70);
    else doc.setTextColor(28, 25, 23);

    const lines = doc.splitTextToSize(pdfText(text), contentW - indent) as string[];
    const lineHeight = size * 0.48;
    ensureSpace(lines.length * lineHeight + 2);
    for (const line of lines) {
      if (y > pageHeight - 16) {
        doc.addPage();
        y = 18;
      }
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
    y += 2;
  };

  const addKeyValue = (label: string, value: string) => {
    ensureSpace(10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 58, 95);
    doc.text(pdfText(label + ' :'), marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(28, 25, 23);
    const lines = doc.splitTextToSize(pdfText(value), contentW - 44) as string[];
    doc.text(lines, marginX + 44, y);
    y += Math.max(5.2, lines.length * 4.5 + 1.5);
  };

  const addBullet = (text: string) => {
    addParagraph(`- ${text}`, {indent: 3, size: 9.2});
  };

  const finalize = (filename: string) => {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i += 1) {
      doc.setPage(i);
      doc.setDrawColor(221, 212, 198);
      doc.setLineWidth(0.2);
      doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(87, 79, 70);
      doc.text(
        pdfText('BiblioBac - Compagnon litteraire 1ere Bac (Cadre Referentiel Maroc)'),
        marginX,
        pageHeight - 7.5
      );
      doc.text(`Page ${i} / ${pages}`, pageWidth - marginX, pageHeight - 7.5, {align: 'right'});
    }
    doc.save(filename);
  };

  addHeaderBanner();
  return {doc, addSectionTitle, addSubTitle, addParagraph, addKeyValue, addBullet, ensureSpace, finalize};
}

// ---------- PDF EXPORTS ----------

export function exportNovelPDF(novel: Novel) {
  const cur = createPDFCursor(
    novel.title,
    `${novel.author} (${novel.year})  |  ${novel.genre}  |  ${novel.structureSummary}`
  );

  cur.addSectionTitle('1. Fiche de lecture officielle');
  cur.addKeyValue('Auteur', novel.fiche.auteur);
  cur.addKeyValue('Publication', novel.fiche.datePublication);
  cur.addKeyValue('Genre', novel.fiche.genre);
  cur.addKeyValue('Mouvement', novel.fiche.mouvement);
  cur.addKeyValue('Narrateur', novel.fiche.narrateur);
  cur.addKeyValue('Cadre', novel.fiche.cadreSpatioTemporel);
  cur.addKeyValue('Structure', novel.fiche.structure);
  cur.addKeyValue('Registres', novel.fiche.registresDominants);
  cur.addKeyValue('Themes majeurs', novel.fiche.themesPrincipaux.join(' ; '));

  cur.addSectionTitle('2. Modele de contextualisation (2 pts)');
  cur.addParagraph(`"${novel.fiche.contextualisationTemplate}"`, {italic: true});

  cur.addSectionTitle('3. Resumes structures & reperes stylistiques');
  for (const ch of novel.chapters) {
    cur.addSubTitle(`${ch.indexLabel} - ${ch.title} (${ch.sectionLabel})`);
    cur.addParagraph(`Situation en amont : ${ch.situationEnAmont}`, {italic: true, muted: true, size: 8.8});
    for (const p of ch.summaryParagraphs) {
      cur.addParagraph(p);
    }
    cur.addParagraph('A retenir pour l\'Examen Regional :', {size: 9});
    for (const pt of ch.aRetenir) cur.addBullet(pt);
    cur.addParagraph(
      `Registre : ${ch.stylistique.registre} | Champ lexical : ${ch.stylistique.champLexical} | Figures : ${ch.stylistique.figures.join(', ')}`,
      {muted: true, size: 8.5}
    );
  }

  cur.addSectionTitle('4. Profils des personnages & schema actantiel');
  for (const c of novel.characters) {
    cur.addSubTitle(`${c.name} - ${c.role}`);
    cur.addParagraph(`${c.actantialRole} | Traits : ${c.traits.join(', ')}`, {muted: true, size: 8.5});
    cur.addParagraph(c.bio);
    cur.addBullet(`Scene cle : ${c.keyMoment}`);
    cur.addBullet(`Conseil examen : ${c.examNote}`);
  }

  cur.addSectionTitle('5. Citations cles a memoriser');
  for (const q of novel.quotes) {
    cur.addParagraph(q.text, {italic: true, size: 10});
    cur.addParagraph(`${q.source} - ${q.stylisticNote}. ${q.examUse}`, {muted: true, size: 8.6});
  }

  cur.addSectionTitle('6. Sujets de Production ecrite (10 pts)');
  novel.productionTopics.forEach((t, idx) => {
    cur.addSubTitle(`Sujet ${idx + 1} - ${t.planType}`);
    cur.addParagraph(t.subject);
    for (const step of t.outline) cur.addBullet(step);
    cur.addParagraph(`Piste : ${t.usefulArguments}`, {muted: true, size: 8.7});
  });

  cur.finalize(`bibliobac-${slugify(novel.title)}.pdf`);
}

export function exportChapterPDF(novel: Novel, chapter: ChapterItem) {
  const cur = createPDFCursor(
    `${chapter.indexLabel} : ${chapter.title}`,
    `${novel.title} - ${novel.author} (${novel.year})  |  ${chapter.sectionLabel}`
  );

  cur.addSectionTitle('Situation en amont (Contextualisation)');
  cur.addParagraph(chapter.situationEnAmont, {italic: true});

  cur.addSectionTitle('Resume complet');
  for (const p of chapter.summaryParagraphs) cur.addParagraph(p);

  cur.addSectionTitle('Points essentiels pour le Regional');
  for (const pt of chapter.aRetenir) cur.addBullet(pt);

  cur.addSectionTitle('Reperes stylistiques & linguistiques');
  cur.addKeyValue('Registre dominant', chapter.stylistique.registre);
  cur.addKeyValue('Champ lexical', chapter.stylistique.champLexical);
  cur.addKeyValue('Figures de style', chapter.stylistique.figures.join(' ; '));

  cur.addSectionTitle('Modele de contextualisation');
  cur.addParagraph(novel.fiche.contextualisationTemplate, {italic: true, muted: true});

  cur.finalize(`bibliobac-${slugify(novel.shortTitle)}-${slugify(chapter.indexLabel)}.pdf`);
}

export function exportQuizResultPDF(params: {
  title: string;
  score: number;
  total: number;
  missed: QuizQuestion[];
}) {
  const pct = Math.round((params.score / Math.max(1, params.total)) * 100);
  const cur = createPDFCursor(
    'Bilan d\'entrainement Quiz',
    `${params.title}  |  Score : ${params.score}/${params.total} (${pct} %)  |  ${new Date().toLocaleDateString('fr-FR')}`
  );

  cur.addSectionTitle('Resultat');
  cur.addKeyValue('Score obtenu', `${params.score} / ${params.total} (${pct} %)`);
  cur.addKeyValue('Evaluation', pct >= 80 ? 'Excellente maitrise' : pct >= 50 ? 'Bonne base a consolider' : 'A revoir avec les resumes');

  if (params.missed.length === 0) {
    cur.addParagraph('Felicitations ! Aucune erreur sur cette serie.');
  } else {
    cur.addSectionTitle(`Correction des erreurs (${params.missed.length})`);
    params.missed.forEach((q, idx) => {
      cur.addSubTitle(`${idx + 1}. ${NOVEL_MAP[q.novelId].title} (${q.category})`);
      cur.addParagraph(q.prompt);
      cur.addBullet(`Bonne reponse : ${q.options[q.correctIndex]}`);
      cur.addParagraph(`Explication : ${q.explanation}`, {muted: true, size: 9});
    });
  }

  cur.finalize(`bibliobac-bilan-quiz-${slugify(params.title)}.pdf`);
}

export function exportProgressPDF(progress: StudentProgress, streak: number) {
  const totalRead =
    progress.readChapters['boite-merveilles'].length +
    progress.readChapters.antigone.length +
    progress.readChapters['dernier-jour'].length;
  const globalPct = Math.round((totalRead / Math.max(1, TOTAL_CHAPTERS)) * 100);

  const cur = createPDFCursor(
    'Bilan personnel de progression',
    `1ere Bac Maroc  |  Avancement : ${globalPct} %  |  Serie : ${streak} jour(s)  |  ${new Date().toLocaleDateString('fr-FR')}`
  );

  cur.addSectionTitle('Avancement par oeuvre');
  for (const novel of NOVELS) {
    const read = progress.readChapters[novel.id].length;
    const listened = progress.listenedAudio[novel.id].length;
    const pct = Math.round((read / novel.chapters.length) * 100);
    const best = progress.bestScores[novel.id];
    cur.addSubTitle(novel.title);
    cur.addKeyValue('Chapitres lus', `${read} / ${novel.chapters.length} (${pct} %)`);
    cur.addKeyValue('Audios ecoutes', `${listened}`);
    cur.addKeyValue('Meilleur score quiz', typeof best === 'number' ? `${best} %` : 'Aucun essai');
  }

  cur.addSectionTitle('Historique recent des quiz');
  if (progress.quizAttempts.length === 0) {
    cur.addParagraph('Aucun quiz termine pour le moment.', {muted: true});
  } else {
    for (const a of progress.quizAttempts.slice(0, 15)) {
      const dateStr = new Date(a.dateIso).toLocaleDateString('fr-FR');
      const label = a.novelId === 'mixed' ? 'Simulation mixte' : NOVEL_MAP[a.novelId].title;
      const pct = Math.round((a.score / Math.max(1, a.total)) * 100);
      cur.addBullet(`${dateStr} - ${label} (${a.category}) : ${a.score}/${a.total} (${pct} %)`);
    }
  }

  cur.finalize('bibliobac-bilan-progression.pdf');
}

// ---------- WORD (.DOCX) EXPORTS ----------

function docHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: {before: 280, after: 120},
    border: {bottom: {color: TERRACOTTA_HEX, style: BorderStyle.SINGLE, size: 8, space: 4}},
    children: [
      new TextRun({text, bold: true, color: INDIGO_HEX, size: 26, font: 'Georgia'}),
    ],
  });
}

function docSubHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: {before: 180, after: 80},
    children: [
      new TextRun({text, bold: true, color: TERRACOTTA_HEX, size: 22, font: 'Georgia'}),
    ],
  });
}

function docBody(text: string, opts?: {italic?: boolean; color?: string; size?: number}): Paragraph {
  return new Paragraph({
    spacing: {after: 100, line: 276},
    children: [
      new TextRun({
        text,
        italics: opts?.italic,
        color: opts?.color ?? INK_HEX,
        size: opts?.size ?? 20,
        font: 'Calibri',
      }),
    ],
  });
}

function docBullet(text: string): Paragraph {
  return new Paragraph({
    bullet: {level: 0},
    spacing: {after: 60, line: 260},
    children: [new TextRun({text, color: INK_HEX, size: 20, font: 'Calibri'})],
  });
}

function docBanner(title: string, subtitle: string): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      shading: {type: ShadingType.CLEAR, fill: INDIGO_HEX},
      spacing: {before: 0, after: 0},
      children: [
        new TextRun({
          text: '  BIBLIOBAC  ·  PROGRAMME OFFICIEL 1ÈRE BAC MAROC',
          bold: true,
          color: 'EBE3D7',
          size: 16,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      shading: {type: ShadingType.CLEAR, fill: INDIGO_HEX},
      spacing: {before: 0, after: 0},
      children: [
        new TextRun({text: `  ${title}`, bold: true, color: 'FBF9F5', size: 36, font: 'Georgia'}),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      shading: {type: ShadingType.CLEAR, fill: INDIGO_HEX},
      border: {bottom: {color: TERRACOTTA_HEX, style: BorderStyle.SINGLE, size: 18, space: 6}},
      spacing: {before: 0, after: 200},
      children: [
        new TextRun({text: `  ${subtitle}`, color: 'EBE3D7', size: 19, font: 'Calibri'}),
      ],
    }),
  ];
}

function docKeyValueTable(rows: Array<[string, string]>): Table {
  return new Table({
    width: {size: 100, type: WidthType.PERCENTAGE},
    borders: {
      top: {style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX},
      bottom: {style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX},
      left: {style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX},
      right: {style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX},
      insideHorizontal: {style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX},
      insideVertical: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'},
    },
    rows: rows.map(
      ([label, value]) =>
        new TableRow({
          children: [
            new TableCell({
              width: {size: 28, type: WidthType.PERCENTAGE},
              shading: {type: ShadingType.CLEAR, fill: PARCHMENT_HEX},
              children: [
                new Paragraph({
                  spacing: {before: 60, after: 60},
                  children: [new TextRun({text: label, bold: true, color: INDIGO_HEX, size: 19, font: 'Calibri'})],
                }),
              ],
            }),
            new TableCell({
              width: {size: 72, type: WidthType.PERCENTAGE},
              children: [
                new Paragraph({
                  spacing: {before: 60, after: 60},
                  children: [new TextRun({text: value, color: INK_HEX, size: 19, font: 'Calibri'})],
                }),
              ],
            }),
          ],
        })
    ),
  });
}

export async function exportNovelWord(novel: Novel) {
  const children: Array<Paragraph | Table> = [
    ...docBanner(novel.title, `${novel.author} (${novel.year}) · ${novel.genre} · ${novel.structureSummary}`),
    docHeading('1. Fiche de lecture officielle'),
    docKeyValueTable([
      ['Auteur', novel.fiche.auteur],
      ['Date de publication', novel.fiche.datePublication],
      ['Genre littéraire', novel.fiche.genre],
      ['Mouvement', novel.fiche.mouvement],
      ['Narrateur / Énonciation', novel.fiche.narrateur],
      ['Cadre spatio-temporel', novel.fiche.cadreSpatioTemporel],
      ['Structure', novel.fiche.structure],
      ['Registres dominants', novel.fiche.registresDominants],
      ['Thèmes principaux', novel.fiche.themesPrincipaux.join(' ; ')],
    ]),
    docHeading('2. Modèle de contextualisation (2 points)'),
    docBody(`« ${novel.fiche.contextualisationTemplate} »`, {italic: true}),
    docHeading('3. Résumés structurés et repères stylistiques'),
  ];

  for (const ch of novel.chapters) {
    children.push(docSubHeading(`${ch.indexLabel} — ${ch.title} (${ch.sectionLabel})`));
    children.push(docBody(`Situation en amont : ${ch.situationEnAmont}`, {italic: true, color: MUTED_HEX, size: 18}));
    for (const p of ch.summaryParagraphs) children.push(docBody(p));
    children.push(docBody('À retenir pour le Régional :', {color: INDIGO_HEX, size: 19}));
    for (const pt of ch.aRetenir) children.push(docBullet(pt));
    children.push(
      docBody(
        `Registre : ${ch.stylistique.registre} · Champ lexical : ${ch.stylistique.champLexical} · Figures : ${ch.stylistique.figures.join(', ')}`,
        {color: MUTED_HEX, size: 18}
      )
    );
  }

  children.push(docHeading('4. Profils des personnages & schéma actantiel'));
  for (const c of novel.characters) {
    children.push(docSubHeading(`${c.name} — ${c.role}`));
    children.push(docBody(`${c.actantialRole} · Traits : ${c.traits.join(', ')}`, {color: MUTED_HEX, size: 18}));
    children.push(docBody(c.bio));
    children.push(docBullet(`Scène clé : ${c.keyMoment}`));
    children.push(docBullet(`Conseil d’examen : ${c.examNote}`));
  }

  children.push(docHeading('5. Citations clés à mémoriser'));
  for (const q of novel.quotes) {
    children.push(docBody(q.text, {italic: true, size: 22}));
    children.push(docBody(`${q.source} — ${q.stylisticNote}. ${q.examUse}`, {color: MUTED_HEX, size: 18}));
  }

  children.push(docHeading('6. Sujets de Production écrite (10 points)'));
  novel.productionTopics.forEach((t, idx) => {
    children.push(docSubHeading(`Sujet ${idx + 1} · ${t.planType}`));
    children.push(docBody(t.subject));
    for (const step of t.outline) children.push(docBullet(step));
    children.push(docBody(`Piste : ${t.usefulArguments}`, {color: MUTED_HEX, size: 18}));
  });

  const doc = new Document({sections: [{children}]});
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `bibliobac-${slugify(novel.title)}.docx`);
}

export async function exportChapterWord(novel: Novel, chapter: ChapterItem) {
  const children: Array<Paragraph | Table> = [
    ...docBanner(`${chapter.indexLabel} : ${chapter.title}`, `${novel.title} · ${novel.author} (${novel.year})`),
    docHeading('Situation en amont (Contextualisation)'),
    docBody(chapter.situationEnAmont, {italic: true}),
    docHeading('Résumé complet'),
    ...chapter.summaryParagraphs.map((p) => docBody(p)),
    docHeading('À retenir pour le Régional'),
    ...chapter.aRetenir.map((pt) => docBullet(pt)),
    docHeading('Repères stylistiques & linguistiques'),
    docKeyValueTable([
      ['Registre dominant', chapter.stylistique.registre],
      ['Champ lexical', chapter.stylistique.champLexical],
      ['Figures de style', chapter.stylistique.figures.join(' ; ')],
    ]),
  ];

  const doc = new Document({sections: [{children}]});
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `bibliobac-${slugify(novel.shortTitle)}-${slugify(chapter.indexLabel)}.docx`);
}

export async function exportProgressWord(progress: StudentProgress, streak: number) {
  const totalRead =
    progress.readChapters['boite-merveilles'].length +
    progress.readChapters.antigone.length +
    progress.readChapters['dernier-jour'].length;
  const globalPct = Math.round((totalRead / Math.max(1, TOTAL_CHAPTERS)) * 100);

  const rows: Array<[string, string]> = NOVELS.map((n) => {
    const read = progress.readChapters[n.id].length;
    const listened = progress.listenedAudio[n.id].length;
    const best = progress.bestScores[n.id];
    return [
      n.title,
      `${read}/${n.chapters.length} lus · ${listened} audio · Meilleur quiz : ${typeof best === 'number' ? `${best} %` : '—'}`,
    ];
  });

  const children: Array<Paragraph | Table> = [
    ...docBanner(
      'Bilan personnel de progression',
      `1ère Bac Maroc · Avancement : ${globalPct} % · Série : ${streak} jour(s)`
    ),
    docHeading('Maîtrise par œuvre'),
    docKeyValueTable(rows),
    docHeading('Historique récent des quiz'),
    ...(progress.quizAttempts.length === 0
      ? [docBody('Aucun quiz terminé pour le moment.', {color: MUTED_HEX})]
      : progress.quizAttempts.slice(0, 15).map((a) => {
          const dateStr = new Date(a.dateIso).toLocaleDateString('fr-FR');
          const label = a.novelId === 'mixed' ? 'Simulation mixte' : NOVEL_MAP[a.novelId].title;
          const pct = Math.round((a.score / Math.max(1, a.total)) * 100);
          return docBullet(`${dateStr} — ${label} (${a.category}) : ${a.score}/${a.total} (${pct} %)`);
        })),
  ];

  const doc = new Document({sections: [{children}]});
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, 'bibliobac-bilan-progression.docx');
}

// ---------- PRODUCTION ÉCRITE EXPORTS ----------

export function exportWritingGuidePDF(plan?: WritingFormatGuide) {
  const plans = plan ? [plan] : WRITING_PLANS;
  const title = plan ? plan.shortTitle : 'Guide Production Ecrite (10 pts)';
  const subtitle = plan
    ? `${plan.title}  |  Cadre Referentiel 1ere Bac Maroc`
    : 'Plans detailles : Dissertation, Texte argumentatif, Plaidoyer & bareme officiel';
  const cur = createPDFCursor(title, subtitle);

  cur.addSectionTitle('1. Bareme officiel de l\'Examen Regional (10 points)');
  cur.addParagraph('Discours (5 pts) : Conformite (2 pts), Coherence (2 pts), Structure (1 pt).', {size: 9.2});
  cur.addParagraph('Langue (5 pts) : Syntaxe (2 pts), Vocabulaire (1 pt), Orthographe (1 pt), Ponctuation (1 pt).', {size: 9.2});
  for (const r of OFFICIAL_RUBRIC) {
    cur.addBullet(`${r.label} (${r.points} pt${r.points > 1 ? 's' : ''}) - ${r.summary}`);
  }

  let sectionIdx = 2;
  for (const p of plans) {
    cur.addSectionTitle(`${sectionIdx}. ${p.title}`);
    cur.addParagraph(p.goal);
    cur.addKeyValue('Registre / Ton', p.toneAndRegister);
    cur.addKeyValue('Longueur conseillee', p.recommendedLength);
    cur.addParagraph('Regles cles de reussite :', {size: 9.2});
    for (const rule of p.keySuccessRules) cur.addBullet(rule);

    for (const variant of p.variants) {
      cur.addSubTitle(`Variante : ${variant.label}`);
      cur.addParagraph(`Quand l'utiliser : ${variant.whenToUse}`, {muted: true, size: 8.8});
      for (const st of variant.steps) {
        cur.addParagraph(`${st.phase} (${st.durationHint}) - ${st.objective}`, {size: 9.3});
        for (const el of st.elements) cur.addBullet(el);
        if (st.modelStarters.length > 0) {
          cur.addParagraph(`Amorces : ${st.modelStarters.join(' | ')}`, {italic: true, muted: true, size: 8.6});
        }
      }
      cur.addParagraph(`Exemple d'application (${NOVEL_MAP[variant.workedExample.novelId].shortTitle}) : ${variant.workedExample.subject}`, {size: 9});
      for (const o of variant.workedExample.outlineSummary) cur.addBullet(o);
    }

    if (p.comparisonRows && p.comparisonHeaders) {
      cur.addSubTitle(`Comparaison : ${p.comparisonHeaders[0]} vs ${p.comparisonHeaders[1]}`);
      for (const row of p.comparisonRows) {
        cur.addBullet(`${row.criterion} : ${row.left} / ${row.right}`);
      }
    }
    sectionIdx += 1;
  }

  if (!plan) {
    cur.addSectionTitle(`${sectionIdx}. Connecteurs logiques & verbes d'opinion`);
    for (const g of CONNECTORS_BANK) {
      cur.addKeyValue(g.category, g.items.join(', '));
    }
    for (const v of OPINION_VERBS) {
      cur.addKeyValue(v.tone, v.verbs.join(', '));
    }
    sectionIdx += 1;

    cur.addSectionTitle(`${sectionIdx}. Sujets types avec plans detailles`);
    for (const t of SAMPLE_TOPICS_BY_TYPE) {
      cur.addSubTitle(`[${t.planLabel}] ${NOVEL_MAP[t.novelId].shortTitle}`);
      cur.addParagraph(t.subject, {size: 9.2});
      cur.addParagraph(`Introduction : ${t.introduction}`, {italic: true, muted: true, size: 8.7});
      for (const bp of t.bodyParts) {
        cur.addBullet(`${bp.heading} : ${bp.arguments.join(' ')} (${bp.novelExample})`);
      }
      cur.addParagraph(`Conclusion : ${t.conclusion}`, {muted: true, size: 8.7});
    }
  }

  const filename = plan
    ? `bibliobac-plan-${slugify(plan.shortTitle)}.pdf`
    : 'bibliobac-guide-production-ecrite.pdf';
  cur.finalize(filename);
}

export async function exportWritingGuideWord(plan?: WritingFormatGuide) {
  const plans = plan ? [plan] : WRITING_PLANS;
  const title = plan ? `Plan détaillé : ${plan.shortTitle}` : 'Guide Production Écrite (10 pts)';
  const subtitle = plan
    ? `${plan.title} · Cadre Référentiel 1ère Bac Maroc`
    : 'Dissertation, Texte argumentatif, Plaidoyer & Barème officiel';

  const children: Array<Paragraph | Table> = [
    ...docBanner(title, subtitle),
    docHeading('1. Grille officielle de notation (10 points)'),
    docKeyValueTable(
      OFFICIAL_RUBRIC.map((r) => [
        `${r.domain === 'discours' ? 'Discours' : 'Langue'} · ${r.points} pt${r.points > 1 ? 's' : ''}`,
        `${r.label} — ${r.summary}`,
      ])
    ),
  ];

  let sectionIdx = 2;
  for (const p of plans) {
    children.push(docHeading(`${sectionIdx}. ${p.title}`));
    children.push(docBody(p.goal));
    children.push(
      docKeyValueTable([
        ['Objectif officiel', p.officialWeightNote],
        ['Ton et registre', p.toneAndRegister],
        ['Longueur conseillée', p.recommendedLength],
      ])
    );
    children.push(docBody('Règles clés de réussite :', {color: INDIGO_HEX, size: 19}));
    for (const rule of p.keySuccessRules) children.push(docBullet(rule));

    for (const variant of p.variants) {
      children.push(docSubHeading(`Variante : ${variant.label}`));
      children.push(docBody(`Quand l’utiliser : ${variant.whenToUse}`, {italic: true, color: MUTED_HEX, size: 18}));
      for (const st of variant.steps) {
        children.push(docBody(`${st.phase} (${st.durationHint}) — ${st.objective}`, {color: INDIGO_HEX, size: 19}));
        for (const el of st.elements) children.push(docBullet(el));
        if (st.modelStarters.length > 0) {
          children.push(docBody(`Amorces : ${st.modelStarters.join(' | ')}`, {italic: true, color: MUTED_HEX, size: 18}));
        }
        if (st.literaryTip) {
          children.push(docBody(`Repère œuvre : ${st.literaryTip}`, {color: TERRACOTTA_HEX, size: 18}));
        }
      }
      children.push(
        docBody(
          `Exemple d’application (${NOVEL_MAP[variant.workedExample.novelId].title}) : ${variant.workedExample.subject}`,
          {color: INDIGO_HEX, size: 19}
        )
      );
      for (const o of variant.workedExample.outlineSummary) children.push(docBullet(o));
    }

    if (p.comparisonRows && p.comparisonHeaders) {
      children.push(docSubHeading(`${p.comparisonHeaders[0]} vs ${p.comparisonHeaders[1]}`));
      children.push(
        docKeyValueTable(
          p.comparisonRows.map((row) => [row.criterion, `${row.left}  |  ${row.right}`])
        )
      );
    }
    sectionIdx += 1;
  }

  if (!plan) {
    children.push(docHeading(`${sectionIdx}. Connecteurs logiques & verbes d’opinion`));
    children.push(docKeyValueTable(CONNECTORS_BANK.map((g) => [g.category, g.items.join(', ')])));
    children.push(docKeyValueTable(OPINION_VERBS.map((v) => [v.tone, v.verbs.join(', ')])));
    sectionIdx += 1;

    children.push(docHeading(`${sectionIdx}. Sujets types avec plans détaillés`));
    for (const t of SAMPLE_TOPICS_BY_TYPE) {
      children.push(docSubHeading(`${t.planLabel} · ${NOVEL_MAP[t.novelId].shortTitle}`));
      children.push(docBody(t.subject));
      children.push(docBody(`Introduction : ${t.introduction}`, {italic: true, color: MUTED_HEX, size: 18}));
      for (const bp of t.bodyParts) {
        children.push(docBullet(`${bp.heading} : ${bp.arguments.join(' ')} (${bp.novelExample})`));
      }
      children.push(docBody(`Conclusion : ${t.conclusion}`, {color: MUTED_HEX, size: 18}));
    }
  }

  const doc = new Document({sections: [{children}]});
  const blob = await Packer.toBlob(doc);
  const filename = plan
    ? `bibliobac-plan-${slugify(plan.shortTitle)}.docx`
    : 'bibliobac-guide-production-ecrite.docx';
  triggerDownload(blob, filename);
}

// ---------- EXAMENS RÉGIONAUX EXPORTS ----------

export function exportExamPaperPDF(exam: ExamPaper, includeCorrection = true) {
  const modeLabel = includeCorrection ? 'Sujet + Corrige officiel' : 'Sujet vierge';
  const cur = createPDFCursor(
    `${exam.code} - Examen Regional`,
    `${NOVEL_MAP[exam.novelId].title}  |  Duree : 2 h  |  Note : /20  |  ${modeLabel}`
  );

  cur.addSectionTitle(`Texte support : ${exam.passageHeading}`);
  cur.addParagraph(exam.passageNote, {italic: true, muted: true, size: 8.6});
  for (const p of exam.passageParagraphs) cur.addParagraph(p, {size: 9.6});
  cur.addParagraph(exam.passageSource, {italic: true, muted: true, size: 8.4});

  cur.addSectionTitle('I. Etude de texte (10 points)');
  for (const q of exam.questions) {
    cur.addSubTitle(`Q${q.number} (${q.points} pt) - ${q.competency}`);
    cur.addParagraph(q.prompt, {size: 9.4});
    if (q.type === 'table' && q.tableFields) {
      cur.addParagraph(
        `Champs a completer : ${q.tableFields.map((f) => f.label).join(' | ')}`,
        {muted: true, size: 8.8}
      );
    } else if (q.options) {
      q.options.forEach((opt, idx) => {
        cur.addBullet(`${String.fromCharCode(65 + idx)}. ${opt}`);
      });
    }
    if (includeCorrection) {
      cur.addParagraph(`Element de reponse : ${q.modelAnswer}`, {italic: true, size: 8.9});
      if (q.tip) cur.addParagraph(`Conseil : ${q.tip}`, {muted: true, size: 8.4});
    }
  }

  cur.addSectionTitle(`II. Production ecrite (10 points) - ${exam.writing.formatLabel}`);
  cur.addParagraph(exam.writing.subject, {size: 9.6});
  cur.addParagraph('Consignes :', {size: 9});
  for (const note of exam.writing.instructionNotes) cur.addBullet(note);
  cur.addParagraph(
    'Bareme officiel : Discours (5 pts : conformite 2, coherence 2, structure 1) | Langue (5 pts : syntaxe 2, vocabulaire 1, orthographe 1, ponctuation 1).',
    {muted: true, size: 8.6}
  );

  if (includeCorrection) {
    cur.addSectionTitle('Corrige indicatif - Production ecrite');
    cur.addParagraph(`Introduction : ${exam.writing.modelPlan.introduction}`, {italic: true, size: 9});
    for (const ax of exam.writing.modelPlan.axes) {
      cur.addSubTitle(ax.heading);
      for (const pt of ax.points) cur.addBullet(pt);
    }
    cur.addParagraph(`Conclusion : ${exam.writing.modelPlan.conclusion}`, {size: 9});
    cur.addParagraph(`Amorce redigee : "${exam.writing.modelDraftExcerpt}"`, {italic: true, muted: true, size: 8.8});
  }

  const suffix = includeCorrection ? 'corrige' : 'sujet';
  cur.finalize(`bibliobac-${slugify(exam.id)}-${suffix}.pdf`);
}

export async function exportExamPaperWord(exam: ExamPaper, includeCorrection = true) {
  const modeLabel = includeCorrection ? 'Sujet + Corrigé officiel' : 'Sujet vierge';
  const children: Array<Paragraph | Table> = [
    ...docBanner(
      `${exam.code} — Examen Régional (2 h · /20)`,
      `${NOVEL_MAP[exam.novelId].title} · ${modeLabel}`
    ),
    docHeading(`Texte support : ${exam.passageHeading}`),
    docBody(exam.passageNote, {italic: true, color: MUTED_HEX, size: 18}),
    ...exam.passageParagraphs.map((p) => docBody(p)),
    docBody(exam.passageSource, {italic: true, color: MUTED_HEX, size: 18}),
    docHeading('I. Étude de texte (10 points)'),
  ];

  for (const q of exam.questions) {
    children.push(docSubHeading(`Q${q.number} (${q.points} pt) — ${q.competency}`));
    children.push(docBody(q.prompt));
    if (q.type === 'table' && q.tableFields) {
      children.push(
        docKeyValueTable(
          q.tableFields.map((f) => [f.label, includeCorrection ? f.expected : '....................................'])
        )
      );
    } else if (q.options) {
      q.options.forEach((opt, idx) => {
        children.push(docBullet(`${String.fromCharCode(65 + idx)}. ${opt}`));
      });
    }
    if (includeCorrection) {
      children.push(docBody(`Élément de réponse : ${q.modelAnswer}`, {italic: true, color: INDIGO_HEX, size: 19}));
      if (q.tip) children.push(docBody(`Conseil : ${q.tip}`, {color: MUTED_HEX, size: 18}));
    }
  }

  children.push(docHeading(`II. Production écrite (10 points) — ${exam.writing.formatLabel}`));
  children.push(docBody(exam.writing.subject));
  for (const note of exam.writing.instructionNotes) children.push(docBullet(note));
  children.push(
    docBody(
      'Barème officiel : Discours (5 pts : conformité 2, cohérence 2, structure 1) · Langue (5 pts : syntaxe 2, vocabulaire 1, orthographe 1, ponctuation 1).',
      {color: MUTED_HEX, size: 18}
    )
  );

  if (includeCorrection) {
    children.push(docHeading('Corrigé indicatif — Production écrite'));
    children.push(docBody(`Introduction : ${exam.writing.modelPlan.introduction}`, {italic: true}));
    for (const ax of exam.writing.modelPlan.axes) {
      children.push(docSubHeading(ax.heading));
      for (const pt of ax.points) children.push(docBullet(pt));
    }
    children.push(docBody(`Conclusion : ${exam.writing.modelPlan.conclusion}`));
    children.push(docBody(`Amorce rédigée : « ${exam.writing.modelDraftExcerpt} »`, {italic: true, color: MUTED_HEX, size: 18}));
  }

  const doc = new Document({sections: [{children}]});
  const blob = await Packer.toBlob(doc);
  const suffix = includeCorrection ? 'corrige' : 'sujet';
  triggerDownload(blob, `bibliobac-${slugify(exam.id)}-${suffix}.docx`);
}
