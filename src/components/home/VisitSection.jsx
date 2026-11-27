import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import cafeService from "../../api/cafeService";
import { asArray, getId, readField } from "../../api/responseUtils";

function formatHours(item) {
    const timeRange = String(readField(item, "TimeRange", "")).trim();
    const isClosed = Boolean(readField(item, "IsClosed", false));

    if (timeRange.toLowerCase() === "closed" || (!timeRange && isClosed)) {
        return "Closed";
    }
    return timeRange || "Hours not listed";
}

export default function VisitSection() {
    const [hours, setHours] = useState({ records: [], loading: true, error: "" });

    useEffect(() => {
        let active = true;
        cafeService.getOpeningHours()
            .then((response) => {
                if (active) setHours({ records: asArray(response), loading: false, error: "" });
            })
            .catch((error) => {
                if (active) setHours({ records: [], loading: false, error: error.message });
            });
        return () => {
            active = false;
        };
    }, []);

    return (
        <section className="visit-section" id="visit">
            <p className="eyebrow">SEE YOU SOON</p>
            <h2>Your seat is waiting.</h2>
            <p className="visit-intro">Bring a book, bring a friend, or just bring yourself. We’ll take care of the coffee.</p>
            <div className="visit-actions">
                <Link className="button button-dark" to="/reservation">
                    Reserve a table <span aria-hidden="true">↗</span>
                </Link>
                <Link className="text-link" to="/contact">
                    Send us a message <span aria-hidden="true">↗</span>
                </Link>
            </div>
            <div className="visit-details">
                <div>
                    <h3>Our little corner</h3>
                    <p>38 Hill Street<br />San Francisco, CA</p>
                    <a className="text-link" href="https://maps.google.com/?q=38+Hill+Street+San+Francisco+CA" target="_blank" rel="noreferrer">
                        Get directions <span aria-hidden="true">↗</span>
                    </a>
                </div>
                <div>
                    <h3>Coffee’s on</h3>
                    {hours.loading && <p role="status">Loading opening hours…</p>}
                    {hours.error && <p className="resource-error" role="alert">We couldn’t load today’s hours. {hours.error}</p>}
                    {!hours.loading && !hours.error && hours.records.length === 0 && <p>Opening hours coming soon.</p>}
                    {!hours.loading && !hours.error && hours.records.map((item, index) => (
                        <p key={getId(item) ?? index}>
                            <strong>{readField(item, "DayRange", "Hours")}</strong><br />
                            {formatHours(item)}
                        </p>
                    ))}
                </div>
            </div>
        </section>
    );
}
