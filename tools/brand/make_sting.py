"""Generates audio/intro-sting.wav -> mp3: a short original 'ta-da' chime.
Pure synthesis with numpy (no samples), so it is free of third-party rights."""
import numpy as np, wave, subprocess, os
SR = 44100
DUR = 2.4
t_all = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t_all)

def note(f, start, length, vol=0.5, bright=1.0):
    n = int(SR * length); t = np.arange(n) / SR
    env = np.minimum(t / 0.008, 1.0) * np.exp(-t * (3.2 / length) * 1.6)
    # bell / marimba-ish: fundamental + inharmonic partials
    s = (np.sin(2*np.pi*f*t) + 0.45*bright*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*6)
         + 0.25*bright*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*9) + 0.12*np.sin(2*np.pi*f*4.2*t)*np.exp(-t*14))
    i = int(SR * start); seg = out[i:i+n]
    seg += (s * env * vol)[:len(seg)]

C5, E5, G5, C6, E6, G6 = 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0
# playful pickup + rising arpeggio
for k, (f, st) in enumerate([(G5, 0.00), (C6, 0.09), (E5, 0.20), (G5, 0.30), (C6, 0.40), (E6, 0.50)]):
    note(f, st, 0.5, 0.32 + 0.03*k)
# final chord with sparkle
for f in (C5, E5, G5, C6):
    note(f, 0.62, 1.7, 0.22, 0.8)
for k, f in enumerate((G6, E6*2/1.5, C6*2)):
    note(f, 0.66 + 0.06*k, 0.6, 0.10, 0.4)
# soft 'whoosh' noise swell at the start
rng = np.random.default_rng(7)
nz = rng.standard_normal(int(SR*0.6)); nz = np.convolve(nz, np.ones(40)/40, 'same')
nz *= np.sin(np.linspace(0, np.pi, len(nz)))**2 * 0.08
out[:len(nz)] += nz
# simple echo for space
d = int(SR*0.11); out[d:] += out[:-d]*0.25
fade = int(SR*0.3); out[-fade:] *= np.linspace(1, 0, fade)
out = out / np.max(np.abs(out)) * 0.85
pcm = (out * 32767).astype(np.int16)
here = os.path.dirname(os.path.abspath(__file__)); dst = os.path.join(here, '..', '..', 'audio')
wav = '/tmp/intro-sting.wav'
with wave.open(wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(dst, 'intro-sting.mp3')], check=True)
print('ok')
