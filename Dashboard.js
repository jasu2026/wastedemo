import React, { useState } from "react";
import WebcamFeed from "./WebcamFeed";
import DetectionHistory from "./DetectionHistory";

export default function Dashboard() {
  const [showCamera, setShowCamera] = useState(false);
  const [history, setHistory] = useState([]);

  const handleNewDetection = (detection) => {
    setHistory((prev) => [detection, ...prev].slice(0, 5));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-xl">
      <h1 className="text-2xl font-bold mb-4 text-center">AI Waste Segregation</h1>
      {!showCamera ? (
        <button
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 w-full"
          onClick={() => setShowCamera(true)}
        >
          Start Camera
        </button>
      ) : (
        <WebcamFeed onDetection={handleNewDetection} />
      )}
      <DetectionHistory history={history} />
    </div>
  );
}
