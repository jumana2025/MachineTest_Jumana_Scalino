import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import cafeService from "../../api/cafeService";
import menuService from "../../api/menuService";
import { asArray } from "../../api/responseUtils";

const cards = [
    { key: "menus", label: "Menu items", path: "/admin/menus", load: menuService.getMenus },
    { key: "categories", label: "Categories", path: "/admin/categories", load: menuService.getCategories },
    { key: "teams", label: "Team members", path: "/admin/team", load: cafeService.getTeams },
    { key: "testimonials", label: "Testimonials", path: "/admin/testimonials", load: cafeService.getTestimonials },
    { key: "hours", label: "Opening hour records", path: "/admin/hours", load: cafeService.getOpeningHours },
    { key: "reservations", label: "Reservations", path: "/admin/reservations", load: cafeService.getReservations },
    { key: "messages", label: "Contact messages", path: "/admin/messages", load: cafeService.getMessages },
];

export default function AdminOverview() {
    const [counts, setCounts] = useState({});
    const [loading, setLoading] = useState(true);

    const loadCounts = useCallback(async () => {
        const results = await Promise.all(cards.map(async (card) => {
            try {
                const response = await card.load();
                return [card.key, { count: asArray(response).length, error: "" }];
            } catch (error) {
                return [card.key, { count: null, error: error.message }];
            }
        }));
        return Object.fromEntries(results);
    }, []);

    useEffect(() => {
        let active = true;
        loadCounts().then((result) => {
            if (!active) return;
            setCounts(result);
            setLoading(false);
        });
        return () => { active = false; };
    }, [loadCounts]);

    async function refresh() {
        setLoading(true);
        setCounts(await loadCounts());
        setLoading(false);
    }

    return (
        <div className="admin-content">
            <div className="admin-page-heading">
                <div><p className="eyebrow">SUNDAY CLUB / ADMIN</p><h1>Overview</h1><p>Live records from the café API.</p></div>
                <button className="admin-secondary-button" type="button" onClick={refresh} disabled={loading}>{loading ? "Loading…" : "Refresh data"}</button>
            </div>
            <div className="admin-stat-grid">
                {cards.map((card) => (
                    <Link className="admin-stat-card" to={card.path} key={card.key}>
                        <span>{card.label}</span>
                        <strong>{loading ? "…" : counts[card.key]?.error ? "—" : counts[card.key]?.count ?? "—"}</strong>
                        {counts[card.key]?.error && <small title={counts[card.key].error}>Could not load</small>}
                    </Link>
                ))}
            </div>
            <p className="admin-safety-note">Only manage records you are authorized to change. Keep any test records clearly prefixed with your name.</p>
        </div>
    );
}
