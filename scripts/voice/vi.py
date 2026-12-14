"""Dựng giọng nữ miền Trung cho bản demo, cần FFmpeg và Python 3.11.

uv venv --python 3.11 /tmp/vinh-loc-vi
source /tmp/vinh-loc-vi/bin/activate
uv pip install --no-deps vieneu==3.7.1
uv pip install sea-g2p==0.11.0 onnxruntime==1.32.0 numpy soundfile soxr kaldi-native-fbank tokenizers huggingface_hub PyYAML
python scripts/voice/vi.py  # Hoặc chỉ dựng một số điểm, ví dụ vi.py P01 P02
node scripts/voice/metadata.mjs  # Khi đã có đủ cả hai ngôn ngữ

Lần đầu tải mô hình từ Hugging Face. Các phiên bản dùng cho bản demo là
pnnbao-ump/VieNeu-TTS-v3-Turbo (b5daee79) và
OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX (ceff0d07).
Những lần tiếp theo có thể đặt HF_HUB_OFFLINE=1.
"""

import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from vieneu import Vieneu

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "src/features/guide/audio"


def encode(wav: Path, output: Path) -> None:
    # Chậm hơn một chút cho khách vừa nghe vừa quan sát tại điểm.
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", wav,
        "-af", "atempo=0.92,loudnorm=I=-16:TP=-2:LRA=7",
        "-ar", "24000", "-ac", "1", "-b:a", "80k", output,
    ], check=True)
    duration = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", output,
    ]))
    if not 35 <= duration <= 60:
        raise ValueError(f"{output.name} dài {duration:.1f} giây, cần xem lại bản đọc")
    print(f"{output.name} · {duration:.1f} giây", flush=True)


def main() -> None:
    entries = json.loads((ROOT / "data/demo/narrations.json").read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description="Dựng thuyết minh tiếng Việt")
    parser.add_argument("places", nargs="*", metavar="ID")
    places = parser.parse_args().places or entries.keys()
    if unknown := set(places) - entries.keys():
        parser.error(f"Thiếu lời dẫn cho {sorted(unknown)}")

    tts = Vieneu(mode="v3turbo", backend="onnx", threads=4)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        wav = Path(directory) / "voice.wav"
        for place in places:
            np.random.seed(int(place[1:]))
            audio = tts.infer(entries[place]["vi"], voice="Ngọc Trân")
            tts.save(audio, str(wav))
            name = f"{place.lower()}-vi.mp3"
            encode(wav, Path(directory) / name)
            (OUTPUT / name).write_bytes((Path(directory) / name).read_bytes())


if __name__ == "__main__":
    main()
