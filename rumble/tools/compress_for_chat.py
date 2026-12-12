"""Lighter copies of the image assets for the single-file chat build.

The GitHub Pages build uses src/assets as-is (full quality). The chat build has to fit
in one ~16 MB HTML file, so build.mjs runs this first and inlines the copies it writes.
Usage: python3 tools/compress_for_chat.py <src/assets> <cache dir> [jpg_q] [webp_q] [max_sprite_h]
Copies are only redone when the source file changes (mtime/size stamp next to each copy).
"""
import os, sys
from PIL import Image

src, cache = sys.argv[1], sys.argv[2]
JPG_Q = int(sys.argv[3]) if len(sys.argv) > 3 else 74
WEBP_Q = int(sys.argv[4]) if len(sys.argv) > 4 else 80
MAX_H = int(sys.argv[5]) if len(sys.argv) > 5 else 0  # 0 = keep sprite resolution
MAX_W = int(sys.argv[6]) if len(sys.argv) > 6 else 0  # 0 = keep JPEG size; else cap the longest side (chat copy only)
# chat copies of the music tracks: 24 kbps at 22.05 kHz (MPEG-2 rates; 24 kbps is not a valid MPEG-1 rate and
# encoders round it up to 32). Keeps the single-file build under 16 MB with the dojo track in it.
AUDIO_KBPS = 24
AUDIO_HZ = 22050
done = 0
for dirpath, _, files in os.walk(src):
    for f in files:
        ext = f.lower().rsplit('.', 1)[-1]
        if ext not in ('jpg', 'jpeg', 'webp', 'png', 'mp3'):
            continue
        sp = os.path.join(dirpath, f)
        dp = os.path.join(cache, os.path.relpath(sp, src))
        st = os.stat(sp)
        stamp = f"{st.st_mtime_ns}:{st.st_size}:{JPG_Q}:{WEBP_Q}:{MAX_H}:{MAX_W}" + (f":{AUDIO_KBPS}:{AUDIO_HZ}" if ext == 'mp3' else "")
        if os.path.exists(dp) and os.path.exists(dp + '.stamp') and open(dp + '.stamp').read() == stamp:
            continue
        os.makedirs(os.path.dirname(dp), exist_ok=True)
        if ext == 'mp3':
            # long music tracks: re-encode at a lower bitrate for the chat copy only
            if st.st_size > 300_000:
                import subprocess
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', sp, '-ar', str(AUDIO_HZ), '-b:a', f'{AUDIO_KBPS}k', '-ac', '2', dp], check=True)
            else:
                open(dp, 'wb').write(open(sp, 'rb').read())
            open(dp + '.stamp', 'w').write(stamp)
            done += 1
            continue
        im = Image.open(sp)
        resized = False
        if ext in ('jpg', 'jpeg'):
            im = im.convert('RGB')
            if MAX_W and max(im.size) > MAX_W:
                k = MAX_W / max(im.size)
                im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
                resized = True
            im.save(dp, 'JPEG', quality=JPG_Q, optimize=True, progressive=True)
        elif ext == 'webp':
            im = im.convert('RGBA')
            if MAX_H and im.height > MAX_H:
                im = im.resize((round(im.width * MAX_H / im.height), MAX_H), Image.LANCZOS)
                resized = True
            im.save(dp, 'WEBP', quality=WEBP_Q, alpha_quality=90, method=6)
        else:
            im.save(dp, optimize=True)
        # never make it bigger than the original
        if os.path.getsize(dp) >= st.st_size and not resized:
            with open(sp, 'rb') as a, open(dp, 'wb') as b:
                b.write(a.read())
        open(dp + '.stamp', 'w').write(stamp)
        done += 1
print(f"chat assets: {done} re-encoded")
