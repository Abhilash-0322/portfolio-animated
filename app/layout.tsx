import type { Metadata } from "next";
import "./style.css";

export const metadata: Metadata = {
  title: "Abhilash Maurya — Backend & AI Engineer",
  description:
    "Explore the Python services, multi-agent systems and cloud deployments built by Abhilash Maurya in Delhi NCR, India.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>
            {
              ".studio [data-act],.assembling [data-build],.assembling [data-orbit],.assembling .socials a,.assembling .foreground{opacity:1!important}.transport,.tools button{display:none!important}"
            }
          </style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
