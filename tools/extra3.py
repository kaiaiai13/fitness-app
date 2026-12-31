"""Figuren für die Ergänzungen vom 31.12.2026 (Ausfallschritt-Varianten, Band, Kabel, Core)."""
import extra2  # noqa: registriert die bisherigen Figuren
from extra2 import *  # noqa
from extra import LF, LB
import exercises as E

STAND = dict(hip=(0, .97), torso=90, legs=STAND_LEGS)
FRONT = dict(front=True, hip=(0, .97), torso=90, legs=FRONT_LEGS)
hands = lambda J, G: db(J["hand_n"])
both = lambda J, G: db(J["hand_n"]) + db(J["hand_f"])
LUNGE = [("ik", LF, 1, 0), ("ik", LB, 1, 40)]

# ---------- BEINE ----------
for key, prop in (("ausfallschritt_lh", p_squat), ("ausfallschritt_multi", p_smith)):
    ex(key, [
        ("Start", P(hip=(-.08, .93), torso=90, legs=LUNGE, arms=[(-120, 60)]), prop),
        ("Ende", P(hip=(-.1, .56), torso=88, legs=LUNGE, arms=[(-120, 60)]), prop)], ground=0)
ex("ausfallschritt_rueck", [
    ("Start", P(hip=(.36, .96), torso=90, legs=[("ik", LF, 1, 0)], arms=[(-92, -90)]), hands),
    ("Ende", P(hip=(-.1, .56), torso=85, legs=LUNGE, arms=[(-92, -90)]), hands)], ground=0)
ex("ausfallschritt_seit", [
    ("Start", P(**FRONT, arms=[(-82, -88), (-98, -92)]), both),
    ("Ende", P(front=True, hip=(.34, .62), torso=84, legs=[("ik", (.55, .05), 1, 0), ("ik", (-.45, .05), -1, 180)], arms=[(-80, -90), (-100, -90)]), both)], ground=0)
ex("beinpresse_einbein", [
    ("Start", P(hip=(0, .55), torso=150, legs=[(40, 40, 130), (-20, -85, 0)], arms=[(-60, -10)]), E.p_legpress),
    ("Ende", P(hip=(0, .55), torso=150, legs=[(80, -5, 130), (-20, -85, 0)], arms=[(-60, -10)]), E.p_legpress)], ground=0)

def p_through(J, G): return tower(-1.15, G, 1.2) + cable((-1.1, .25), J["hand_n"])
ex("pullthrough", [
    ("Start", P(hip=(-.22, .85), torso=35, head=25, legs=[(-62, -95, 0)], arms=[(-105, -115)]), p_through),
    ("Ende", P(**STAND, arms=[(-80, -75)]), p_through)])

def p_wall(J, G):
    x = J["hip"][0] - .1
    return [("equip", (x, G), (x, G + 1.5))]
ex("wandsitz", [("Halten", P(hip=(0, .52), torso=90, legs=[(0, -90, 0)], arms=[(-85, -60)]), p_wall)], ground=0)

p_bandfoot = lambda J, G: band(J["ankle_n"], J["hand_n"])
ex("band_rdl", [
    ("Start", P(**STAND, arms=[(-88, -88)]), p_bandfoot),
    ("Ende", P(hip=(-.186, .916), torso=38, head=20, legs=[(-62, -93, 0)], arms=[(-90, -90)]), p_bandfoot)])
ex("band_kniebeuge", [
    ("Start", P(**STAND, arms=[(-60, 120)]), p_bandfoot),
    ("Ende", P(hip=(-.26, .58), torso=58, head=65, legs=[(-12, -112, 0)], arms=[(-75, 110)]), p_bandfoot)])
ex("copenhagen", [
    ("Halten", P(hip=(0, .36), torso=0, legs=[(180, 180, 100), (188, 188, 270)], arms=[(-90, 0), (170, 190)]),
     lambda J, G: [("pad", (-1.1, .27), (-.45, .27)), ("equip", (-1.0, .27), (-1.0, G)), ("equip", (-.55, .27), (-.55, G))])], ground=0)

def p_tib(J, G): return [("equip", (-.12, G), (-.12, G + 1.75))]
def tib(toe): return P(hip=(0, .93), torso=90, legs=[(-75, -80, toe)], arms=[(-88, -85)])
ex("tibialis", [("Start", tib(0), p_tib), ("Ende", tib(45), p_tib)], ground=0)

# ---------- PUSH ----------
ex("schraeg_fly", [
    ("Start", P(hip=(0, .45), torso=145, legs=BENCH_LEGS, arms=[(85, 85)]), E.p_incline),
    ("Ende", P(hip=(0, .45), torso=145, legs=BENCH_LEGS, arms=[(-100, -75)]), E.p_incline)])

def p_lowfly(J, G): return cable((1.0, .15), J["hand_n"]) + cable((-1.0, .15), J["hand_f"])
ex("fly_unten", [
    ("Start", P(**FRONT, arms=[(-45, -40), (225, 220)]), p_lowfly),
    ("Ende", P(**FRONT, arms=[(-5, 150), (185, 30)]), p_lowfly)])

p_bandback = lambda J, G: [("equip", (-.8, G), (-.8, 1.9))] + band((-.8, 1.35), J["hand_n"])
ex("band_brust", [
    ("Start", P(**dict(STAND, legs=STAG), arms=[(215, 10)]), p_bandback),
    ("Ende", P(**dict(STAND, legs=STAG), arms=[(-3, 0)]), p_bandback)])
p_bandheel = lambda J, G: band((J["ankle_n"][0] - .04, G + .04), J["hand_n"])
ex("band_trizeps", [
    ("Start", P(**STAND, arms=[(98, 255)]), p_bandheel),
    ("Ende", P(**STAND, arms=[(96, 92)]), p_bandheel)])

# ---------- PULL ----------
def p_revcable(J, G): return cable((-1.0, 1.75), J["hand_n"]) + cable((1.0, 1.75), J["hand_f"])
ex("rev_fly_kabel", [
    ("Start", P(**FRONT, arms=[(-30, 165), (210, 15)]), p_revcable),
    ("Ende", P(**FRONT, arms=[(0, -3), (180, 183)]), p_revcable)])
def p_rot(J, G): return tower(-.95, G, 1.7) + cable((-.9, J["elbow_n"][1]), J["hand_n"])
ex("aussenrotation", [
    ("Start", P(**FRONT, arms=[(-88, 178), (-98, -92)]), p_rot),
    ("Ende", P(**FRONT, arms=[(-88, 5), (-98, -92)]), p_rot)])
p_apart = lambda J, G: band(J["hand_n"], J["hand_f"])
ex("band_pullapart", [
    ("Start", P(**FRONT, arms=[(-40, 130), (220, 50)]), p_apart),
    ("Ende", P(**FRONT, arms=[(0, 0), (180, 180)]), p_apart)])
ex("superman", [
    ("Start", P(hip=(0, .1), torso=0, head=8, legs=[(180, 180, 190)], arms=[(0, 0)]), None),
    ("Ende", P(hip=(0, .1), torso=18, head=28, legs=[(165, 165, 170)], arms=[(20, 20)]), None)], ground=0)
ex("farmers", [
    ("Start", P(**dict(STAND, legs=[(-75, -92, 0), (-105, -112, -30)]), arms=[(-90, -90)]), hands),
    ("Ende", P(**dict(STAND, legs=[(-105, -112, -30), (-75, -92, 0)]), arms=[(-90, -90)]), hands)])

def p_wrist(a):
    def f(J, G):
        h = J["hand_n"]; e = offset(h, a, .11)
        return seat(J, G) + [("equip", h, e)] + db(e)
    return f
WR = P(hip=(0, .5), torso=62, head=50, legs=[(0, -90, 0)], arms=[(-68, -6)])
ex("handgelenk", [("Start", WR, p_wrist(-60)), ("Ende", WR, p_wrist(65))])

# ---------- BAUCH ----------
ex("hollow", [("Halten", P(hip=(0, .1), torso=162, head=150, legs=[(14, 14, 30)], arms=[(155, 155)]), None)], ground=0)
MC_B = ("ik", (-.84, .1), 1, -70)
ex("mountain", [
    ("Start", P(hip=(0, .5), torso=12, legs=[MC_B, (-5, 205, -70)], arms=[(-88, -88)]), None),
    ("Ende", P(hip=(0, .5), torso=12, legs=[(-5, 205, -70), MC_B], arms=[(-88, -88)]), None)], ground=0)
ex("birddog", [
    ("Start", P(hip=(0, .5), torso=8, legs=[(-90, 180, 185)], arms=[(-90, -90)]), None),
    ("Ende", P(hip=(0, .5), torso=8, legs=[(180, 180, 270), (-90, 180, 185)], arms=[(-90, -90), (10, 10)]), None)], ground=0)
