import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function ClientLayout() {
    return (
        <div className="flex min-h-screen flex-col">
            <div className="announcement-bar">
                GOOD COFFEE. GOOD COMPANY. EVERY SINGLE DAY. <span aria-hidden="true">✳</span>
            </div>
            <Navbar />
            <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-5 sm:px-8 lg:px-12">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
