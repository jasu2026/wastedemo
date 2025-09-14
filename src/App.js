import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import axios from 'axios';

const wasteLabels = [
  { type: 'Plastic', suggestion: 'Recycle at plastic bin' },
  { type: 'E-waste', suggestion: 'Dispose at e-waste collection center' },
  { type: 'Industrial', suggestion: 'Contact hazardous waste facility' },
  { type: 'Hospital waste', suggestion: 'Use biohazard disposal' }
];

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

function getSuggestion(label) {
  const found = wasteLabels.find(w => w.type === label);
  return found ? found.suggestion : 'No suggestion';
}

function App() {
  const webcamRef = useRef(null);
  const [model, setModel] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load model
  useEffect(() => {
    const loadModel = async () => {
      try {
        const loadedModel = await tf.loadLayersModel('/model/model.json');
        setModel(loadedModel);
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    loadModel();
  }, []);

  // Fetch last 5 detections
  const fetchDetections = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/detections`);
      setDetections(res.data.slice(0, 5));
    } catch (err) {
      setDetections([]);
    }
  }, []);

  useEffect(() => {
    fetchDetections();
  }, [fetchDetections]);

  // Run inference on webcam frames
  useEffect(() => {
    let interval;
    if (model && webcamRef.current) {
      interval = setInterval(async () => {
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;
        const img = new window.Image();
        img.src = imageSrc;
        img.onload = async () => {
          const tensor = tf.browser.fromPixels(img)
            .resizeNearestNeighbor([224, 224])
            .toFloat()
            .expandDims();
          const preds = await model.predict(tensor).data();
          const maxIdx = preds.indexOf(Math.max(...preds));
          const wasteType = wasteLabels[maxIdx]?.type || 'Unknown';
          const confidence = preds[maxIdx] || 0;
          const disposalSuggestion = getSuggestion(wasteType);

          const predObj = { wasteType, confidence, disposalSuggestion };
          setPrediction(predObj);

          // Send to backend
          try {
            await axios.post(`${API_BASE}/save-detection`, predObj);
            fetchDetections();
          } catch {}
        };
      }, 2000); // every 2 seconds
    }
    return () => clearInterval(interval);
  }, [model, fetchDetections]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8">
      <h1 className="text-3xl font-bold mb-4 text-green-700">AI Waste Segregation System</h1>
      <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl">
        <div className="flex-1 bg-white rounded-lg shadow p-6 flex flex-col items-center">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            width={320}
            height={240}
            className="rounded border"
            videoConstraints={{ facingMode: "environment" }}
          />
          <div className="mt-4">
            {loading && <div className="text-gray-500">Loading model...</div>}
            {prediction && (
              <div className="space-y-2">
                <div className="text-lg font-semibold">Detected: <span className="text-blue-700">{prediction.wasteType}</span></div>
                <div>Confidence: <span className="font-mono">{(prediction.confidence * 100).toFixed(2)}%</span></div>
                <div className="text-green-700">Suggestion: {prediction.disposalSuggestion}</div>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-2">Last 5 Detections</h2>
          <ul className="space-y-3">
            {detections.length === 0 && <li className="text-gray-500">No detections yet.</li>}
            {detections.map((det, idx) => (
              <li key={idx} className="border rounded p-3 flex flex-col">
                <span className="font-semibold">{det.wasteType}</span>
                <span className="text-sm text-gray-600">Confidence: {(det.confidence * 100).toFixed(2)}%</span>
                <span className="text-sm text-green-700">{det.disposalSuggestion}</span>
                <span className="text-xs text-gray-400">{new Date(det.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <footer className="mt-8 text-gray-400 text-xs">Waste Segregation AI &copy; {new Date().getFullYear()}</footer>
    </div>
  );
}

export default App;