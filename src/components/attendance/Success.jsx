import { useLocation, useNavigate } from "react-router-dom";

const TITLES = {
  IN: "Check-in Successful!",
  OUT: "Check-out Successful!",
};

const NOTES = {
  IN: "Participant is now inside.",
  OUT: "Participant has left.",
};

// Convert UTC ISO timestamp into IST (Asia/Kolkata) format
const formatTimestamp = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  const time = date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const datePart = date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `${time} - ${datePart} IST`;
};

function Success() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    result,
    scannedId,
    labId,
    name,
    teamName,
    timestampIso,
  } = location.state || {};

  // Handle direct access without scan data
  if (!TITLES[result]) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-xl shadow text-center">
          <h1 className="text-xl font-bold text-gray-800">
            No scan result available
          </h1>

          <button
            onClick={() => navigate("/")}
            className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-lg">

        {/* Success Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <span className="text-4xl text-green-600">✓</span>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-green-600 text-center">
          {TITLES[result]}
        </h1>

        <p className="text-gray-500 text-center mt-2">
          {NOTES[result]}
        </p>

        {/* Participant Details */}
        <div className="mt-7 bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">

          <div>
            <p className="text-sm text-gray-500">Participant Name</p>
            <p className="font-semibold text-gray-800">
              {name || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Team Name</p>
            <p className="font-semibold text-gray-800">
              {teamName || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Participant ID</p>
            <p className="font-semibold text-gray-800">
              {scannedId || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Lab ID</p>
            <p className="font-semibold text-gray-800">
              {labId || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Timestamp (IST)</p>
            <p className="font-semibold text-gray-800">
              {formatTimestamp(timestampIso)}
            </p>
          </div>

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

export default Success;