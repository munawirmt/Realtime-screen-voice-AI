# 🎙️🖥️ Real-Time Screen & Voice AI Assistant

A low-latency, multimodal AI assistant capable of seeing your screen in real time and communicating with you via natural voice. Built with **FastAPI**, **WebSockets**, **Google Gemini Vision**, and **Text-to-Speech (TTS)** streaming.

---

## ✨ Key Features

- **Real-Time Screen Understanding:** Captures and buffers screen frames (`frame_buffer.py`) for continuous visual context analysis using Gemini Vision (`gemini_vision.py`).
- **Low-Latency Voice Streaming:** Bi-directional WebSocket communication (`websocket_server.py`) streaming base64-encoded audio chunks (`tts_service.py`) in real time.
- **Natural Interruption (Barge-In):** Automatically cancels ongoing AI speech generation when the user interrupts with a new query.
- **Modular & Scalable Architecture:** Clean separation of concerns across configuration, transport, core pipeline, prompts, and frontend layers.

---

## 🏗️ Project Structure

```text
realtime-screen-voice-ai/
├── configs/
│   └── settings.py              # Environment variables & model configurations
├── frontend/                    # Web client for screen capture & audio playback
├── src/
│   ├── core/                    # Core state management & frame buffering (frame_buffer.py)
│   ├── pipeline/                # AI vision & TTS processing (gemini_vision.py, tts_service.py)
│   ├── prompts/                 # System instructions & prompt templates
│   ├── transport/               # WebSocket endpoints & streaming logic (websocket_server.py)
│   ├── utils/                   # Logging & helper utilities
│   └── main.py                  # FastAPI application entry point
├── tests/                       # Unit & integration tests
├── .env                         # Secret API keys (Excluded from Git)
├── .gitignore                   # Git ignore rules
├── pyproject.toml               # Project dependencies & build metadata
└── README.md                    # Project documentation
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Python 3.10+**
- A valid **Google Gemini API Key**

### 2. Clone & Setup Virtual Environment
```bash
git clone <your-repository-url>
cd realtime-screen-voice-ai

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -e .
# Or if using requirements.txt:
# pip install -r requirements.txt
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory and add your API keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
DEEPGRAM_API_KEY=your_deepgram_api_key_here
CARTESIA_API_KEY=your_cartesia_api_key_here
```

---

## ▶️ Running the Application

Start the FastAPI WebSocket server using Uvicorn:
```bash
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```
Once running, open your browser and launch the client interface from the `frontend/` directory (or via Live Server).

---

## 🧪 Running Tests

Run the test suite using `pytest`:
```bash
pytest
```

---

## 🛠️ Tech Stack
- **Backend:** Python, FastAPI, Uvicorn, WebSockets, AsyncIO
- **AI / Vision:** Google Gemini API
- **Audio / TTS:** Custom Async TTS Service
- **Frontend:** HTML5 / JavaScript (WebRTC Screen & Mic Capture)
