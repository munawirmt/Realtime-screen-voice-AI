import base64
from io import BytesIO
from PIL import Image
from configs.settings import settings

def compress_screen_frame(image_bytes: bytes) -> bytes:
    img = Image.open(BytesIO(image_bytes))
    if img.width > settings.MAX_IMAGE_WIDTH:
        ratio = settings.MAX_IMAGE_WIDTH / img.width
        new_height = int(img.height * ratio)
        img = img.resize((settings.MAX_IMAGE_WIDTH, new_height), Image.Resampling.LANCZOS)
    
    buffer = BytesIO()
    img.convert("RGB").save(buffer, format="JPEG", quality=75)
    return buffer.getvalue()
