import { memo, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, ExternalLink, X } from "lucide-react";
import { ipcService } from "@/services/ipc";

const CHATGPT_URL = "https://chatgpt.com";

interface ChatGptPanelProps {
  open: boolean;
  onClose: () => void;
}

export const ChatGptPanel = memo(function ChatGptPanel({ open, onClose }: ChatGptPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const webviewRef = useRef<Electron.WebviewTag | null>(null);

  useEffect(() => {
    if (!open || !hostRef.current) return;

    const webview = document.createElement("webview") as Electron.WebviewTag;
    webview.src = CHATGPT_URL;
    webview.partition = "persist:learnplayer-chatgpt";
    webview.allowpopups = true;
    webview.setAttribute("style", "width:100%;height:100%;border:none;background:#fff");
    webviewRef.current = webview;
    hostRef.current.replaceChildren(webview);

    return () => {
      webviewRef.current = null;
      hostRef.current?.replaceChildren();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close ChatGPT panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="chatgpt-panel-backdrop fixed inset-0 z-40"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "-100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="chatgpt-panel fixed inset-y-0 left-0 z-50 flex w-[min(440px,92vw)] flex-col border-r shadow-2xl"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--bg-surface)",
              top: 48,
            }}
          >
            <div
              className="flex items-center justify-between gap-2 border-b px-3 py-2.5"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-header)" }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="chatgpt-panel-icon flex h-7 w-7 items-center justify-center rounded-full">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                    ChatGPT
                  </p>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Signed in session stays in the app
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Open in Chrome"
                  onClick={() => void ipcService.openChatGptInChrome()}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Close"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div ref={hostRef} className="chatgpt-panel-webview min-h-0 flex-1 bg-white" />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
});
