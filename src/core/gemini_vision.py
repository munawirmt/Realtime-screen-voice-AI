import yaml
from typing import AsyncGenerator, Optional
from google import genai
from google.genai import types
from configs.settings import settings

client = genai.Client(api_key=settings.GEMINI_API_KEY)

with open("src/prompts/pair_programmer.yaml", "r") as f:
    SYSTEM_PROMPT = yaml.safe_load(f)["system"]

async def stream_gemini_vision_response(
    user_transcript: str,
    screen_bytes: Optional[bytes],
    chat_history: list
) -> AsyncGenerator[str, None]:
    
    contents = []
    if screen_bytes:
        contents.append(
            types.Part.from_bytes(data=screen_bytes, mime_type="image/jpeg")
        )
    contents.append(user_transcript)

    sentence_buffer = ""
    
    response_stream = await client.aio.models.generate_content_stream(
        model=settings.GEMINI_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.3,
            max_output_tokens=250,
        )
    )

    async for chunk in response_stream:
        if chunk.text:
            sentence_buffer += chunk.text
            if any(punct in chunk.text for punct in [".", "?", "!"]):
                yield sentence_buffer.strip()
                sentence_buffer = ""

    if sentence_buffer.strip():
        yield sentence_buffer.strip()
