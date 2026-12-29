import json
import base64
import asyncio
import traceback
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from src.pipeline.frame_buffer import ScreenFrameBuffer
from src.utils.image_optimizer import compress_screen_frame
from src.core.gemini_vision import stream_gemini_vision_response
from src.core.tts_service import text_to_speech_bytes

router = APIRouter()

@router.websocket("/ws/pair-session")
async def pair_session_endpoint(websocket: WebSocket):
    await websocket.accept()
    frame_buffer = ScreenFrameBuffer()
    history = []
    current_task: asyncio.Task | None = None

    try:
        while True:
            message = await websocket.receive_text()
            data = json.loads(message)
            msg_type = data.get("type")

            if msg_type == "screen_frame":
                raw_bytes = base64.b64decode(data["payload"])
                compressed = compress_screen_frame(raw_bytes)
                await frame_buffer.update_frame(compressed)

            elif msg_type == "user_speech_final":
                if current_task and not current_task.done():
                    current_task.cancel()

                transcript = data["text"]
                print(f"🎤 User said: {transcript}")
                latest_screen = await frame_buffer.get_latest_frame()

                async def process_and_stream():
                    try:
                        async for sentence in stream_gemini_vision_response(transcript, latest_screen, history):
                            print(f"🤖 AI reply: {sentence}")
                            audio_b64 = None
                            try:
                                audio_bytes = await text_to_speech_bytes(sentence)
                                audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
                            except Exception as tts_err:
                                print(f"⚠️ TTS Audio Error (Skipping voice): {tts_err}")

                            await websocket.send_json({
                                "type": "ai_response",
                                "text": sentence,
                                "audio": audio_b64
                            })
                    except Exception as e:
                        print("❌ Error inside AI pipeline:")
                        traceback.print_exc()

                current_task = asyncio.create_task(process_and_stream())

    except WebSocketDisconnect:
        if current_task:
            current_task.cancel()
