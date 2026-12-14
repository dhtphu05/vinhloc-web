# /// script
# requires-python = ">=3.11"
# dependencies = ["kokoro-onnx==0.6.1"]
# ///
"""Render demo audio locally with FFmpeg and Kokoro.

Download kokoro-v1.0.int8.onnx and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
outside the project. Run uv run scripts/voice/en.py /path/to/models [P01 ...].
"""

import argparse
import json
from pathlib import Path
import re
import subprocess

from kokoro_onnx import Kokoro
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
AUDIO = ROOT / "src/features/guide/audio"

# English approximations. eSpeak spells accented characters out as code points.
NAMES = {
    "Tư Hiền": "tˌʊ hˈiən",
    "Vinh Hiền": "vˌɪn hˈiən",
    "Lộc Bình": "lˌɔk bˈɪn",
    "Cầu Hai": "kˌoʊ hˈaɪ",
    "Hàm Rồng": "hˌɑːm ɹˈoʊŋ",
    "Linh Thái": "lˌɪn tˈaɪ",
    "Túy Vân": "twˌiː vˈʌn",
    "Điều Ngự": "dˌiʊ ŋˈʊ",
    "Đại Từ": "dˌaɪ tˈʊ",
    "Huế": "hwˈeɪ",
    "Thánh Duyên": "tˌæn jwˈiən",
    "Nguyễn Phúc Tần": "ŋwˌiən fˌʊk tˈʌn",
    "Minh Mạng": "mˌɪn mˈɑːŋ",
    "Đình Đôi": "dˌɪn dˈoɪ",
    "Phụng Chánh": "fˌʊŋ tʃˈæn",
    "Diêm Trường": "jˌiəm tʃˈʊəŋ",
    "Thuận Hóa": "twˌʌn hwˈɑː",
    "mắm rò": "mˌʌm ɹˈɔː",
    "mắm cá": "mˌʌm kˈɑː",
    "tôm chua": "tˌoʊm tʃˈuə",
    "Vinh Lộc": "vˌɪn lˈɔk",
    "Bé Ngọc": "bˌɛ ŋˈɔk",
    "Ri Nguyễn": "ɹˌiː ŋwˈiən",
    "Phụ An": "fˌuː ˈɑːn",
    "Thanh Niên": "tˌæn nˈiən",
    "Hiền An": "hˌiən ˈɑːn",
    "Doãn Quang’s": "jwˌɑːn kwˈɑːŋz",
    "Thủy Tú": "twˌiː tˈuː",
    "Vinh Hưng": "vˌɪn hˈʌŋ",
    "Diêm Phụng": "jˌiəm fˈʊŋ",
    "Mỹ Lợi": "mˌiː lˈəɪ",
    "giấy dó": "jˌəɪ jˈɔː",
    "Mỹ Toàn": "mˌiː twˈɑːn",
    "An Bằng": "ˌɑːn bˈʌŋ",
    "Hoàng Sa": "hwˌɑːŋ sˈɑː",
    "Bảo Châu": "bˌaʊ tʃˈoʊ",
    "Chợ": "tʃˈʌ",
    "Đình": "dˈɪn",
    "chùa": "tʃˈuə",
    "Giang Hải": "jˌɑːŋ hˈaɪ",
    "Vinh Hải": "vˌɪn hˈaɪ",
    "Vinh Giang": "vˌɪn jˈɑːŋ",
    "Cầu Đá": "kˌoʊ dˈɑː",
    "Đông Dương": "dˌoʊŋ jˈʊəŋ",
    "Ba Phường": "bˌɑː fˈʊəŋ",
    "Phú Lộc": "fˌuː lˈɔk",
    "Vinh Mỹ": "vˌɪn mˈiː",
    "Chánh Giác": "tʃˌæn jˈɑːk",
    "Thích Mật Nguyện": "tˌɪk mˌʌt ŋwˈiən",
}


def phonemes(model: Kokoro, sentence: str) -> str:
    pattern = r"\b(" + "|".join(map(re.escape, NAMES)) + r")\b"
    parts = re.split(pattern, sentence)
    for word in re.findall(r"\w+", " ".join(parts[::2])):
        if not word.isascii():
            raise ValueError(f"Add a pronunciation for {word!r} to NAMES")
    return " ".join(
        NAMES[part] if part in NAMES else model.tokenizer.phonemize(part)
        for part in parts if part.strip()
    )


def render(model: Kokoro, text: str, path: Path) -> None:
    audio = []
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        samples, rate = model.create(
            phonemes(model, sentence), "af_heart", speed=0.78, is_phonemes=True
        )
        audio.extend([samples, np.zeros(int(rate * 0.52), dtype=np.float32)])
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate),
            "-ac", "1", "-i", "-", "-af", "loudnorm=I=-16:TP=-2:LRA=7",
            "-ar", "24000", "-b:a", "80k", path,
        ],
        input=np.concatenate(audio).tobytes(),
        check=True,
    )


if __name__ == "__main__":
    entries = json.loads((ROOT / "data/demo/narrations.json").read_text(encoding="utf8"))
    parser = argparse.ArgumentParser(description="Render English guide narration")
    parser.add_argument("models", type=Path)
    parser.add_argument("places", nargs="*", metavar="ID")
    args = parser.parse_args()
    if unknown := set(args.places) - entries.keys():
        parser.error(f"Missing narrations for {sorted(unknown)}")
    model = Kokoro(
        str(args.models / "kokoro-v1.0.int8.onnx"),
        str(args.models / "voices-v1.0.bin"),
    )
    AUDIO.mkdir(parents=True, exist_ok=True)
    for place in args.places or entries:
        render(model, entries[place]["en"], AUDIO / f"{place.lower()}-en.mp3")
        print(place, flush=True)
