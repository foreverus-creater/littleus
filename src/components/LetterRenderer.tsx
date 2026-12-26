import React from 'react';

interface LetterRendererProps {
  text: string;
  accent?: 'champagne' | 'rose';
}

/**
 * Safely renders multi-paragraph owner-authored messages using React text nodes,
 * preserving every paragraph break and intra-paragraph line break faithfully.
 */
export const LetterRenderer: React.FC<LetterRendererProps> = ({
  text,
  accent = 'champagne',
}) => {
  // Normalize CRLF -> LF and split on blank lines while preserving exact internal newlines
  const normalized = text.replace(/\r\n/g, '\n');
  const paragraphs = normalized.split(/\n{2,}/);

  return (
    <div className="space-y-5 text-[16px] md:text-[17.5px] leading-[1.9] text-[#f5e7e2]/92 font-prose">
      {paragraphs.map((block, index) => {
        const isFirstBodyParagraph = index === 1 || (paragraphs.length === 1 && index === 0);
        const isSalutation = index === 0 && paragraphs.length > 1 && block.length < 60;
        return (
          <p
            key={index}
            className={`whitespace-pre-wrap break-words ${
              isSalutation
                ? `font-display text-2xl md:text-3xl italic tracking-wide ${
                    accent === 'rose' ? 'text-[#f4cad0]' : 'text-[#e6c79c]'
                  } pb-1`
                : ''
            } ${isFirstBodyParagraph && !isSalutation ? 'letter-drop-cap' : ''}`}
          >
            {block}
          </p>
        );
      })}
    </div>
  );
};
