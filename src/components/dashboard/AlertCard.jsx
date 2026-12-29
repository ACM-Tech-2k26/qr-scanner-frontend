export default function AlertCard(props) {
    return (
        <div className="w-full bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">

                <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 bg-red-50 p-3 rounded-lg text-xl">
                        🚨
                    </div>

                    <h2 className="font-semibold text-[#17233C] text-base sm:text-lg break-words">
                        {props.type}
                    </h2>
                </div>

                {/* <span className="self-start sm:self-auto shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                    Unresolved
                </span> */}

            </div>

            {/* Message */}
            <p className="text-gray-600 text-sm sm:text-base mb-5 break-words">
                {props.message}
            </p>

            {/* Details */}
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 border-t border-gray-100 pt-4">

                <div className="min-w-0">
                    <p className="text-xs text-gray-400 mb-1">
                        Participant ID
                    </p>
                    <p className="text-sm font-medium text-gray-700 break-words">
                        {props.participantId || "Unknown"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="text-xs text-gray-400 mb-1">
                        Participant Name
                    </p>
                    <p className="text-sm font-medium text-gray-700 break-words">
                        {props.participantName || (props.participantId ? "Not available" : "Unknown")}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="text-xs text-gray-400 mb-1">
                        Lab
                    </p>
                    <p className="text-sm font-medium text-gray-700 break-words">
                        Lab {props.labId ?? "Unknown"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="text-xs text-gray-400 mb-1">
                        Created At
                    </p>
                    <p className="text-sm font-medium text-gray-700 break-words">
                        {new Date(props.createdAt).toLocaleString()}
                    </p>
                </div>

            </div>

            {/* Resolve Button */}
            <button
                onClick={props.resolvedStatus}
                disabled={props.isResolving}
                className="mt-5 w-full rounded-lg bg-green-600 px-4 py-3 text-sm sm:text-base text-white font-medium hover:bg-green-700 active:bg-green-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
                {props.isResolving ? "Resolving..." : "✓ Mark as Resolved"}
            </button>

        </div>
    );
}