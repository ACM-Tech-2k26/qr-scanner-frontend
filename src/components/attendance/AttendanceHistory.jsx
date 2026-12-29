
import { useEffect, useState } from "react";

const API_URL = (
    import.meta.env.VITE_API_URL || "https://qr-check-in-check-out.onrender.com"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 10000;

export default function AttendanceHistory() {
    const [attendanceLogs, setAttendanceLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    const [searchTerm, setSearchTerm] = useState("");
    const [filterAction, setFilterAction] = useState("ALL");
    const [filterLabId, setFilterLabId] = useState("ALL");

    // Fetch attendance history
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();

        const timer = setTimeout(
            () => controller.abort(),
            REQUEST_TIMEOUT_MS
        );

        const fetchAttendanceHistory = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/attendance/logs`,
                    { signal: controller.signal }
                );

                const data = await response.json().catch(() => null);

                if (cancelled) return;

                if (!response.ok) {
                    setError(
                        data?.error ||
                        data?.message ||
                        "Failed to fetch attendance history"
                    );
                    return;
                }

                const logs = Array.isArray(data)
                    ? data
                    : data?.logs || data?.data || [];

                if (!Array.isArray(logs)) {
                    setError("Unexpected response from server.");
                    return;
                }

                setAttendanceLogs(logs);
            } catch {
                if (!cancelled) {
                    setError(
                        "Cannot reach the server. Check that the backend is running and try again."
                    );
                }
            } finally {
                clearTimeout(timer);

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchAttendanceHistory();

        return () => {
            cancelled = true;
            clearTimeout(timer);
            controller.abort();
        };
    }, [attempt]);

    // Retry API request
    function retry() {
        setLoading(true);
        setError("");
        setAttempt((count) => count + 1);
    }

    // Get unique Lab IDs for dropdown
    const labIds = [
        ...new Set(
            attendanceLogs
                .map((log) => log.labId)
                .filter((id) => id !== null && id !== undefined)
                .map(String)
        )
    ].sort((a, b) => a.localeCompare(b, undefined, {
        numeric: true
    }));

    // Search and filter attendance records
    const filteredLogs = attendanceLogs
        .filter((log) => {
            const search = searchTerm.trim().toLowerCase();

            const matchesSearch =
                String(log.name ?? "").toLowerCase().includes(search) ||
                String(log.teamName ?? "").toLowerCase().includes(search) ||
                String(log.participantId ?? "").toLowerCase().includes(search);

            const matchesAction =
                filterAction === "ALL" ||
                log.action === filterAction;

            const matchesLab =
                filterLabId === "ALL" ||
                String(log.labId) === filterLabId;

            return matchesSearch && matchesAction && matchesLab;
        })
        .sort(
            (a, b) =>
                new Date(b.scannedAt).getTime() -
                new Date(a.scannedAt).getTime()
        );

    // Convert UTC timestamp to Indian Standard Time
    function formatDate(timestamp) {
        if (!timestamp) return "—";

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) return "—";

        const time = date.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        }).toLowerCase().replace(/\s/g, "");

        const formattedDate = date.toLocaleDateString("en-GB", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        return `${time} - ${formattedDate}`;
    }

    // Summary counts
    const checkIns = attendanceLogs.filter(
        (log) => log.action === "IN"
    ).length;

    const checkOuts = attendanceLogs.filter(
        (log) => log.action === "OUT"
    ).length;

    return (
        <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">
                        Attendance History
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        View and track participant check-in and check-out records.
                    </p>
                </div>

                {/* Summary Cards - Total Records Removed */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                        <p className="text-sm text-slate-500">
                            Check-ins
                        </p>

                        <p className="text-2xl font-bold text-emerald-600 mt-2">
                            {checkIns}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                        <p className="text-sm text-slate-500">
                            Check-outs
                        </p>

                        <p className="text-2xl font-bold text-blue-600 mt-2">
                            {checkOuts}
                        </p>
                    </div>

                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">

                    <div className="flex flex-col sm:flex-row gap-3">

                        {/* Search */}
                        <input
                            type="text"
                            placeholder="Search by name, team or participant ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {/* Lab ID Filter */}
                        <select
                            value={filterLabId}
                            onChange={(e) => setFilterLabId(e.target.value)}
                            className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">All Lab IDs</option>

                            {labIds.map((labId) => (
                                <option key={labId} value={labId}>
                                    Lab {labId}
                                </option>
                            ))}
                        </select>

                        {/* Action Filter */}
                        <select
                            value={filterAction}
                            onChange={(e) => setFilterAction(e.target.value)}
                            className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">All Actions</option>
                            <option value="IN">Check-in</option>
                            <option value="OUT">Check-out</option>
                        </select>

                    </div>
                </div>

                {/* Attendance Table */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

                    {loading ? (

                        <div className="p-10 text-center text-slate-500">
                            Loading attendance records...
                        </div>

                    ) : error ? (

                        <div className="p-10 text-center">
                            <p className="text-red-600 font-medium">
                                {error}
                            </p>

                            <button
                                onClick={retry}
                                className="mt-3 text-sm font-semibold text-blue-600 underline"
                            >
                                Try again
                            </button>
                        </div>

                    ) : filteredLogs.length === 0 ? (

                        <div className="p-10 text-center text-slate-500">
                            No attendance records found.
                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-sm text-left">

                                <thead className="bg-slate-100 text-slate-600 uppercase text-xs">

                                    <tr>
                                        <th className="px-5 py-4">S.No</th>
                                        <th className="px-5 py-4">Name</th>
                                        <th className="px-5 py-4">Team Name</th>
                                        <th className="px-5 py-4">Participant ID</th>
                                        <th className="px-5 py-4">Lab ID</th>
                                        <th className="px-5 py-4">Action</th>
                                        <th className="px-5 py-4">Date & Time (IST)</th>
                                    </tr>

                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredLogs.map((log, index) => (

                                        <tr
                                            key={log.id}
                                            className="hover:bg-slate-50 transition"
                                        >

                                            {/* Serial Number */}
                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                {index + 1}
                                            </td>

                                            {/* Participant Name */}
                                            <td className="px-5 py-4 font-medium text-slate-700 whitespace-nowrap">
                                                {log.name || "—"}
                                            </td>

                                            {/* Team Name */}
                                            <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                                                {log.teamName || "—"}
                                            </td>

                                            {/* Participant ID */}
                                            <td className="px-5 py-4 text-slate-600">
                                                {log.participantId ?? "—"}
                                            </td>

                                            {/* Lab ID */}
                                            <td className="px-5 py-4 text-slate-600">
                                                {log.labId ?? "—"}
                                            </td>

                                            {/* Action */}
                                            <td className="px-5 py-4">

                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                                        log.action === "IN"
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : log.action === "OUT"
                                                                ? "bg-blue-100 text-blue-700"
                                                                : "bg-slate-100 text-slate-700"
                                                    }`}
                                                >
                                                    {log.action === "IN"
                                                        ? "CHECKED IN"
                                                        : log.action === "OUT"
                                                            ? "CHECKED OUT"
                                                            : log.action}
                                                </span>

                                            </td>

                                            {/* IST Date and Time */}
                                            <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                                                {formatDate(log.scannedAt)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                {/* Filtered Records Count */}
                {!loading && !error && (
                    <p className="text-xs text-slate-500 mt-4">
                        Showing {filteredLogs.length} attendance records
                    </p>
                )}

            </div>
        </div>
    );
}
