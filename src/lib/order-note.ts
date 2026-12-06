import iconUrl from '@/assets/icon.png';
import wordmarkUrl from '@/assets/brand-name.png';

export type OrderNote = {
  reference: string;
  title: string;
  fields: [string, string][];
  disclaimer: string;
  locale?: 'pt' | 'en';
};

type RGB = [number, number, number];
type Palette = { primary: RGB; secondary: RGB; ink: RGB; muted: RGB; border: RGB; surface: RGB; paper: RGB };
type PDF = import('jspdf').jsPDF;

const PAGE_MARGIN = 16;
const FOOTER_LIMIT = 278;

export function orderNoteText(note: OrderNote): string {
  return [`${note.title} · AfriGlobal`, note.reference, ...note.fields.map(([key, value]) => `${key}: ${value}`), note.disclaimer].join('\n');
}

function readDocumentColor(name: string): RGB {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--document-${name}`).trim();
  const match = raw.match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!match) throw new Error(`Missing document design token: ${name}`);
  const hue = Number(match[1]);
  const saturation = Number(match[2]) / 100;
  const lightness = Number(match[3]) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const secondary = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const offset = lightness - chroma / 2;
  const sector = Math.floor(hue / 60) % 6;
  const colors: [number, number, number][] = [
    [chroma, secondary, 0], [secondary, chroma, 0], [0, chroma, secondary],
    [0, secondary, chroma], [secondary, 0, chroma], [chroma, 0, secondary],
  ];
  return colors[sector].map(channel => Math.round((channel + offset) * 255)) as RGB;
}

function getPalette(): Palette {
  return {
    primary: readDocumentColor('primary'),
    secondary: readDocumentColor('secondary'),
    ink: readDocumentColor('ink'),
    muted: readDocumentColor('muted'),
    border: readDocumentColor('border'),
    surface: readDocumentColor('surface'),
    paper: readDocumentColor('paper'),
  };
}

function safeText(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(/[→⇒]/g, ' to ').replace(/\u00a0/g, ' ').trim();
}

function fieldKey(label: string): string {
  return label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function wrapped(pdf: PDF, value: string, width: number, fontSize: number, style: 'normal' | 'bold' = 'normal'): string[] {
  pdf.setFont('helvetica', style);
  pdf.setFontSize(fontSize);
  const result = pdf.splitTextToSize(safeText(value) || '—', width);
  return Array.isArray(result) ? result : [result];
}

function text(pdf: PDF, value: string, x: number, y: number, color: RGB, size: number, style: 'normal' | 'bold' = 'normal') {
  pdf.setFont('helvetica', style);
  pdf.setFontSize(size);
  pdf.setTextColor(...color);
  pdf.text(safeText(value), x, y);
}

function normalizedField(label: string): string {
  return fieldKey(label).replace(/[()]/g, ' ');
}

function findField(fields: [string, string][], pattern: RegExp): [string, string] | undefined {
  return fields.find(([label]) => pattern.test(normalizedField(label)));
}

async function imageData(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function safeFilename(reference: string): string {
  const slug = reference.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42);
  return `AfriGlobal-${slug || 'pedido'}.pdf`;
}

export async function orderNotePdf(note: OrderNote): Promise<File> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const palette = getPalette();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  const isEnglish = note.locale === 'en';
  const labels = isEnglish
    ? { reference: 'REFERENCE', issued: 'ISSUED', route: 'ROUTE', details: 'ORDER DETAILS', amounts: 'AMOUNTS', notice: 'IMPORTANT NOTE', continued: 'CONTINUED', footer: 'Order summary · Not proof of payment' }
    : { reference: 'REFERÊNCIA', issued: 'EMITIDO EM', route: 'PERCURSO', details: 'DETALHES DO PEDIDO', amounts: 'VALORES', notice: 'NOTA IMPORTANTE', continued: 'CONTINUAÇÃO', footer: 'Resumo do pedido · Não é comprovativo de pagamento' };
  const icon = await imageData(iconUrl);
  const wordmark = await imageData(wordmarkUrl);
  const dateField = findField(note.fields, /data de emissao|issued date|date issued/);
  const originField = findField(note.fields, /^(origem|origin|from)$/);
  const destinationField = findField(note.fields, /^(destino|destination|to)$/);
  const routeFields = originField && destinationField ? [originField, destinationField] : [];
  const amountFields = note.fields.filter(([label]) => /\b(mzn|metical|valor|price|preco|estimativa|estimate|orcamento|budget|subtotal|frete|cost|custo)\b/.test(normalizedField(label)));
  const excluded = new Set<[string, string]>([...(dateField ? [dateField] : []), ...routeFields, ...amountFields]);
  const detailFields = note.fields.filter(field => !excluded.has(field));
  let cursor = 57;

  function drawMainHeader() {
    pdf.setFillColor(...palette.primary);
    pdf.rect(0, 0, pageWidth, 47, 'F');
    pdf.setFillColor(...palette.secondary);
    pdf.rect(0, 47, pageWidth, 1.6, 'F');
    pdf.setFillColor(...palette.paper);
    pdf.roundedRect(PAGE_MARGIN, 11, 18, 18, 2.5, 2.5, 'F');
    if (icon) pdf.addImage(icon, 'PNG', PAGE_MARGIN + 1.2, 12.2, 15.6, 15.6);
    if (wordmark) pdf.addImage(wordmark, 'PNG', PAGE_MARGIN + 22, 12, 42, 17.7);
    else text(pdf, 'AfriGlobal', PAGE_MARGIN + 22, 22, palette.paper, 18, 'bold');
    text(pdf, 'AFRIGLOBAL LDA', PAGE_MARGIN + 22, 34, palette.paper, 7.5, 'bold');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(...palette.paper);
    pdf.text(isEnglish ? 'ORDER DOCUMENT' : 'DOCUMENTO DE ENCOMENDA', pageWidth - PAGE_MARGIN, 20, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.text(isEnglish ? 'PRIVATE ORDER SUMMARY' : 'RESUMO PRIVADO DO PEDIDO', pageWidth - PAGE_MARGIN, 27, { align: 'right' });
  }

  function startContinuation() {
    pdf.addPage();
    pdf.setFillColor(...palette.primary);
    pdf.rect(0, 0, pageWidth, 20, 'F');
    pdf.setFillColor(...palette.secondary);
    pdf.rect(0, 20, pageWidth, 1.4, 'F');
    text(pdf, `${safeText(note.title)} · ${labels.continued}`, PAGE_MARGIN, 12, palette.paper, 9, 'bold');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...palette.paper);
    pdf.text(safeText(note.reference), pageWidth - PAGE_MARGIN, 12, { align: 'right' });
    cursor = 29;
  }

  function ensureSpace(height: number) {
    if (cursor + height > FOOTER_LIMIT) startContinuation();
  }

  function drawSectionHeading(title: string) {
    ensureSpace(10);
    text(pdf, title, PAGE_MARGIN, cursor + 3.5, palette.secondary, 7.5, 'bold');
    pdf.setDrawColor(...palette.border);
    pdf.setLineWidth(0.25);
    pdf.line(PAGE_MARGIN, cursor + 6, pageWidth - PAGE_MARGIN, cursor + 6);
    cursor += 8.5;
  }

  drawMainHeader();
  const titleLines = wrapped(pdf, note.title, contentWidth, 20, 'bold');
  titleLines.forEach((line, index) => text(pdf, line, PAGE_MARGIN, cursor + index * 7, palette.ink, 20, 'bold'));
  cursor += titleLines.length * 7 + 4;

  const referenceLines = wrapped(pdf, note.reference, 101, 9, 'bold');
  const dateLines = dateField ? wrapped(pdf, dateField[1], 56, 8.5) : [];
  const metaHeight = Math.max(18, 10 + Math.max(referenceLines.length * 4.2, dateLines.length * 4.2));
  pdf.setFillColor(...palette.surface);
  pdf.setDrawColor(...palette.border);
  pdf.setLineWidth(0.25);
  pdf.roundedRect(PAGE_MARGIN, cursor, contentWidth, metaHeight, 2, 2, 'FD');
  text(pdf, labels.reference, PAGE_MARGIN + 5, cursor + 5, palette.muted, 6.8, 'bold');
  referenceLines.forEach((line, index) => text(pdf, line, PAGE_MARGIN + 5, cursor + 11 + index * 4.2, palette.ink, 9, 'bold'));
  if (dateField) {
    const dateX = pageWidth - PAGE_MARGIN - 61;
    pdf.setDrawColor(...palette.border);
    pdf.line(dateX - 4, cursor + 3, dateX - 4, cursor + metaHeight - 3);
    text(pdf, labels.issued, dateX, cursor + 5, palette.muted, 6.8, 'bold');
    dateLines.forEach((line, index) => text(pdf, line, dateX, cursor + 11 + index * 4.2, palette.ink, 8.5));
  }
  cursor += metaHeight + 5;

  if (routeFields.length === 2) {
    const leftLines = wrapped(pdf, originField[1], 66, 10, 'bold');
    const rightLines = wrapped(pdf, destinationField[1], 66, 10, 'bold');
    const routeHeight = Math.max(20, 10 + Math.max(leftLines.length, rightLines.length) * 4.7);
    ensureSpace(routeHeight + 15);
    drawSectionHeading(labels.route);
    pdf.setFillColor(...palette.surface);
    pdf.setDrawColor(...palette.border);
    pdf.roundedRect(PAGE_MARGIN, cursor, contentWidth, routeHeight, 2, 2, 'FD');
    const leftX = PAGE_MARGIN + 5;
    const rightX = pageWidth - PAGE_MARGIN - 71;
    text(pdf, originField[0].toUpperCase(), leftX, cursor + 5, palette.muted, 6.8, 'bold');
    leftLines.forEach((line, index) => text(pdf, line, leftX, cursor + 11 + index * 4.7, palette.ink, 10, 'bold'));
    text(pdf, '>', pageWidth / 2, cursor + routeHeight / 2 + 1, palette.secondary, 12, 'bold');
    text(pdf, destinationField[0].toUpperCase(), rightX, cursor + 5, palette.muted, 6.8, 'bold');
    rightLines.forEach((line, index) => text(pdf, line, rightX, cursor + 11 + index * 4.7, palette.ink, 10, 'bold'));
    cursor += routeHeight + 4;
  }

  if (amountFields.length) {
    drawSectionHeading(labels.amounts);
    for (let index = 0; index < amountFields.length; index += 2) {
      const row = amountFields.slice(index, index + 2);
      const cardWidth = (contentWidth - 4) / row.length;
      const prepared = row.map(([label, value]) => ({ label, value, valueLines: wrapped(pdf, value, cardWidth - 10, 12, 'bold') }));
      const cardHeight = Math.max(18, ...prepared.map(card => 12 + card.valueLines.length * 4.5));
      ensureSpace(cardHeight + 2);
      prepared.forEach((card, cardIndex) => {
        const x = PAGE_MARGIN + cardIndex * (cardWidth + 4);
        pdf.setFillColor(...palette.surface);
        pdf.setDrawColor(...palette.border);
        pdf.roundedRect(x, cursor, cardWidth, cardHeight, 2, 2, 'FD');
        pdf.setFillColor(...palette.secondary);
        pdf.roundedRect(x, cursor, 1.4, cardHeight, 0.6, 0.6, 'F');
        text(pdf, card.label, x + 5, cursor + 5, palette.muted, 6.8, 'bold');
        card.valueLines.forEach((line, lineIndex) => text(pdf, line, x + 5, cursor + 13 + lineIndex * 4.5, palette.primary, 12, 'bold'));
      });
      cursor += cardHeight + 2;
    }
  }

  if (detailFields.length) {
    drawSectionHeading(labels.details);
    const compactWidth = (contentWidth - 4) / 2 - 10;
    const isCompact = ([label, value]: [string, string]) => wrapped(pdf, label, compactWidth, 7, 'bold').length <= 2 && wrapped(pdf, value, compactWidth, 8.5).length <= 2;
    const groups: [string, string][][] = [];
    for (let index = 0; index < detailFields.length;) {
      const current = detailFields[index];
      const next = detailFields[index + 1];
      if (next && isCompact(current) && isCompact(next)) {
        groups.push([current, next]);
        index += 2;
      } else {
        groups.push([current]);
        index += 1;
      }
    }
    for (const group of groups) {
      const columnWidth = (contentWidth - (group.length - 1) * 3) / group.length;
      const prepared = group.map(([label, value]) => ({ label, valueLines: wrapped(pdf, value, columnWidth - 10, 8.5) }));
      let valueIndex = 0;
      while (prepared.some(item => item.valueLines.length > valueIndex)) {
        const labelLines = prepared.map(item => wrapped(pdf, valueIndex === 0 ? item.label : `${item.label} (${labels.continued.toLowerCase()})`, columnWidth - 10, 6.8, 'bold'));
        const labelHeight = Math.max(...labelLines.map(lines => lines.length * 3.2));
        if (cursor + labelHeight + 13 > FOOTER_LIMIT) startContinuation();
        const availableLines = Math.max(1, Math.floor((FOOTER_LIMIT - cursor - labelHeight - 9) / 4.1));
        const chunks = prepared.map(item => item.valueLines.slice(valueIndex, valueIndex + availableLines));
        const rowLines = Math.max(...chunks.map(lines => lines.length));
        const cardHeight = Math.max(15, 5 + labelHeight + 2 + rowLines * 4.1);
        if (cursor + cardHeight > FOOTER_LIMIT) startContinuation();
        group.forEach((_, cardIndex) => {
          const x = PAGE_MARGIN + cardIndex * (columnWidth + 3);
          pdf.setFillColor(...palette.paper);
          pdf.setDrawColor(...palette.border);
          pdf.roundedRect(x, cursor, columnWidth, cardHeight, 1.5, 1.5, 'FD');
          pdf.setFillColor(cardIndex === 1 ? palette.secondary[0] : palette.primary[0], cardIndex === 1 ? palette.secondary[1] : palette.primary[1], cardIndex === 1 ? palette.secondary[2] : palette.primary[2]);
          pdf.rect(x, cursor + 2, 1, Math.max(10, cardHeight - 4), 'F');
          labelLines[cardIndex].forEach((line, lineIndex) => text(pdf, line, x + 5, cursor + 5 + lineIndex * 3.2, palette.muted, 6.8, 'bold'));
          chunks[cardIndex].forEach((line, lineIndex) => text(pdf, line, x + 5, cursor + 7 + labelHeight + lineIndex * 4.1, palette.ink, 8.5));
        });
        cursor += cardHeight + 1.5;
        valueIndex += rowLines;
        if (prepared.some(item => item.valueLines.length > valueIndex)) startContinuation();
      }
    }
  }

  const disclaimerLines = wrapped(pdf, note.disclaimer, contentWidth - 10, 7.5);
  const disclaimerHeight = Math.max(17, 8 + disclaimerLines.length * 3.5);
  ensureSpace(disclaimerHeight + 15);
  drawSectionHeading(labels.notice);
  pdf.setFillColor(...palette.surface);
  pdf.setDrawColor(...palette.border);
  pdf.roundedRect(PAGE_MARGIN, cursor, contentWidth, disclaimerHeight, 2, 2, 'FD');
  disclaimerLines.forEach((line, index) => text(pdf, line, PAGE_MARGIN + 5, cursor + 6 + index * 3.5, palette.ink, 7.2));

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor(...palette.border);
    pdf.setLineWidth(0.25);
    pdf.line(PAGE_MARGIN, pageHeight - 12, pageWidth - PAGE_MARGIN, pageHeight - 12);
    text(pdf, `AfriGlobal · ${labels.footer}`, PAGE_MARGIN, pageHeight - 7, palette.muted, 6.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(...palette.muted);
    pdf.text(`${page} / ${pageCount}`, pageWidth - PAGE_MARGIN, pageHeight - 7, { align: 'right' });
  }

  pdf.setProperties({ title: `${safeText(note.title)} · AfriGlobal`, subject: labels.footer, author: 'AfriGlobal Lda' });
  return new File([pdf.output('blob')], safeFilename(note.reference), { type: 'application/pdf' });
}