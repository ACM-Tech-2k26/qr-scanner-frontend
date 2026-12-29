import { createContext, useState, useContext, useCallback } from "react";
import { getAlerts, setAlertResolved, getErrorMessage } from "./dashboardApi.js";

const AlertContext = createContext();

export function AlertProvider({ children }) {

    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Loads the latest alerts from the backend (GET /alerts)
    const refreshAlerts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            setAlerts(await getAlerts());
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    // Marks one alert as resolved in the backend (POST /alerts/:id/status).
    // If the request fails, the error is thrown and the alert stays unresolved.
    async function resolveAlert(id) {
        await setAlertResolved(id, true);

        setAlerts(prevAlerts =>
            prevAlerts.map(alert =>
                alert.id === id
                    ? { ...alert, resolved: true }
                    : alert
            )
        );
    }

    return (
        <AlertContext.Provider value={{ alerts, loading, error, refreshAlerts, resolveAlert }}>
            {children}
        </AlertContext.Provider>
    );
}

export function useAlerts() {
    return useContext(AlertContext);
}