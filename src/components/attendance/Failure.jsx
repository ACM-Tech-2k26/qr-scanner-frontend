
import { useLocation, useNavigate } from "react-router-dom";

const TITLES = {
  WRONG_LAB: "Wrong Lab",
  INVALID_QR: "Invalid QR Code",
};

const MESSAGES = {
  WRONG_LAB:
    "This participant is assigned to a different lab. An alert was created.",
  INVALID_QR:
    "This QR code is not registered. An alert was created.",
};

function Failure() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    result,
    message,
    scannedId,
    labId,
    name,
    teamName,
  } = location.state || {};

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-lg">

        {/* Failure Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <span className="text-4xl text-red-600">✕</span>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-red-600 text-center">
          {TITLES[result] || "Scan Failed"}
        </h1>

        <p className="text-gray-500 text-center mt-2">
          {message || MESSAGES[result] || "Unable to verify participant."}
        </p>

        {/* Participant Details */}
        <div className="mt-7 bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">

          {name && (
            <div>
              <p className="text-sm text-gray-500">Participant Name</p>
              <p className="font-semibold text-gray-800">{name}</p>
            </div>
          )}

          {teamName && (
            <div>
              <p className="text-sm text-gray-500">Team Name</p>
              <p className="font-semibold text-gray-800">{teamName}</p>
            </div>
          )}

          {scannedId && (
            <div>
              <p className="text-sm text-gray-500">Scanned ID</p>
              <p className="font-semibold text-gray-800">{scannedId}</p>
            </div>
          )}

          {labId && (
            <div>
              <p className="text-sm text-gray-500">Lab ID</p>
              <p className="font-semibold text-gray-800">{labId}</p>
            </div>
          )}

        </div>

        {/* Dashboard Button */}
        <button
          onClick={() => navigate("/")}
          className="w-full mt-7 px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Back to Dashboard
        </button>

      </div>
    </div>
  );
}

export default Failure;
