"""The film's music: an orchestra playing a tune written for this game.   python music.py <work folder> <out.wav>
120 beats a minute. Times are the film's own, in seconds, so a shot that moves in film.py must move here.
The players are the MuseScore General sound library (MIT licence) through fluidsynth; the noises are made from nothing in noises.py."""
import hashlib, os, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
import mido
import numpy as np
from scipy.signal import fftconvolve
from noises import *
import noises as N

FONT = os.environ.get('SF2', '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'); B = .5  # one beat
# name: bank, instrument, level, pan, how much of the hall
BAND = dict(violins=(20, 48, 1.9, -.35, .42), violinsSlow=(20, 49, 1.7, -.35, .5), strings=(0, 48, 0.72, .05, .4), stringsSlow=(0, 49, 1.0, .05, .5), basses=(50, 48, 1.0, .3, .3), trem=(0, 44, .7, 0, .5), pizz=(0, 45, .95, .1, .5),
            cello=(0, 42, 1.35, .2, .6), violin=(0, 40, 1.0, -.2, .7), horns=(0, 60, 0.8, -.25, .6), trumpets=(0, 56, 1.05, .3, .5), trombones=(0, 57, 0.52, .35, .45), tuba=(0, 58, 0.75, .25, .35), brass=(0, 61, 1.1, .1, .45),
            choir=(0, 52, 0.95, 0, .75), ooh=(0, 53, 1.4, 0, .8), harp=(0, 46, 1.4, -.45, .6), celesta=(0, 8, 1.5, .25, .8), glock=(0, 9, 1.1, .4, .8), bells=(0, 14, 1.0, -.15, .8), timps=(0, 47, 1.0, -.1, .45), taiko=(0, 116, .95, .1, .4),
            kit=(128, 48, 1.35, .1, .5), snare=(128, 48, 1.7, .1, .45), flute=(0, 73, 0.85, .2, .6), piccolo=(0, 72, 0.6, .3, .6), clarinet=(0, 71, .6, .1, .5), bassoon=(0, 70, 1.3, .2, .45), oboe=(0, 68, .45, .15, .6), piano=(0, 0, 1.2, -.05, .55), marimba=(0, 12, .8, .3, .4))
AIR = dict(violins=1.6, violinsSlow=1.4, trumpets=1.2, horns=1.0, choir=1.4, kit=1.2, snare=1., strings=1.0, trem=1.2, celesta=1., bells=.8, harp=1., pizz=1.2, cello=.8, ooh=1.)  # more of the top
NOTES, SWELL = {k: [] for k in BAND}, {k: [] for k in BAND}
rng = np.random.default_rng(7)


def play(who, at, m, d, v=88):
    for w in who.split():
        for k in (m if isinstance(m, (tuple, list)) else (m,)): NOTES[w].append((max(0, at + rng.normal() * .005), d, int(k), int(np.clip(v + rng.normal() * 3, 8, 127))))


def tune(who, at, bar, up=0, v=92, speed=1., tie=.98):
    for b, m, d in bar: play(who, at + b * B * speed, m + up, d * B * speed * tie, v)


def swell(who, *pts):
    """how loud a section is over time: (seconds, 0 to 1), ..."""
    for w in who.split(): SWELL[w] += pts


def pulse(who, at, beats, notes, v=84, every=.5, accent=(0,), d=.42):
    for i in range(round(beats / every)): play(who, at + i * every * B, notes[i % len(notes)], d * every * 2 * B, v + (18 if (i * every) % 4 in accent else 0))


def roll(who, at, d, m, v0=30, v1=110, step=.0625):
    n = int(d / step); [play(who, at + i * step, m, step * 1.6, v0 + (v1 - v0) * (i / n) ** 1.6) for i in range(n)]


def run(who, at, d, notes, v0=60, v1=105):
    for i, m in enumerate(notes): play(who, at + d * i / len(notes), m, d / len(notes) * 1.5, v0 + (v1 - v0) * i / len(notes))


# ------------------------------------------------------------------ the tune, in the light and in the dark
D4, E4, Fs, G4, A4, B4, Cs, D5, E5, F5s, G5, A5, B5 = 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83
T1 = ((0, A4, 1), (1, D5, 1), (2, E5, .5), (2.5, F5s, 1.5))
T2 = ((0, A5, 1.5), (1.5, G5, .5), (2, E5, 2))
T3 = ((0, B5, 1), (1, A5, .5), (1.5, F5s, .5), (2, D5, 2))
T4 = ((0, E5, 1.5), (1.5, F5s, .5), (2, E5, 1), (3, Cs, 1))
T6 = ((0, B5, 1.5), (1.5, A5, .5), (2, F5s, 1), (3, A5, 1))
T7 = ((0, G5, 1), (1, E5, 1), (2, F5s, 1), (3, E5, 1))
dark = lambda bar: tuple((b, {F5s: 77, B4: 70, B5: 82, Cs: 72, Fs: 65}.get(m, m), d) for b, m, d in bar)
LOW = dict(D=(38, 45, 50, 57, 62, 66), A=(37, 45, 52, 57, 61, 64), Bm=(35, 47, 54, 59, 62, 66), G=(43, 50, 55, 59, 62, 67), Em=(40, 47, 55, 59, 64, 67), Fsm=(42, 49, 54, 57, 61, 66), C=(36, 43, 48, 55, 60, 64), A7=(33, 45, 52, 55, 61, 64),
           Dm=(38, 45, 50, 57, 62, 65), Bb=(34, 46, 53, 58, 62, 65), Gm=(43, 50, 55, 58, 62, 67), Eb=(39, 46, 51, 55, 58, 63), F=(41, 48, 53, 57, 60, 65), Asus=(33, 45, 52, 57, 62, 64))


def carpet(at, ch, d, v=62, sing=0, slow=True, low=True):
    c = LOW[ch]; play('stringsSlow' if slow else 'strings', at, c[1:], d, v); low and play('basses', at, (c[0], c[0] + 12 if c[0] < 38 else c[0]), d, v + 10); sing and play('choir', at, c[2:], d, sing)


def drive(at, ch, beats=4, v=80, high=True):
    """the engine: low strings in eighths with violins ticking over them"""
    c = LOW[ch]; pulse('strings basses', at, beats, (c[0] + 12 if c[0] < 40 else c[0],) * 3 + (c[1],), v, .5, (0, 1.5, 3)); high and pulse('violins', at, beats, (c[4], c[5], c[4] + 12 if c[4] < 60 else c[4], c[5]), v - 14, .25, (0, 1, 2, 3), .5)


def drum(at, beats=4, v=92, full=False):
    for b in np.arange(0, beats, .5):
        if b % 4 in (0, 1.5, 2, 3, 3.5): play('taiko', at + b * B, 45 if b % 4 in (0, 2) else 52, .4, v + (14 if b % 2 == 0 else -8))
        if full: play('snare', at + b * B, 38, .1, v - 30 + (12 if b % 1 == 0 else 0)); play('snare', at + (b + .25) * B, 38, .1, v - 44)


def hit(at, ch, v=112, d=1.2, crash=True, sing=True):
    c = LOW[ch]; play('timps', at, c[0] if c[0] >= 38 else c[0] + 12, 1.4, v); play('kit', at, 36, 1.5, v); crash and play('kit', at, 49, 3.5, v - 14); play('taiko', at, (41, 48), .8, v); play('trombones', at, c[1:4], d, v); play('tuba', at, c[0], d, v); play('horns', at, c[3:6], d, v - 4)
    play('strings', at, c[1:], d, v); play('basses', at, c[0], d, v); sing and play('choir', at, (*c[3:], c[4] + 12), d, v - 14)


# ================================================================== I. a lamp in the dark
play('basses', .4, 38, 8.6, 34); play('stringsSlow', 1.6, (50, 57), 3.9, 30); swell('stringsSlow', (0, .35), (1.6, .3), (5.4, .75), (9, .8), (11.6, .55), (15, 1.0), (15.4, .9))
for a, m, v in ((1.9, 81, 52), (2.65, 86, 56), (3.4, 88, 50), (3.7, 89, 58), (4.9, 88, 46)): play('celesta', a, m, 2, v)
play('harp', 1.9, (50, 57), 2, 40)
# the avenue: one cello, walking pace
for a, m, d in ((5.4, 57, .75), (6.1, 62, .8), (6.85, 64, .3), (7.15, 65, 1.0), (8.1, 64, .45), (8.5, 60, .5), (9.0, 62, 1.3), (10.25, 58, .7), (10.9, 57, 1.5)): play('cello', a, m, d, 74)
swell('cello', (5.3, .75), (7.2, 1), (8.9, .85), (10.4, .9), (12.3, .3))
play('ooh', 5.6, (57, 62, 65), 3.3, 46); play('ooh', 9.0, (58, 62, 67), 1.5, 46); play('ooh', 10.4, (57, 61, 64), 1.8, 44); play('stringsSlow', 5.4, (38, 50, 53, 57), 3.6, 40); play('stringsSlow', 9.0, (43, 50, 58, 62), 1.6, 42); play('stringsSlow', 10.5, (45, 52, 57, 62), 1.6, 40)
play('harp', 7.15, 77, 2, 40), play('harp', 9.0, (50, 62, 70), 2, 44), play('celesta', 11.05, 81, 2, 44)
# a star comes down
play('trem', 11.9, (57, 62, 64), 3.1, 70); play('trem', 12.9, (69, 74, 76), 2.1, 74); play('trem', 14.0, (81, 86), 1.0, 84); swell('trem', (11.8, .06), (13.4, .32), (14.95, 1.0), (15.05, 0)); play('basses', 12, 33, 3, 72); swell('basses', (0, .6), (12, .5), (14.95, 1), (15.1, 1))
for i, a in enumerate((12.0, 12.6, 13.1, 13.5, 13.85, 14.15, 14.4, 14.6, 14.75, 14.87)): play('celesta', a, (81, 86, 88, 90, 93)[i % 5], .8, 40 + 5 * i)
roll('timps', 13.2, 1.8, 45, 20, 112); play('choir', 13.0, (57, 62, 64, 69), 2.0, 80); swell('choir', (12.9, .1), (14.95, 1), (15.02, .0), (15.9, 1))
# ================================================================== II. raise them
swell('stringsSlow violinsSlow', (15.9, 1.0)); run('harp', 15.45, .55, (50, 57, 62, 66, 69, 74, 78, 81, 86, 90), 50, 100); run('violins', 15.75, .25, (69, 71, 73, 74, 76, 78), 80, 110)
six = ((16, T1, 'D'), (18, T2, 'A'), (20, T3, 'G'), (22, T4, 'A'), (24, T6, 'Bm'), (26, T7, 'Em'))
for i, (a, bar, ch) in enumerate(six):
    soft_ = i == 3
    if i != 5: drive(a, ch, 4, 74 if not soft_ else 56, not soft_); carpet(a, ch, 2.0, 74 if not soft_ else 60, 82 if not soft_ else 70); drum(a, 4, 86 if not soft_ else 58, i in (1, 2, 4))
    tune('horns', a, bar, -12 if i != 4 else 0, 108); tune('violins violinsSlow', a, bar, 0 if i < 3 else 12 if not soft_ else 0, 104); i in (0, 1, 4) and tune('trumpets', a, bar, 0, 88); soft_ and tune('flute celesta', a, bar, 12, 76)
hit(16, 'D', 120, 1.6); play('bells', 16, (62, 74), 3, 100); play('kit', 18, 49, 3, 84); hit(20, 'G', 104, .9); hit(24, 'Bm', 104, .9)
for a, m in ((20, 74), (20.5, 71), (21, 67), (21.5, 74), (22, 69)): play('bells', a, m, 3, 96)
run('harp', 21.8, .3, (69, 73, 76, 81, 85), 50, 80); run('harp', 23.6, .4, (57, 61, 64, 69, 73, 76, 81, 85), 50, 96); run('violins', 25.5, .5, (74, 76, 78, 79, 81, 83, 85, 86), 78, 108); roll('kit', 23.0, 1.0, 49, 14, 66)
for a, ch in ((26, 'Em'), (26.5, 'A'), (27, 'Fsm'), (27.5, 'A7')): hit(a, ch, 108, .42, a == 26); drum(a, 1, 98, True)
# ================================================================== III. the game itself
G1 = ((0, D5, .5), (.5, F5s, .5), (1, A5, 1), (2, B5, .5), (2.5, A5, .5), (3, F5s, 1)); G2 = ((0, E5, .5), (.5, G5, .5), (1, 84, 1), (2, B5, .5), (2.5, G5, .5), (3, E5, 1)); G3 = ((0, D5, .5), (.5, G5, .5), (1, B5, 1), (2, 86, .5), (2.5, B5, .5), (3, G5, 1)); G4 = ((0, A5, 1.5), (1.5, F5s, .5), (2, E5, 1), (3, A4, 1))
G5_ = ((0, B4, 1), (1, D5, 1), (2, E5, .5), (2.5, F5s, 1.5)); G6 = ((0, B5, 1.5), (1.5, A5, .5), (2, G5, 1), (3, D5, 1))
hit(28, 'D', 106, .5, True, False)
for i, (bar, ch) in enumerate(((G1, 'D'), (G2, 'C'), (G3, 'G'), (G4, 'A'), (G5_, 'Bm'), (G6, 'G'))):
    a = 28 + 2 * i; c = LOW[ch]; big = i > 3
    pulse('pizz', a, 4, (c[1], c[4], c[3], c[4]), 82, .5, (0, 2)); play('basses', a, c[0], .3, 88); play('basses', a + 1, c[0], .3, 80); play('tuba', a, c[0], .22, 70); pulse('marimba', a, 4, (c[3] + 12, c[5], c[4] + 12, c[5]), 62, .25, (0, 1.5, 3))
    tune('flute', a, bar, 12 if not big else 0, 90, 1, .8); tune('clarinet', a, bar, 0, 74, 1, .8); tune('glock', a, bar, 12, 58)
    for b in (0, 1.5, 2.5, 3): play('taiko', a + b * B, 52, .3, 66 + (14 if b == 0 else 0))
    for b in np.arange(0, 4, .5): play('snare', a + b * B, 37 if b % 1 else 38, .1, 44 + (16 if b % 2 == 1 else 0))
    if i > 1: pulse('violins', a, 4, (c[4], c[5], c[5] + 5, c[5]), 60, .5, (0, 2), .4)
    if big: tune('horns', a, bar, -12, 100); tune('violinsSlow', a, bar, 0, 92); carpet(a, ch, 2, 60); drum(a, 4, 78, True); play('kit', a, 49, 3, 62)
play('trumpets', 35.75, (69, 74, 78), .15, 80); play('trumpets', 36, (71, 74, 78), .6, 88)
# go to bed: everybody stops but the lullaby
for b, m, d in ((0, 79, 1), (1, 83, 1), (2, 86, .5), (2.5, 88, .75), (3.25, 86, .75)): play('celesta', 40 + b * B, m, 1.6, 74)
play('harp', 40, (52, 59, 67), 2, 56), play('harp', 41, (55, 64, 71), 2, 50), play('stringsSlow', 40, (52, 59, 64), 1.95, 34)
# and what is waiting at the end of it
carpet(42, 'A', 2, 80, 92); drive(42, 'A', 4, 82); drum(42, 4, 90, True); tune('horns trumpets', 42, ((0, 85, 1.5), (1.5, 83, .5), (2, 81, 2)), -12, 100); tune('violinsSlow', 42, ((0, 85, 1.5), (1.5, 83, .5), (2, 81, 2)), 0, 100); play('bells', 42, (69, 73), 2.5, 84)
run('violins', 43.0, 1.0, (69, 70, 72, 73, 74, 76, 77, 79, 81, 82, 84, 85, 86, 88, 89, 91), 74, 116); roll('timps', 43.0, 1.0, 45, 40, 116); roll('kit', 43.0, 1.0, 49, 12, 80)
# ================================================================== IV. what is in the way
hit(44, 'Dm', 118, .7); hit(45, 'Dm', 124, .6)
for a in (44.5, 44.75, 45.5, 45.75): play('strings basses trombones', a, (38, 50), .2, 104); play('taiko', a, 48, .3, 104)
run('violins', 45.25, .75, (74, 76, 77, 79, 81, 82, 85, 86, 88, 89, 91, 93), 84, 120)
OST = {'Dm': (38, 38, 50, 38, 39, 38, 45, 38), 'Gm': (43, 43, 55, 43, 44, 43, 50, 43), 'Eb': (39, 39, 51, 39, 40, 39, 46, 39), 'F': (41, 41, 53, 41, 43, 41, 48, 45), 'Bb': (46, 46, 58, 46, 45, 46, 53, 46), 'A': (45, 45, 57, 45, 46, 45, 52, 49)}


def grim(at, ch, beats, v=100):
    for i in range(int(beats * 2)): play('strings basses', at + i * .25, OST[ch][i % 8], .16, v + (16 if i % 4 == 0 else 0)); i % 2 or play('trombones', at + i * .25, OST[ch][i % 8] if OST[ch][i % 8] > 40 else OST[ch][i % 8] + 12, .18, v - 6)
    for i in range(int(beats * 4)): play('taiko', at + i * .125, 43 if i % 4 == 0 else 52, .25, v - 22 + (30 if i % 8 == 0 else 18 if i % 8 in (3, 6) else 0)) if i % 8 in (0, 3, 4, 6, 7) else None
    c = LOW[ch]; play('choir', at, (*c[3:], c[3] + 12), beats * B * .96, v - 8); play('trem', at, (c[4] + 12, c[5] + 12), beats * B, v - 22)


swell('trem', (43, .7), (57.9, 1.0)); swell('choir', (43, .95), (57.9, 1.0))
hit(46, 'Dm', 118, .8); grim(46, 'Dm', 5); hit(47, 'Dm', 127, 1.2); tune('horns', 47.25, ((0, 65, .5), (.5, 64, .5), (1, 62, 1.5)), 0, 116); tune('brass', 47.25, ((0, 65, .5), (.5, 64, .5), (1, 62, 1.5)), 0, 100)
hit(48.5, 'Gm', 112, 1.0); grim(48.5, 'Gm', 5, 92); tune('horns', 48.75, ((0, 62, 1), (1, 67, 1), (2, 69, .5), (2.5, 70, 1.8)), 0, 112); run('harp', 48.5, .8, (55, 58, 62, 67, 70, 74, 79, 82, 86, 91), 60, 90)
hit(51, 'Eb', 120, .8); grim(51, 'Eb', 4, 104); hit(52, 'Eb', 124, .9, True); tune('horns brass', 52, ((0, 70, .75), (.75, 68, .25), (1, 67, 1)), 0, 118)
hit(53, 'F', 116, .8); grim(53, 'F', 2, 100); grim(54, 'A', 3, 108); hit(54, 'A', 124, 1.3, True); tune('horns trumpets', 54, ((0, 73, 1), (1, 76, .5), (1.5, 79, .5), (2, 76, 1)), 0, 112)
hit(55.5, 'Dm', 127, 1.4); grim(55.5, 'Dm', 5, 112); tune('horns brass trumpets', 55.5, tuple((b, m, d) for b, m, d in dark(T1)), 0, 120); tune('trombones', 55.5, dark(T1), -12, 116); tune('horns brass trumpets', 57.5, ((0, 81, .95),), 0, 122); run('violins', 57.0, 1.0, (74, 76, 77, 79, 80, 81, 82, 84, 85, 86, 87, 88, 89, 91, 92, 93), 90, 124); roll('timps', 57, .98, 45, 70, 124)
# ================================================================== V. the goose
for a, m, v in ((59.0, 50, 58), (59.5, 54, 56), (60.0, 57, 60)): play('bassoon', a, m, .16, v + 10); play('pizz', a, m, .3, v + 8)
hit(61.1, 'Dm', 100, 1.0); play('brass', 61.1, (50, 57, 62, 65), 1.0, 92); play('glock', 61.95, 98, 1.5, 70); play('pizz', 62.3, (62,), .3, 60), play('pizz', 62.55, (57,), .3, 56), play('pizz', 62.8, (50,), .3, 64)
# ================================================================== VI. all of it at once
for i, (a, bar, ch) in enumerate(((63, T1, 'D'), (64, T2, 'A'), (65, T6, 'G'), (66, T7, 'A7'))):
    tune('horns trumpets', a, bar, 0, 112, .5); tune('violins piccolo', a, bar, 12, 108, .5); tune('trombones', a, bar, -12, 96, .5); carpet(a, ch, 1, 84, 98, False); drum(a, 2, 104, True); hit(a, ch, 112, .4, i in (0, 2)); pulse('strings', a, 2, (LOW[ch][1],), 92, .25)
    play('timps', a + .5, 45 if ch != 'G' else 43, .5, 104); play('kit', a + .5, 36, 1, 96)
run('violins', 66.5, .5, (76, 78, 79, 81, 83, 85, 86, 88), 90, 116)
# nine lights, and a breath
play('bells', 67, 62, 4, 74); swell('stringsSlow', (66.9, 1), (67.1, .62), (70.6, .5), (72.9, 1.0)); swell('choir ooh', (66.9, 1), (67.1, .8), (72.9, 1)); play('ooh', 67, (57, 62, 66), 2.0, 54); play('ooh', 69, (59, 62, 67), 2.0, 54); play('stringsSlow', 67, (38, 50, 57, 62, 66), 2.0, 56); play('stringsSlow', 69, (43, 50, 59, 62, 67), 2.0, 54); play('basses', 67, 38, 2, 50); play('basses', 69, 43, 2, 50)
for i, m in enumerate((74, 76, 78, 81, 83, 86, 88, 90, 93)): play('celesta', 67.12 + .25 * i, m, 1.6, 66); play('harp', 67.12 + .25 * i, m - 12, 1.6, 50)
for a, m, d in ((67.0, 69, 1), (68.0, 74, 1), (69.0, 76, .5), (69.5, 78, 1.5)): play('piano', a, (m, m - 12), d * 1.1, 62); play('violin', a, m + 12, d, 58)
# ten pieces of a star
play('stringsSlow', 71, (45, 52, 57, 62, 64), 2, 66); play('trem', 71, (69, 74, 76), 2, 66); swell('trem', (70.9, .1), (72.95, 1), (73, 0)); play('basses', 71, 33, 2, 70); play('choir', 71.5, (57, 62, 64, 69), 1.45, 84); roll('timps', 71.6, 1.35, 45, 18, 116); roll('kit', 71.8, 1.15, 49, 10, 78)
for i in range(18): play('harp', 71.1 + 1.8 * (i / 18) ** .8, (57, 62, 64, 69)[i % 4] + 12 * (i // 6), .8, 42 + 3 * i)
# ================================================================== VII. mended
hit(73, 'D', 127, 1.9); play('bells', 73, (62, 74), 5, 112); tune('horns', 73, T1, 0, 122); tune('trumpets', 73, T1, 0, 104); tune('violins violinsSlow', 73, T1, 12, 116); carpet(73, 'D', 2, 92, 108); drive(73, 'D', 4, 84, False); drum(73, 4, 100)
hit(75, 'G', 114, .9); T9 = ((0, B5, 1.5), (1.5, A5, .5), (2, G5, .5), (2.5, F5s, .5), (3, E5, 1)); tune('horns', 75, T9, 0, 118); tune('trumpets', 75, T9, 0, 98); tune('violins violinsSlow', 75, T9, 12, 112); carpet(75, 'G', 1, 90, 104); carpet(76, 'A', 1, 92, 106); drive(75, 'G', 2, 84, False); drive(76, 'A', 2, 88, False); drum(75, 4, 104); roll('timps', 76.4, .6, 45, 60, 118); run('harp', 76.5, .5, (57, 61, 64, 69, 73, 76, 81, 85), 60, 100)
hit(77, 'D', 127, 2.6); play('bells', 77, (62, 74, 81), 5, 108); play('horns', 77, (62, 66, 69, 74), 2.6, 112); play('trumpets', 77, (74, 78, 81), 2.4, 92); play('violins violinsSlow', 77, (86, 90), 2.7, 104); carpet(77, 'D', 2.8, 92, 106); swell('horns trumpets violins violinsSlow stringsSlow choir trombones tuba strings basses brass', (76.9, 1), (78.2, .9), (79.6, .0))
for a, m in ((78.0, 81), (78.35, 86), (78.7, 88), (78.9, 90)): play('celesta', a, m, 2, 78)


# ------------------------------------------------------------------ from paper to sound
def stem(name, work):
    bank, prog, *_ = BAND[name]
    if not NOTES[name]: return None
    ev = [(0, 0, mido.Message('control_change', control=0, value=bank if bank < 128 else 0)), (0, 0, mido.Message('program_change', program=prog)), (0, 1, mido.Message('control_change', control=7, value=112))]
    ch = 9 if bank == 128 else 0; tk = lambda s: round(s * 1920)
    if SWELL[name]:
        p = sorted(SWELL[name]); x, y = zip(*p); last = -1
        for i, t in enumerate(np.arange(0, 81, .04)):
            c = int(round(127 * np.interp(t, x, y) ** .6)); c != last and ev.append((tk(t), 1, mido.Message('control_change', control=11, value=c))); last = c
    ends = {}
    for a, d, m, v in sorted(NOTES[name]):  # the same note twice needs a gap between
        if m in ends and ends[m][0] > a: ends[m][0] = a - .004
        ends[m] = [a + d, None]; NOTES_ = ends[m]; ev.append((tk(a), 3, mido.Message('note_on', note=m, velocity=v))); ev.append((NOTES_, 2, mido.Message('note_off', note=m, velocity=0)))
    ev = sorted(((tk(e[0][0]) if isinstance(e[0], list) else e[0], e[1], i, e[2]) for i, e in enumerate(ev)), key=lambda e: e[:3])
    f = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000)); t = 0
    for a, _, _, m in ev: tr.append(m.copy(time=max(0, a - t), channel=ch)); t = max(t, a)
    tr.append(mido.MetaMessage('end_of_track', time=1920 * 4)); p = f'{work}/stem-{name}'; f.save(p + '.mid'); h = hashlib.md5(open(p + '.mid', 'rb').read()).hexdigest()
    if not (os.path.exists(p + '.key') and open(p + '.key').read() == h and os.path.exists(p + '.wav')):
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.5', '-r', str(SR), '-O', 's16', '-F', p + '.wav', FONT, p + '.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); open(p + '.key', 'w').write(h)
    with wave.open(p + '.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768.
    n = int((END + 4) * SR); return np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0)))


def main():
    work, out = sys.argv[1:3]; os.makedirs(work, exist_ok=True)
    with ThreadPoolExecutor(3) as ex: S = dict(zip(BAND, ex.map(lambda k: stem(k, work), BAND)))
    dry, wet = np.zeros((int((END + 4) * SR), 2)), np.zeros((int((END + 4) * SR), 2)); rms = {}
    for k, x in S.items():
        if x is None: continue
        _, _, vol, pan, send = BAND[k]; a = (pan * .8 + 1) * np.pi / 4; x = x * vol * np.array([np.cos(a), np.sin(a)]) * 1.41
        if k in ('basses', 'tuba', 'trombones'): x = flt(x, 34)
        elif k not in ('timps', 'taiko', 'kit', 'cello', 'harp', 'piano', 'bassoon', 'pizz'): x = flt(x, 110)
        x = x + flt(x, 3200, None, 1) * AIR.get(k, .5)
        dry += x; wet += x * send; rms[k] = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print('players (dB):', ' '.join(f'{k} {v:.0f}' for k, v in sorted(rms.items(), key=lambda q: -q[1])))
    ir = hall(); music = dry + np.stack([fftconvolve(wet[:, i], ir[:, i])[:len(dry)] for i in (0, 1)], 1)
    fx, fw = effects(); ir2 = hall(2.0, .8); noise_ = fx + np.stack([fftconvolve(fw[:, i], ir2[:, i])[:len(fx)] for i in (0, 1)], 1)
    s = np.arange(len(music)) / SR
    def gate(x, *q):  # silence is part of the music, so the hall is cut with the picture there
        g = np.ones(len(x))
        for a, b, v in q: g = np.where((s > a) & (s < b), v, g)
        k = np.hanning(int(.03 * SR)); return x * fftconvolve(g, k / k.sum(), 'same')[:, None]
    music = gate(music, (15.02, 15.42, .25), (58.02, 58.9, .0), (60.55, 61.07, .0)); noise_ = gate(noise_, (58.02, 58.25, .0))
    M, X = np.percentile(np.abs(music), 99.5), np.percentile(np.abs(noise_), 99.5); mix = music / M * .62 + noise_ / X * float(os.environ.get('FX', .42))
    if len(sys.argv) > 3:
        for nm, x in (('music', music / M * .62), ('noises', noise_ / X * .42)): save(f'{work}/{nm}.wav', x[:int(END * SR)])
    mix *= np.interp(s, (0, 11.8, 15, 58, 58.4, 60.5, 61, 66.9, 67.3, 71, 73), (1.9, 1.9, 1, 1, 1.6, 1.6, 1, 1, 1.6, 1.6, 1))[:, None]; mix += flt(mix, 6500, None, 1) * .7
    # quiet parts are brought up a little, loud ones held together
    e = np.sqrt(fftconvolve((mix ** 2).mean(1), np.hanning(int(.4 * SR)) / np.hanning(int(.4 * SR)).sum(), 'same').clip(1e-9)); mix *= ((e / .18) ** -.22).clip(.6, 1.7)[:, None]
    mix = flt(mix, 26)[:int(END * SR)]; mix /= np.percentile(np.abs(mix), 99.8) * 1.15
    w = np.hanning(int(.008 * SR)); p = np.maximum(1, fftconvolve(np.abs(mix).max(1), w / w.sum(), 'same') / .82); mix = np.tanh(mix / p[:, None] ** .8) * .95
    s = s[:len(mix)]; mix *= (np.clip(s / .3, 0, 1) * np.clip((END - s) / .9, 0, 1))[:, None]; save(out, mix)
    lv = [20 * np.log10(np.sqrt((mix[int(a * SR):int((a + 2) * SR)] ** 2).mean()) + 1e-9) for a in range(0, int(END), 2)]
    print('loudness every two seconds:', ' '.join(f'{x:.0f}' for x in lv), '| peak', round(float(np.abs(mix).max()), 3))


def save(p, x):
    with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


if __name__ == '__main__': main()
