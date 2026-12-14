import type { ReactNode } from 'react';
import { InteractiveText } from '../vocab/InteractiveText';

export interface MarkdownViewProps {
  content: string;
  className?: string;
  interactiveWords?: boolean;
}

const INLINE_TOKEN_SOURCE =
  '(`[^`\\n]+`|\\*\\*[^*\\n]+?\\*\\*|__[^_\\n]+?__|\\*(?!\\*|\\s)(?:\\*\\*[^*\\n]+?\\*\\*|[^*\\n])+?(?<!\\s)\\*(?!\\*)|→)';

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/__([^_\n]+?)__/g, '$1')
    .replace(/\*(?!\*|\s)((?:\*\*[^*\n]+?\*\*|[^*\n])+?)(?<!\s)\*(?!\*)/g, '$1')
    .trim();
}

function renderTextSegment(
  segment: string,
  key: string,
  interactiveWords: boolean,
  sourceSentence: string,
): ReactNode {
  if (!interactiveWords || !segment) {
    return segment;
  }
  return (
    <InteractiveText
      key={key}
      text={segment}
      sourceSentence={sourceSentence}
    />
  );
}

function renderInline(
  text: string,
  keyPrefix: string,
  depth = 0,
  interactiveWords = false,
  sourceSentence?: string,
): ReactNode[] {
  const fullLine = sourceSentence ?? stripInlineMarkdown(text);
  if (depth > 4) {
    return [renderTextSegment(text, `${keyPrefix}-max`, interactiveWords, fullLine)];
  }
  const nodes: ReactNode[] = [];
  const tokenRe = new RegExp(INLINE_TOKEN_SOURCE, 'g');
  let lastIndex = 0;
  let tokenIdx = 0;

  let match = tokenRe.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        renderTextSegment(
          text.slice(lastIndex, match.index),
          `${keyPrefix}-seg-${tokenIdx++}`,
          interactiveWords,
          fullLine,
        ),
      );
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code
          key={key}
          className="rounded-[6px] bg-paper-recessed border border-hairline-subtle px-1.5 py-0.5 font-ipa text-[0.875em] text-ink-primary"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**') && token.length >= 4) ||
      (token.startsWith('__') && token.endsWith('__') && token.length >= 4)
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink-primary">
          {renderInline(
            token.slice(2, -2),
            `${key}-b`,
            depth + 1,
            interactiveWords,
            fullLine,
          )}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length >= 3) {
      nodes.push(
        <em
          key={key}
          className="not-italic font-medium underline decoration-[var(--pine-tint-border)] underline-offset-4 text-ink-primary"
        >
          {renderInline(
            token.slice(1, -1),
            `${key}-i`,
            depth + 1,
            interactiveWords,
            fullLine,
          )}
        </em>
      );
    } else if (token === '→') {
      nodes.push(
        <span key={key} className="mx-0.5 font-medium text-pine-ink" aria-hidden="true">
          →
        </span>
      );
    } else {
      nodes.push(renderTextSegment(token, key, interactiveWords, fullLine));
    }

    lastIndex = match.index + token.length;
    match = tokenRe.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(
      renderTextSegment(
        text.slice(lastIndex),
        `${keyPrefix}-tail`,
        interactiveWords,
        fullLine,
      ),
    );
  }

  return nodes;
}

const HEADING_RE = /^(#{1,4})\s+(.+)$/;
const UL_ITEM_RE = /^\s*[-*•]\s+(.+)$/;
const OL_ITEM_RE = /^\s*(\d+)[.)]\s+(.+)$/;
const HR_RE = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;
const BLOCKQUOTE_RE = /^\s*>\s?(.*)$/;
const FENCE_RE = /^\s*```/;

export function MarkdownView({
  content,
  className = '',
  interactiveWords = false,
}: MarkdownViewProps) {
  const normalized = content.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return null;

  const lines = normalized.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (FENCE_RE.test(line)) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !FENCE_RE.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <pre
          key={`code-${blocks.length}`}
          className="overflow-x-auto rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-default px-4 py-3 font-ipa text-sm leading-relaxed text-ink-primary"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(line)) {
      blocks.push(
        <hr
          key={`hr-${blocks.length}`}
          className="border-0 border-t border-hairline-subtle my-2"
        />
      );
      i += 1;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/\s+#+\s*$/, '').trim();
      const key = `h-${blocks.length}`;
      if (level <= 2) {
        blocks.push(
          <h3
            key={key}
            className="pt-2 first:pt-0 text-base font-semibold leading-snug text-ink-primary"
          >
            {renderInline(headingText, key)}
          </h3>
        );
      } else {
        blocks.push(
          <h4
            key={key}
            className="pt-1.5 first:pt-0 text-sm font-semibold leading-snug text-pine-ink"
          >
            {renderInline(headingText, key)}
          </h4>
        );
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (BLOCKQUOTE_RE.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && BLOCKQUOTE_RE.test(lines[i])) {
        const m = BLOCKQUOTE_RE.exec(lines[i]);
        quoteLines.push(m ? m[1] : '');
        i += 1;
      }
      const key = `bq-${blocks.length}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l-2 border-pine-tint-border pl-3.5 py-1 text-sm leading-relaxed text-ink-secondary space-y-1"
        >
          {quoteLines.map((qLine, idx) =>
            qLine.trim() ? (
              <p key={`${key}-${idx}`}>
                {renderInline(qLine.trim(), `${key}-${idx}`, 0, interactiveWords)}
              </p>
            ) : null
          )}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (UL_ITEM_RE.test(line)) {
      const items: string[] = [];
      while (i < lines.length && UL_ITEM_RE.test(lines[i])) {
        const m = UL_ITEM_RE.exec(lines[i]);
        if (m) items.push(m[1].trim());
        i += 1;
      }
      const key = `ul-${blocks.length}`;
      blocks.push(
        <ul
          key={key}
          className="list-disc pl-5 space-y-1.5 text-base leading-relaxed text-ink-primary marker:text-ink-tertiary"
        >
          {items.map((itemText, idx) => (
            <li key={`${key}-${idx}`} className="text-pretty">
              {renderInline(itemText, `${key}-${idx}`, 0, interactiveWords)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (OL_ITEM_RE.test(line)) {
      const items: string[] = [];
      let startNum = 1;
      const firstMatch = OL_ITEM_RE.exec(line);
      if (firstMatch) startNum = Number(firstMatch[1]) || 1;
      while (i < lines.length && OL_ITEM_RE.test(lines[i])) {
        const m = OL_ITEM_RE.exec(lines[i]);
        if (m) items.push(m[2].trim());
        i += 1;
      }
      const key = `ol-${blocks.length}`;
      blocks.push(
        <ol
          key={key}
          start={startNum !== 1 ? startNum : undefined}
          className="list-decimal pl-5 space-y-1.5 text-base leading-relaxed text-ink-primary marker:text-ink-tertiary marker:font-medium tabular-nums-data"
        >
          {items.map((itemText, idx) => (
            <li key={`${key}-${idx}`} className="text-pretty">
              {renderInline(itemText, `${key}-${idx}`, 0, interactiveWords)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !HEADING_RE.test(lines[i].trim()) &&
      !UL_ITEM_RE.test(lines[i]) &&
      !OL_ITEM_RE.test(lines[i]) &&
      !HR_RE.test(lines[i]) &&
      !BLOCKQUOTE_RE.test(lines[i]) &&
      !FENCE_RE.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    const key = `p-${blocks.length}`;
    blocks.push(
      <p key={key} className="type-body text-ink-primary max-w-[68ch]">
          {paraLines.map((pLine, idx) => (
            <span key={`${key}-${idx}`}>
              {idx > 0 && <br />}
              {renderInline(pLine, `${key}-${idx}`, 0, interactiveWords)}
            </span>
          ))}
      </p>
    );
  }

  return (
    <div className={['space-y-2.5 text-ink-primary', className].filter(Boolean).join(' ')}>
      {blocks}
    </div>
  );
}
