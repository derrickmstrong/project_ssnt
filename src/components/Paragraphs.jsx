import React from 'react';

// Renders plain text from Sanity: a blank line starts a new paragraph,
// and single line breaks are kept.
const Paragraphs = ({ text, className }) =>
  (text || '')
    .split(/\n{2,}/)
    .filter((p) => p.trim() !== '')
    .map((p, i) => (
      <p key={i} className={className} style={{ whiteSpace: 'pre-line' }}>
        {p}
      </p>
    ));

export default Paragraphs;
