import { Code, CodeXml } from "lucide-react";
import "../styles/developer-signature.css";

// Little Rainbow signature arrangement and sizes, themed for StickyNotes'
// charcoal footer and green accent.
export default function DeveloperSignature({ brandName = "StickyNotes" }) {
  return (
    <div className="dev-sig">
      <p className="dev-sig-copy">
        &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
      </p>

      <div className="dev-sig-row">
        <span className="dev-sig-chip" aria-hidden="true">
          <Code className="dev-sig-icon" strokeWidth={2.5} />
        </span>

        <p className="dev-sig-text">
          Developed by{" "}
          <a
            href="https://creovahouse.com"
            target="_blank"
            rel="noopener noreferrer"
            className="dev-sig-link"
          >
            Creova House
          </a>
        </p>

        <span className="dev-sig-chip" aria-hidden="true">
          <CodeXml className="dev-sig-icon" strokeWidth={2.5} />
        </span>
      </div>

      <p className="dev-sig-services">
        Web Design <span className="dev-sig-dot">·</span>
        Web Development <span className="dev-sig-dot">·</span>
        Mobile Apps
      </p>
    </div>
  );
}
