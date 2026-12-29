import { useEffect, useState } from "react";
import { useAlerts } from "./AlertContext.jsx";
import AlertCard from "./AlertCard.jsx";
import { getErrorMessage } from "./dashboardApi.js";

export default function Alerts() {

    const { alerts, loading, error, refreshAlerts, resolveAlert } = useAlerts();

    const [resolvingId, setResolvingId] = useState(null);
    const [actionError, setActionError] = useState("");

    // Load the latest alerts every time this page opens
    useEffect(() => {
        refreshAlerts();
    }, [refreshAlerts]);

    const alertState = alerts.filter(
        alert => alert.resolved === false
    );

    async function handleResolve(id) {
        // One request at a time
        if (resolvingId !== null) return;

        setResolvingId(id);
        setActionError("");

        try {
            await resolveAlert(id);
        } catch (err) {
            setActionError(getErrorMessage(err));
        } finally {
            setResolvingId(null);
        }
    }

    return (
        <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6">

            <h1 className="text-2xl font-bold text-[#17233C] mb-6">
                Alert Management 🚨
            </h1>

            {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <p>{error}</p>
                    <button
                        onClick={refreshAlerts}
                        className="mt-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {actionError && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {actionError}
                </div>
            )}

            {loading && alertState.length === 0 && (
                <p className="text-center text-gray-500 mt-10">
                    Loading alerts...
                </p>
            )}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {alertState.map(alert => (
                    <AlertCard
                        key={alert.id}
                        type={alert.type}
                        message={alert.message}
                        participantId={alert.participantId}
                        participantName={alert.participantName}
                        labId={alert.labId}
                        resolved={alert.resolved}
                        createdAt={alert.createdAt}
                        isResolving={resolvingId === alert.id}
                        resolvedStatus={() => handleResolve(alert.id)}
                    />
                ))}

            </div>

            {!loading && !error && alertState.length === 0 && (
                <p className="text-center text-gray-500 mt-10">
                    🎉 No pending alerts!
                </p>
            )}

        </div>
    );
}