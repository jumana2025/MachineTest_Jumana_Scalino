import { useEffect, useState } from "react";
import cafeService from "../../api/cafeService";
import { asArray, getId, readField, resolveImageUrl } from "../../api/responseUtils";

const teamPortraits = [
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=85",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=720&q=85",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85",
];

function RatingDisplay({ rating }) {
    const numeric = Number(rating) || 0;
    const starsCount = numeric > 5 ? 5 : Math.max(0, Math.min(5, Math.round(numeric)));
    return (
        <p className="testimonial-stars" aria-label={`${numeric} rating`}>
            {"★".repeat(starsCount)}
            {numeric > 5 && <span className="testimonial-score"> ({numeric}/10)</span>}
        </p>
    );
}

function TeamSection({ records, loading, error }) {
    return (
        <section className="people-section">
            <div className="people-heading">
                <div>
                    <p className="eyebrow">A FEW FRIENDLY FACES</p>
                    <h2>The people behind your cup.</h2>
                </div>
            </div>
            {loading && <p className="resource-state" role="status">Loading team members…</p>}
            {error && <p className="resource-error" role="alert">{error}</p>}
            {!loading && !error && records.length === 0 && (
                <p className="resource-empty">No team members to show just yet.</p>
            )}
            {!loading && !error && records.length > 0 && (
                <div className="people-grid">
                    {records.slice(0, 4).map((record, index) => {
                        const id = getId(record);
                        const image = resolveImageUrl(record, "Base64Image", "ImagePath", "ExistingImagePath") || teamPortraits[index];
                        const name = readField(record, "Name", "Sunday Club team member");
                        const bio = readField(record, "SubText", "");
                        return (
                            <article className="person-card team-card" key={id ?? `${name}-${index}`}>
                                {image && (
                                    <img
                                        src={image}
                                        alt={name}
                                        loading="lazy"
                                        onError={(event) => {
                                            if (event.currentTarget.src !== teamPortraits[index]) {
                                                event.currentTarget.src = teamPortraits[index];
                                            } else {
                                                event.currentTarget.style.display = "none";
                                            }
                                        }}
                                    />
                                )}
                                <h3>{name}</h3>
                                <p className="person-role">{readField(record, "Designation", "Team")}</p>
                                {bio && <p>{bio}</p>}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

function TestimonialsSection({ records, loading, error }) {
    return (
        <section className="people-section">
            <div className="people-heading">
                <div>
                    <p className="eyebrow">FROM OUR TABLE TO YOURS</p>
                    <h2>Kind words, shared over coffee.</h2>
                </div>
            </div>
            {loading && <p className="resource-state" role="status">Loading testimonials…</p>}
            {error && <p className="resource-error" role="alert">{error}</p>}
            {!loading && !error && records.length === 0 && (
                <p className="resource-empty">No testimonials to show just yet.</p>
            )}
            {!loading && !error && records.length > 0 && (
                <div className="people-grid">
                    {records.map((record, index) => {
                        const id = getId(record);
                        const image = resolveImageUrl(record, "Base64CustomerImage", "CustomerImagePath", "CustomerExistingImagePath");
                        const name = readField(record, "CustomerName", "Sunday Club guest");
                        const description = readField(record, "Description", "");

                        return (
                            <article className="person-card testimonial-card" key={id ?? `${name}-${index}`}>
                                {image && (
                                    <img
                                        src={image}
                                        alt={name}
                                        loading="lazy"
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                )}
                                <RatingDisplay rating={readField(record, "Rating", 5)} />
                                <blockquote>{description}</blockquote>
                                <h3>{name}</h3>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default function CafePeople() {
    const [team, setTeam] = useState({ records: [], loading: true, error: "" });
    const [testimonials, setTestimonials] = useState({ records: [], loading: true, error: "" });

    useEffect(() => {
        let active = true;

        cafeService.getTeams()
            .then((response) => {
                if (active) setTeam({ records: asArray(response), loading: false, error: "" });
            })
            .catch((error) => {
                if (active) setTeam({ records: [], loading: false, error: error.message });
            });

        cafeService.getTestimonials()
            .then((response) => {
                if (active) setTestimonials({ records: asArray(response), loading: false, error: "" });
            })
            .catch((error) => {
                if (active) setTestimonials({ records: [], loading: false, error: error.message });
            });

        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="people-wrap" id="people">
            <TeamSection {...team} />
            <TestimonialsSection {...testimonials} />
        </div>
    );
}
