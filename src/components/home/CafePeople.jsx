import { useEffect, useState } from "react";
import cafeService from "../../api/cafeService";
import { asArray, getId, readField, resolveImageUrl } from "../../api/responseUtils";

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

function PeopleSection({ title, subtitle, records, loading, error, type }) {
    const isTeam = type === "team members";

    return (
        <section className="people-section">
            <div className="people-heading">
                <div>
                    <p className="eyebrow">{subtitle}</p>
                    <h2>{title}</h2>
                </div>
            </div>
            {loading && <p className="resource-state" role="status">Loading {type}…</p>}
            {error && <p className="resource-error" role="alert">{error}</p>}
            {!loading && !error && records.length === 0 && (
                <p className="resource-empty">No {type} to show just yet.</p>
            )}
            {!loading && !error && records.length > 0 && (
                <div className="people-grid">
                    {records.map((record, index) => {
                        const id = getId(record);
                        const image = isTeam
                            ? resolveImageUrl(record, "Base64Image", "ImagePath", "ExistingImagePath")
                            : resolveImageUrl(record, "Base64CustomerImage", "CustomerImagePath", "CustomerExistingImagePath");
                        const name = readField(record, isTeam ? "Name" : "CustomerName", "Sunday Club guest");
                        const description = readField(record, isTeam ? "SubText" : "Description", "");

                        return (
                            <article className={`person-card ${isTeam ? "team-card" : "testimonial-card"}`} key={id ?? `${name}-${index}`}>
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
                                {isTeam ? (
                                    <>
                                        <h3>{name}</h3>
                                        <p className="person-role">{readField(record, "Designation")}</p>
                                        {description && <p>{description}</p>}
                                    </>
                                ) : (
                                    <>
                                        <RatingDisplay rating={readField(record, "Rating", 5)} />
                                        <blockquote>{description}</blockquote>
                                        <h3>{name}</h3>
                                    </>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default function CafePeople() {
    const [teams, setTeams] = useState({ records: [], loading: true, error: "" });
    const [testimonials, setTestimonials] = useState({ records: [], loading: true, error: "" });

    useEffect(() => {
        let active = true;

        cafeService.getTeams()
            .then((response) => {
                if (active) setTeams({ records: asArray(response), loading: false, error: "" });
            })
            .catch((error) => {
                if (active) setTeams({ records: [], loading: false, error: error.message });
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
            <PeopleSection title="The people behind your cup." subtitle="A FEW FRIENDLY FACES" type="team members" {...teams} />
            <PeopleSection title="Kind words, shared over coffee." subtitle="FROM OUR TABLE TO YOURS" type="testimonials" {...testimonials} />
        </div>
    );
}
