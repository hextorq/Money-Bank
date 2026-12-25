function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              money and monkey<span>.</span>
            </a>
            <p>Made with love.</p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="/home">Home</a>
            <a href="/workspace">Work Space</a>
            <a href="https://hextorq.tech/">hextorq.tech</a>
          </div>

          <div className="footer-links">
            <h3>Products</h3>
            {/* Placeholder links: replace "#" with real addresses */}
            <a href="#">Expense Tracker</a>
            <a href="#">Budget Planner</a>
          </div>

          <div className="footer-contact">
            <h3>Get in Touch</h3>
            <p>Have a question or try?</p>
            <a href="mailto:hello@hextorq.tech">
              hello@hextorq.tech
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} money and monkey, All rights reserved.</p>

          <div className="footer-socials">
            <a href="https://www.instagram.com/hextorq"
               target="_blank"
               rel="noreferrer"
               aria-label="Instagram"
               title="Instagram">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/hextorq-technologies/posts/"
               target="_blank"
               rel="noreferrer"
               aria-label="LinkedIn"
               title="LinkedIn">
              <svg width="22" height="22" viewBox="0 0 24 24"
                   fill="currentColor" aria-hidden="true">
                <path d="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v2c.6-1.2 2-2.2 4-2.2 3 0 4 2 4 5V21h-4v-6.5c0-1.5-.4-2.5-1.8-2.5S14 13 14 14.8V21h-4z" />
              </svg>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default Footer;