import asyncio
from typing import Optional

class ScreenFrameBuffer:
    def __init__(self):
        self._latest_frame: Optional[bytes] = None
        self._lock = asyncio.Lock()

    async def update_frame(self, frame_bytes: bytes):
        async with self._lock:
            self._latest_frame = frame_bytes

    async def get_latest_frame(self) -> Optional[bytes]:
        async with self._lock:
            return self._latest_frame
