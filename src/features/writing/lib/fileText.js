// Text out of a file the student uploads on "Check an essay", without extra libraries:
//   .txt  → read as is
//   .docx → unzipped in the browser (DecompressionStream) and the paragraphs of word/document.xml read
// PDFs and photos are read by the AI on the server instead (api.writing.readPhoto).

/** The bytes of one file inside a .zip (null when it is not there). */
async function unzipEntry(buf, name) {
  const view = new DataView(buf);
  // End of central directory: signature 0x06054b50, within the last 64 KB.
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('not a zip');
  const count = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  for (let i = 0; i < count; i += 1) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true);
    const size = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const local = view.getUint32(p + 42, true);
    const entry = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    if (entry === name) {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = new Uint8Array(buf, start, size);
      if (method === 0) return data;
      if (method !== 8) throw new Error('unknown compression');
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

/** Plain text of a Word document: one line per paragraph, blank line between paragraphs. */
export function docxXmlToText(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const paras = [...doc.getElementsByTagNameNS(W, 'p')];
  const lines = paras.map((p) => {
    let line = '';
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.namespaceURI === W && c.localName === 't') line += c.textContent;
        else if (c.namespaceURI === W && c.localName === 'tab') line += ' ';
        else if (c.namespaceURI === W && (c.localName === 'br' || c.localName === 'cr')) line += '\n';
        else if (c.nodeType === 1) walk(c);
      }
    };
    walk(p);
    return line.trim();
  });
  // If the writer used empty lines between paragraphs, keep exactly their layout (so "Yours sincerely," and
  // the name stay together); otherwise every Word paragraph is a paragraph.
  const usesBlankLines = lines.some((l, i) => !l && i > 0 && i < lines.length - 1);
  return (usesBlankLines ? lines.join('\n') : lines.filter(Boolean).join('\n\n')).replace(/\n{3,}/g, '\n\n').trim();
}

/** 'docx' | 'txt' | 'pdf' | 'image' | null */
export function fileKind(file) {
  const n = (file.name || '').toLowerCase();
  if (n.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
  if (n.endsWith('.txt') || file.type === 'text/plain') return 'txt';
  if (n.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf';
  if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/.test(n)) return 'image';
  if (n.endsWith('.doc')) return 'doc';
  return null;
}

/** Text of a .txt or .docx file. */
export async function readTextFile(file) {
  const kind = fileKind(file);
  if (kind === 'txt') return (await file.text()).replace(/\r\n/g, '\n').trim();
  if (kind === 'docx') {
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot open Word files. Copy the text and paste it instead.');
    const bytes = await unzipEntry(await file.arrayBuffer(), 'word/document.xml').catch(() => null);
    if (!bytes) throw new Error('This Word file could not be opened. Save it again as .docx, or copy and paste the text.');
    return docxXmlToText(new TextDecoder().decode(bytes));
  }
  throw new Error('unsupported');
}

/** A PDF as base64 for the AI reader (max ~4 MB). */
export async function pdfForUpload(file) {
  if (file.size > 4 * 1024 * 1024) throw new Error('This PDF is too big (max 4 MB). Try a photo of the page instead.');
  const buf = new Uint8Array(await file.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { mime: 'application/pdf', data: btoa(bin) };
}
