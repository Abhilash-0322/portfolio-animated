import { ArrowUpRight, ArrowRight, Github, X } from "lucide-react";
import { useRef, useState } from "react";

const projects = [
  {
    name: "TalentInfra",
    title: "Multi-agent hiring",
    repo: "zynd-aickathon",
    live: "https://zynd-hiring-app.azurewebsites.net",
    tools: ["FastAPI", "Next.js", "PostgreSQL", "Groq", "Azure", "WebSocket"],
    summary:
      "Six AI agents work together to anonymize applications, check job descriptions for bias, and verify candidates’ skills.",
    detail:
      "I built a single FastAPI service that runs the agents and serves the Next.js frontend. Each agent registers an identity with Zynd. The orchestrator streams each step over WebSocket, so reviewers can see what informed a recommendation. PostgreSQL stores the production data on Azure, with SQLite for local development.",
  },
  {
    name: "SolSniff",
    title: "Solana research agent",
    repo: "sol-sniff",
    live: "https://solsniffer.vercel.app/",
    tools: ["Next.js", "Groq", "Prisma", "Vercel", "PostgreSQL"],
    summary:
      "An AI research agent that tracks developer activity, on-chain data, news, and social signals to spot emerging Solana trends.",
    detail:
      "The first agent groups evidence from different sources into ranked narratives. The second turns them into build ideas, each with an audience, feasibility assessment, and technical requirements. I used Prisma and Neon PostgreSQL to persist the results and deployed the application on Vercel.",
  },
  {
    name: "ChainSentinel AI",
    title: "Smart contract risk analysis",
    repo: "chainsentinel.ai",
    tools: ["Python", "FastAPI", "MongoDB", "WebSocket", "Next.js"],
    summary:
      "A contract analysis and monitoring platform for Ethereum, Solana, and Aptos.",
    detail:
      "I built Python pipelines for static analysis and risk scoring, then exposed contract scans and reports through FastAPI. WebSocket alerts surface changes in real time, and AI explanations help developers interpret the findings.",
  },
  {
    name: "Quadrant RAG",
    title: "Document search and retrieval",
    repo: "quadrant-rag",
    tools: ["Python", "LangChain", "Docker", "FastAPI", "Vector databases"],
    summary: "A question-answering service for custom document collections.",
    detail:
      "I built the ingestion pipeline from file processing and chunking through embedding and indexing. On each question, the API retrieves relevant passages and sends that context to the language model. Docker packages the services for deployment.",
  },
  {
    name: "Resume Analyzer",
    title: "AI résumé feedback",
    repo: "resume-analyzer",
    live: "https://resume-analyzer-pulse.vercel.app",
    tools: ["AI", "Document analysis"],
    summary:
      "A free tool that reviews a résumé and offers feedback to job seekers.",
    detail:
      "The project focuses on a single task, helping applicants get a second read on their résumé before sending it out. Try the hosted version or explore the implementation on GitHub.",
  },
  {
    name: "Zen Heaven",
    title: "Wellness recommendations",
    repo: "HackHaven2.0",
    live: "https://hack-haven2-0.vercel.app/",
    tools: ["React", "FastAPI", "Twilio", "LangChain", "MongoDB"],
    summary:
      "Mood-aware recommendations and automated safety notifications for a wellness platform.",
    detail:
      "I developed services for sentiment analysis and recommendations, then connected them to Twilio for safety escalation. The sentiment classifier reached 93% precision through model tuning and prompt iteration.",
  },
  {
    name: "dcXspotify",
    title: "Real-time music and chat",
    repo: "dcXspotify",
    tools: ["React", "Node.js", "Socket.io", "MongoDB", "Clerk"],
    summary:
      "A music streaming and chat application with real-time messaging, authentication, and admin tools.",
    detail:
      "The React client connects to an Express API with MongoDB persistence. Socket.io handles the live chat channels, Clerk manages sign-in, and Cloudinary handles media.",
  },
];

function Visual({ index }: { index: number }) {
  return (
    <div
      data-act="crop"
      className={"project-art art-" + index}
      aria-hidden="true"
    >
      <svg viewBox="0 0 560 240" fill="none">
        {index === 0 ? (
          <g transform="translate(280,120)">
            {[116, 93, 70].map((r) => (
              <circle
                key={r}
                r={r}
                stroke="#ccabff"
                strokeOpacity=".23"
                strokeDasharray={r === 93 ? "3 5" : "none"}
              />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} transform={"rotate(" + i * 60 + ")"}>
                <path
                  d="M0,-33V-94 M-22,-14L-78,-45"
                  stroke="#c2a0ff"
                  strokeOpacity=".65"
                />
                <path
                  d="M0,-103L9,-98V-88L0,-83L-9,-88V-98Z"
                  fill="#2b2149"
                  stroke="#d8b8ff"
                />
                <circle cy={-93} r={3.2} fill="#ebdaff" className="spark" />
                <path d="M0,-93L81,-46" stroke="#c8a0ff" strokeOpacity=".55" />
                <path
                  d="M10,-93H62L87,-118H350"
                  stroke="#cca6ff"
                  strokeOpacity=".35"
                />
                <path
                  d="M0,-104V-160"
                  stroke="#c4a4ff"
                  strokeOpacity=".4"
                  strokeDasharray="3 5"
                />
              </g>
            ))}
            {[10, 0, -10].map((y, i) => (
              <path
                key={y}
                transform={"translate(0," + y + ")"}
                d="M-38 0 0 -20 38 0 0 20Z"
                fill={["#5833bd", "#8b60ef", "#dbc6ff"][i]}
                stroke="#ebd9ff"
              />
            ))}
          </g>
        ) : (
          Array.from({ length: 36 }, (_, i) => {
            const points = Array.from({ length: 121 }, (_, j) => {
              const a = j / 120;
              return [
                560 * a,
                120 +
                  (35 * Math.sin(a * 10 + i * 0.11) +
                    48 * Math.cos(a * 18 - i * 0.076)) *
                    Math.sin(a * Math.PI) +
                  i * 1.45 -
                  25,
              ]
                .map((value) => value.toFixed(2))
                .join(",");
            });
            return (
              <polyline
                key={i}
                points={points.join(" ")}
                stroke={i < 16 ? "#84fff1" : "#90acff"}
                strokeOpacity={0.88 - (i % 4) * 0.13}
                strokeWidth=".85"
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

export function Projects() {
  const [index, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = projects[index];
  const open = (i: number) => {
    select(i);
    dialog.current?.showModal();
  };
  return (
    <>
      <div className="grid md:grid-cols-2 gap-6 featured">
        {projects.slice(0, 2).map((p, i) => (
          <button
            key={p.name}
            className="card"
            data-cue=""
            onClick={() => open(i)}
          >
            <Visual index={i} />
            <div className="card-copy">
              <h3 data-act="type">
                {p.name}
                <ArrowUpRight />
              </h3>
              <p>{p.summary}</p>
              <div className="tags">
                {p.tools.slice(0, 4).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="rows">
        {projects.slice(2).map((p, i) => (
          <button key={p.name} data-cue="" onClick={() => open(i + 2)}>
            <strong data-act="type">{p.name}</strong>
            <span data-act="type">{p.title}</span>
            <ArrowRight size={20} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="project-name"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="case">
          <button
            className="close"
            aria-label="Close project"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <p className="eyebrow">{current.title}</p>
          <h2 id="project-name">{current.name}</h2>
          <p>{current.summary}</p>
          <p>{current.detail}</p>
          <div className="tags">
            {current.tools.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="actions flex flex-wrap">
            <a
              className="btn primary"
              href={"https://github.com/Abhilash-0322/" + current.repo}
            >
              <Github size={17} />
              Repository
            </a>
            {current.live && (
              <a className="btn" href={current.live}>
                Live site <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
