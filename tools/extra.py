"""Zusätzliche Übungsfiguren für die App (gleiches Posen-System wie der PDF-Generator)."""
import sys
sys.path.insert(0, "/mnt/project-files/trainingsplan/generator")
from exercises import *  # noqa  (EX, ex, P, Hilfsfunktionen)
import exercises as E

def p_dipbars(J, G):
    h = J["hand_n"]
    return [("pad", (h[0]-.25, h[1]-.02), (h[0]+.25, h[1]-.02)), ("equip", (h[0]+.18, h[1]-.02), (h[0]+.18, h[1]-.75))]
DIP_LEGS = [(-100, -165, -80)]
ex("dips", [
    ("Start", P(hip=(0, 1.0), torso=84, legs=DIP_LEGS, arms=[("ik", (.06, .96), -1)]), p_dipbars),
    ("Ende", P(hip=(-.04, .74), torso=74, legs=DIP_LEGS, arms=[("ik", (.06, .96), -1)]), p_dipbars)], ground=None)

ex("fly", [
    ("Start", P(front=True, hip=(0, .97), torso=90, legs=FRONT_LEGS, arms=[(-10, 10), (190, 170)]),
     lambda J, G: E.cable((1.0, 1.75), J["hand_n"]) + E.cable((-1.0, 1.75), J["hand_f"])),
    ("Ende", P(front=True, hip=(0, .97), torso=90, legs=FRONT_LEGS, arms=[(-60, -150), (-120, -30)]),
     lambda J, G: E.cable((1.0, 1.75), J["hand_n"]) + E.cable((-1.0, 1.75), J["hand_f"]))])

ex("skullcrusher", [
    ("Start", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(95, 95)]), lambda J, G: p_bench_bb(J, G)[:3] + plate(J["hand_n"], .12)),
    ("Ende", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(100, 205)]), lambda J, G: p_bench_bb(J, G)[:3] + plate(J["hand_n"], .12))])

def p_chestpress(J, G):
    return p_seated(J, G) + [("handle", J["hand_n"]), ("equip", (J["hand_n"][0]+.02, J["hand_n"][1]), (J["shoulder"][0]+.75, J["hand_n"][1]))]
ex("brustpresse", [
    ("Start", P(hip=(0, .5), torso=100, legs=[(0, -90, 0)], arms=[(-40, 35)]), p_chestpress),
    ("Ende", P(hip=(0, .5), torso=100, legs=[(0, -90, 0)], arms=[(-8, -4)]), p_chestpress)])

ex("ueberkopfdruecken", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-75, 95)]), lambda J, G: plate(J["hand_n"], .2)),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(88, 92)]), lambda J, G: plate(J["hand_n"], .2))])

LF, LB = (.38, .05), (-.55, .05)
def lunge(name, dumb):
    pf = (lambda J, G: db(J["hand_n"])) if dumb else None
    ex(name, [
        ("Start", P(hip=(-.08, .93), torso=90, legs=[("ik", LF, 1, 0), ("ik", LB, 1, 40)], arms=[(-92, -90)]), pf),
        ("Ende", P(hip=(-.1, .56), torso=88, legs=[("ik", LF, 1, 0), ("ik", LB, 1, 40)], arms=[(-92, -90)]), pf)], ground=0)
lunge("ausfallschritt", True)
lunge("ausfallschritt_kg", False)

ex("goblet", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-70, 110)]), lambda J, G: db(J["hand_n"])),
    ("Ende", P(hip=(-.26, .58), torso=58, head=65, legs=[(-12, -112, 0)], arms=[(-105, 75)]), lambda J, G: db(J["hand_n"]))])
ex("kniebeuge_kg", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-90, -90)]), None),
    ("Ende", P(hip=(-.26, .58), torso=55, head=65, legs=[(-12, -112, 0)], arms=[(10, 10)]), None)])

def p_legext(J, G):
    a = J["ankle_n"]
    return p_seated(J, G) + [("roller", (a[0]+.06, a[1]+.0), .055)]
ex("beinstrecker", [
    ("Start", P(hip=(0, .6), torso=100, legs=[(0, -95, -10)], arms=[(-80, -10)]), p_legext),
    ("Ende", P(hip=(0, .6), torso=100, legs=[(0, -5, 80)], arms=[(-80, -10)]), p_legext)], ground=0)

DL_FOOT = (.08, .05)
ex("kreuzheben", [
    ("Start", P(hip=(-.33, .62), torso=38, head=30, legs=[("ik", DL_FOOT, 1, 0)], arms=[(-88, -88)]), lambda J, G: plate(J["hand_n"], .22)),
    ("Ende", P(hip=(-.02, .97), torso=90, legs=[("ik", DL_FOOT, 1, 0)], arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .22))], ground=0)

BO = P(hip=(-.186, .916), torso=35, head=20, legs=[(-62, -93, 0)])
ex("lh_rudern", [
    ("Start", dict(BO, arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .2)),
    ("Ende", dict(BO, arms=[(170, -95)]), lambda J, G: plate(J["hand_n"], .2))])

ex("pullover", [
    ("Start", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(168, 172)]), p_bench_db),
    ("Ende", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(92, 95)]), p_bench_db)])

CR_FOOT = (.75, .05)
ex("crunch", [
    ("Start", P(hip=(.4, .1), torso=180, head=175, legs=[("ik", CR_FOOT, 1, 0)], arms=[(130, -20)]), None),
    ("Ende", P(hip=(.4, .1), torso=145, head=125, legs=[("ik", CR_FOOT, 1, 0)], arms=[(110, -40)]), None)], ground=0)

ex("band_schulterdruecken", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-75, 95)]), lambda J, G: band(J["toe_n"], J["hand_n"])),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(88, 92)]), lambda J, G: band(J["toe_n"], J["hand_n"]))])
