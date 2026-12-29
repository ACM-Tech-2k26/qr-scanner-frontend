
import { useLocation, useNavigate } from "react-router-dom";

export default function Navbar({ onMenuClick }) {
    const location = useLocation();
    const navigate = useNavigate();

    const pageTitles = {
        "/": "Dashboard",
        "/attendance": "Attendance",
        "/alerts": "Alerts",
    };

    const title = pageTitles[location.pathname] || "QR-Track";

    return (
        <header className="h-[70px] bg-white border-b border-[#DCE5F2] flex items-center justify-between px-4 sm:px-6">

            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="md:hidden text-xl text-[#123B7A]"
                >
                    ☰
                </button>

                <h1 className="text-lg sm:text-xl font-semibold text-[#17233C]">
                    {title}
                </h1>
            </div>

            <button
               onClick={() => navigate("/scan")}
                className="bg-[#123B7A] hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
            >
                ▦ Scan QR
            </button>

        </header>
    );
}
