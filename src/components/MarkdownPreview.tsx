import { memo, useMemo } from "react";
import { stripCourseBoilerplate } from "@/utils/parseTheoryContent";

export const MarkdownPreview = memo(function MarkdownPreview({ content }: { content: string }) {
  const lines = useMemo(() => stripCourseBoilerplate(content).split("\n"), [content]);

  return (
    <div className="space-y-2 text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-2" />;
        if (trimmed.startsWith("# ")) {
          return (
            <h4 key={index} className="text-[15px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {trimmed.slice(2)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h5 key={index} className="text-[13.5px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {trimmed.slice(3)}
            </h5>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={index} className="flex gap-2 pl-1">
              <span style={{ color: "var(--accent)" }}>•</span>
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }
        return <p key={index}>{trimmed}</p>;
      })}
    </div>
  );
});
