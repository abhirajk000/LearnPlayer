import { memo } from "react";
import type { AnswerBlock } from "@/utils/parseTheoryContent";
import { TheoryRichText } from "@/components/TheoryRichText";

export const TheoryAnswerBody = memo(function TheoryAnswerBody({
  blocks,
}: {
  blocks: AnswerBlock[];
}) {
  return (
    <div className="theory-answer-body space-y-3">
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} className="theory-paragraph">
              <TheoryRichText text={block.text} />
            </p>
          );
        }

        if (block.type === "heading") {
          const Tag = block.level <= 3 ? "h4" : "h5";
          return (
            <Tag key={index} className="theory-subheading">
              <TheoryRichText text={block.text} />
            </Tag>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag key={index} className={block.ordered ? "theory-ol" : "theory-ul"}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <TheoryRichText text={item} />
                </li>
              ))}
            </ListTag>
          );
        }

        return (
          <div key={index} className="theory-code-wrap">
            {block.language && (
              <div className="theory-code-lang">{block.language}</div>
            )}
            <pre className="theory-code-block">
              <code>{block.code}</code>
            </pre>
          </div>
        );
      })}
    </div>
  );
});
