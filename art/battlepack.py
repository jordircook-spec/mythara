"""Puts the fighting poses together: one picture for each hero (four across, two down) and one for each monster (four across), and writes down where
hands and heads are in them, for src/ui/stage/. Run by art/pack.py, or alone: python art/battlepack.py [another cache to fill gaps from]"""
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get('FORGE_CACHE') or os.path.join(HERE, '.cache')
OUT = os.path.join(HERE, '..', 'public', 'art', 'battle')
STANCES = ['guard', 'wind', 'strike', 'thrust', 'aim', 'cast', 'hurt', 'win']


def hero(name, paths):
    ims = [Image.open(p).convert('RGBA') for p in paths]
    n = ims[0].width
    out = Image.new('RGBA', (n * 4, n * 2))
    for i, im in enumerate(ims):
        out.paste(im, ((i % 4) * n, i // 4 * n))
    out.save(os.path.join(OUT, name + '.webp'), quality=82, method=6, alpha_quality=85)
    # the hand that is further away, the nearer one, and the head
    return name, [[c for xy in json.load(open(p[:-4] + '.json'))[:3] for c in xy] for p in paths]


def foe(name, path):
    im = Image.open(path).convert('RGBA')
    n = im.height
    im.save(os.path.join(OUT, name + '.webp'), quality=82, method=6, alpha_quality=85)
    b = im.crop((0, 0, n, n)).getchannel('A').point(lambda a: 255 if a > 60 else 0).getbbox()
    return name, [round(v / n, 3) for v in b]


def pack(caches):
    os.makedirs(OUT, exist_ok=True)
    at = {}
    for c in reversed(caches):
        d = os.path.join(c, 'battle')
        if os.path.isdir(d):
            at.update({f[:-4]: os.path.join(d, f) for f in os.listdir(d) if f.endswith('.png')})
    names = sorted({m[1] for k in at if (m := re.match(r'(hero_\d+)_[a-z]+$', k))}, key=lambda k: int(k[5:]))
    whole = [k for k in names if all(f'{k}_{s}' in at for s in STANCES)]
    foes = sorted(k for k in at if not re.match(r'hero_\d+_[a-z]+$', k))
    with ProcessPoolExecutor() as pool:
        H = dict(pool.map(hero, whole, [[at[f'{k}_{s}'] for s in STANCES] for k in whole]))
        F = dict(pool.map(foe, foes, [at[k] for k in foes]))
    for f in os.listdir(OUT):
        if f[:-5] not in H and f[:-5] not in F:
            os.remove(os.path.join(OUT, f))
    json.dump({'heroes': H, 'foes': F}, open(os.path.join(HERE, '..', 'src', 'ui', 'stage', 'battle.json'), 'w'), separators=(',', ':'))
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'{len(H)} heroes and {len(F)} monsters ready to fight, {size / 1e6:.1f} MB')
    return {f'battle/{k}.webp' for k in (*H, *F)}


if __name__ == '__main__':
    pack([CACHE, *sys.argv[1:]])
