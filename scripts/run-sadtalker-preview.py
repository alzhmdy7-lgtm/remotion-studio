from pathlib import Path
import json
import os
import subprocess
import sys
from gradio_client import Client, handle_file

ROOT = Path(__file__).resolve().parents[1]
IMAGE = ROOT / "home_office_intro_9x16.jpg"
AUDIO = ROOT / "ElevenLabs_2026-12-21T16_18_15_ Abdullah - Natural_pvc_s43_sim75_v4.mp3"
OUT = ROOT / "sadtalker-preview"
OUT.mkdir(exist_ok=True)

for path in (IMAGE, AUDIO):
    if not path.is_file():
        raise FileNotFoundError(path)

print("Connecting to public Hugging Face Space: StephanRod/SadTalker", flush=True)
client = Client("StephanRod/SadTalker", verbose=True)
print("Available API:", flush=True)
client.view_api()

print("Submitting one image + first voice recording for a short preview.", flush=True)
result = client.predict(
    handle_file(str(IMAGE)),
    handle_file(str(AUDIO)),
    "full",
    True,
    False,
    1,
    256,
    0,
    api_name="/generate_video",
)
print("Raw result:", repr(result), flush=True)

def find_path(value):
    if isinstance(value, str) and Path(value).is_file():
        return Path(value)
    if isinstance(value, dict):
        for key in ("path", "video", "name"):
            candidate = value.get(key)
            found = find_path(candidate)
            if found:
                return found
        for candidate in value.values():
            found = find_path(candidate)
            if found:
                return found
    if isinstance(value, (list, tuple)):
        for candidate in value:
            found = find_path(candidate)
            if found:
                return found
    candidate = getattr(value, "path", None)
    if candidate:
        return find_path(candidate)
    return None

video = find_path(result)
if not video:
    raise RuntimeError(f"SadTalker returned no accessible video file: {result!r}")

target = OUT / "sadtalker-first-voice-preview.mp4"
if video.resolve() != target.resolve():
    target.write_bytes(video.read_bytes())

probe = subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", str(target)
], text=True).strip()
duration = float(probe)
if duration <= 0:
    raise RuntimeError("Generated preview has invalid duration")

frames_dir = OUT / "frames"
frames_dir.mkdir(exist_ok=True)
for i in range(20):
    timestamp = duration * i / 19
    frame = frames_dir / f"frame-{i+1:02d}.jpg"
    subprocess.run([
        "ffmpeg", "-y", "-ss", f"{timestamp:.3f}", "-i", str(target),
        "-frames:v", "1", "-q:v", "2", str(frame)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

print(json.dumps({
    "video": str(target),
    "duration_seconds": duration,
    "preview_frames": 20,
    "settings": {
        "preprocess": "full",
        "still_mode": True,
        "enhancer": False,
        "resolution": 256,
        "pose_style": 0
    }
}, ensure_ascii=False), flush=True)
