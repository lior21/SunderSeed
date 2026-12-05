import { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  RefreshCw,
  X,
  Download,
  Sun,
  Moon,
  QuestionMark,
} from "lucide-react";
import Generator from "./components/Generator";
import Recoverer from "./components/Recoverer";
import HowItWorks from "./components/HowItWorks";
import { GithubIcon } from "./components/GithubIcon";
import { SunderSeedIcon } from "./components/SunderSeedIcon";

const GITHUB_REPO_URL = "https://github.com/lior21/SunderSeed";
const THEME_STORAGE_KEY = "sunderseed-theme";

type Tab = "generate" | "recover";

function parseHash(): { tab: Tab | null; modal: boolean } {
  if (typeof window === "undefined") return { tab: "generate", modal: false };
  const hash = window.location.hash.toLowerCase().replace(/^#\/?/, "");
  if (hash === "recover" || hash === "recovery")
    return { tab: "recover", modal: false };
  if (hash === "how-it-works") return { tab: null, modal: true };
  return { tab: "generate", modal: false };
}

function useHashRoute() {
  const [tab, setTab] = useState<Tab>(() => parseHash().tab ?? "generate");
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState<boolean>(
    () => parseHash().modal,
  );

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash();
      if (parsed.tab !== null) {
        setTab(parsed.tab);
      }
      setIsHowItWorksOpen(parsed.modal);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTab = useCallback((newTab: Tab) => {
    if (window.location.hash.toLowerCase().replace(/^#\/?/, "") !== newTab) {
      window.location.hash = newTab;
    }
    setTab(newTab);
    setIsHowItWorksOpen(false);
  }, []);

  const openHowItWorks = useCallback(() => {
    if (
      window.location.hash.toLowerCase().replace(/^#\/?/, "") !== "how-it-works"
    ) {
      window.location.hash = "how-it-works";
    }
    setIsHowItWorksOpen(true);
  }, []);

  const closeHowItWorks = useCallback(() => {
    setIsHowItWorksOpen(false);
    if (
      window.location.hash.toLowerCase().replace(/^#\/?/, "") === "how-it-works"
    ) {
      window.location.hash = tab;
    }
  }, [tab]);

  return {
    tab,
    setTab: navigateTab,
    isHowItWorksOpen,
    openHowItWorks,
    closeHowItWorks,
  };
}

function getInitialTheme(): "dark" | "light" {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }
  } catch {
    // fallback if localStorage is restricted
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

function downloadOfflineApp() {
  const repoName =
    typeof __REPO_PREFIX__ !== "undefined"
      ? __REPO_PREFIX__
      : "lior21-sunderseed";
  const version =
    typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";
  const filename = `${repoName}-v${version}.html`;

  const link = document.createElement("a");
  link.download = filename;

  // When served over HTTP(S), link directly to the current document URL so the browser
  // downloads the exact attested dist/index.html bytes without using fetch() (compatible
  // with `connect-src 'none'`). When already running from file://, fall back to a Blob.
  if (
    window.location.protocol === "http:" ||
    window.location.protocol === "https:"
  ) {
    link.href = window.location.href.split("#")[0];
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const htmlContent = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function App() {
  const {
    tab: activeTab,
    setTab: setActiveTab,
    isHowItWorksOpen,
    openHowItWorks,
    closeHowItWorks,
  } = useHashRoute();
  const [theme, setTheme] = useState<"dark" | "light">(getInitialTheme);

  useEffect(() => {
    if (!isHowItWorksOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeHowItWorks();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isHowItWorksOpen, closeHowItWorks]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // fallback
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        const oldTitle = document.title;
        const repoName =
          typeof __REPO_PREFIX__ !== "undefined"
            ? __REPO_PREFIX__
            : "lior21-sunderseed";
        const version =
          typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

        document.title = `${repoName}-v${version}`;

        setTimeout(() => {
          document.title = oldTitle || "SunderSeed";
        }, 1500);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const versionString =
    typeof __APP_VERSION__ !== "undefined" && __APP_VERSION__
      ? `v${__APP_VERSION__}`
      : undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b13] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-950 dark:selection:text-cyan-200 transition-colors duration-200">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/40 backdrop-blur-md sticky top-0 z-50 print-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 shrink-0">
              <SunderSeedIcon className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight leading-none bg-gradient-to-r from-cyan-700 via-sky-600 to-blue-700 dark:from-cyan-200 dark:via-sky-200 dark:to-blue-200 bg-clip-text text-transparent">
                  SunderSeed
                </h1>
                <span className="hidden min-[400px]:inline text-[10px] font-semibold leading-none px-1.5 py-[1px] bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-700 dark:text-cyan-300 font-mono">
                  SLIP39
                </span>
              </div>
              <p className="text-xs leading-tight text-slate-500 dark:text-slate-400 font-medium hidden sm:block mt-1">
                Shamir's Secret Sharing for Mnemonic Seeds
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="View source code on GitHub (lior21/SunderSeed)"
              aria-label="GitHub Repository"
              className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 hover:border-cyan-500/40 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-sm hover:shadow-cyan-500/10"
            >
              <GithubIcon className="h-5 w-5" />
            </a>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "dark"
                  ? "Switch to Light mode"
                  : "Switch to Dark mode"
              }
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 hover:border-cyan-500/40 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-sm hover:shadow-cyan-500/10"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            <button
              type="button"
              onClick={downloadOfflineApp}
              title="Download single-file HTML for air-gapped use (Ctrl+S / ⌘S)"
              className="hidden sm:inline-flex h-9 items-center gap-2 px-3.5 rounded-full text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span className="leading-none">Download Standalone Tool</span>
              {versionString && (
                <span className="text-cyan-600/80 dark:text-cyan-400/80 font-mono text-[11px] leading-none hidden md:inline-flex items-center">
                  {versionString}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openHowItWorks}
              title="How It Works"
              aria-label="How It Works"
              className="h-9 w-9 sm:w-auto sm:px-3.5 rounded-full text-xs font-semibold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 hover:brightness-110 transition-all cursor-pointer flex items-center justify-center sm:gap-1.5 shrink-0"
            >
              <QuestionMark
                className="h-5 w-5 sm:h-4 sm:w-4 shrink-0"
                strokeWidth={2.75}
              />
              <span className="hidden sm:inline leading-none">
                How It Works
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Intro Banner */}
        <section className="text-center space-y-3 max-w-3xl mx-auto mb-6 print-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-xs text-cyan-700 dark:text-cyan-300 font-medium animate-pulse">
            <Sparkles className="h-3 w-3" />
            Zero network requests, safe & offline-capable
          </div>
          {/* leading-[1.4] keeps the line box taller than the font's content box so
              descenders stay inside the background-clip paint area. */}
          <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.4] tracking-tight text-balance bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-slate-100 dark:via-white dark:to-slate-200 bg-clip-text text-transparent">
            Securely split or recover your seed phrase
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Break a 12-word recovery seed (crypto wallet, Proton) into separate
            shares- no single share reveals your secret, and you can still
            recover even if one is lost.
          </p>
        </section>

        {/* Navigation Tabs */}
        <div className="flex justify-center">
          <div className="bg-slate-200/80 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-300/80 dark:border-slate-800 shadow-sm dark:shadow-xl flex max-w-md w-full print-hidden">
            <button
              type="button"
              onClick={() => setActiveTab("generate")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === "generate"
                  ? "bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-md shadow-cyan-500/25"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-300/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Generate Shares
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("recover")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === "recover"
                  ? "bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-md shadow-cyan-500/25"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-300/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              Recover Seed
            </button>
          </div>
        </div>

        {/* Tab views */}
        <div className="mt-8">
          {activeTab === "generate" ? <Generator /> : <Recoverer />}
        </div>
      </main>

      {/* How It Works Modal. The backdrop owns the dynamic viewport height so the
          dialog, capped to the backdrop's inner area, always fits the visible
          screen area when mobile browser chrome is shown. */}
      {isHowItWorksOpen && (
        <div
          className="fixed inset-0 z-50 h-[100dvh] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-sm print-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeHowItWorks();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="how-it-works-modal-title"
            className="w-full max-w-4xl max-h-full flex flex-col rounded-2xl bg-slate-50 dark:bg-[#0b1322] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 pl-5 pr-2 py-3 sm:pl-8 sm:pr-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 shrink-0">
              <div className="flex min-w-0 items-center gap-2">
                <QuestionMark className="h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                <h2
                  id="how-it-works-modal-title"
                  className="min-w-0 truncate text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  How It Works
                </h2>
              </div>
              <button
                type="button"
                onClick={closeHowItWorks}
                aria-label="Close How It Works"
                className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain scroll-gutter">
              {/* Vertical padding screens the floating scrollbar from the first
                  and last rows without touching the left and right gutter that
                  scroll-gutter keeps balanced. */}
              <div className="py-4 sm:py-6">
                <HowItWorks />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/40 py-8 text-center text-xs text-slate-500 font-medium print-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-slate-600 dark:text-slate-400">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-mono hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              lior21/SunderSeed
            </a>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <a
              href={`${GITHUB_REPO_URL}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              License
            </a>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <a
              href="https://github.com/satoshilabs/slips/blob/master/slip-0039.md"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              SLIP-0039 Spec
            </a>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <a
              href={`${GITHUB_REPO_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              Report Issue
            </a>
            {versionString && (
              <>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="font-mono text-cyan-700 dark:text-cyan-300/80 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 text-[11px]">
                  {versionString}
                </span>
              </>
            )}
          </div>
          <p>
            © 2026 SunderSeed. Built with open-source libraries, including
            audited BIP-39 primitives, for local client-side execution.
          </p>

          {/* Desktop Security Tip */}
          <p className="hidden sm:block text-slate-500 dark:text-slate-600">
            For maximum security, run this standalone tool on an air-gapped
            computer (press{" "}
            <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded text-slate-600 dark:text-slate-400 font-mono">
              Ctrl+S
            </kbd>{" "}
            /{" "}
            <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded text-slate-600 dark:text-slate-400 font-mono">
              ⌘S
            </kbd>{" "}
            to save).
          </p>

          {/* Mobile Security Tip */}
          <p className="sm:hidden text-slate-500 dark:text-slate-600">
            For maximum security, run this standalone tool on an air-gapped
            computer.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
