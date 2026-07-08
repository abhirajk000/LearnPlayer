import { memo, useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, FileCode2, FolderOpen, X } from "lucide-react";
import type { Resource } from "@/types";
import { ipcService } from "@/services/ipc";
import { MarkdownPreview } from "@/components/MarkdownPreview";

interface ResourceFileListProps {
  resources: Resource[];
  codeFolderPath: string | null;
}

function FilePreview({ name, content }: { name: string; content: string }) {
  if (name.toLowerCase().endsWith(".md")) {
    return <MarkdownPreview content={content} />;
  }

  return (
    <pre
      className="sidebar-scroll max-h-[420px] overflow-auto rounded-lg border p-4 font-mono text-[12px] leading-relaxed"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--bg-app)",
        color: "var(--text-secondary)",
      }}
    >
      <code>{content}</code>
    </pre>
  );
}

export const ResourceFileList = memo(function ResourceFileList({
  resources,
  codeFolderPath,
}: ResourceFileListProps) {
  const [selected, setSelected] = useState<Resource | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSelected(null);
    setPreview(null);
    setLoading(false);
  }, [resources]);

  const handleOpenFolder = useCallback(() => {
    if (codeFolderPath) void ipcService.openResource(codeFolderPath);
  }, [codeFolderPath]);

  const handleOpenFile = useCallback(async (resource: Resource) => {
    setSelected(resource);
    setLoading(true);
    setPreview(null);
    try {
      const text = await ipcService.readTextResource(resource.path);
      setPreview(text);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDownload = useCallback((path: string) => {
    void ipcService.downloadResource(path);
  }, []);

  const handleClosePreview = useCallback(() => {
    setSelected(null);
    setPreview(null);
  }, []);

  if (resources.length === 0) {
    return (
      <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
        No code files found for this lesson.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="overflow-hidden rounded-xl border"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-2.5"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-app)" }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <FolderOpen className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
            <span className="truncate font-mono text-[12px] font-medium" style={{ color: "var(--text-primary)" }}>
              Code/
            </span>
          </div>
          {codeFolderPath && (
            <button
              type="button"
              onClick={handleOpenFolder}
              className="flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
              style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
            >
              <ExternalLink className="h-3 w-3" />
              Open folder
            </button>
          )}
        </div>

        <ul>
          {resources.map((resource, index) => {
            const isSelected = selected?.id === resource.id;
            return (
              <li
                key={resource.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
                style={{
                  borderTop: index > 0 ? "1px solid var(--border)" : undefined,
                  backgroundColor: isSelected ? "var(--accent-muted)" : undefined,
                }}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <FileCode2
                    className="h-4 w-4 shrink-0"
                    style={{ color: isSelected ? "var(--accent)" : "var(--text-muted)" }}
                  />
                  <span className="truncate font-mono text-[12px] font-medium" style={{ color: "var(--text-primary)" }}>
                    {resource.name}
                  </span>
                  <span
                    className="hidden shrink-0 text-[11px] tabular-nums sm:inline"
                    style={{ color: "var(--text-faint)" }}
                  >
                    {resource.size}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handleOpenFile(resource)}
                    className="rounded-md px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                    style={{ color: isSelected ? "var(--accent)" : "var(--accent)" }}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(resource.path)}
                    className="flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                    style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
                    title={`Download ${resource.name}`}
                  >
                    <Download className="h-3 w-3" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {selected && (
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h4 className="font-mono text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {selected.name}
            </h4>
            <button
              type="button"
              onClick={handleClosePreview}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--hover-bg)]"
              style={{ color: "var(--text-muted)" }}
              aria-label="Close preview"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading && (
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Loading file…
            </p>
          )}

          {!loading && preview && <FilePreview name={selected.name} content={preview} />}

          {!loading && !preview && (
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Could not preview this file. Use Download to save a copy.
            </p>
          )}
        </div>
      )}
    </div>
  );
});
