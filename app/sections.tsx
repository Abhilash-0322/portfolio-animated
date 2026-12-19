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

function Chapter({
  id,
  heading,
  number,
  children,
}: {
  id: string;
  heading: string;
  number: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="wrap chapter">
      <div className="chapter-title" data-cue="">
        <div data-act="stamp" className="eyebrow">
          / 0{number}
        </div>
        <h2 data-act="type">{heading}</h2>
      </div>
      {children}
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
      <div data-cue="" className="contact-line flex items-center">
        <a data-act="type" href={"mailto:" + email}>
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

export function Sections({ paused }: { paused: boolean }) {
  return (
    <>
      <Chapter id="work" heading="Selected projects" number="1">
        <Projects />
      </Chapter>
      <Chapter id="experience" heading="Experience" number="2">
        <article className="job" data-cue="">
          <div>
            <h3 data-act="type">Spearmint Technologies</h3>
            <small>Aug 2026 · Remote · Part-time</small>
          </div>
          <div>
            <h3 data-act="type">AI Engineer Intern</h3>
            <p>
              I spent a month working on voice and agent features with a remote
              engineering team.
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
        <article className="job" data-cue="">
          <div>
            <h3 data-act="type">Innogeeks Club, KIET</h3>
            <small>Nov 2023 – Present · Ghaziabad</small>
          </div>
          <div>
            <h3 data-act="type">AI/ML Coordinator</h3>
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
      <Chapter id="stack" heading="Technical skills" number="3">
        <Terminal paused={paused} />
      </Chapter>
      <Chapter id="about" heading="About me" number="4">
        <div className="about-grid">
          <aside data-cue="">
            <span data-act="type">
              <MapPin size={16} />
              Delhi NCR, India
            </span>
            <p>
              KIET Group of Institutions
              <br />
              Information Technology · 2027
            </p>
          </aside>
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
      <Chapter id="contact" heading="Get in touch" number="5">
        <Contact />
      </Chapter>
    </>
  );
}
