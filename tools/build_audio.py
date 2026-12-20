import asyncio
import json
import math
import os
import subprocess
import wave
import struct
import edge_tts

OUT_DIR = "/data/user/0/ai.antigem/files/home/projects/whatif-central-fake-paris"
TMP_AUDIO = os.path.join(OUT_DIR, "tmp_audio")
PUBLIC_DIR = os.path.join(OUT_DIR, "public")
SRC_DIR = os.path.join(OUT_DIR, "src")
os.makedirs(TMP_AUDIO, exist_ok=True)
os.makedirs(PUBLIC_DIR, exist_ok=True)
os.makedirs(SRC_DIR, exist_ok=True)

# Script lines with distinct cartoony voices, rate, and ffmpeg pitch/EQ post-FX
LINES = [
    {"id": "01_hook",   "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+14%", "gap": 0.22,
     "text": "In 1918, France spent millions building a fake Paris out of wood and paint, just to prank German bombers."},
    {"id": "02_prob",   "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+15%", "gap": 0.15,
     "text": "Here is the problem: every night, enemy planes followed the Seine River straight into the real city."},
    {"id": "03_moreau", "char": "moreau",   "voice": "en-US-ChristopherNeural", "rate": "+8%",  "gap": 0.16,
     "text": "I turned off every streetlight in Paris! Are they using magic?!"},
    {"id": "04_river",  "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+15%", "gap": 0.18,
     "text": "Nope. Just moonlight reflecting off the river like a giant glowing highway. So a slightly unhinged architect raised his hand."},
    {"id": "05_henri",  "char": "henri",    "voice": "en-US-BrianNeural",       "rate": "+14%", "gap": 0.15,
     "text": "Hear me out. What if we build a second Paris fifteen miles away?"},
    {"id": "06_moreau2","char": "moreau",   "voice": "en-US-ChristopherNeural", "rate": "+5%",  "gap": 0.20,
     "text": "Henri, it is a war, not arts and crafts."},
    {"id": "07_build1", "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+14%", "gap": 0.15,
     "text": "Except they actually did it. In total secrecy, crews built a full-scale wooden Paris, with painted boulevards, a fake Eiffel Tower, even wooden trains."},
    {"id": "08_build2", "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+14%", "gap": 0.22,
     "text": "They wired dim yellow bulbs inside translucent canvas roofs and pumped out steam so it looked like factories pulling the night shift."},
    {"id": "09_plane",  "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+14%", "gap": 0.15,
     "text": "That night, German bombers flew right over the decoy."},
    {"id": "10_klaus",  "char": "klaus",    "voice": "en-US-EricNeural",        "rate": "+10%", "gap": 0.20,
     "text": "Hold on. Real Paris is dark, and that one left all the lights on? Rookies."},
    {"id": "11_bomb",   "char": "narrator", "voice": "en-US-AndrewNeural",      "rate": "+14%", "gap": 0.18,
     "text": "They unloaded tons of bombs onto empty plywood, while the real Paris slept without a scratch."},
    {"id": "12_end",    "char": "moreau",   "voice": "en-US-ChristopherNeural", "rate": "+2%",  "gap": 0.30,
     "text": "Huh. Cardboard actually worked."},
]

async def synth_line(item):
    mp3_path = os.path.join(TMP_AUDIO, f"{item['id']}.mp3")
    wav_path = os.path.join(TMP_AUDIO, f"{item['id']}.wav")
    words_cache = os.path.join(TMP_AUDIO, f"{item['id']}.json")
    words = []

    if False and os.path.exists(mp3_path) and os.path.exists(words_cache):
        with open(words_cache) as wf:
            words = json.load(wf)
    else:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(item["text"], item["voice"], rate=item["rate"], boundary="WordBoundary")
                words = []
                with open(mp3_path, "wb") as f:
                    async for chunk in comm.stream():
                        if chunk["type"] == "audio":
                            f.write(chunk["data"])
                        elif chunk["type"] == "WordBoundary":
                            s = chunk["offset"] / 10_000_000.0
                            d = chunk["duration"] / 10_000_000.0
                            words.append({"w": chunk["text"], "s": s, "e": s + d})
                with open(words_cache, "w") as wf:
                    json.dump(words, wf)
                break
            except Exception as e:
                if attempt == 3:
                    raise
                await asyncio.sleep(1.0 + attempt)

    # Apply character-specific cartoony pitch-shift + EQ/radio filters (preserving tempo)
    af = "loudnorm=I=-16:TP=-1.5:LRA=7"
    if item["char"] == "klaus":
        af = "asetrate=24000*1.06,aresample=44100,atempo=0.943,highpass=f=420,lowpass=f=2800,acompressor=threshold=-18dB:ratio=4,loudnorm=I=-16:TP=-1.5:LRA=7"
    elif item["char"] == "moreau":
        af = "asetrate=24000*0.86,aresample=44100,atempo=1.163,bass=g=4:f=140,loudnorm=I=-15:TP=-1.5:LRA=7"
    elif item["char"] == "henri":
        af = "asetrate=24000*1.16,aresample=44100,atempo=0.862,treble=g=3:f=3200,loudnorm=I=-16:TP=-1.5:LRA=7"

    subprocess.run([
        "ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ar", "44100", "-ac", "2", wav_path
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    with wave.open(wav_path, "rb") as w:
        dur = w.getnframes() / float(w.getframerate())
    return wav_path, dur, words

def make_sfx_and_music(total_dur, cues):
    sr = 44100
    n_samples = int((total_dur + 0.5) * sr)
    buf_l = [0.0] * n_samples
    buf_r = [0.0] * n_samples

    # Subtle energetic minor-key pulse music bed (cartoony/cinematic tension)
    bpm = 128.0
    beat_dur = 60.0 / bpm
    bass_notes = [110.0, 110.0, 130.81, 146.83, 110.0, 110.0, 164.81, 146.83]
    for i in range(n_samples):
        t = i / sr
        beat_idx = int(t / beat_dur)
        bt = (t % beat_dur) / beat_dur
        note = bass_notes[beat_idx % len(bass_notes)]
        env = math.exp(-bt * 4.5) * 0.055
        # warm bass + light tick on offbeat
        val = (math.sin(2 * math.pi * note * t) + 0.35 * math.sin(4 * math.pi * note * t)) * env
        # fade out at very end
        if t > total_dur - 0.6:
            val *= max(0.0, (total_dur - t) / 0.6)
        buf_l[i] += val
        buf_r[i] += val

    def add_boom(t0, amp=0.35, dur=0.55):
        s0 = int(t0 * sr)
        for k in range(int(dur * sr)):
            idx = s0 + k
            if 0 <= idx < n_samples:
                tk = k / sr
                freq = 95.0 * math.exp(-tk * 5.0) + 32.0
                v = math.sin(2 * math.pi * freq * tk) * math.exp(-tk * 6.0) * amp
                buf_l[idx] += v
                buf_r[idx] += v

    def add_whoosh(t0, amp=0.16, dur=0.28):
        import random
        rng = random.Random(int(t0 * 1000))
        s0 = int(t0 * sr)
        lp = 0.0
        for k in range(int(dur * sr)):
            idx = s0 + k
            if 0 <= idx < n_samples:
                tk = k / dur
                env = math.sin(math.pi * tk) * amp
                n = rng.uniform(-1, 1)
                lp = lp * 0.85 + n * 0.15
                buf_l[idx] += lp * env
                buf_r[idx] += lp * env

    def add_tap(t0, pitch=420.0, amp=0.18):
        s0 = int(t0 * sr)
        for k in range(int(0.08 * sr)):
            idx = s0 + k
            if 0 <= idx < n_samples:
                tk = k / sr
                v = math.sin(2 * math.pi * pitch * tk) * math.exp(-tk * 45.0) * amp
                buf_l[idx] += v
                buf_r[idx] += v

    # Place SFX at key story beats
    add_boom(0.05, 0.32, 0.5)
    add_whoosh(cues["03_moreau"][0] - 0.1, 0.18)
    add_boom(cues["03_moreau"][0] + 0.1, 0.25, 0.35)  # table slam
    add_whoosh(cues["05_henri"][0] - 0.1, 0.18)
    for k in range(6):
        add_tap(cues["07_build1"][0] + 0.5 + k * 0.32, 320 + (k % 3) * 80, 0.15)  # hammering
    add_whoosh(cues["09_plane"][0] - 0.1, 0.20)
    # Bombing explosions
    for k in range(4):
        add_boom(cues["11_bomb"][0] + 0.4 + k * 0.55, 0.38, 0.65)
    add_tap(cues["12_end"][0] + 0.15, 1180.0, 0.20)  # mug clink

    bed_path = os.path.join(TMP_AUDIO, "bed.wav")
    with wave.open(bed_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        frames = bytearray()
        for l, r in zip(buf_l, buf_r):
            il = max(-32767, min(32767, int(l * 32767)))
            ir = max(-32767, min(32767, int(r * 32767)))
            frames += struct.pack("<hh", il, ir)
        w.writeframes(frames)
    return bed_path

async def main():
    t_cur = 0.25
    all_words = []
    cues = {}
    filter_parts = []
    inputs = []

    for idx, item in enumerate(LINES):
        wav_path, dur, words = await synth_line(item)
        cues[item["id"]] = [round(t_cur, 3), round(t_cur + dur, 3)]
        for w in words:
            all_words.append({
                "w": w["w"],
                "s": round(t_cur + w["s"], 3),
                "e": round(t_cur + w["e"], 3),
            })
        inputs.extend(["-i", wav_path])
        delay_ms = int(t_cur * 1000)
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms}[a{idx}]")
        t_cur += dur + item["gap"]

    total_dur = round(t_cur + 0.5, 2)
    bed_path = make_sfx_and_music(total_dur, cues)
    bed_idx = len(LINES)
    inputs.extend(["-i", bed_path])

    mix_inputs = "".join(f"[a{i}]" for i in range(len(LINES))) + f"[{bed_idx}:a]"
    filter_complex = ";".join(filter_parts) + f";{mix_inputs}amix=inputs={len(LINES)+1}:duration=longest:normalize=0,alimiter=limit=0.95[out]"

    mix_out = os.path.join(PUBLIC_DIR, "mix.wav")
    subprocess.run([
        "ffmpeg", "-y", *inputs, "-filter_complex", filter_complex, "-map", "[out]", "-t", str(total_dur), mix_out
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    with open(os.path.join(SRC_DIR, "words.json"), "w") as f:
        json.dump(all_words, f, indent=2)

    with open(os.path.join(SRC_DIR, "audio_cues.json"), "w") as f:
        json.dump({"duration": total_dur, "cues": cues}, f, indent=2)

    print(f"AUDIO READY: {total_dur}s, {len(all_words)} words, cues={cues}")

asyncio.run(main())
