// Every backend call used by the dashboard folder lives in this one file.

// Backend address (set VITE_API_URL in .env; falls back to local backend).
// A slash at the end is removed so a request never goes to "//stats".
const API_URL = (import.meta.env.VITE_API_URL || "https://qr-check-in-check-out.onrender.com").replace(/\/+$/, "");

// Give up on a request after this many milliseconds
const REQUEST_TIMEOUT_MS = 10000;

// An error that also carries the HTTP status (0 = server could not be reached)
export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(`${API_URL}${path}`, {
            ...options,
            signal: controller.signal,
        });

        // If the backend sent no JSON, data stays null
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new ApiError(data?.error || "", response.status);
        }

        return data;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        // Backend down, wrong address, CORS block or timeout
        throw new ApiError("", 0);
    } finally {
        clearTimeout(timer);
    }
}

// GET /stats -> { totalParticipants, insideCount, outsideCount, totalAlerts, labs }
export async function getStats() {
    const data = await request("/stats");

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new ApiError("Unexpected response from server.", 200);
    }

    return data;
}

// GET /alerts -> list of alerts, newest first
export async function getAlerts() {
    const data = await request("/alerts");

    if (!Array.isArray(data)) {
        throw new ApiError("Unexpected response from server.", 200);
    }

    return data;
}

// POST /alerts/:id/status with { resolved: true | false } -> { id, resolved }
export function setAlertResolved(alertId, resolved) {
    return request(`/alerts/${alertId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolved }),
    });
}

// Turns a failed request into a short message for the screen
export function getErrorMessage(error) {
    if (error.status === 0) {
        return "Cannot reach the server. Check that the backend is running and try again.";
    }

    if (error.status >= 500) {
        return "Server error. Please try again.";
    }

    if (error.message) return error.message;

    return "Something went wrong. Please try again.";
}

// GET /participants/inside
export async function getInsideParticipants() {
    const data = await request("/participants/inside");

    if (!Array.isArray(data)) {
        throw new ApiError("Unexpected response from server.", 200);
    }

    return data;
}

// GET /participants/out
export async function getOutsideParticipants() {
    const data = await request("/participants/out");

    if (!Array.isArray(data)) {
        throw new ApiError("Unexpected response from server.", 200);
    }

    return data;
}