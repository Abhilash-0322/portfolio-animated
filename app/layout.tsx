import type { Metadata } from "next";
import "./style.css";

export const metadata: Metadata = {
  title: "Abhilash Maurya · Backend & AI Engineer",
  description:
    "Python APIs, AI agents and cloud infrastructure. Explore Abhilash Maurya’s engineering projects, experience and résumé.",
  icons: { icon: "/icon.svg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>
            {
              ".building [data-part]{opacity:1!important}.control,.sound{display:none!important}"
            }
          </style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
