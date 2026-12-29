import { useState, useRef, useEffect } from 'react';

export default function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [logs, setLogs] = useState([]);
  
  const wsRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);

  const addLog = (sender, text) => {
    setLogs((prev) => [...prev, { sender, text, time: new Date().toLocaleTimeString() }]);
  };

  // Play AI Voice Responses sequentially
  const playNextAudio = () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }
    isPlayingRef.current = true;
    const base64Audio = audioQueueRef.current.shift();
    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    audio.onended = () => playNextAudio();
    audio.play().catch((e) => console.error("Audio playback error:", e));
  };

  // Start Screen Share + WebSocket + Voice Recognition
  const startSession = async () => {
    try {
      // 1. Capture Screen
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = screenStream;
      }

      // 2. Connect to Python Backend WebSocket
      const ws = new WebSocket("ws://127.0.0.1:8000/ws/pair-session");
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        addLog("System", "Connected to Gemini Pair Programmer!");
        startScreenCaptureLoop(ws);
        startVoiceRecognition(ws);
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "ai_response") {
          addLog("AI", data.text);
          if (data.audio) {
            audioQueueRef.current.push(data.audio);
            if (!isPlayingRef.current) {
              playNextAudio();
            }
          }
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsListening(false);
        addLog("System", "Disconnected from server.");
      };
    } catch (err) {
      alert("Screen share permission denied or error: " + err.message);
    }
  };

  // Send screen frame every 2 seconds
  const startScreenCaptureLoop = (ws) => {
    setInterval(() => {
      if (ws.readyState === WebSocket.OPEN && videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        const base64Data = dataUrl.split(",")[1];
        ws.send(JSON.stringify({ type: "screen_frame", payload: base64Data }));
      }
    }, 2000);
  };

  // Browser Speech-to-Text (Real-time Mic)
  const startVoiceRecognition = (ws) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Use Google Chrome or Microsoft Edge for voice recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const lastIndex = event.results.length - 1;
      const transcript = event.results[lastIndex][0].transcript.trim();
      if (transcript && ws.readyState === WebSocket.OPEN) {
        addLog("You", transcript);
        // Stop current AI audio if user interrupts
        audioQueueRef.current = [];
        ws.send(JSON.stringify({ type: "user_speech_final", text: transcript }));
      }
    };

    recognition.onend = () => {
      if (ws.readyState === WebSocket.OPEN) recognition.start();
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif", maxWidth: "900px", margin: "0 auto", backgroundColor: "#0f172a", color: "#f8fafc", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "24px", marginBottom: "8px" }}>🤖 Real-Time Screen & Voice AI Pair Programmer</h1>
      <p style={{ color: "#94a3b8", marginBottom: "20px" }}>Share your screen and talk to Gemini 2.5 Flash in real time.</p>

      {!isConnected ? (
        <button 
          onClick={startSession}
          style={{ padding: "12px 24px", fontSize: "16px", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
          🚀 Start Screen Share & Voice Session
        </button>
      ) : (
        <div style={{ display: "inline-block", padding: "8px 16px", backgroundColor: "#16a34a", borderRadius: "20px", fontWeight: "bold" }}>
          🟢 Live & Listening ({isListening ? "Mic Active" : "Starting Mic..."})
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "24px" }}>
        <div>
          <h3>🖥️ Live Screen Preview</h3>
          <video ref={videoRef} autoPlay muted style={{ width: "100%", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#000" }} />
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>

        <div>
          <h3>💬 Conversation Log</h3>
          <div style={{ height: "320px", overflowY: "auto", backgroundColor: "#1e293b", padding: "16px", borderRadius: "8px", border: "1px solid #334155" }}>
            {logs.length === 0 && <p style={{ color: "#64748b" }}>No messages yet. Click Start and ask a question about your screen!</p>}
            {logs.map((log, idx) => (
              <div key={idx} style={{ marginBottom: "12px" }}>
                <strong style={{ color: log.sender === "AI" ? "#38bdf8" : log.sender === "You" ? "#4ade80" : "#94a3b8" }}>
                  {log.sender}:
                </strong>{" "}
                <span>{log.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
