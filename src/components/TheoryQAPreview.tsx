import { memo, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Search, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { TheoryAnswerBody } from "@/components/TheoryAnswerBody";
import { TheoryVoiceRecorder } from "@/components/TheoryVoiceRecorder";
import { parseTheoryMarkdown } from "@/utils/parseTheoryContent";

function QuestionCard({
  index,
  question,
  answerBlocks,
  expanded,
  onToggle,
}: {
  index: number;
  question: string;
  answerBlocks: ReturnType<typeof parseTheoryMarkdown>["items"][0]["answerBlocks"];
  expanded: boolean;
  onToggle: () => void;
}) {
  const [practiceMode, setPracticeMode] = useState(false);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [hasVoiceAnswer, setHasVoiceAnswer] = useState(false);
  const voiceResetKey = useRef(0);

  useEffect(() => {
    if (!expanded) {
      setPracticeMode(false);
      setDraft("");
      setRevealed(false);
      setHasVoiceAnswer(false);
      voiceResetKey.current += 1;
    }
  }, [expanded]);

  const handleCircleClick = () => {
    if (!expanded) {
      onToggle();
      return;
    }
    setPracticeMode((on) => {
      if (on) {
        setDraft("");
        setRevealed(false);
        setHasVoiceAnswer(false);
        voiceResetKey.current += 1;
      }
      return !on;
    });
  };

  const handleCheck = () => {
    if (!draft.trim() && !hasVoiceAnswer) return;
    setRevealed(true);
  };

  const canCheck = draft.trim().length > 0 || hasVoiceAnswer;

  return (
    <article
      className="theory-qa-card overflow-hidden rounded-2xl border transition-colors"
      style={{
        borderColor: expanded ? "var(--accent-glow)" : "var(--border)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="theory-qa-question flex w-full items-start gap-3 px-4 py-3.5">
        <button
          type="button"
          onClick={handleCircleClick}
          className={["theory-qa-circle", practiceMode ? "theory-qa-circle--active" : ""].filter(Boolean).join(" ")}
          aria-pressed={practiceMode}
          aria-label={
            practiceMode
              ? `Show answer for question ${index + 1}`
              : expanded
                ? `Practice question ${index + 1}`
                : `Open question ${index + 1}`
          }
        />
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-start gap-3 text-left transition-colors hover:opacity-90"
          aria-expanded={expanded}
        >
          <span
            className="theory-qa-badge shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--accent), var(--accent-hover))",
              color: "var(--text-on-accent)",
            }}
          >
            Q. {index + 1}
          </span>
          <p className="min-w-0 flex-1 pt-0.5 text-[14px] font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
            <TheoryQuestionText text={question} />
          </p>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div
              className="theory-qa-practice border-t px-4 pb-4 pt-3"
              style={{ borderColor: "var(--border)" }}
            >
              {!practiceMode ? (
                <div className="theory-qa-answer theory-qa-answer--revealed rounded-xl px-3.5 py-3">
                  <TheoryAnswerBody blocks={answerBlocks} />
                </div>
              ) : (
                <>
                  <div className="theory-qa-practice-row flex gap-3">
                    <div className="min-w-0 flex-1">
                      <label className="sr-only" htmlFor={`theory-answer-${index}`}>
                        Your answer for question {index + 1}
                      </label>
                      <textarea
                        id={`theory-answer-${index}`}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Type your answer here…"
                        rows={4}
                        className="theory-qa-input w-full resize-y rounded-xl border px-3 py-2.5 text-[13px] leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg-card)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                    <TheoryVoiceRecorder
                      key={voiceResetKey.current}
                      onHasRecordingChange={setHasVoiceAnswer}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleCheck}
                      disabled={!canCheck}
                      className="theory-qa-check-btn rounded-full px-4 py-1.5 text-[12px] font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Check
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {revealed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="theory-qa-answer theory-qa-answer--revealed mt-3 rounded-xl px-3.5 py-3">
                          <TheoryAnswerBody blocks={answerBlocks} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

function TheoryQuestionText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} className="theory-inline-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function DocumentSection({
  title,
  blocks,
  index,
}: {
  title: string;
  blocks: ReturnType<typeof parseTheoryMarkdown>["sections"][0]["blocks"];
  index: number;
}) {
  return (
    <article
      className="theory-doc-card overflow-hidden rounded-2xl border"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
    >
      <div className="flex items-start gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
        <span
          className="theory-qa-badge shrink-0"
          style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent-hover))",
            color: "var(--text-on-accent)",
          }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <h4 className="text-[14px] font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
          {title}
        </h4>
      </div>
      <div className="px-4 py-4">
        <TheoryAnswerBody blocks={blocks} />
      </div>
    </article>
  );
}

export const TheoryQAPreview = memo(function TheoryQAPreview({ content }: { content: string }) {
  const parsed = useMemo(() => parseTheoryMarkdown(content), [content]);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    setQuery("");
    setExpanded(new Set(parsed.items.map((_, i) => i)));
  }, [content, parsed.items.length]);

  const filteredItems = useMemo(() => {
    if (!query.trim()) return parsed.items;
    const q = query.toLowerCase();
    return parsed.items.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answerBlocks.some(
          (block) =>
            ("text" in block && block.text.toLowerCase().includes(q)) ||
            ("code" in block && block.code.toLowerCase().includes(q)) ||
            ("items" in block && block.items.some((i) => i.toLowerCase().includes(q)))
        )
    );
  }, [parsed.items, query]);

  const allExpanded = parsed.items.length > 0 && expanded.size === parsed.items.length;

  const toggle = (index: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const expandAll = () => setExpanded(new Set(parsed.items.map((_, i) => i)));
  const collapseAll = () => setExpanded(new Set());

  if (parsed.format === "qa" && parsed.items.length > 0) {
    return (
      <div className="theory-qa-preview space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border px-3 py-2"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions…"
              className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-60"
              style={{ color: "var(--text-primary)" }}
            />
          </div>
          <span className="text-[12px] font-medium" style={{ color: "var(--text-muted)" }}>
            {filteredItems.length} of {parsed.items.length} questions
          </span>
          <button
            type="button"
            onClick={allExpanded ? collapseAll : expandAll}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
            style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" />
                Collapse all
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" />
                Expand all
              </>
            )}
          </button>
        </div>

        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <p className="py-6 text-center text-[13px]" style={{ color: "var(--text-muted)" }}>
              No questions match your search.
            </p>
          ) : (
            filteredItems.map((item) => {
              const originalIndex = parsed.items.indexOf(item);
              return (
                <QuestionCard
                  key={originalIndex}
                  index={originalIndex}
                  question={item.question}
                  answerBlocks={item.answerBlocks}
                  expanded={expanded.has(originalIndex)}
                  onToggle={() => toggle(originalIndex)}
                />
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (parsed.sections.length > 0) {
    return (
      <div className="theory-doc-preview space-y-4">
        <div
          className="flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-medium"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)", color: "var(--text-muted)" }}
        >
          <FileText className="h-3.5 w-3.5" />
          Study notes — {parsed.sections.length} section{parsed.sections.length === 1 ? "" : "s"}
        </div>
        <div className="space-y-3">
          {parsed.sections.map((section, index) => (
            <DocumentSection key={index} title={section.title} blocks={section.blocks} index={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
      No theory content found for this lesson.
    </p>
  );
});
