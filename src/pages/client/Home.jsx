import Hero from "../../components/home/Hero";
import CafeMenu from "../../components/home/CafeMenu";
import WelcomeSection from "../../components/home/WelcomeSection";
import CafePeople from "../../components/home/CafePeople";
import VisitSection from "../../components/home/VisitSection";

export default function Home() {
    return (
        <>
            <Hero />
            <CafeMenu />
            <WelcomeSection />
            <CafePeople />
            <VisitSection />
        </>
    );
}
