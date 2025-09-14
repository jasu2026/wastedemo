# AI Waste Segregation System (Frontend)

## Setup

1. Clone repo and `cd client`
2. Install dependencies:
   ```
   npm install
   ```
3. Place your TensorFlow.js model files in `public/model/` (model.json + weights).
4. Start the app:
   ```
   npm start
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Features

- Live camera detection (no upload)
- Shows waste type, confidence, disposal suggestion
- Keeps last 5 detections
- Clean TailwindCSS UI

## Dependencies

- React.js
- TailwindCSS
- react-webcam
- @tensorflow/tfjs

---
