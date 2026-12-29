import { NavLink } from "react-router-dom";

export default function Sidebar() {
    return (
        <aside className="w-[250px] h-screen overflow-y-auto bg-[#123B7A] text-white p-5">

            <h2 className="text-xl font-bold mb-8">
                QR-Track
            </h2>

            <nav>
                <ul className="flex flex-col gap-4">
                    <li>
                        <NavLink to="/">Dashboard</NavLink>
                    </li>

                    <li>
                        <NavLink to="/attendance">Attendance</NavLink>
                    </li>

                    <li>
                        <NavLink to="/alerts">Alerts</NavLink>
                    </li>

                    <li>
                        <NavLink to="/inside">Inside Participants</NavLink>
                    </li>

                    <li>
                        <NavLink to="/outside">Outside Participants</NavLink>
                    </li>
                </ul>
            </nav>

        </aside>
    );
}