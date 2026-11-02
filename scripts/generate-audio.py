"""Generate an original Czech demo dialogue. Requires espeak-ng and ffmpeg on PATH.
Generated speech is intentionally labelled synthetic, not a native pronunciation model.
"""
import json, os, pathlib, subprocess, tempfile
root = pathlib.Path(__file__).resolve().parent.parent
lesson = json.loads((root / 'content/cs/a1/lessons/01-seznameni.json').read_text())
executable = os.environ.get('OPENLINGO_ESPEAK', 'espeak-ng')
extra = ['--path=' + os.environ['OPENLINGO_ESPEAK_DATA']] if os.environ.get('OPENLINGO_ESPEAK_DATA') else []
with tempfile.TemporaryDirectory() as tmp:
    files = []
    for i, line in enumerate(lesson['dialogue']):
        wav = pathlib.Path(tmp) / f'{i}.wav'
        subprocess.run([executable, *extra, '-v', 'cs', '-s', '135', '-p', '57' if i % 2 == 0 else '42', '-w', str(wav), line['cs']], check=True)
        files.append(f"file '{wav}'")
    listing = pathlib.Path(tmp) / 'concat.txt'; listing.write_text('\n'.join(files))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(listing), '-c:a', 'libmp3lame', '-b:a', '96k', str(root / 'public/audio/seznameni.mp3')], check=True)
print('Generated public/audio/seznameni.mp3')
