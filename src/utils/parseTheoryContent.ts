const COURSE_HEADER = /^#+\s*Namaste React Course by Akshay Saini\s*$/i;

export type AnswerBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: number; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "code"; language?: string; code: string };

export type TheoryQA = {
  type: "qa";
  question: string;
  answerBlocks: AnswerBlock[];
};

export type TheorySection = {
  type: "section";
  title: string;
  blocks: AnswerBlock[];
};

export type ParsedTheory = {
  title: string | null;
  format: "qa" | "document";
  items: TheoryQA[];
  sections: TheorySection[];
};

export function stripCourseBoilerplate(content: string): string {
  return content
    .split("\n")
    .filter((line) => !COURSE_HEADER.test(line.trim()))
    .join("\n")
    .replace(/^\n+/, "")
    .trim();
}

function extractEpisodeTitle(text: string): string | null {
  const match = text.match(/^#\s+(.+)$/m);
  if (!match) return null;
  return match[1].replace(/^_+|_+$/g, "").trim();
}

function stripAnswerPrefix(text: string): string {
  return text.replace(/^A:\s*/i, "").trim();
}

export function parseAnswerBlocks(text: string): AnswerBlock[] {
  const lines = text.split("\n");
  const blocks: AnswerBlock[] = [];
  let i = 0;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const joined = paragraphBuffer.join("\n").trim();
    if (joined) blocks.push({ type: "paragraph", text: joined });
    paragraphBuffer = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      flushParagraph();
      const language = trimmed.slice(3).trim() || undefined;
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      if (i < lines.length) i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/^_+|_+$/g, "").trim();
      blocks.push({ type: "heading", level, text: headingText });
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        if (/^[-*]\s+/.test(current)) {
          items.push(current.replace(/^[-*]\s+/, ""));
          i++;
          continue;
        }
        if (!current && items.length > 0) {
          i++;
          continue;
        }
        if (
          items.length > 0 &&
          !current.startsWith("#") &&
          !current.startsWith("```") &&
          !/^[-*]\s+/.test(current) &&
          !/^\d+\.\s+/.test(current)
        ) {
          items[items.length - 1] = `${items[items.length - 1]}\n${lines[i]}`;
          i++;
          continue;
        }
        break;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    paragraphBuffer.push(line);
    i++;
  }

  flushParagraph();
  return blocks;
}

function parseQAFormat(cleaned: string): ParsedTheory {
  const title = extractEpisodeTitle(cleaned);
  const parts = cleaned.split(/^##\s+Q:\s*/im).filter((part) => part.trim());

  const items: TheoryQA[] = [];
  for (const part of parts) {
    const lines = part.split("\n");
    const question = lines[0]?.trim();
    if (!question || question.startsWith("#")) continue;

    const answerRaw = lines.slice(1).join("\n").trim();
    if (!answerRaw) continue;

    items.push({
      type: "qa",
      question,
      answerBlocks: parseAnswerBlocks(stripAnswerPrefix(answerRaw)),
    });
  }

  return { title, format: "qa", items, sections: [] };
}

function parseDocumentFormat(cleaned: string): ParsedTheory {
  const title = extractEpisodeTitle(cleaned);
  const body = cleaned.replace(/^#\s+.+$/m, "").trim();
  const sections: TheorySection[] = [];
  const parts = body.split(/^#{1,2}\s+/m).filter((part) => part.trim());

  for (const part of parts) {
    const lines = part.split("\n");
    const sectionTitle = lines[0]?.trim();
    if (!sectionTitle) continue;

    const sectionBody = lines.slice(1).join("\n").trim();
    if (!sectionBody) continue;

    sections.push({
      type: "section",
      title: sectionTitle.replace(/:$/, ""),
      blocks: parseAnswerBlocks(sectionBody),
    });
  }

  if (sections.length === 0 && body) {
    sections.push({
      type: "section",
      title: "Overview",
      blocks: parseAnswerBlocks(body),
    });
  }

  return { title, format: "document", items: [], sections };
}

export function parseTheoryMarkdown(content: string): ParsedTheory {
  const cleaned = stripCourseBoilerplate(content);
  if (!cleaned) {
    return { title: null, format: "document", items: [], sections: [] };
  }

  if (/^##\s+Q:/im.test(cleaned)) {
    return parseQAFormat(cleaned);
  }

  return parseDocumentFormat(cleaned);
}
