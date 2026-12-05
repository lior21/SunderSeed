import { useState, type ReactNode } from "react";
import { ChevronDown, QuestionMark } from "lucide-react";
import { SplitFlowDiagram, RecoverFlowDiagram } from "./SeedFlowDiagram";

interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "splitting-and-recovering",
    question: "How does splitting and recovering a seed work?",
    answer: (
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          You take one 12-word recovery phrase and split it into several 20-word
          backup shares, choosing how many are needed to rebuild it (for
          example, any <strong>2 of 3</strong>). One share on its own reveals
          zero information - not even partial clues - while losing a share
          won&apos;t lock you out.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Under the hood, your 128-bit cryptographic seed is encoded using the{" "}
          <strong>SLIP-39 backup standard</strong> (originally designed by
          SatoshiLabs for hardware wallets) over GF(256), generating shares with
          built-in error-detecting checksums.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SplitFlowDiagram />
          <RecoverFlowDiagram />
        </div>
      </div>
    ),
  },
  {
    id: "supported-secrets",
    question: "What kinds of accounts or secrets can I protect with this?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Any service or tool that gives you a standard{" "}
          <strong>12-word BIP-39 recovery phrase</strong>, including:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            <strong>Crypto &amp; self-custody wallets</strong> (hardware and
            software wallets)
          </li>
          <li>
            <strong>Encrypted email &amp; cloud storage</strong> (such as Proton
            recovery phrases)
          </li>
          <li>
            <strong>Decentralized social &amp; messaging identities</strong>{" "}
            (Nostr, Keet, Session, and similar keypairs)
          </li>
          <li>
            <strong>Master encryption &amp; developer keys</strong> (password
            managers, SSH/GPG seed generators, or age/vault keys)
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "why-split-vs-copies",
    question: "Why is splitting better than just making copies of my seed?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Copying a seed phrase multiplies your risk: if <em>either</em> copy is
          found, photographed, or stolen, your account is compromised. Keeping
          only one copy means a single fire or lost folder wipes you out
          permanently.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Threshold splitting removes both single points of failure- an attacker
          needs multiple separate locations at once, while you can survive losing
          one or more shares.
        </p>
      </div>
    ),
  },
  {
    id: "offline-and-airgapped",
    question: "How do I know SunderSeed isn't sending my seed anywhere?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Everything runs strictly inside your browser tab- nothing is uploaded,
          logged, or stored on a server. You can open your browser&apos;s
          Network inspector to verify zero outbound requests, or use the{" "}
          <strong>Download Standalone Tool</strong> button (or{" "}
          <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            Ctrl+S
          </kbd>{" "}
          /{" "}
          <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            ⌘S
          </kbd>
          ) to save the entire app as a single{" "}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            .html
          </code>{" "}
          file and run it on an offline, air-gapped computer.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          The live site also enforces a strict Content Security Policy (
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            connect-src &apos;none&apos;
          </code>
          ), and the full source code is open for inspection on GitHub.
        </p>
      </div>
    ),
  },
  {
    id: "typo-recovery",
    question:
      "What happens if I make a typo when recovering or writing down a share?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Every 20-word share includes a built-in checksum and uses the
          standardized SLIP-39 wordlist (1,024 distinct words with no close
          look-alikes). During recovery, SunderSeed flags invalid words as you
          type and can automatically detect and fix a{" "}
          <strong>single-word typo</strong> per share using Reed-Solomon error
          detection.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <em>
            Always double-check the Backup ID and share numbers after an
            auto-fix, and run a test recovery before relying on a new backup.
          </em>
        </p>
      </div>
    ),
  },
  {
    id: "simple-vs-advanced",
    question: "What is the difference between Simple and Advanced (Multi-Group) mode?",
    answer: (
      <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <li>
          <strong>Simple Split</strong> creates one pool of shares where any{" "}
          <em>M</em> shares work (e.g., any <strong>2 of 3</strong> across your
          home safe, a bank box, and a trusted family member).
        </li>
        <li>
          <strong>Advanced Multi-Group</strong> lets you mirror real-world
          organizational rules- for example, requiring{" "}
          <strong>2 of 3 groups</strong> where Group A is{" "}
          <em>1 of 2 family members</em> and Group B is{" "}
          <em>2 of 3 company co-founders</em> (implementing SLIP-39&apos;s
          two-level hierarchical Shamir scheme).
        </li>
      </ul>
    ),
  },
  {
    id: "cryptography-and-libraries",
    question: "What cryptography and libraries power SunderSeed?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          SunderSeed relies on audited and test-vector-verified open-source
          implementations of industry standards rather than custom cryptography:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            <strong>BIP-39 validation &amp; entropy extraction:</strong>{" "}
            <a
              href="https://github.com/paulmillr/scure-bip39"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 underline underline-offset-2 hover:text-emerald-700 dark:hover:text-emerald-300"
            >
              @scure/bip39
            </a>{" "}
            (independently audited by Cure53, maintained by Paul Miller).
          </li>
          <li>
            <strong>SLIP-0039 Shamir Secret Sharing:</strong>{" "}
            <a
              href="https://github.com/ilap/slip39-js"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 underline underline-offset-2 hover:text-emerald-700 dark:hover:text-emerald-300"
            >
              slip39
            </a>
            , verified against SatoshiLabs&apos; official SLIP-0039 test
            vectors (128-bit industry-standard entropy, PBKDF2-HMAC-SHA256
            passphrase stretching, and RS1024 checksums).
          </li>
          <li>
            <strong>Memory lifecycle:</strong> Keys exist only in transient
            React state in memory- no{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              localStorage
            </code>
            ,{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              sessionStorage
            </code>
            , or cookies ever touch secret material.
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "security-and-verification",
    question: "How is SunderSeed built, tested, and secured?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          SunderSeed is built as a minimal static bundle with strict
          supply-chain and runtime hardening:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            <strong>Hardened delivery:</strong> Served strictly over HTTPS with
            HSTS preloading, so browsers refuse plaintext and will not silently
            downgrade. This secures how the app is delivered; your seed is never
            transmitted.
          </li>
          <li>
            <strong>Zero network surface:</strong> Enforces a strict Content
            Security Policy (
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              connect-src &apos;none&apos;
            </code>
            ), loads no external fonts, scripts, or analytics, and earns an A+
            grade on Mozilla HTTP Observatory.
          </li>
          <li>
            <strong>Automated security checks:</strong> Every change goes through
            continuous integration (CI) running automated tests, linting,{" "}
            <strong>CodeQL</strong> static security analysis, and{" "}
            <strong>OpenSSF Scorecard</strong> &amp;{" "}
            <strong>Best Practices</strong> checks.
          </li>
          <li>
            <strong>Reproducible standalone build:</strong> The downloadable{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              .html
            </code>{" "}
            file is bundled directly from the public GitHub repository so anyone
            can inspect the exact source code they run.
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "license-and-pricing",
    question: "Is SunderSeed free to use? What is the license?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          SunderSeed is completely free for personal and non-commercial use. Its
          source code is publicly available on GitHub under the{" "}
          <strong>PolyForm Strict License 1.0.0</strong>, meaning anyone can
          inspect, audit, and run it for their own security, while commercial
          redistribution is restricted.
        </p>
      </div>
    ),
  },
];

export function HowItWorks() {
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set([FAQ_ITEMS[0].id]),
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="print-hidden bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <QuestionMark className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />
        <h2
          id="how-it-works-heading"
          className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100"
        >
          How It Works
        </h2>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.has(item.id);
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-button-${item.id}`;

          return (
            <div key={item.id}>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="pt-2 pb-3"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HowItWorks;
