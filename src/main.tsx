import { createRoot } from "react-dom/client";
import App from "@/pages/App";
import { APP_NAME } from "@/constants/app";
import { useAppInit } from "@/hooks/useAppInit";
import { useTheme } from "@/hooks/useTheme";
import "./index.css";

document.title = APP_NAME;

function Root() {
  useAppInit();
  useTheme();
  return <App />;
}

createRoot(document.getElementById("root")!).render(<Root />);
