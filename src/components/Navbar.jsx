import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
    { to: "/", label: "Home" },
    { to: "/menu", label: "Menu" },
    { to: "/about", label: "About" },
    { to: "/reservation", label: "Reserve a Table" },
    { to: "/contact", label: "Contact" },
    { to: "/admin/login", label: "Admin" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);

    return (
        <header className="site-header">
            <div className="site-header-inner">
                <Link className="brand" to="/" aria-label="Sunday Club home" onClick={() => setOpen(false)}>
                    <span className="brand-flower" aria-hidden="true">✳</span>
                    <span>sunday club<span className="brand-dot">.</span></span>
                </Link>
                <button
                    className="menu-toggle"
                    type="button"
                    aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={open}
                    aria-controls="site-navigation"
                    onClick={() => setOpen((value) => !value)}
                >
                    <span aria-hidden="true">{open ? "×" : "☰"}</span>
                </button>
                <nav id="site-navigation" className={`site-navigation ${open ? "is-open" : ""}`} aria-label="Main navigation">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === "/"}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </header>
    );
}
