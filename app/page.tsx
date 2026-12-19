"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  AudioLines,
  Check,
  ChevronDown,
  Download,
  Menu,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { Socials } from "./socials";
import { Orbit } from "./orbit";
import { runSwarm } from "./swarm";
import { Sections } from "./sections";

const links = ["Home", "Projects", "Experience", "Stack", "About", "Contact"];
const tracks = [
  { name: "Halo", bpm: 96, file: "halo" },
  { name: "Prism", bpm: 112, file: "prism" },
  { name: "Rush", bpm: 128, file: "rush" },
];
const agents = ["Nova", "Pixel", "Echo", "Atlas"];

function Sound({ audio }: { audio: React.RefObject<HTMLAudioElement> }) {
  const [track, setTrack] = useState(0);
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node)) {
        setOpen(false);
        setError(false);
      }
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, []);
  async function play(i: number) {
    const player = audio.current!;
    setError(false);
    setTrack(i);
    if (!player.getAttribute("src") || track !== i)
      player.src = "/" + tracks[i].file + ".mp3";
    player.volume = 0.46;
    try {
      await player.play();
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError(true);
    }
  }
  return (
    <div
      className="sound relative flex items-center"
      ref={panel}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <audio
        ref={audio}
        loop
        data-bpm={tracks[track].bpm}
        onPlaying={() => setOn(true)}
        onPause={() => setOn(false)}
      />
      <button
        className="inline-flex items-center gap-2"
        aria-label={on ? "Mute music" : "Play music"}
        aria-pressed={on}
        onClick={() => (on ? audio.current?.pause() : play(track))}
      >
        {on ? (
          <span className="equalizer">
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} />
            ))}
          </span>
        ) : (
          <AudioLines size={19} />
        )}
        <span className="sound-text">
          {on ? tracks[track].name : "Sound off"}
        </span>
      </button>
      <button
        className="track-toggle"
        aria-label="Choose soundtrack"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ChevronDown size={14} />
      </button>
      {(open || error) && (
        <div className="tracks">
          <div className="mono">
            {error ? "Playback unavailable" : "Soundtrack"}
          </div>
          {tracks.map((t, i) => (
            <button
              key={t.name}
              onClick={() => {
                play(i);
                setOpen(false);
              }}
            >
              {t.name} <span>{t.bpm} BPM</span>
              {track === i && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Header({ audio }: { audio: React.RefObject<HTMLAudioElement> }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("Home");
  useEffect(() => {
    const sections = links.map((name) =>
      document.getElementById(name.toLowerCase())!,
    );
    const update = () => {
      const current = sections
        .filter(
          (s) => s.getBoundingClientRect().top < window.innerHeight * 0.39,
        )
        .pop();
      setActive(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3
          ? "Contact"
          : links[sections.indexOf(current!)] || "Home",
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") setMenu(false);
      }}
    >
      <div className="wrap topbar flex items-center justify-between">
        <a
          href="#home"
          className="brand"
          aria-label="Abhilash Maurya home"
          onClick={() => setMenu(false)}
        >
          <svg
            viewBox="0 0 64 34"
            width="57"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 31 15 3h7l5 28h-7l-1-6H11l3.2-6h3.9L17 12 7.4 31Zm29 0L25 3h7l7 15L49 3h6l-3 28h-7l1.8-15-9 13-6-13 2.5 15Z" />
            <circle cx="60" cy="28" r="3.6" fill="#b595ff" />
          </svg>
        </a>
        <nav className={menu ? "open" : ""} aria-label="Main">
          {links.map((link) => (
            <a
              key={link}
              href={"#" + link.toLowerCase()}
              aria-current={link === active ? "location" : undefined}
              onClick={() => setMenu(false)}
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="flex items-center tools">
          <Sound audio={audio} />
          <a
            href="/Abhilash-Maurya.pdf"
            download
            className="resume inline-flex items-center"
          >
            Résumé <Download size={15} />
          </a>
          <button
            className="menu"
            aria-expanded={menu}
            aria-label="Navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const hero = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [paused, setPaused] = useState(false);
  const [building, setBuilding] = useState(true);
  const [round, setRound] = useState(0);
  const strikeId = useRef("");
  const [storm, setStorm] = useState("");
  useLayoutEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setPaused(reduce.matches);
      if (reduce.matches) setBuilding(false);
    };
    sync();
    if ((location.hash && location.hash !== "#home") || window.scrollY > 30)
      setBuilding(false);
    const choices = ["projects", "experience", "stack", "about", "contact"];
    let previous: string | null = null;
    try {
      previous = sessionStorage.getItem("strike");
    } catch {}
    const available = choices.filter((id) => id !== previous);
    const next = (strikeId.current ||=
      available[Math.floor(Math.random() * available.length)]);
    try {
      sessionStorage.setItem("strike", next);
    } catch {}
    setStorm(next);
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    if (!building) return;
    let dispose: (() => void) | undefined;
    let active = true;
    const finish = () => setBuilding(false);
    const interrupt = () => {
      if (window.scrollY > 50) finish();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    document.fonts.ready.then(() => {
      if (!active) return;
      if (!hero.current?.animate) {
        finish();
        return;
      }
      dispose = runSwarm(hero.current!, round > 0, finish);
    });
    window.addEventListener("scroll", interrupt);
    window.addEventListener("resize", finish);
    window.addEventListener("keydown", escape);
    return () => {
      active = false;
      dispose?.();
      window.removeEventListener("scroll", interrupt);
      window.removeEventListener("resize", finish);
      window.removeEventListener("keydown", escape);
    };
  }, [round, building]);
  // Follow the playback clock, including after a track change or tab suspension.
  useEffect(() => {
    if (paused || building) return;
    const nodes = Array.from(
      hero.current!.querySelectorAll<HTMLElement>(".agent"),
    );
    const player = audio.current!;
    let raf = 0;
    const dance = () => {
      const beat = (player.currentTime * Number(player.dataset.bpm)) / 60;
      nodes.forEach((node, i) => {
        const phase = ((beat + i * 0.25) * Math.PI) / 4;
        const impact = Math.exp(-5 * ((beat + i * 0.25) % 1));
        const spread = player.dataset.bpm === "128" ? 1.45 : 1;
        node.style.transform =
          "translate(" +
          Math.sin(phase) * 17 * spread +
          "px," +
          Math.cos(phase * 2) * 10 * spread +
          "px) scale(" +
          (1 + impact * 0.085) +
          ")";
      });
      raf = requestAnimationFrame(dance);
    };
    const reset = () => {
      cancelAnimationFrame(raf);
      nodes.forEach((node) => node.style.removeProperty("transform"));
    };
    function begin() {
      reset();
      dance();
    }
    if (!player.paused) begin();
    player.addEventListener("playing", begin);
    player.addEventListener("pause", reset);
    return () => {
      reset();
      player.removeEventListener("playing", begin);
      player.removeEventListener("pause", reset);
    };
  }, [building, paused]);
  return (
    <div className={paused ? "paused" : ""}>
      <a href="#projects" className="skip">
        Skip to projects
      </a>
      <Header audio={audio} />
      <main>
        <section
          className={"hero " + (building ? "building" : "")}
          id="home"
          ref={hero}
        >
          <div className="wrap stage">
            <div className="copy">
              <p
                data-part="available"
                className="availability flex items-center"
              >
                <i />
                Available for work
              </p>
              <h1>
                <span data-part="first">Abhilash</span>
                <span data-part="last">
                  Maurya<span className="period">.</span>
                </span>
              </h1>
              <div data-part="role" className="role flex items-center">
                <span aria-hidden="true">&gt;_</span>Backend &amp; AI Engineer
                <i />
              </div>
              <p data-part="bio" className="bio">
                I build Python APIs, multi-agent systems, and the cloud
                infrastructure that keeps them running.
              </p>
              <div data-part="actions" className="actions flex items-center">
                <a href="#projects" className="btn primary">
                  View projects <ArrowDownRight size={18} />
                </a>
                <a href="#contact" className="btn">
                  Get in touch <ArrowUpRight size={18} />
                </a>
              </div>
              <Socials />
            </div>
            <div className="scene" aria-hidden="true">
              <div className="art" data-part="art">
                <Orbit paused={paused} audio={audio} />
              </div>
              {agents.map((agent, i) => (
                <div className={"agent a" + i} key={agent}>
                  <div>
                    <svg
                      width="26"
                      height="29"
                      viewBox="0 0 26 29"
                      fill="currentColor"
                    >
                      <path
                        d="M2 2 23 16 12 17 6.5 26Z"
                        stroke="#fff"
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{agent}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="wrap footline flex items-center justify-between">
            <a
              href="#projects"
              className="explore inline-flex items-center gap-3"
            >
              <ArrowDown size={15} /> Scroll to explore
            </a>
            <div className="flex items-center control">
              {building ? (
                <>
                  <div className="meter">
                    <i className="build-meter" />
                  </div>
                  <button onClick={() => setBuilding(false)}>
                    Skip build <X size={14} />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "instant" });
                    setRound((v) => v + 1);
                    setBuilding(true);
                  }}
                >
                  <RotateCcw size={15} />
                  Replay build
                </button>
              )}
              <button
                aria-label={paused ? "Resume motion" : "Pause motion"}
                onClick={() => {
                  setBuilding(false);
                  setPaused(!paused);
                }}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>
          </div>
        </section>
        <Sections paused={paused} storm={storm} />
      </main>
    </div>
  );
}
