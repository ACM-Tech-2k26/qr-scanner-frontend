import { useEffect, useState } from "react";
import { getStats, getErrorMessage } from "./dashboardApi.js";

export default function Dashboard() {

    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    // Load the numbers from GET /stats when the page opens (and on "Try again")
    useEffect(() => {
        let cancelled = false;

        getStats()
            .then(data => {
                if (!cancelled) setStats(data);
            })
            .catch(err => {
                if (!cancelled) setError(getErrorMessage(err));
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    function retry() {
        setError("");
        setAttempt(count => count + 1);
    }

    // Shows a dash until the number has arrived
    const show = value => value ?? "—";

    const totalParticipants = show(stats?.totalParticipants);
    const insideCount = show(stats?.insideCount);
    const outsideCount = show(stats?.outsideCount);
    // The backend sends "totalAlerts" (counts all alerts, resolved or not)
    const totalAlerts = show(stats?.totalAlerts ?? stats?.alertsCount);

    return (
        <div className="min-h-screen bg-[#F4F7FC] p-6">

            <div className="mb-8">
                <h2 className="text-2xl font-bold text-[#17233C]">
                    Dashboard Overview 📊
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Monitor participant attendance and alerts.
                </p>
            </div>

            {error && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <p>{error}</p>
                    <button
                        onClick={retry}
                        className="mt-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">Total Participants</p>
                    <h3 className="mt-4 text-3xl font-bold text-blue-600">{totalParticipants}</h3>
                    <p className="mt-1 text-xs text-gray-400">Registered participants</p>
                </div>

                <div className="rounded-xl border border-green-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">Checked In</p>
                    <h3 className="mt-4 text-3xl font-bold text-green-600">{insideCount}</h3>
                    <p className="mt-1 text-xs text-gray-400">Currently inside</p>
                </div>

                <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">Outside</p>
                    <h3 className="mt-4 text-3xl font-bold text-orange-600">{outsideCount}</h3>
                    <p className="mt-1 text-xs text-gray-400">Not currently inside</p>
                </div>

                <div className="rounded-xl border border-red-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">Total Alerts</p>
                    <h3 className="mt-4 text-3xl font-bold text-red-600">{totalAlerts}</h3>
                    <p className="mt-1 text-xs text-gray-400">Attendance alerts generated</p>
                </div>

            </div>
        </div>
    );
}