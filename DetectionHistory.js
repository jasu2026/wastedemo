import React from "react";

export default function DetectionHistory({ history }) {
  if (!history.length) return null;
  return (
    <div className="mt-6">
      <h2 className="font-semibold mb-2 text-gray-700">Last 5 Detections</h2>
      <ul className="space-y-2">
        {history.map((item, idx) => (
          <li
            key={idx}
            className="bg-gray-100 rounded p-2 flex flex-col text-sm"
          >
            <span>
              <span className="font-bold">{item.wasteType}</span> ({item.confidence}%)
            </span>
            <span className="text-gray-500">{item.timestamp}</span>
            <span className="text-green-700">{item.disposalSuggestion}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
