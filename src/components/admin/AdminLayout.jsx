import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOutAdmin } from "../../admin/adminAuth";

const navItems = [
    ["/admin", "Overview", true],
    ["/admin/categories", "Menu categories"],
    ["/admin/menus", "Menu items"],
    ["/admin/team", "Team members"],
    ["/admin/testimonials", "Testimonials"],
    ["/admin/hours", "Opening hours"],
    ["/admin/reservations", "Reservations"],
    ["/admin/messages", "Contact messages"],
];

export default function AdminLayout() {
    const navigate = useNavigate();

    function logout() {
        signOutAdmin();
        navigate("/admin/login", { replace: true });
    }

    return (
        <div className="admin-shell">
            <aside className="admin-sidebar">
                <Link className="admin-brand" to="/">sunday club<span>.</span></Link>
                <p className="admin-sidebar-label">MANAGEMENT</p>
                <nav aria-label="Admin sections">
                    {navItems.map(([path, label, end]) => (
                        <NavLink key={path} to={path} end={Boolean(end)} className={({ isActive }) => `admin-nav-link ${isActive ? "is-active" : ""}`}>
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <button className="admin-logout" type="button" onClick={logout}>Sign out</button>
            </aside>
            <main className="admin-main"><Outlet /></main>
        </div>
    );
}
