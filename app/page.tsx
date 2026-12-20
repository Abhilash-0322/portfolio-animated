"use client";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { Socials } from "./socials";
import { Sections } from "./sections";
import { Portrait } from "./portrait";
import { direct, type Director } from "./director";
import { cursorConfig, cursorSpeeds } from "./cursor.config";

const links = ["Work", "Experience", "Stack", "About", "Contact"];
function Header() {
  const [open, toggle] = useState(false);
  const [light, theme] = useState(false);
  const [active, activate] = useState("");
  useEffect(() => {
    const nodes = links.map((name) =>
      document.getElementById(name.toLowerCase())!,
    );
    const follow = () => {
      let index = nodes.findLastIndex(
        (s) => s.getBoundingClientRect().top < innerHeight * 0.36,
      );
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 5)
        index = nodes.length - 1;
      activate(links[index] || "");
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="wrap bar">
        <a
          className="sign"
          href="#home"
          aria-label="Abhilash Maurya home"
          onClick={() => toggle(false)}
        >
          <svg
            width="56"
            viewBox="0 0 48 40"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M2 36 26 4h9l8 32h-9l-1.6-7H17.5l-5.2 7ZM22.6 22h8.2l-2.2-11Z"
            />
          </svg>
        </a>
        <nav className={open ? "shown" : ""} aria-label="Main">
          {links.map((link) => (
            <a
              data-build="nav"
              data-act="type"
              aria-label={link}
              key={link}
              href={"#" + link.toLowerCase()}
              onClick={() => toggle(false)}
              aria-current={active === link ? "location" : undefined}
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label={
              light ? "Switch to dark theme" : "Switch to light theme"
            }
            onClick={() => {
              theme(!light);
              document.documentElement.classList.toggle("light", !light);
            }}
          >
            {light ? <Moon size={18} /> : <Sun size={19} />}
          </button>
          <a
            data-build="resume"
            className="resume"
            href="/Abhilash-Maurya.pdf"
            download
          >
            Résumé <Download size={15} />
          </a>
          <button
            className="menu"
            aria-expanded={open}
            aria-label="Navigation"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<Director>();
  const [running, run] = useState(true);
  const [paused, pause] = useState(false);
  const [still, reduce] = useState(false);
  const [speed, rate] = useState<number>(cursorConfig.defaultSpeed);
  const [take, replay] = useState(0);
  useLayoutEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      reduce(query.matches);
      if (query.matches) {
        run(false);
        engine.current?.skip();
      }
    }
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    const node = root.current!;
    let live = true;
    const finish = () => {
      run(false);
      pause(false);
    };
    if (
      !take &&
      (matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (location.hash && location.hash !== "#home") ||
        scrollY > 25)
    )
      finish();
    const player = direct(node, finish);
    engine.current = player;
    document.fonts.ready.then(() => {
      if (live) player.start();
    });
    return () => {
      live = false;
      player.dispose();
    };
  }, [take]);
  useEffect(() => {
    engine.current?.settings(speed, paused, still);
  }, [speed, paused, still, take]);
  function again() {
    window.scrollTo({ top: 0, behavior: "instant" });
    reduce(false);
    run(true);
    pause(false);
    replay((n) => n + 1);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") engine.current?.skip();
      if (e.altKey && e.shiftKey && e.code === "KeyR" && !e.repeat) again();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div
      ref={root}
      className={
        "studio" +
        (running ? " assembling" : "") +
        (still || paused ? " still" : "") +
        (still ? " motion-off" : "")
      }
    >
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Header />
      <main>
        <section id="home" className="hero">
          <div className="stage wrap">
            <div className="intro">
              <div className="role" data-build="role">
                <b />
                Backend &amp; AI Engineer
              </div>
              <h1 aria-label="Abhilash Maurya">
                <span data-build="first">Abhilash</span>{" "}
                <em data-build="last">Maurya.</em>
              </h1>
              <p data-build="bio">
                I build Python APIs, AI agents, and the cloud infrastructure
                that keeps them running.
              </p>
              <div className="actions">
                <a data-build="work" className="btn primary" href="#work">
                  View work <ArrowDownRight size={18} />
                </a>
                <a data-build="contact" className="btn" href="#contact">
                  Get in touch <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
            <Portrait />
          </div>
          <div className="foot wrap">
            <div className="transport">
              {running ? (
                <>
                  <button
                    aria-label={paused ? "Resume build" : "Pause build"}
                    onClick={() => pause(!paused)}
                  >
                    {paused ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                  <div className="progress">
                    <span data-build="building">Building</span>
                    <i />
                    <output aria-live="off">00%</output>
                  </div>
                  <button
                    onClick={() =>
                      rate(
                        cursorSpeeds[
                          (cursorSpeeds.indexOf(speed) + 1) %
                            cursorSpeeds.length
                        ],
                      )
                    }
                    aria-label="Build speed"
                  >
                    {speed}×
                  </button>
                  <button
                    className="skip-build"
                    aria-label="Skip"
                    onClick={() => engine.current?.skip()}
                  >
                    <span data-build="skip-label">Skip</span>{" "}
                    <SkipForward size={13} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={again} aria-label="Replay build">
                    <RotateCcw size={15} />
                    <span data-act="type">Replay build</span>
                  </button>
                  <button
                    aria-label={still ? "Resume motion" : "Pause motion"}
                    onClick={() => reduce(!still)}
                  >
                    {still ? <Play size={14} /> : <Pause size={14} />}
                  </button>
                </>
              )}
            </div>
            <a
              className="down"
              aria-label="Scroll to selected work"
              href="#work"
            >
              <ArrowDown size={18} />
            </a>
            <Socials />
          </div>
        </section>
        <Sections />
      </main>
      <div className="layer" aria-hidden="true" />
    </div>
  );
}
