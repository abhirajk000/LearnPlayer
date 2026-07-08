import { memo, useMemo, type ReactNode } from "react";

const INLINE_CODE = /(`[^`]+`)/g;
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function renderLinks(text: string, keyPrefix: string) {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let linkIndex = 0;

  const regex = new RegExp(LINK.source, "g");
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <a
        key={`${keyPrefix}-link-${linkIndex++}`}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="theory-link"
      >
        {match[1]}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length ? parts : text;
}

function renderSegment(segment: string, keyPrefix: string) {
  if (segment.startsWith("`") && segment.endsWith("`")) {
    return (
      <code key={keyPrefix} className="theory-inline-code">
        {segment.slice(1, -1)}
      </code>
    );
  }
  return <span key={keyPrefix}>{renderLinks(segment, keyPrefix)}</span>;
}

export const TheoryRichText = memo(function TheoryRichText({ text }: { text: string }) {
  const nodes = useMemo(() => {
    const segments = text.split(INLINE_CODE);
    return segments.map((segment, index) => renderSegment(segment, `seg-${index}`));
  }, [text]);

  return <>{nodes}</>;
});
