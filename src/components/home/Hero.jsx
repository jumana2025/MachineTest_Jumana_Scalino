import { Link } from "react-router-dom";

const coffeeImage = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85";

export default function Hero() {
    return (
        <section className="hero-section" id="home">
            <div className="hero-copy">
                <p className="eyebrow"><span aria-hidden="true">●</span> YOUR NEIGHBORHOOD HAPPY PLACE</p>
                <h1 className="hero-title">A little coffee.<br />A little pause.<br /><em>A lot of good.</em></h1>
                <p className="hero-description">
                    Thoughtfully brewed coffee, fresh-from-the-oven treats, and a space that feels a little like home.
                </p>
                <div className="hero-actions">
                    <Link className="button button-dark" to="/menu">Explore the menu <span aria-hidden="true">↗</span></Link>
                    <a className="text-link" href="#visit">Find your way here <span aria-hidden="true">↗</span></a>
                </div>
            </div>
            <div className="hero-image-wrap">
                <img src={coffeeImage} alt="A freshly brewed flat white and golden croissant in the morning sun" />
                <span className="image-label">SLOW MORNINGS. WARM WELCOMES.</span>
                <span className="hero-sticker" aria-label="Brewed with a little love">♡</span>
            </div>
            <div className="hero-note"><span aria-hidden="true">✴</span> Your usual is waiting.</div>
        </section>
    );
}
