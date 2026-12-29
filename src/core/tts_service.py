from cartesia import AsyncCartesia
from configs.settings import settings

cartesia_client = AsyncCartesia(api_key=settings.CARTESIA_API_KEY)

async def text_to_speech_bytes(text: str) -> bytes:
    audio_chunks = bytearray()
    async for output in cartesia_client.tts.bytes(
        model_id="sonic-2",
        transcript=text,
        voice={"mode": "id", "id": "a0e99841-438c-4a64-b679-ae501e7d6091"},
        output_format={
            "container": "mp3",
            "bit_rate": 128000,
            "sample_rate": 44100,
        },
    ):
        audio_chunks.extend(output)
    return bytes(audio_chunks)
