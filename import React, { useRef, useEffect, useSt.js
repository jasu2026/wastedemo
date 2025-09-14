import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";

const MODEL_URL = process.env.PUBLIC_URL + "/model/model.json"; // Place model in public/model/

const LABELS = [
  { label: "Plastic", suggestion: "Recycle in plastic bin" },
  { label: "Electronic", suggestion: "Recycle at nearest e-waste center" },
  { label: "Hospital", suggestion: "Dispose at medical waste facility" },
  { label: "Industrial", suggestion: "Contact industrial waste services" },
];

export default function WebcamFeed({ onDetection }) {
  const webcamRef = useRef(null);
  const [model, setModel] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load model on mount
  useEffect(() => {
    tf.loadLayersModel(MODEL_URL).then((loadedModel) => {
      setModel(loadedModel);
      setLoading(false);
    });
  }, []);

  // Run prediction every 1s
  useEffect(() => {
    let interval;
    if (model && webcamRef.current) {
      interval = setInterval(() => {
        predictFrame();
      }, 1000);
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [model]);

  const predictFrame = async () => {
    if (
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4
    ) {
      const video = webcamRef.current.video;
      // Preprocess frame
      const tensor = tf.browser
        .fromPixels(video)
        .resizeNearestNeighbor([224, 224])
        .toFloat()
        .expandDims();
      // Predict
      const preds = await model.predict(tensor).data();
      const maxIdx = preds.indexOf(Math.max(...preds));
      const confidence = preds[maxIdx];
      const labelInfo = LABELS[maxIdx] || { label: "Unknown", suggestion: "" };
      const detection = {
        wasteType: labelInfo.label,
        confidence: (confidence * 100).toFixed(2),
        disposalSuggestion: labelInfo.suggestion,
        timestamp: new Date().toLocaleString(),
      };
      setPrediction(detection);
      onDetection && onDetection(detection);
      tf.dispose(tensor);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={{ facingMode: "environment" }}
        className="rounded-lg border mb-4 w-72 h-72 object-cover"
      />
      {loading ? (
        <div className="text-gray-500">Loading model...</div>
      ) : prediction ? (
        <div className="w-full bg-gray-50 rounded p-4 shadow text-center">
          <div className="text-lg font-semibold mb-2">
            Detected: <span className="text-blue-600">{prediction.wasteType}</span>
          </div>
          <div className="mb-1">
            Confidence: <span className="font-mono">{prediction.confidence}%</span>
          </div>
          <div className="text-green-700">{prediction.disposalSuggestion}</div>
        </div>
      ) : (
        <div className="text-gray-400">Point camera at waste item...</div>
      )}
    </div>
  );
}
