import { FormEvent, useEffect, useRef, useState } from "react";
import { CornerDownLeft, TerminalSquare } from "lucide-react";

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
export function Terminal({ paused }: { paused: boolean }) {
  const [history, setHistory] = useState<Line[]>([
    { cmd: "skills", result: commands.skills },
  ]);
  const [flow, setFlow] = useState<Flow>("talentinfra");
  const [query, setQuery] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [started, start] = useState(false);
  const [pointer, setPointer] = useState(1);
  useEffect(() => {
    const watcher = new IntersectionObserver(([item]) => {
      if (item.isIntersecting) {
        start(true);
        watcher.disconnect();
      }
    });
    watcher.observe(log.current!);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    log.current!.scrollTop = log.current!.scrollHeight;
  }, [history]);
  function run(command: string) {
    const cmd = command.trim().toLowerCase();
    if (!cmd) return;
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
    <div className="terminal" data-cue="">
      <div className="console">
        <div className="term-bar">
          <TerminalSquare size={16} /> abhilash@portfolio ~{" "}
          <span>Interactive</span>
        </div>
        <div className="term-body">
          <div ref={log} role="log" aria-label="Command output" tabIndex={0}>
            {history.map(({ cmd, result }, i) => (
              <div key={i + cmd} className="term-line">
                <div>
                  <b>❯</b>{" "}
                  <span
                    data-act={i === 0 ? "type" : undefined}
                    className="command"
                  >
                    {cmd}
                  </span>
                </div>
                {result.split("\n").map((line, n) => (
                  <div
                    className={
                      started && !paused && i === history.length - 1
                        ? "term-row"
                        : ""
                    }
                    style={{
                      animationDelay:
                        (history.length === 1 && cmd === "skills" ? 810 : 0) +
                        n * 115 +
                        "ms",
                    }}
                    key={n}
                  >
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
            <b>❯</b>
            <input
              aria-label="Portfolio command"
              ref={field}
              autoCapitalize="off"
              spellCheck="false"
              autoComplete="off"
              placeholder="Type help for commands"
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
            <button aria-label="Run command">
              <CornerDownLeft size={17} />
            </button>
          </form>
        </div>
      </div>
      <Diagram name={flow} />
      <div className="suggestions">
        <span>Try</span>
        {[
          "skills",
          "trace talentinfra",
          "trace quadrant",
          "trace solsniff",
          "whoami",
          "help",
          "clear",
        ].map((cmd) => (
          <button key={cmd} onClick={() => run(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
