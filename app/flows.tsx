import { DrawingFrame, DrawingRule } from "./drawing";

export const flows = {
  talentinfra: {
    title: "TalentInfra",
    steps: [
      "Application",
      "Orchestrator",
      "Privacy check",
      "Bias review",
      "Skill evidence",
      "Match & issue credential",
      "Review via WebSocket",
    ],
    description:
      "The orchestrator sends work to specialist agents, then streams each decision to the review screen.",
  },
  quadrant: {
    title: "Quadrant RAG",
    steps: [
      "Documents",
      "Ingest & chunk",
      "Embeddings",
      "Vector index",
      "Query vector",
      "Retrieve relevant chunks",
      "Generate answer",
    ],
    description:
      "The index holds document embeddings. A question becomes a query vector, which retrieves context for the model.",
  },
  solsniff: {
    title: "SolSniff",
    steps: [
      "Solana signals",
      "Aggregate feeds",
      "On-chain",
      "GitHub",
      "News & social",
      "Rank emerging narratives",
      "Generate build ideas",
    ],
    description:
      "The first agent ranks trends across data sources. The second agent turns those trends into product ideas.",
  },
};
export type Flow = keyof typeof flows;
export function Diagram({ name }: { name: Flow }) {
  const { title, steps } = flows[name];
  return (
    <figure
      className="diagram"
      aria-label={title + " architecture"}
      data-draw-panel=""
    >
      <DrawingFrame />
      <figcaption>
        <span data-act="type">System flow</span>{" "}
        <span key={title} data-act="type">
          {title}
        </span>
        <DrawingRule />
      </figcaption>
      <svg
        key={name}
        className="diagram-flow"
        viewBox="0 0 440 310"
        role="img"
        aria-label={flows[name].description}
      >
        <defs>
          <pattern
            id="pins"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r=".8" fill="currentColor" opacity=".25" />
          </pattern>
        </defs>
        <rect
          className="flow-grid"
          width="440"
          height="310"
          fill="url(#pins)"
        />
        {[
          "M220 52V78",
          "M220 112V126H76V144M220 112V144M220 126H364V144",
          "M76 178V194H220V210M220 178V210M364 178V194H220",
          "M220 244V264",
        ].map((d, i) => (
          <g key={d} stroke="currentColor" fill="none">
            <path
              data-act="curve"
              d={d}
              pathLength="1"
              className="flow-connector"
            />
            <path
              className="flow-trace"
              d={d}
              strokeDasharray="6 34"
              style={{ animationDelay: 140 * i + "ms" }}
            />
          </g>
        ))}
        {steps.map((label, i) => {
          const x = [220, 220, 76, 220, 364, 220, 220][i],
            y = [35, 95, 161, 161, 161, 227, 281][i];
          const width =
            i >= 2 && i <= 4 ? 134 : Math.max(150, label.length * 7.5 + 30);
          return (
            <g
              key={label}
              className="flow-node"
              data-draw-panel=""
              transform={"translate(" + x + " " + y + ")"}
            >
              <rect
                data-act="curve"
                data-frame=""
                pathLength="1"
                x={-width / 2}
                y="-17"
                width={width}
                height="34"
                rx="5"
                fill={i === 6 ? "var(--ink)" : "var(--panel)"}
                stroke="currentColor"
                strokeOpacity=".38"
              />
              <foreignObject x={-width / 2} y="-17" width={width} height="34">
                <div
                  className={
                    "diagram-label" + (i === 6 ? " diagram-result" : "")
                  }
                >
                  <span data-act="type">{label}</span>
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
      <p
        className="diagram-description"
        key={name + "-description"}
        data-act="type"
      >
        {flows[name].description}
      </p>
    </figure>
  );
}
