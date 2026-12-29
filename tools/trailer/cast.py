"""How everybody moves. Each figure is one solid shape from art/stage.py; here its corners are pushed about, a little more the further out they are."""
import math
import numpy as np
from world import V, clamp, lerp, soft, ramp, wob, out, back, rot, move, size

sm = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))


def turn(v, w, at, axis, a):
    """turns by angle a (times weight w, one per corner) about a line through at"""
    i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[axis]; k = w * a; c, s = np.cos(k), np.sin(k)
    p, q = v[:, i] - at[i], v[:, j] - at[j]; v[:, i], v[:, j] = p * c - q * s + at[i], p * s + q * c + at[j]


class Figure:
    marks = {}  # places on the body the film wants to know about

    def __init__(s, W, name=None):
        s.t = W.get(name or s.name); t = s.t; s.n = len(t.v); s.k = list(s.marks); s.v0 = np.concatenate([t.v, np.array([s.marks[k] for k in s.k], 'f').reshape(-1, 3)]).astype('f')
        s.tag = np.concatenate([t.tag[t.g], np.zeros(len(s.k), 'i')]); s.grp = np.concatenate([t.g.astype('i'), np.full(len(s.k), -1)])
        s.x, s.y, s.z = s.v0.T; s.at = dict(s.marks); s.ready()

    def ready(s): pass

    def go(s, *a, **k):
        v = s.v0.copy(); s.warp(v, *a, **k); s.t.bend(v[:s.n]); s.at = {k: v[s.n + i].copy() for i, k in enumerate(s.k)}
        return s

    def where(s, k, M=np.eye(4, dtype='f')): return (M @ np.append(s.at[k], 1))[:3]


class Hero(Figure):
    name = 'hero'

    def ready(s):
        t = s.t; c = np.array([t.v[t.g == g].mean(0) if (t.g == g).any() else (9, 9, 9) for g in range(len(t.pivot))])
        L = np.where(np.abs(t.v[:, 0]).max() > 0, 1, 1); s.lamp = V(*s.lampAt()); i = np.where(np.linalg.norm(c - s.lamp, axis=1) < .2)[0]
        s.isLamp = np.isin(s.grp, i); s.k.append('lamp'); s.v0 = np.vstack([s.v0, s.lamp]).astype('f'); s.isLamp = np.append(s.isLamp, True); s.x, s.y, s.z = s.v0.T
        s.tag = np.append(s.tag, 0); s.grp = np.append(s.grp, -1)
        s.arm = sm(-s.x, .22, .42) * sm(s.z, .85, 1.0) * (s.tag != 3); s.arm2 = sm(s.x, .26, .46) * (s.tag != 3) * np.where(s.tag == 4, 1, sm(s.z, .85, 1.0)); s.arm2[s.tag == 4] = 1
        s.head = sm(s.z, 1.5, 1.68) * (s.tag != 4) * ~s.isLamp; s.cape = np.where(s.tag == 3, sm(-s.z, -1.5, -.4), 0); s.hem = sm(-s.z, -1.0, 0) * (s.tag == 0) * (np.abs(s.x) < .6)

    def lampAt(s):
        t = s.t; m = t.v[:, 0] < -.6; e = t.v[m]; return (float(np.median(e[:, 0])) - .04, float(np.median(e[:, 1])), float(np.median(e[:, 2])))

    def warp(s, v, t=0., walk=0., lift=0., nod=0., look=0., wind=.5, near=0.):
        """walk: 0 standing, 1 walking; lift: raises the lamp; nod and look: the hood; near: brings the lamp in front"""
        ph = t * 2 * math.pi * .95; sw = math.sin(ph)
        turn(v, s.arm, (-.24, .0, 1.42), 'x', -lift - .05 * wob(t) - .06 * walk * math.sin(ph + .5)); turn(v, s.arm, (-.24, 0, 1.42), 'z', near)
        swing = .10 * math.sin(t * 2.6) * (.35 + walk) + .05 * wob(t, 3); i = s.isLamp; top = v[i, 2].max(); w = np.ones(int(i.sum()), 'f'); q = v[i]; turn(q, w, (q[:, 0].mean(), q[:, 1].mean(), top), 'x', swing + lift); turn(q, w, (q[:, 0].mean(), q[:, 1].mean(), top), 'y', swing * .6); v[i] = q
        turn(v, s.arm2, (.26, 0, 1.42), 'x', .16 * walk * math.sin(ph))
        turn(v, s.head, (0, 0, 1.55), 'x', nod + .02 * wob(t, 5)); turn(v, s.head, (0, 0, 1.55), 'z', look + .03 * wob(t * .6, 8))
        c = s.cape; v[:, 1] += c * (.10 * wind * (1 + np.sin(t * 3.4 - s.z * 5 + s.x * 3)) + .12 * walk); v[:, 0] += c * .05 * wind * np.sin(t * 2.7 - s.z * 4)
        h = s.hem; v[:, 0] += h * (.035 * walk * math.sin(ph) + .012 * wind * np.sin(t * 2.2 + s.z * 4)); v[:, 1] += h * walk * .07 * np.sin(ph + s.x * 7) * sm(-s.y, -.2, .3)
        turn(v, np.ones(len(v), 'f'), (0, 0, 0), 'y', .022 * walk * sw); v[:, 2] += .035 * walk * abs(math.cos(ph)) + .006 * math.sin(t * 1.9) * sm(s.z, .9, 1.4)


class Dragon(Figure):
    marks = dict(mouth=(-.05, -1.2, 2.1), head=(-.05, -.7, 2.34))
    name = 'ashmother'

    def ready(s):
        s.wing = [np.where(s.tag == 1, 1, 0) * 1., np.where(s.tag == 2, 1, 0) * 1.]; body = (s.tag == 0)
        s.neck = sm(s.z, 1.45, 2.05) * sm(-s.y, -.25, .15) * body; s.tail = sm(s.x, .4, 1.0) * body * (s.z < .8); s.r = np.abs(s.x)

    def warp(s, v, t=0., flap=.5, rate=1., neck=0., look=0., roar=0.):
        ph = t * 2 * math.pi * rate
        for w, sg in zip(s.wing, (-1, 1)):
            a = np.sin(ph - s.r * 1.5) * (.35 + .3 * s.r) * flap + .18 * flap
            turn(v, w * a, (sg * .14, .2, 1.42), 'y', sg * 1.); turn(v, w * np.cos(ph - s.r * 1.2) * .22 * flap, (sg * .14, .2, 1.42), 'z', sg * 1.)
        turn(v, s.neck, (0, -.1, 1.45), 'x', neck + .05 * wob(t * .8) + roar * .10); turn(v, s.neck, (0, -.1, 1.45), 'z', look + .07 * wob(t * .6, 4))
        v[:, 1] += s.neck * -.22 * roar; v[:, 2] += s.tail * .06 * np.sin(t * 2 + s.x * 3)
        b = sm(-np.hypot(s.x, s.z - 1.1), -.6, 0) * (s.tag == 0); v[:, 1] -= b * .03 * math.sin(t * 2.1)


class Void(Dragon):
    name = 'nulvareth'
    marks = dict(mouth=(0, -.8, 1.8), head=(0, -.3, 1.95))


class Brute(Figure):
    """two arms, two legs and a bad mood"""
    marks = dict(eyes=(0, -.4, 2.05), fist=(.9, -.6, 1.0))

    def ready(s):
        out_ = np.abs(s.x); s.R = np.where(s.tag == 4, 1., sm(s.x, .42, .68) * sm(s.z, .72, 1.0)); s.L = sm(-s.x, .42, .68) * sm(s.z, .72, 1.0) * (s.tag != 4)
        s.head = sm(s.z, 1.72, 1.92) * (out_ < .5) * (s.tag != 4); s.up = sm(s.z, .7, 1.3)

    def warp(s, v, t=0., raise_=0., open_=0., lean=0., look=0., nod=0.):
        turn(v, s.R, (.5, 0, 1.5), 'x', -raise_ + .05 * wob(t, 1)); turn(v, s.L, (-.5, 0, 1.5), 'x', -raise_ * .35 + .06 * wob(t, 2)); turn(v, s.R, (.5, 0, 1.5), 'y', -open_); turn(v, s.L, (-.5, 0, 1.5), 'y', open_)
        turn(v, s.head, (0, 0, 1.75), 'z', look + .05 * wob(t * .7, 6)); turn(v, s.head, (0, 0, 1.75), 'x', nod)
        turn(v, s.up, (0, 0, .8), 'x', lean + .012 * math.sin(t * 2.2)); v[:, 2] += s.up * .014 * math.sin(t * 2.2)


class Foreman(Brute):
    name = 'foreman'
    marks = dict(eyes=(0, -.4, 2.05), fist=(1.25, -.35, 2.15))

    def ready(s):
        Brute.ready(s); right = np.isin(s.grp, (29, 30, 31, 32)) | (s.tag == 4) | ((s.grp < 0) & (s.x > 1)); left = np.isin(s.grp, (18, 19, 20, 21, 57, 58)); body = s.grp == 0  # he is made of parts, and parts do not bend
        s.R = np.where(right, 1., np.where(body, s.R, 0)); s.L = np.where(left, 1., np.where(body, s.L, 0)); s.up = np.where(body, s.up, sm((np.bincount(s.grp + 1, s.z) / np.maximum(1, np.bincount(s.grp + 1)))[s.grp + 1], .7, 1.1))
        s.head = (np.isin(s.grp, range(40, 52)) | ((s.grp < 0) & (np.abs(s.x) < .1))) * 1.


class Smoulderhorn(Brute):
    name = 'ignarok'

    def ready(s):
        Brute.ready(s); low = s.z < 1.75; s.R = np.where(low, sm(s.x, .46, .66), 0); s.L = np.where(low, sm(-s.x, .46, .66), 0)  # his claws hang lower than his knees


class Fathom(Figure):
    name = 'old_fathom'
    marks = dict(eyes=(0, -.6, 1.32), crown=(0, .1, 2.7))

    def warp(s, v, t=0., rear=1., look=0.):
        r = np.hypot(s.x, s.y); th = np.arctan2(s.y, s.x); w = sm(r, .75, 1.6) * (s.z < 2.2)
        v[:, 2] += w * (.22 * np.sin(t * 2.1 + th * 3 - r * 3.2) + .55 * rear * sm(r, 1.0, 1.7)); a = w * (.22 * np.sin(t * 1.5 + th * 2 - r * 2.4)); turn(v, a, (0, 0, 0), 'z', 1.)
        h = sm(s.z, .9, 1.7) * (1 - w); turn(v, h, (0, 0, .9), 'x', .04 * wob(t * .7)); turn(v, h, (0, 0, .9), 'z', look + .06 * wob(t * .5, 3)); v[:, 0] += h * .03 * math.sin(t * 1.3)


class Gander(Figure):
    """side on in life, looking down -x; the film turns him to face us"""
    name = 'gander'
    marks = dict(beak=(-1.1, 0, 1.7), eye=(-.73, -.11, 1.78))

    def ready(s):
        s.wing = [(s.tag == 1) * 1., (s.tag == 2) * 1.]; body = (s.tag == 0)
        s.neck = sm(-s.x, .28, .62) * sm(s.z, .85, 1.15) * body; s.head = sm(s.z, 1.5, 1.62) * (s.x < -.4) * body
        c = np.array([s.t.v[s.t.g == g].mean(0) if (s.t.g == g).any() else (9, 9, 9) for g in range(len(s.t.pivot))]); b = [g for g, q in enumerate(c) if q[0] < -.82 and abs(q[1]) < .03 and q[2] > 1.5]
        b.sort(key=lambda g: c[g][2]); s.low = np.isin(s.grp, b[:1]) * 1.; s.bill = np.isin(s.grp, b[1:]) * 1.

    def warp(s, v, t=0., honk=0., spread=0., look=0., tilt=0.):
        turn(v, s.low, (-.76, 0, 1.69), 'y', -honk * .62); turn(v, s.bill, (-.76, 0, 1.75), 'y', honk * .22)
        turn(v, s.head, (-.6, 0, 1.6), 'x', tilt); turn(v, s.head, (-.6, 0, 1.6), 'z', look)
        turn(v, s.neck, (-.3, 0, .85), 'y', -honk * .34 + .03 * wob(t * .9)); v[:, 0] -= s.neck * honk * .16
        for k, sg in ((1, -1), (2, 1)):  # made for a picture from the side: here they are hung where wings hang, folded back or thrown wide
            i = s.tag == k; q = s.v0[i]; z = lerp(.80, 1.12, spread); a, b, c = (np.abs(q[:, 0]) - .1) * z, (q[:, 1] - .15) * z, (q[:, 2] - .75) * z; ph = lerp(1.12, .12, spread) + spread * (.30 * np.sin(t * 17) * (.4 + a)); a, c = a * np.cos(ph) + c * np.sin(ph), c * np.cos(ph) - a * np.sin(ph)
            ps = lerp(.06, 1.35, spread); v[i] = np.stack([.02 + a * math.cos(ps) - b * math.sin(ps), sg * (.33 + a * math.sin(ps) + b * math.cos(ps) * .8), 1.0 + c], 1)
