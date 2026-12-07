// Splits plain text from Sanity into paragraphs. A blank line starts a new one.
// If the editor pasted one very long block, break it into groups of about three
// sentences so it stays readable.
export const toParagraphs = (text) => {
  const blocks = (text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (blocks.length !== 1 || blocks[0].length < 500) return blocks;
  const sentences = blocks[0].split(/(?<=[.!?”"])\s+(?=[A-Z“"(])/);
  const out = [];
  for (let i = 0; i < sentences.length; i += 3) {
    out.push(sentences.slice(i, i + 3).join(' '));
  }
  return out;
};
