
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    function handleMenuClick() {
        setSidebarOpen(prev => !prev);
    }

    function handleOverlayClick() {
        setSidebarOpen(false);
    }

    return (
        <div className="min-h-screen bg-[#F4F7FC]">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                    onClick={handleOverlayClick}
                />
            )}

            {/* Sidebar */}
            <div
                className={`
                    fixed top-0 left-0 z-50
                    h-screen
                    transform transition-transform duration-300
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                    md:translate-x-0
                `}
            >
                <Sidebar />
            </div>

            {/* Main content */}
            <div className="min-w-0 md:ml-[250px]">

                <Navbar onMenuClick={handleMenuClick} />

                <main className="p-4 sm:p-6">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}
