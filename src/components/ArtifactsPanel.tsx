import { speakText, stopSpeaking } from '../lib/openai';
import type { RunRecord } from '../types';

type ArtifactsPanelProps = {
  run: RunRecord;
};

function postureClass(posture: string): string {
  if (posture === 'supportive') {
    return 'text-emerald-200';
  }

  if (posture === 'fragile') {
    return 'text-amber-200';
  }

  return 'text-[var(--color-ink-200)]';
}

export function ArtifactsPanel({ run }: ArtifactsPanelProps) {
  return (
    <aside className="w-full shrink-0 xl:w-[26rem]" aria-label="Artifacts panel">
      <div className="sticky top-4 space-y-4">
        <section className="busty-panel p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-[var(--color-ink-500)] uppercase">
                Artifacts
              </p>
              <h2 className="mt-2 font-display text-2xl text-[var(--color-paper)]">
                Run Record
              </h2>
            </div>
            <p className="text-xs text-[var(--color-ink-500)]">15 dimensions</p>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm tracking-[0.18em] text-[var(--color-ink-400)] uppercase">
              Dimension Sweep
            </h3>
            <p className="text-xs text-[var(--color-ink-500)]">Swipe or scroll</p>
          </div>
          <div className="busty-snap-row" role="list" aria-label="Dimension cards">
            {run.dimensions.map((dimension) => (
              <article
                key={dimension.id}
                className="busty-panel busty-snap-card min-w-[19rem] p-4"
                role="listitem"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                      {dimension.shortLabel}
                    </p>
                    <h4 className="mt-2 text-base text-[var(--color-paper)]">{dimension.label}</h4>
                  </div>
                  <span className={`text-xs tracking-[0.18em] uppercase ${postureClass(dimension.posture)}`}>
                    {dimension.status === 'complete' ? dimension.posture : 'pending'}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-6 text-[var(--color-ink-300)]">{dimension.signal}</p>
                <p className="mt-4 text-xs leading-6 text-[var(--color-ink-500)]">{dimension.primaryRisk}</p>

                <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-3)] p-3">
                  <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                    JSON
                  </p>
                  <pre className="mt-2 overflow-x-auto text-xs leading-6 text-[var(--color-ink-300)]">
                    {JSON.stringify(dimension.json, null, 2)}
                  </pre>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="busty-panel p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-[var(--color-ink-500)] uppercase">
                Synthesis
              </p>
              <h3 className="mt-2 font-display text-2xl text-[var(--color-paper)]">Final View</h3>
            </div>

            {run.synthesis ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-[var(--color-border-strong)] px-3 py-2 text-[11px] tracking-[0.2em] text-[var(--color-ink-300)] uppercase"
                  onClick={() => speakText(`${run.synthesis?.verdict} ${run.synthesis?.summary}`)}
                >
                  Read
                </button>
                <button
                  type="button"
                  className="rounded-full border border-[var(--color-border)] px-3 py-2 text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase"
                  onClick={stopSpeaking}
                >
                  Stop
                </button>
              </div>
            ) : null}
          </div>

          {run.synthesis ? (
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm text-[var(--color-gold-300)]">{run.synthesis.verdict}</p>
                <p className="mt-3 text-sm leading-7 text-[var(--color-ink-300)]">{run.synthesis.summary}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-3)] p-3">
                  <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                    Yield Score
                  </p>
                  <p className="mt-2 font-display text-4xl text-[var(--color-paper)]">
                    {run.synthesis.yieldScore}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-3)] p-3">
                  <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                    Tension Map
                  </p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-[var(--color-ink-300)]">
                    {run.synthesis.tensionMap.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                  Blind Spots
                </p>
                <ul className="mt-2 space-y-2 text-sm leading-6 text-[var(--color-ink-300)]">
                  {run.synthesis.blindSpots.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[11px] tracking-[0.2em] text-[var(--color-ink-500)] uppercase">
                  Recommended Moves
                </p>
                <ul className="mt-2 space-y-2 text-sm leading-6 text-[var(--color-ink-300)]">
                  {run.synthesis.recommendedMoves.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-7 text-[var(--color-ink-500)]">
              Synthesis will settle once all 15 dimensions resolve.
            </p>
          )}
        </section>
      </div>
    </aside>
  );
}
