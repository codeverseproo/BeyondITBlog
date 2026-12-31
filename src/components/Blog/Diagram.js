// Real diagrams for articles — never ASCII box-drawing in a code fence.
//
// The old pattern was a ```text fence full of ┌ ─ │ ▼ characters: it
// rendered as a monospace <pre>, overflowed on mobile, and was not a
// diagram at all. These are real HTML elements: readable in light and
// dark mode, responsive, and screen-reader friendly (lists + text,
// arrows are aria-hidden). All three are server components.
//
//   <LayerDiagram title="..." layers={[{ number, title, detail }]} />
//   <FlowDiagram steps={["A", "B", "C"]} feedback="..." fail="..." />
//   <DuelDiagram left={{ title, steps: [] }} right={{ title, steps: [] }}
//                converge="..." outcome={["...", "..."]} />

// Shared chrome for one diagram: a labelled figure with a hairline
// border and a paper background. The caption is the diagram's title.
// `hideCaption` keeps the aria-label but drops the visible caption —
// used when the surrounding section already carries the title as its
// own heading (Phase 12 centre spread).
function DiagramFigure({ title, children, hideCaption = false }) {
  return (
    <figure className="my-8 rounded-md border border-border bg-card px-4 py-6 sm:px-6" role="group" aria-label={title}>
      {!hideCaption && (
        <figcaption className="mb-5 text-center font-mr text-sm font-semibold uppercase tracking-[0.14em] text-accent">
          {title}
        </figcaption>
      )}
      {children}
    </figure>
  );
}

function DownArrow() {
  return (
    <div className="flex justify-center py-1" aria-hidden="true">
      <span className="font-mr text-lg font-semibold leading-none text-accent">↓</span>
    </div>
  );
}

// Stacked layers, top = outermost defence. Each layer is a card with a
// numbered accent badge, a title and a detail line. `highlight` is the
// number of the one layer rendered on the accent tint — the diagram's
// single accent highlight (Phase 12 centre spread). Without it every
// layer renders the same, as before.
export function LayerDiagram({ title, layers = [], highlight, hideCaption = false }) {
  return (
    <DiagramFigure title={title} hideCaption={hideCaption}>
      <ol className="mx-auto max-w-xl list-none">
        {layers.map((layer, i) => (
          <li key={layer.number ?? i}>
            {i > 0 && <DownArrow />}
            <div
              className={`flex items-start gap-3 rounded-md border px-4 py-4 sm:px-5 ${
                highlight != null && layer.number === highlight
                  ? "border-accent border-l-4 bg-accent-tint"
                  : "border-border border-l-4 border-l-accent bg-muted"
              }`}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent font-mr text-sm font-bold text-on-accent"
                aria-hidden="true"
              >
                {layer.number}
              </span>
              <span className="min-w-0">
                <span className="block font-mr text-base font-semibold leading-snug text-dark dark:text-light sm:text-lg">
                  {layer.title}
                </span>
                {layer.detail && (
                  <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft sm:text-base">
                    {layer.detail}
                  </span>
                )}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </DiagramFigure>
  );
}

// A linear pipeline: steps left-to-right on desktop, stacked with
// down-arrows on mobile. `feedback` is the return loop (drawn as a
// accent-marked note row); `fail` is the failure path back to the start.
export function FlowDiagram({ title, steps = [], feedback, fail }) {
  return (
    <DiagramFigure title={title}>
      <ol className="flex list-none flex-col items-stretch gap-0 sm:flex-row sm:items-center sm:justify-center">
        {steps.map((step, i) => (
          <li key={i} className="flex flex-col items-center sm:flex-row sm:items-center">
            {i > 0 && (
              <span className="py-1 font-mr text-lg font-semibold leading-none text-accent sm:px-3 sm:py-0" aria-hidden="true">
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </span>
            )}
            <span className="w-full rounded-md border border-border bg-muted px-4 py-3 text-center font-mr text-sm font-semibold leading-snug text-dark dark:text-light sm:w-auto sm:text-base">
              {step}
            </span>
          </li>
        ))}
      </ol>
      {(feedback || fail) && (
        <div className="mx-auto mt-5 max-w-xl space-y-2">
          {feedback && (
            <p className="flex items-start gap-2 rounded-md border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-ink-soft">
              <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-accent" aria-hidden="true" />
              <span><strong className="font-semibold text-dark dark:text-light">Feedback loop.</strong> {feedback}</span>
            </p>
          )}
          {fail && (
            <p className="flex items-start gap-2 rounded-md border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-ink-soft">
              <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-accent" aria-hidden="true" />
              <span><strong className="font-semibold text-dark dark:text-light">Fail path.</strong> {fail}</span>
            </p>
          )}
        </div>
      )}
    </DiagramFigure>
  );
}

// Two sides racing to the same point (defender vs attacker): two
// columns that converge on one label, then the outcome rows.
export function DuelDiagram({ title, left, right, converge, outcome = [] }) {
  const Column = ({ side }) => (
    <div className="flex-1 rounded-md border border-border bg-muted px-4 py-4 sm:px-5">
      <p className="font-mr text-sm font-semibold uppercase tracking-[0.08em] text-accent">{side.title}</p>
      <ol className="mt-3 list-none space-y-2">
        {side.steps.map((step, i) => (
          <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-dark dark:text-light sm:text-base">
            <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <DiagramFigure title={title}>
      <div className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row sm:gap-4">
        <Column side={left} />
        <span className="self-center text-center font-mr text-lg font-semibold text-accent" aria-hidden="true">
          vs
        </span>
        <Column side={right} />
      </div>
      {converge && (
        <>
          <DownArrow />
          <p className="mx-auto max-w-xl rounded-md border border-border bg-muted px-4 py-3 text-center font-mr text-sm font-semibold uppercase tracking-[0.14em] text-dark dark:text-light">
            {converge}
          </p>
        </>
      )}
      {outcome.length > 0 && (
        <>
          <DownArrow />
          <ul className="mx-auto grid max-w-xl list-none gap-2 sm:grid-cols-2">
            {outcome.map((line, i) => (
              <li key={i} className="rounded-md border border-border border-l-4 border-l-accent bg-card px-4 py-3 text-center font-mr text-sm font-semibold text-dark dark:text-light sm:text-base">
                {line}
              </li>
            ))}
          </ul>
        </>
      )}
    </DiagramFigure>
  );
}
