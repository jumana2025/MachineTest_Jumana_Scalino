import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import menuService from "../../api/menuService";
import { asArray, getId, readField } from "../../api/responseUtils";

const pictures = [
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85",
];

function formatMoney(value) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
}

function MenuPrice({ item }) {
    const price = Number(readField(item, "Price", 0));
    const offer = Number(readField(item, "OfferPrice", 0));

    if (offer > 0 && price > 0 && offer < price) {
        return (
            <span className="menu-price">
                <del>{formatMoney(price)}</del> <strong>{formatMoney(offer)}</strong>
            </span>
        );
    }

    const displayValue = offer > 0 ? offer : price;
    return <span className="menu-price">{displayValue > 0 ? formatMoney(displayValue) : "Ask us"}</span>;
}

export default function CafeMenu({ fullPage = false }) {
    const [categories, setCategories] = useState([]);
    const [menus, setMenus] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        Promise.allSettled([menuService.getCategories(), menuService.getMenus()])
            .then(([categoryResult, menuResult]) => {
                if (!active) return;

                if (categoryResult.status === "fulfilled") {
                    const sortedCategories = asArray(categoryResult.value).sort(
                        (a, b) => Number(readField(a, "Priority", 0)) - Number(readField(b, "Priority", 0))
                    );
                    setCategories(sortedCategories);
                }

                if (menuResult.status === "rejected") {
                    setError(menuResult.reason.message);
                    return;
                }

                const activeMenus = asArray(menuResult.value).filter((item) => {
                    const activeValue = readField(item, "IsActive", true);
                    const normalized = typeof activeValue === "string" ? activeValue.toLowerCase() : activeValue;
                    return ![false, 0, "0", "false"].includes(normalized);
                });
                setMenus(activeMenus);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const activeCategory = categories.find((category) => String(getId(category)) === String(filter));
    const visibleMenus = filter === "all"
        ? menus
        : menus.filter((item) => String(readField(item, "CategoryId")) === String(filter));

    return (
        <section className={`menu-section ${fullPage ? "menu-section-full" : ""}`} id="menu">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">THE GOOD STUFF</p>
                    <h2>{fullPage ? "The full menu." : "Meet your new usual."}</h2>
                    <p className="section-subtitle">
                        {readField(activeCategory, "SubText", "Made with care. Loved on repeat.")}
                    </p>
                </div>
                {!fullPage && (
                    <Link className="text-link menu-all-link" to="/menu">
                        View the full menu <span aria-hidden="true">↗</span>
                    </Link>
                )}
            </div>

            {!loading && !error && categories.length > 0 && (
                <div className="menu-filters" aria-label="Filter menu by category">
                    <button
                        className={`filter-button ${filter === "all" ? "is-selected" : ""}`}
                        type="button"
                        aria-pressed={filter === "all"}
                        onClick={() => setFilter("all")}
                    >
                        All favorites
                    </button>
                    {categories.map((category) => {
                        const id = getId(category);
                        const isSelected = String(filter) === String(id);
                        return (
                            <button
                                className={`filter-button ${isSelected ? "is-selected" : ""}`}
                                key={id ?? readField(category, "Name")}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setFilter(id)}
                            >
                                {readField(category, "Name", "Category")}
                            </button>
                        );
                    })}
                </div>
            )}

            {loading && <p className="resource-state" role="status">Loading the café menu…</p>}
            {error && (
                <div className="resource-error" role="alert">
                    <p>We couldn’t load the menu.</p>
                    <span>{error}</span>
                </div>
            )}
            {!loading && !error && visibleMenus.length === 0 && (
                <p className="resource-empty">
                    {menus.length ? "There are no items in this category yet." : "Our menu is being prepared. Please check back soon."}
                </p>
            )}
            {!loading && !error && visibleMenus.length > 0 && (
                <div className="menu-grid">
                    {visibleMenus.map((item, index) => {
                        const id = getId(item);
                        const category = categories.find(
                            (value) => String(getId(value)) === String(readField(item, "CategoryId"))
                        );
                        const tag = readField(item, "TagName", "") || readField(category, "Name", "House Favorite");

                        return (
                            <article className="menu-card" key={id ?? `${readField(item, "Name")}-${index}`}>
                                <div className="menu-image-wrap">
                                    <img src={pictures[index % pictures.length]} alt={readField(item, "Name", "Café item")} loading="lazy" />
                                    <span className="image-label">{tag}</span>
                                </div>
                                <div className="menu-item-heading">
                                    <h3>{readField(item, "Name", "Café favorite")}</h3>
                                    <MenuPrice item={item} />
                                </div>
                                <p>{readField(item, "Description", "Made fresh at Sunday Club.")}</p>
                            </article>
                        );
                    })}
                </div>
            )}
            {!fullPage && !loading && !error && menus.length > 0 && (
                <p className="menu-note">A little something for everyone. Oat milk always welcome.</p>
            )}
        </section>
    );
}
