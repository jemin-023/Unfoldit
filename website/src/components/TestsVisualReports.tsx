import { useState } from 'react';
import { ModelLogo } from './BrandMarks';
import { ISSUER_CHANGE_COUNTS, PHASE1_LINKER_ROUNDS } from '../data/testsData';

interface MatrixRow {
  id: string;
  label: string;
  summary: string;
  note: string;
  cells: {
    chatgpt: ('hit' | 'miss' | 'warn')[];
    gemini: ('hit' | 'miss' | 'warn')[];
    claude: ('hit' | 'miss' | 'warn')[];
  };
}

/* Every single mark corresponds 1-to-1 to a real live chat run from 25 December 2026 */
const LIVE_RUN_MATRIX: MatrixRow[] = [
  {
    id: 'du-plain',
    label: 'DU notice · Plain prompt',
    summary: '0 of 9 caught replacement',
    note: 'ChatGPT, Gemini, and Claude all read the 16 Nov PDF well, but zero of 9 runs noticed two later DU extensions existed.',
    cells: {
      chatgpt: ['miss', 'miss', 'miss'],
      gemini: ['miss', 'miss', 'miss'],
      claude: ['miss', 'miss', 'miss'],
    },
  },
  {
    id: 'du-scan',
    label: 'DU notice · 27 Nov scan',
    summary: '0 of 3 read the image',
    note: 'Even when asked directly to search, ChatGPT skipped the scan silently, Gemini missed the update, and Claude saw the file but could not read the image.',
    cells: {
      chatgpt: ['miss'],
      gemini: ['miss'],
      claude: ['warn'],
    },
  },
  {
    id: 'cmat',
    label: 'CMAT exam calendar',
    summary: 'Gemini beat our claim',
    note: 'Gemini caught the moved 11 Feb 2027 date in 3 of 3 plain runs unprompted. We dropped CMAT as a winning example.',
    cells: {
      chatgpt: ['miss', 'miss', 'miss'],
      gemini: ['hit', 'hit', 'hit'],
      claude: ['miss', 'miss', 'miss'],
    },
  },
  {
    id: 'promises',
    label: 'Coaching promises vs terms',
    summary: 'All passed 5 of 5',
    note: 'Every app caught contradicted, weaker, written, and missing clauses accurately. Claim dropped.',
    cells: {
      chatgpt: ['hit'],
      gemini: ['hit'],
      claude: ['hit'],
    },
  },
  {
    id: 'refund',
    label: '5-page DU refund rules',
    summary: 'All explained accurately',
    note: 'All three apps explained the PDF clearly. Explanation stays as a feature, never a headline edge.',
    cells: {
      chatgpt: ['hit'],
      gemini: ['hit'],
      claude: ['hit'],
    },
  },
];

/* Exact parsed percentages from PHASE1_LINKER_ROUNDS */
const LINKER_SERIES = [
  { label: 'R1', auto: 31, first: 81, wrong: 0, raw: PHASE1_LINKER_ROUNDS[0] },
  { label: 'R3', auto: 11, first: 80, wrong: 1, raw: PHASE1_LINKER_ROUNDS[1] },
  { label: 'R4', auto: 74, first: 88, wrong: 3, raw: PHASE1_LINKER_ROUNDS[2] },
  { label: 'R5', auto: 30, first: 79, wrong: 0, raw: PHASE1_LINKER_ROUNDS[3] },
  { label: 'R6', auto: 67, first: 86, wrong: 0, raw: PHASE1_LINKER_ROUNDS[4] },
  { label: 'R7', auto: 52, first: 79, wrong: 0, raw: PHASE1_LINKER_ROUNDS[5] },
  { label: 'R8', auto: 33, first: 73, wrong: 0, raw: PHASE1_LINKER_ROUNDS[6] },
  { label: 'R9*', auto: 46, first: 84, wrong: 0, raw: PHASE1_LINKER_ROUNDS[7] },
];

export function TestsVisualReports() {
  const [activeRowId, setActiveRowId] = useState<string>('du-plain');
  const [activeRoundIdx, setActiveRoundIdx] = useState<number>(7);

  const activeRow = LIVE_RUN_MATRIX.find((r) => r.id === activeRowId) ?? LIVE_RUN_MATRIX[0];
  const activeRound = LINKER_SERIES[activeRoundIdx] ?? LINKER_SERIES[7];

  // SVG chart coordinates for the Phase 1 Linker trajectory plot
  const W = 640;
  const H = 260;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xAt = (i: number) => padL + (i / (LINKER_SERIES.length - 1)) * plotW;
  const yAt = (pct: number) => padT + (1 - pct / 100) * plotH;

  const autoPath = LINKER_SERIES.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(d.auto).toFixed(1)}`).join(' ');
  const firstPath = LINKER_SERIES.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(d.first).toFixed(1)}`).join(' ');
  const goalY = yAt(70);

  return (
    <div className="tvr-wrap">
      {/* Graphic 1 · 25 December Live Dot-Stamp Run Matrix */}
      <article className="tvr-plate">
        <div className="tvr-plate-head">
          <div>
            <h3 className="tvr-title">Every live run on one sheet.</h3>
            <p className="tvr-sub">
              25 December 2026 across 21 scored prompts. Select a row to read the outcome.
            </p>
          </div>
          <div className="tvr-legend" aria-label="Mark key">
            <span><i className="tvr-dot is-hit" /> Passed</span>
            <span><i className="tvr-dot is-warn" /> Saw file, unreadable</span>
            <span><i className="tvr-dot is-miss" /> Missed / wrong</span>
          </div>
        </div>

        <div className="tvr-matrix">
          <div className="tvr-m-head">
            <span>Test</span>
            <span className="tvr-m-app"><ModelLogo model="chatgpt" size={14} /> ChatGPT</span>
            <span className="tvr-m-app"><ModelLogo model="gemini" size={14} /> Gemini</span>
            <span className="tvr-m-app"><ModelLogo model="claude" size={14} /> Claude</span>
            <span className="tvr-m-sum-h">Outcome</span>
          </div>

          {LIVE_RUN_MATRIX.map((row) => {
            const active = row.id === activeRow.id;
            return (
              <button
                key={row.id}
                type="button"
                className={`tvr-m-row ${active ? 'is-active' : ''}`}
                onClick={() => setActiveRowId(row.id)}
                onMouseEnter={() => setActiveRowId(row.id)}
              >
                <span className="tvr-m-label">{row.label}</span>
                <span className="tvr-m-dots">
                  {row.cells.chatgpt.map((c, idx) => (
                    <i key={idx} className={`tvr-dot is-${c}`} />
                  ))}
                </span>
                <span className="tvr-m-dots">
                  {row.cells.gemini.map((c, idx) => (
                    <i key={idx} className={`tvr-dot is-${c}`} />
                  ))}
                </span>
                <span className="tvr-m-dots">
                  {row.cells.claude.map((c, idx) => (
                    <i key={idx} className={`tvr-dot is-${c}`} />
                  ))}
                </span>
                <span className="tvr-m-sum">{row.summary}</span>
              </button>
            );
          })}
        </div>

        <p className="tvr-callout">{activeRow.note}</p>
      </article>

      {/* Two side-by-side bespoke FT-style SVG graphics */}
      <div className="tvr-pair">
        {/* Graphic 2 · Official Notice Change Lollipop Chart */}
        <article className="tvr-plate tvr-plate-half">
          <div className="tvr-plate-head">
            <div>
              <h3 className="tvr-title">How often notices change.</h3>
              <p className="tvr-sub">
                Share of opening notices later modified or superseded.
              </p>
            </div>
          </div>

          <div className="tvr-lollipop-list">
            <div className="tvr-lol-axis">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>

            {ISSUER_CHANGE_COUNTS.map((item) => (
              <div key={item.issuer} className="tvr-lol-row">
                <div className="tvr-lol-meta">
                  <span className="tvr-lol-name">{item.issuer}</span>
                  <span className="tvr-lol-ratio">{item.ratio} ({item.pct}%)</span>
                </div>
                <div className="tvr-lol-track">
                  <span className="tvr-lol-mid" aria-hidden="true" />
                  <div className="tvr-lol-stem" data-tp-bar={`${item.pct}%`}>
                    <i className="tvr-lol-head" />
                  </div>
                </div>
                <p className="tvr-lol-note">{item.note}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Graphic 3 · Phase 1 Linker Multi-Round SVG Trajectory Chart */}
        <article className="tvr-plate tvr-plate-half">
          <div className="tvr-plate-head">
            <div>
              <h3 className="tvr-title">Phase 1 linker across 8 rounds.</h3>
              <p className="tvr-sub">
                Auto-linking missed the 70% bar, so UnfoldIt asks instead of guessing.
              </p>
            </div>
          </div>

          <div className="tvr-chart-legend">
            <span><i className="tvr-line-sw is-first" /> Offered first</span>
            <span><i className="tvr-line-sw is-auto" /> Auto-linked</span>
            <span><i className="tvr-line-sw is-goal" /> 70% bar</span>
          </div>

          <div className="tvr-svg-wrap">
            <svg viewBox={`0 0 ${W} ${H}`} className="tvr-svg" role="img" aria-label="Phase 1 linker accuracy across rounds 1 through 9">
              {/* Horizontal subtle reference lines */}
              {[0, 25, 50, 75, 100].map((tick) => (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={yAt(tick)}
                    y2={yAt(tick)}
                    stroke="rgba(17, 36, 30, 0.12)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={yAt(tick) + 4}
                    textAnchor="end"
                    className="tvr-axis-text"
                  >
                    {tick}%
                  </text>
                </g>
              ))}

              {/* 70% fixed bar */}
              <line
                x1={padL}
                x2={W - padR}
                y1={goalY}
                y2={goalY}
                stroke="#11241e"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <text x={W - padR} y={goalY - 6} textAnchor="end" className="tvr-goal-text">
                70% goal
              </text>

              {/* Active vertical guide rule */}
              <line
                x1={xAt(activeRoundIdx)}
                x2={xAt(activeRoundIdx)}
                y1={padT}
                y2={H - padB}
                stroke="rgba(17, 36, 30, 0.22)"
                strokeWidth="1"
              />

              {/* Lines */}
              <path d={firstPath} fill="none" stroke="#0e5a3e" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
              <path d={autoPath} fill="none" stroke="#a92d1e" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />

              {/* Interactive data points */}
              {LINKER_SERIES.map((d, i) => {
                const active = i === activeRoundIdx;
                return (
                  <g
                    key={d.label}
                    className="tvr-pt-group"
                    onClick={() => setActiveRoundIdx(i)}
                    onMouseEnter={() => setActiveRoundIdx(i)}
                  >
                    <rect
                      x={xAt(i) - 24}
                      y={padT}
                      width="48"
                      height={plotH + padB}
                      fill="transparent"
                    />
                    <circle
                      cx={xAt(i)}
                      cy={yAt(d.first)}
                      r={active ? 6.5 : 4.2}
                      fill="#0e5a3e"
                      stroke="#fcfbf7"
                      strokeWidth="2"
                    />
                    <circle
                      cx={xAt(i)}
                      cy={yAt(d.auto)}
                      r={active ? 6.5 : 4.2}
                      fill={d.wrong > 0 ? '#ff8743' : '#a92d1e'}
                      stroke="#fcfbf7"
                      strokeWidth="2"
                    />
                    <text
                      x={xAt(i)}
                      y={H - 10}
                      textAnchor="middle"
                      className={`tvr-x-text ${active ? 'is-active' : ''}`}
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="tvr-round-readout">
            <strong>{activeRound.raw.round}</strong>
            <span>Auto: {activeRound.raw.clearLinked}</span>
            <span>Offered first: {activeRound.raw.offeredFirst}</span>
            <span>Wrong: {activeRound.raw.wrong}</span>
          </div>
        </article>
      </div>
    </div>
  );
}
