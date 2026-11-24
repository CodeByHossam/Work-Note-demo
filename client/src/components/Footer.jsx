import "../styles/footer.css";
import DeveloperSignature from "./DeveloperSignature";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow" aria-hidden="true" />

      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-brand-mark" aria-hidden="true">
              S
            </div>
            <div>
              <h3>StickyNotes</h3>
              <p>
                Keep your ideas organized, simple, and accessible.
              </p>
            </div>
          </div>

          <nav className="footer-nav" aria-label="Footer">
            <div className="footer-nav-group">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
            </div>
            <div className="footer-nav-group">
              <h4>Support</h4>
              <a href="#">Contact</a>
            </div>
          </nav>
        </div>

        <div className="footer-bottom">
          <DeveloperSignature brandName="StickyNotes" />
        </div>
      </div>
    </footer>
  );
}
