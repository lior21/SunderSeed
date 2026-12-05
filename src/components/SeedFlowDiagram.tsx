export function SplitFlowDiagram() {
  return (
    <div
      className="bg-white/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 sm:p-4 backdrop-blur-xl print-hidden shadow-sm dark:shadow-none transition-colors duration-200"
      aria-label="How splitting works: a 12-Word Master Seed (Crypto Wallet or Proton Recovery) is split N-of-M into Share 1, Share 2, and Share 3. 1 share alone reveals nothing."
    >
      <div className="px-1 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
          1 · Split Flow
        </span>
      </div>
      <svg
        viewBox="0 0 420 188"
        className="w-full h-auto block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ss-split-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <marker
            id="ss-split-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-cyan-500 dark:fill-cyan-400" />
          </marker>
        </defs>

        {/* Master Seed Card */}
        <g>
          <rect
            x="4"
            y="38"
            width="152"
            height="92"
            rx="10"
            className="fill-slate-50 dark:fill-slate-950/90 stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="1.25"
          />
          <rect
            x="4"
            y="38"
            width="152"
            height="4"
            rx="2"
            fill="url(#ss-split-grad)"
            opacity="0.85"
          />
          <text
            x="80"
            y="62"
            textAnchor="middle"
            className="fill-slate-900 dark:fill-slate-100 font-semibold"
            fontSize="11.5"
          >
            12-Word Master Seed
          </text>

          {/* Mini word-grid lines */}
          <g className="fill-slate-200 dark:fill-slate-800">
            <rect x="18" y="74" width="38" height="6" rx="3" />
            <rect x="61" y="74" width="38" height="6" rx="3" />
            <rect x="104" y="74" width="38" height="6" rx="3" />
            <rect x="18" y="86" width="38" height="6" rx="3" />
            <rect x="61" y="86" width="38" height="6" rx="3" />
            <rect x="104" y="86" width="38" height="6" rx="3" />
          </g>

          <text
            x="80"
            y="114"
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="8.5"
            fontWeight="500"
          >
            Crypto Wallet · Proton Recovery
          </text>
        </g>

        {/* Split Arrow */}
        <g>
          <text
            x="204"
            y="72"
            textAnchor="middle"
            className="fill-cyan-700 dark:fill-cyan-300"
            fontSize="9.5"
            fontWeight="700"
          >
            Split (N-of-M)
          </text>
          <line
            x1="164"
            y1="84"
            x2="242"
            y2="84"
            className="stroke-cyan-500 dark:stroke-cyan-400"
            strokeWidth="1.75"
            markerEnd="url(#ss-split-arrow)"
          />
        </g>

        {/* Three Vertically Stacked Shard Cards */}
        {/* Share #1 */}
        <g>
          <rect
            x="252"
            y="8"
            width="162"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-cyan-500/55 dark:stroke-cyan-400/50"
            strokeWidth="1.25"
          />
          <text
            x="266"
            y="33"
            className="fill-slate-800 dark:fill-slate-100"
            fontSize="10.5"
            fontWeight="700"
          >
            Share #1
          </text>
          <g className="fill-cyan-500/25 dark:fill-cyan-400/20">
            <rect x="326" y="21" width="74" height="5" rx="2.5" />
            <rect x="326" y="30" width="56" height="5" rx="2.5" />
          </g>
        </g>

        {/* Share #2 */}
        <g>
          <rect
            x="252"
            y="58"
            width="162"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-sky-500/55 dark:stroke-sky-400/50"
            strokeWidth="1.25"
          />
          <text
            x="266"
            y="83"
            className="fill-slate-800 dark:fill-slate-100"
            fontSize="10.5"
            fontWeight="700"
          >
            Share #2
          </text>
          <g className="fill-sky-500/25 dark:fill-sky-400/20">
            <rect x="326" y="71" width="74" height="5" rx="2.5" />
            <rect x="326" y="80" width="56" height="5" rx="2.5" />
          </g>
        </g>

        {/* Share #3 */}
        <g>
          <rect
            x="252"
            y="108"
            width="162"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-blue-500/55 dark:stroke-blue-400/50"
            strokeWidth="1.25"
          />
          <text
            x="266"
            y="133"
            className="fill-slate-800 dark:fill-slate-100"
            fontSize="10.5"
            fontWeight="700"
          >
            Share #3
          </text>
          <g className="fill-blue-500/25 dark:fill-blue-400/20">
            <rect x="326" y="121" width="74" height="5" rx="2.5" />
            <rect x="326" y="130" width="56" height="5" rx="2.5" />
          </g>
        </g>

        {/* Caption Badge */}
        <g>
          <rect
            x="244"
            y="160"
            width="172"
            height="22"
            rx="11"
            className="fill-slate-100 dark:fill-slate-800/90 stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="1"
          />
          <rect
            x="255"
            y="170.5"
            width="7"
            height="5.5"
            rx="1.2"
            className="fill-amber-500 dark:fill-amber-400"
          />
          <path
            d="M 256.5 170.5 V 168.5 A 2 2 0 0 1 260.5 168.5 V 170.5"
            fill="none"
            className="stroke-amber-500 dark:stroke-amber-400"
            strokeWidth="1.2"
          />
          <text
            x="336"
            y="174.2"
            textAnchor="middle"
            className="fill-slate-700 dark:fill-slate-300"
            fontSize="9"
            fontWeight="600"
          >
            1 share alone reveals nothing
          </text>
        </g>
      </svg>
    </div>
  );
}

export function RecoverFlowDiagram() {
  return (
    <div
      className="bg-white/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 sm:p-4 backdrop-blur-xl print-hidden shadow-sm dark:shadow-none transition-colors duration-200"
      aria-label="How recovery works: combine Share 1 and Share 3, even if Share 2 is lost, to restore the 12-Word Master Seed."
    >
      <div className="px-1 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          2 · Recover Flow
        </span>
      </div>
      <svg
        viewBox="0 0 420 188"
        className="w-full h-auto block select-none"
        aria-hidden="true"
      >
        <defs>
          <marker
            id="ss-recover-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-emerald-500 dark:fill-emerald-400" />
          </marker>
        </defs>

        {/* Three Vertically Stacked Shard Cards */}
        {/* Share #1 (Active) */}
        <g>
          <rect
            x="4"
            y="8"
            width="162"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-cyan-500/60 dark:stroke-cyan-400/55"
            strokeWidth="1.25"
          />
          <text
            x="18"
            y="33"
            className="fill-slate-800 dark:fill-slate-100"
            fontSize="10.5"
            fontWeight="700"
          >
            Share #1
          </text>
          <g className="fill-cyan-500/25 dark:fill-cyan-400/20">
            <rect x="78" y="21" width="74" height="5" rx="2.5" />
            <rect x="78" y="30" width="56" height="5" rx="2.5" />
          </g>
        </g>

        {/* Share #2 (Dimmed / Dashed - resilient to loss) */}
        <g opacity="0.45">
          <rect
            x="4"
            y="58"
            width="162"
            height="42"
            rx="8"
            fill="none"
            className="stroke-slate-400 dark:stroke-slate-600"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          <text
            x="18"
            y="83"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="10.5"
            fontWeight="600"
          >
            Share #2
          </text>
          <text
            x="152"
            y="82.5"
            textAnchor="end"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="8.5"
            fontWeight="600"
          >
            Lost / Missing
          </text>
        </g>

        {/* Share #3 (Active) */}
        <g>
          <rect
            x="4"
            y="108"
            width="162"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-blue-500/60 dark:stroke-blue-400/55"
            strokeWidth="1.25"
          />
          <text
            x="18"
            y="133"
            className="fill-slate-800 dark:fill-slate-100"
            fontSize="10.5"
            fontWeight="700"
          >
            Share #3
          </text>
          <g className="fill-blue-500/25 dark:fill-blue-400/20">
            <rect x="78" y="121" width="74" height="5" rx="2.5" />
            <rect x="78" y="130" width="56" height="5" rx="2.5" />
          </g>
        </g>

        {/* Caption under shares */}
        <text
          x="85"
          y="174"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400"
          fontSize="9"
          fontWeight="500"
        >
          Any N shares (#1 + #3) are enough
        </text>

        {/* Combine Arrow */}
        <g>
          <text
            x="212"
            y="72"
            textAnchor="middle"
            className="fill-emerald-600 dark:fill-emerald-400"
            fontSize="9.5"
            fontWeight="700"
          >
            Combine
          </text>
          <line
            x1="174"
            y1="84"
            x2="250"
            y2="84"
            className="stroke-emerald-500 dark:stroke-emerald-400"
            strokeWidth="1.75"
            markerEnd="url(#ss-recover-arrow)"
          />
        </g>

        {/* Restored Master Seed Card */}
        <g>
          <rect
            x="260"
            y="38"
            width="156"
            height="92"
            rx="10"
            className="fill-slate-50 dark:fill-slate-950/90 stroke-emerald-500/60 dark:stroke-emerald-400/55"
            strokeWidth="1.5"
          />

          {/* Green Check Icon */}
          <circle cx="398" cy="54" r="9" className="fill-emerald-500" />
          <path
            d="M 393.5 54 L 396.8 57.2 L 403 50.8"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <text
            x="327"
            y="62"
            textAnchor="middle"
            className="fill-slate-900 dark:fill-slate-100 font-semibold"
            fontSize="11"
          >
            12-Word Master Seed
          </text>

          {/* Restored word-grid lines */}
          <g className="fill-emerald-500/20 dark:fill-emerald-400/20">
            <rect x="275" y="74" width="38" height="6" rx="3" />
            <rect x="319" y="74" width="38" height="6" rx="3" />
            <rect x="363" y="74" width="38" height="6" rx="3" />
            <rect x="275" y="86" width="38" height="6" rx="3" />
            <rect x="319" y="86" width="38" height="6" rx="3" />
            <rect x="363" y="86" width="38" height="6" rx="3" />
          </g>

          <text
            x="338"
            y="114"
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="8.5"
            fontWeight="500"
          >
            Crypto Wallet · Proton Recovery
          </text>
        </g>
      </svg>
    </div>
  );
}
