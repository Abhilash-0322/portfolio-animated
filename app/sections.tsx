import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail, MapPin } from "lucide-react";
import { email, Socials } from "./socials";
import { Projects } from "./projects";
import { Terminal } from "./terminal";

const profiles = [
  ["LeetCode", "https://leetcode.com/u/Abhilash_Maurya/"],
  ["Codeforces", "https://codeforces.com/profile/mauryaabhi2003"],
  ["GeeksForGeeks", "https://www.geeksforgeeks.org/profile/mauryaabqern"],
  ["HackerRank", "https://www.hackerrank.com/profile/abhilash_0322"],
];

// The two energy fronts meet once as the selected section enters view.
function Strike() {
  return (
    <div aria-hidden="true" className="strike">
      <svg viewBox="0 0 400 150" fill="none">
        <g className="front" stroke="#78ffaf">
          {[16, 26, 39, 55, 73].map((n) => (
            <ellipse
              key={n}
              cx={190 - n * 0.42}
              cy="75"
              rx={n * 0.42}
              ry={n}
              transform="rotate(18 178 75)"
              opacity={1 - n / 90}
            />
          ))}
          <path d="M0 97 114 70 109 79 197 75 84 87 88 81Z" fill="#9fffda" />
        </g>
        <g className="bolt" stroke="#c5efff" strokeWidth="2">
          <path d="M397 12 354 32 335 31 316 48 290 42 264 66 254 59 231 74 190 75M364 148 309 111 282 113 273 94 230 88 219 76" />
          <path
            strokeWidth=".8"
            d="M317 47 342 52 350 67 394 73M268 63 265 34 286 15 282 2M307 111 334 86 382 98 399 91M226 77 242 118 270 145"
          />
        </g>
        <g className="blast" stroke="#c0ffd7">
          {Array.from({ length: 26 }, (_, i) => (
            <path
              key={i}
              d={"M" + (16 + (i % 6) * 4) + " 0h" + (8 + (i % 4) * 9)}
              transform={"translate(190 75) rotate(" + i * 137.5 + ")"}
            />
          ))}
          <circle cx="190" cy="75" r="34" />
          <circle cx="190" cy="75" r="21" fill="#eefffa" />
        </g>
      </svg>
    </div>
  );
}

function Chapter({
  id,
  heading,
  number,
  storm,
  children,
}: {
  id: string;
  heading: string;
  number: string;
  storm: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          ref.current?.classList.add("seen");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -9% 0px" },
    );
    observer.observe(ref.current!);
    const pointers = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("assembled");
          pointers.unobserve(entry.target);
        }
      },
      { threshold: 0.17 },
    );
    ref
      .current!.querySelectorAll(
        ".project-art, .job, .terminal, figure, .contact-line",
      )
      .forEach((el) => pointers.observe(el));
    return () => {
      observer.disconnect();
      pointers.disconnect();
    };
  }, []);
  return (
    <section id={id} ref={ref} className="wrap chapter">
      <div className="chapter-title">
        <div className="eyebrow">{"0" + number + " / " + id}</div>
        <div className="trace-title">
          <h2>
            {heading}
            <span className="period">.</span>
          </h2>
          <svg className="pen" viewBox="0 0 26 29" aria-hidden="true">
            <path
              d="M2 2 23 16 12 17 6.5 26Z"
              fill="currentColor"
              stroke="white"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {storm === id && <Strike />}
      </div>
      <div className="contents-inner">{children}</div>
    </section>
  );
}

function Contact() {
  const [feedback, show] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      show("Copied");
    } catch {
      show("Select the address to copy it manually.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => show(""), 2600);
  }
  return (
    <>
      <div className="contact-line flex items-center">
        <a href={"mailto:" + email}>
          <Mail size={23} />
          {email}
        </a>
        <button aria-label="Copy email" onClick={copy}>
          {feedback === "Copied" ? <Check size={19} /> : <Copy size={19} />}
        </button>
      </div>
      <div className="feedback" role="status">
        {feedback}
      </div>
      <footer>
        <Socials />
        <span>© {new Date().getFullYear()} Abhilash Maurya</span>
        <a href="#home">
          Back to top <ArrowUp size={15} />
        </a>
      </footer>
    </>
  );
}

export function Sections({
  paused,
  storm,
}: {
  paused: boolean;
  storm: string;
}) {
  return (
    <>
      <Chapter
        id="projects"
        heading="Selected projects"
        number="1"
        storm={storm}
      >
        <Projects />
      </Chapter>
      <Chapter id="experience" heading="Experience" number="2" storm={storm}>
        <article className="job">
          <div>
            <h3>Spearmint Technologies</h3>
            <small>Aug 2026 · Remote · Part-time</small>
          </div>
          <div>
            <h3>AI Engineer Intern</h3>
            <p>
              My month at Spearmint covered three parts of building a
              voice-enabled AI product.
            </p>
            <ul>
              <li>
                <strong>Voice pipelines.</strong> I helped build text-to-speech
                pipelines for converting generated text into spoken responses.
              </li>
              <li>
                <strong>Data and fine-tuning.</strong> I gathered source
                material through web scraping and helped fine-tune AI models.
              </li>
              <li>
                <strong>Agent development.</strong> I collaborated with the
                engineering team on agent workflows built with Hermes Agent.
              </li>
            </ul>
          </div>
        </article>
        <article className="job">
          <div>
            <h3>Innogeeks Club, KIET</h3>
            <small>Nov 2023 – Present · Ghaziabad</small>
          </div>
          <div>
            <h3>AI/ML Coordinator</h3>
            <p>
              I led at least five AI and full-stack projects from API and
              database design through deployment. At hackathons, I coordinated
              teams of three to six developers and reviewed their designs.
            </p>
            <p>
              I’ve also mentored at least six developers in Python, FastAPI, and
              machine learning, helping them bring their first prototypes to a
              demo.
            </p>
          </div>
        </article>
      </Chapter>
      <Chapter id="stack" heading="Technical skills" number="3" storm={storm}>
        <Terminal paused={paused} />
      </Chapter>
      <Chapter id="about" heading="About me" number="4" storm={storm}>
        <div className="about-grid">
          <figure>
            <Image
              src="/abhilash.jpeg"
              width={1200}
              height={1599}
              alt="Abhilash Maurya at an outdoor event"
            />
            <figcaption>
              <MapPin size={15} /> Delhi NCR, India
            </figcaption>
          </figure>
          <div>
            <h3>I’m Abhilash, a backend and AI engineer based in Ghaziabad.</h3>
            <p>
              I like working on what happens between a request and a response.
              That might mean deciding which documents an AI agent should
              retrieve, how to stream a result, or how to deploy the service
              behind it.
            </p>
            <p>
              I’m studying Information Technology at KIET Group of Institutions,
              graduating in 2027. I hold the AWS Certified Cloud Practitioner
              and Google AI Essentials certifications.
            </p>
            <h4>Highlights</h4>
            <ul>
              <li>
                Won a solo AI agent hackathon track with 500+ participants.
              </li>
              <li>
                Part of the MLH Solana track winning team at Brainwave, AIMS
                DTU.
              </li>
              <li>
                Co-inventor on an IoT and AI telemedicine patent application,
                published in India in April 2025 (202511018153A).
              </li>
              <li>
                Contributed to OpenClaw and Gemini CLI, and participated in
                GSSOC and Hacktoberfest.
              </li>
            </ul>
            <div className="profiles flex flex-wrap">
              {profiles.map(([label, url]) => (
                <a href={url} key={label}>
                  {label}
                  <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </Chapter>
      <Chapter id="contact" heading="Get in touch" number="5" storm={storm}>
        <Contact />
      </Chapter>
    </>
  );
}
