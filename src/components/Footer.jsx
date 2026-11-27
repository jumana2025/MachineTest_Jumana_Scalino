import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

export default function Footer() {
    return (
        <footer className="site-footer">
            <Link className="footer-brand" to="/">sunday club<span>.</span></Link>
            <p>© {currentYear} Sunday Club. A little good, every day.</p>
            <a href="mailto:hello@sundayclub.cafe">Say hello <span aria-hidden="true">↗</span></a>
        </footer>
    );
}
