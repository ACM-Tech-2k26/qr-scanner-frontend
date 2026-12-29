
import { useEffect, useState } from "react";
import { getOutsideParticipants, getErrorMessage } from "./dashboardApi.js";

export default function Outside() {

    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch outside participants when the page opens
    useEffect(() => {

        getOutsideParticipants()
            .then(data => {
                setParticipants(data);
            })
            .catch(err => {
                setError(getErrorMessage(err));
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    return (
        <div className="min-h-screen bg-[#F4F7FC] p-6">

            <h1 className="text-2xl font-bold text-[#17233C] mb-6">
                Outside Participants
            </h1>

            {loading && (
                <p className="text-gray-500">
                    Loading participants...
                </p>
            )}

            {error && (
                <p className="text-red-500">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <div className="bg-white rounded-xl shadow-sm overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-4">Participant ID</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Lab ID</th>
                            </tr>
                        </thead>

                        <tbody>
                            {participants.map(participant => (
                                <tr
                                    key={participant.participantId}
                                    className="border-t"
                                >
                                    <td className="p-4">
                                        {participant.participantId}
                                    </td>

                                    <td className="p-4">
                                        {participant.participantName}
                                    </td>

                                    <td className="p-4">
                                        {participant.labID}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>

                    {participants.length === 0 && (
                        <p className="p-4 text-center text-gray-500">
                            No participants currently outside.
                        </p>
                    )}

                </div>
            )}

        </div>
    );
}
