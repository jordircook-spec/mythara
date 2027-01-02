"""Turns finished renders into what the game loads.

    python art/pack.py            reads art/.cache (or $FORGE_CACHE), writes public/art and src/ui/art.json

Small pictures share sheets of 64, grouped so that a page only needs one or two. Large ones stay on their own and load when seen.
"""
import hashlib
import io
import json, math, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import battlepack
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get('FORGE_CACHE', os.path.join(HERE, '.cache'))
OUT = os.path.join(HERE, '..', 'public', 'art')
TILE, GRID = 192, 8
# added later: these go after everything else, so that the older sheets stay as they are and nobody has to load them again
LATE = ('arena', 'collars', 'keep', 'rules', 'paths', 'raids', 'wars', 'nav')
SHEETED = ('items', 'skills', 'capes', 'spells', 'prayers', 'talents', 'specs', 'season', 'curios', 'almanac', 'glims', *LATE)
# the same goes for these items
LATE_ITEMS = set('''muster_coin stook_hat harvest_coat harvest_breeches last_resort crowscarer lantern_stick figurehead barnacle_coat sea_legs kedge used_harpoon bottled_storm
dustveil wednesday_best motheaten minute_hand second_hand hour_hand half_crown good_side plinth_greaves last_chisel negative_space other_face'''.split())
# and these, which came up out of the Old Well: a shelf of their own, after the rest
WELL_ITEMS = set('''bear_tea bottled_dawn bucket_helm coinfish cold_star cress_sandwich drawer_key folded_wings glimmer lampfish landing_light last_match letter_opener loophole mornings_edge
old_penny penny_string quill_of_appeal raw_coinfish raw_lampfish red_tape ring_of_enough scroll_wishes seal_of_refusal stair_slippers the_wick unposted_wish want_not well_cress wishbone wishpenny'''.split())
# what the Trials give: one more shelf, at the very end
TOWER_ITEMS = set('''spare_key long_scarf looking_glass library_card breakage tea_cosy ballroom_fan springheels long_view climbers_coat brass_peg frame_peg frame_pane frame_gilt'''.split())
# the skill tree's fourth branch, its callings, and a badge for every specialisation
BUILD_TALENTS = {'legs', 'nose', 'strays', 'haggler', 'early', 'stars', 'everyone', *('call_' + c for c in 'allin anvil cuts brambles warming feast groove jack fussy pack magpie sleeper'.split())}
# losing your temper, and not being noticed: everything for the two newest skills, pictures and all, on one shelf of its own
ART_ITEMS = set('nuisance grievance grudge vendetta last_straw hint rumour dark_secret scandal foregone_conclusion'.split())
ARTS = re.compile(r'(skills|capes|specs)/(berserking|assassination)')
# the pieces the fair's games are played with: they must all be there the moment a game starts
PIECE = re.compile(r'fair/[sc]_')
METAL = 'bronze iron steel mithril adamantite runic dragon ancient celestial abyssal eternal'.split()
WOOD = 'pine oak willow maple yew magic ancientwood corrupted world'.split()


def shelf(key):
    """things that are looked at together sit on the same sheet"""
    kind, name = key.split('/', 1)
    if name in ART_ITEMS or ARTS.match(key):
        return (13, kind, name)
    if kind == 'glims':  # the little lights that go in things, on a shelf of their own
        return (14, 'glims', name)
    if kind in LATE:
        return (10 if kind == 'nav' else 9, kind, name)
    if name in TOWER_ITEMS:
        return (11, 'tower', name)
    if kind == 'specs' or name in BUILD_TALENTS:
        return (12, 'builds', name)
    if name in LATE_ITEMS:
        return (9, 'raids', name)
    if name in WELL_ITEMS:
        return (9, 'well', name)
    if kind != 'items':
        return (0, kind, name)
    for i, m in enumerate(METAL):
        if name.startswith(m + '_'):
            return (3, '%02d' % i, name)
    if re.search(r'_(logs|sapling)$|(short|long)bow$|_rod$', name):
        return (4, 'wood', name)
    if re.search(r'hide_|leather|_(hood|robe|skirt|staff)$|pelt', name):
        return (5, 'cloth', name)
    if re.search(r'_(seed|rune|potion|elixir|tonic)$|raw_|relic|_amulet$|_ring$', name):
        return (2, name.rsplit('_', 1)[-1], name)
    return (1, 'thing', name)


def molten(im):
    """lava so bright that it rendered white gets its colour back: the whiter it is, the closer to liquid gold"""
    import numpy as np
    a = np.asarray(im.convert('RGB')).astype('f') / 255
    w = np.clip((a.min(-1, keepdims=True) - .3) / .6, 0, 1)
    w = w * w * (3 - 2 * w)
    core = np.concatenate([np.ones_like(w), .52 + .34 * w, .1 + .3 * w], -1)
    return Image.fromarray(((a * (1 - w * .92) + core * w * .92).clip(0, 1) * 255).round().astype('u1'))


def sheet(n, pile):
    out = Image.new('RGBA', (TILE * GRID, TILE * GRID))
    for i, k in enumerate(pile):
        im = Image.open(os.path.join(CACHE, k + '.png')).convert('RGBA')
        if im.size != (TILE, TILE):
            im = im.resize((TILE, TILE), Image.LANCZOS)
        if k.startswith('nav/'):     # they are seen small and on a dark ground: lift the gold out of the shade
            r, g, b, a = im.split()
            lift = [min(255, round(255 * min(1, (i / 255) ** .68 * 1.06))) for i in range(256)]
            im = Image.merge('RGBA', [c.point(lift) for c in (r, g, b)] + [a])
        badge = os.path.join(CACHE, k.replace('capes/', 'skills/') + '.png')
        if k.startswith('capes/') and os.path.exists(badge):     # every cape carries the emblem of its own skill
            b = Image.open(badge).convert('RGBA').resize((84, 84), Image.LANCZOS)
            im.alpha_composite(b, (TILE // 2 - 40, TILE // 2 - 34))
        out.paste(im, ((i % GRID) * TILE, (i // GRID) * TILE))
    buf = io.BytesIO()
    out.save(buf, 'WEBP', quality=84, method=6, alpha_quality=90)
    # named after its contents, so a browser never pairs an old sheet with new positions
    name = f'sheet-{n}-{hashlib.md5(buf.getvalue()).hexdigest()[:8]}.webp'
    with open(os.path.join(OUT, name), 'wb') as f:
        f.write(buf.getvalue())
    return name


def large(k):
    im = Image.open(os.path.join(CACHE, k + '.png'))
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    if im.mode == 'RGBA' and im.getextrema()[3][0] == 255:
        im = im.convert('RGB')
    if k == 'regions/cinderforge':
        im = molten(im)
    p = os.path.join(OUT, k + '.webp')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, quality=84, method=6, alpha_quality=90)
    return k, [im.width, im.height]


def main():
    keys = []
    for d, _, fs in os.walk(CACHE):
        for f in fs:
            if f.endswith('.png'):
                keys.append(os.path.relpath(os.path.join(d, f), CACHE)[:-4])
    # the fighting poses are fetched one at a time, by the fight that needs them
    keys = [k for k in keys if not k.startswith('battle/')]
    os.makedirs(OUT, exist_ok=True)
    is_small = lambda k: k.split('/')[0] in SHEETED or bool(PIECE.match(k))
    small = sorted((k for k in keys if is_small(k)), key=shelf)
    big = sorted(k for k in keys if not is_small(k))
    man = {'grid': GRID, 'sheets': [], 'at': {}, 'big': {}}
    made = battlepack.pack([CACHE])
    per = GRID * GRID
    # the emblems of the pages are on every screen from the first moment: a sheet of their own, so that nothing else comes with them
    nav = [k for k in small if k.startswith('nav/')]
    rest = [k for k in small if not k.startswith('nav/')]
    piles = [x[i:i + per] for x in (nav, rest) for i in range(0, len(x), per)]
    for n, pile in enumerate(piles):
        man['at'].update({k: n * per + i for i, k in enumerate(pile)})
    with ProcessPoolExecutor() as pool:
        for name in pool.map(sheet, range(len(piles)), piles):
            man['sheets'].append(name)
            made.add(name)
    with ProcessPoolExecutor() as pool:
        for k, size in pool.map(large, big, chunksize=4):
            man['big'][k] = size
            made.add(k + '.webp')
    for d, _, fs in os.walk(OUT):
        for f in fs:
            if os.path.relpath(os.path.join(d, f), OUT) not in made:
                os.remove(os.path.join(d, f))
    json.dump(man, open(os.path.join(HERE, '..', 'src', 'ui', 'art.json'), 'w'), separators=(',', ':'))
    size = sum(os.path.getsize(os.path.join(OUT, m)) for m in made)
    print(f'{len(small)} on {math.ceil(len(small) / per)} sheets, {len(big)} large, {size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
