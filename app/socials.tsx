import { Github, Linkedin, Mail } from "lucide-react";
const github = "https://github.com/Abhilash-0322";
const linkedin = "https://www.linkedin.com/in/abhilash-maurya-b615b9277/";
export const email = "abhilash.m.git@gmail.com";

export function Socials() {
  return (
    <div className="socials flex items-center" data-part="social">
      <a href={github} aria-label="GitHub">
        <Github />
      </a>
      <a href={linkedin} aria-label="LinkedIn">
        <Linkedin />
      </a>
      <a href="https://x.com/abhilash_glitch" aria-label="X">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-7-6.1 7H1.9l7.8-8.9L1.4 2h7l4.8 6.3L18.9 2Zm-1.1 18h1.8L7.4 3.9H5.5Z" />
        </svg>
      </a>
      <a href={"mailto:" + email} aria-label="Email">
        <Mail />
      </a>
    </div>
  );
}
