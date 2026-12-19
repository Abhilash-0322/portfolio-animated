import { FormEvent, useEffect, useRef, useState } from "react";
import { ChevronRight, CornerDownLeft, TerminalSquare } from "lucide-react";

import { DrawingFrame, DrawingRule } from "./drawing";
import { Diagram, flows, type Flow } from "./flows";
const stack = {
  languages: "Python · C++ · JavaScript · SQL",
  backend: "FastAPI · Django · Express.js · WebSockets",
  ai: "LangChain · RAG · Hermes Agent · Text-to-speech · Fine-tuning",
  data: "PostgreSQL · MongoDB · Redis · MySQL · Firebase · Vector databases",
  cloud: "AWS · Azure · Docker · GitHub Actions · Linux · Git",
  frontend: "React · Next.js",
};
const commands: Record<string, string> = {
  ...stack,
  ...Object.fromEntries(
    Object.entries(flows).map(([key, flow]) => [
      "trace " + key,
      flow.description,
    ]),
  ),
  skills: Object.entries(stack)
    .map(([id, tools]) => id.padEnd(11) + tools)
    .join("\n"),
  whoami: "Abhilash Maurya · Backend & AI Engineer · Delhi NCR, India",
  projects:
    "TalentInfra · SolSniff · ChainSentinel AI · Quadrant RAG · Resume Analyzer · Zen Heaven · dcXspotify",
  contact: "abhilash.m.git@gmail.com",
  help: "skills · languages · backend · ai · data · cloud · frontend · whoami · projects · contact · clear · trace talentinfra · trace quadrant · trace solsniff",
};
type Line = { cmd: string; result: string };
export function Terminal() {
  const [history, setHistory] = useState<Line[]>([
    { cmd: "skills", result: commands.skills },
  ]);
  const [flow, setFlow] = useState<Flow>("talentinfra");
  const [query, setQuery] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const hasRunCommand = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const [pointer, setPointer] = useState(1);
  useEffect(() => {
    const output = log.current;
    if (output && hasRunCommand.current) output.scrollTop = output.scrollHeight;
  }, [history]);
  function run(command: string) {
    const cmd = command.trim().toLowerCase();
    if (!cmd) return;
    hasRunCommand.current = true;
    const selected = cmd.slice(6);
    if (cmd.startsWith("trace ") && Object.hasOwn(flows, selected))
      setFlow(selected as Flow);
    const result = Object.hasOwn(commands, cmd)
      ? commands[cmd]
      : "Unknown command. Enter help for the command list.";
    const lines =
      cmd === "clear" ? [] : [...history.slice(-28), { cmd, result }];
    setHistory(lines);
    setPointer(lines.length);
    setQuery("");
    field.current?.focus({ preventScroll: true });
  }
  return (
    <div className="terminal">
      <div className="console" data-draw-panel="">
        <DrawingFrame />
        <div className="term-bar">
          <span data-act="stamp" className="terminal-icon">
            <TerminalSquare size={16} aria-hidden="true" />
          </span>
          <strong data-act="type">abhilash@portfolio ~</strong>
          <span className="terminal-status" data-act="type">
            Interactive
          </span>
          <DrawingRule />
        </div>
        <div className="term-body">
          <div ref={log} role="log" aria-label="Command output" tabIndex={0}>
            {history.map(({ cmd, result }, i) => (
              <div key={i + cmd} className="term-line">
                <div>
                  <span data-act="stamp" className="prompt-chevron">
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>{" "}
                  <span data-act="type" className="command">
                    {cmd}
                  </span>
                </div>
                {result.split("\n").map((line, n) => (
                  <div data-act="type" key={n}>
                    {cmd === "skills" ? (
                      <>
                        <em>{line.slice(0, 11).trim()}</em>
                        <span>{line.slice(11)}</span>
                      </>
                    ) : (
                      line
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              run(query);
            }}
          >
            <DrawingRule />
            <span data-act="stamp" className="prompt-chevron">
              <ChevronRight size={16} aria-hidden="true" />
            </span>
            <div className="prompt-input">
              <input
                aria-label="Portfolio command"
                ref={field}
                autoCapitalize="off"
                spellCheck="false"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={100}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                  e.preventDefault();
                  const next = Math.min(
                    history.length,
                    Math.max(0, pointer + (e.key === "ArrowUp" ? -1 : 1)),
                  );
                  setPointer(next);
                  setQuery(history[next]?.cmd ?? "");
                }}
              />
              {!query && (
                <span
                  className="prompt-hint"
                  key="hint"
                  data-act="type"
                  aria-hidden="true"
                >
                  Type help for commands
                </span>
              )}
            </div>
            <button aria-label="Run command" data-act="stamp">
              <CornerDownLeft size={17} />
            </button>
          </form>
        </div>
      </div>
      <Diagram name={flow} />
      <div className="suggestions" data-draw-panel="">
        <DrawingFrame />
        <span data-act="type">Try</span>
        {[
          "skills",
          "trace talentinfra",
          "trace quadrant",
          "trace solsniff",
          "whoami",
          "help",
          "clear",
        ].map((cmd) => (
          <button
            key={cmd}
            className="terminal-chip"
            data-draw-panel=""
            aria-label={cmd}
            onClick={() => run(cmd)}
          >
            <DrawingFrame rounded={30} />
            <span data-act="type">{cmd}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
