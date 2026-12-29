import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// Backend address (set VITE_API_URL in .env; falls back to local backend).
// A slash at the end is removed so the request never goes to "//scan".
const API_URL = (import.meta.env.VITE_API_URL || "https://qr-check-in-check-out.onrender.com").replace(/\/+$/, "");

// Give up on a request after this many milliseconds
const REQUEST_TIMEOUT_MS = 10000;

// The volunteer's lab id is read from localStorage under this key
// (phase 2: the login will store it there)
const LAB_ID_KEY = "labId";

// An error that also carries the HTTP status (0 = server could not be reached)
class ScanError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

// Sends POST /scan and returns the backend's answer, e.g. { result: "IN" }
async function sendScan(participantQRtoken, labNumber) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(`${API_URL}/scan`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ participantQRtoken, labNumber }),
            signal: controller.signal,
        });

        // If the backend sent no JSON, data stays null
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new ScanError(data?.error || "", response.status);
        }

        return data;
    } catch (error) {
        if (error instanceof ScanError) throw error;
        // Backend down, wrong address, CORS block or timeout
        throw new ScanError("", 0);
    } finally {
        clearTimeout(timer);
    }
}

// Turns a failed request into a short message for the volunteer
function getErrorMessage(error) {
    if (error.status === 0) {
        return "Cannot reach the server. Check the connection and try again.";
    }

    if (error.status >= 500) {
        return "Server error. Check the lab number and try again.";
    }

    if (error.message) return error.message;

    return "Something went wrong. Please try again.";
}

function QRScanner() {
    const [isScanning, setIsScanning] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    // Dynamic lab ID state, synced with localStorage
    const [labId, setLabId] = useState(
        () => localStorage.getItem(LAB_ID_KEY) || "101"
    );

    const navigate = useNavigate();

    // Becomes true after the first QR is read, so it is handled only once
    const busyRef = useRef(false);

    const isLabValid = /^[1-9]\d*$/.test(labId.trim());

    const handleLabChange = (e) => {
        const newLab = e.target.value;
        setLabId(newLab);
        localStorage.setItem(LAB_ID_KEY, newLab);
    };

    useEffect(() => {
        if (!isScanning || !isLabValid) return;

        const lab = Number(labId);

        const scanner = new Html5QrcodeScanner(
            "reader",
            {
                qrbox: {
                    width: 220,
                    height: 220
                },
                fps: 10
            },
            false
        );

        const handleScan = async (text) => {
            const scannedId = text.trim();
            if (!scannedId) return;

            // Handle only one QR: after the result we leave this page
            if (busyRef.current) return;
            busyRef.current = true;
            setIsChecking(true);

            let path = "/failure";
            let state;

            try {
                const data = await sendScan(scannedId, lab);
                const result = data?.result;

                if (result === "IN" || result === "OUT") {
                    // Participant checked in or out
                    path = "/success";

                    // Pass participant details to Success.jsx
                    state = {
                        result,
                        scannedId,
                        labId: data.labId ?? lab,
                        name: data.name,
                        teamName: data.teamName,
                        timestamp: data.timestamp,
                        timestampIso: data.timestampIso,
                    };

                } else if (
                    result === "WRONG_LAB" ||
                    result === "INVALID_QR"
                ) {
                    state = {
                        result,
                        scannedId,
                        labId: data.labId ?? lab,
                        scannedLabId: lab,
                        name: data.name,
                        teamName: data.teamName,
                    };

                } else {
                    state = {
                        result: "ERROR",
                        message: "Unexpected response from server.",
                        scannedId,
                        labId: lab
                    };
                }
            } catch (error) {
                state = {
                    result: "ERROR",
                    message: getErrorMessage(error),
                    scannedId,
                    labId: lab
                };
            }

            navigate(path, { state });
        };

        scanner.render(handleScan, () => { });

        return () => {
            scanner.clear().catch(() => { });
        };
    }, [isScanning, isLabValid, labId, navigate]);

    return (
        <div className="w-full max-w-6xl mx-auto px-1 sm:px-2">

            {/* Page Heading */}
            <div className="mb-6 sm:mb-8 ">

                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                    QR Code Scanner
                </h1>

                <p className="text-sm sm:text-base text-slate-500 mt-2 max-w-xl">
                    Scan participant QR codes to verify registration and record attendance.
                </p>
            </div>

            {/* Responsive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">

                {/* Scanner Card */}
                <div className="lg:col-span-2 min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                    {/* Card Header */}
                    <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">

                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-slate-800">
                                Live QR Scanner
                            </h2>

                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Position the QR code inside the scanning frame.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <select
                                value={labId}
                                onChange={handleLabChange}
                                disabled={isScanning}
                                className="border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#153D75] disabled:opacity-50"
                            >
                                <option value="101">Lab 101</option>
                                <option value="102">Lab 102</option>
                                <option value="103">Lab 103</option>
                            </select>

                            <span
                                className={`text-xs font-semibold px-3 py-2 rounded-full whitespace-nowrap ${isChecking
                                    ? "bg-amber-100 text-amber-700"
                                    : isScanning
                                        ? "bg-green-100 text-green-700"
                                        : "bg-slate-100 text-slate-600"
                                    }`}
                            >
                                {isChecking
                                    ? "● Checking QR..."
                                    : isScanning
                                        ? "● Scanning"
                                        : "● Inactive"}
                            </span>
                        </div>

                    </div>

                    {/* Shown only if no lab id was found in localStorage */}
                    {!isLabValid && (
                        <p className="px-4 sm:px-6 pt-4 sm:pt-6 text-sm text-red-600">
                            No lab id found for this volunteer. Scanning is disabled.
                        </p>
                    )}

                    {/* Camera Preview */}
                    <div className="p-3 sm:p-6">

                        <div className="bg-slate-900 rounded-xl sm:rounded-2xl min-h-[280px] sm:min-h-[380px] flex items-center justify-center overflow-hidden">

                            {!isScanning ? (
                                <div className="text-center text-white p-5 sm:p-8">
                                    <div className="text-5xl sm:text-7xl mb-4">
                                        ▦
                                    </div>

                                    <h3 className="text-lg sm:text-xl font-semibold">
                                        Camera is not active
                                    </h3>

                                    <p className="text-xs sm:text-sm text-slate-400 mt-2">
                                        Start scanning to activate your camera.
                                    </p>
                                </div>
                            ) : (
                                <div className="w-full min-w-0 bg-white p-2 sm:p-4">
                                    <div id="reader" className="w-full max-w-md mx-auto"></div>
                                </div>
                            )}

                        </div>

                        {/* Scanner Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-5">

                            {!isScanning ? (
                                <button
                                    onClick={() => setIsScanning(true)}
                                    disabled={!isLabValid}
                                    className="w-full sm:w-auto bg-[#153D75] hover:bg-blue-800 active:scale-[0.98] text-white px-6 py-3.5 rounded-xl font-semibold transition text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ▦ Start QR Scan
                                </button>
                            ) : (
                                <button
                                    onClick={() => setIsScanning(false)}
                                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white px-6 py-3.5 rounded-xl font-semibold transition text-sm sm:text-base"
                                >
                                    ✕ Stop Scanning
                                </button>
                            )}

                            <button
                                onClick={() => navigate("/attendance")}
                                className="w-full sm:w-auto border border-slate-300 text-slate-600 hover:bg-slate-50 px-6 py-3.5 rounded-xl font-semibold transition text-sm sm:text-base"
                            >
                                Back to Attendance
                            </button>

                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default QRScanner;