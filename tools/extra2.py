"""Weitere Übungsfiguren für Kais Übungsliste (Dez 2026)."""
import sys
sys.path.insert(0, "/mnt/project-files/trainingsplan/generator")
import extra  # noqa: registriert die ersten Zusatzfiguren
from exercises import *  # noqa
import exercises as E

def seat(J, G, back=False):
    return p_seated(J, G, back)

# ---------- PUSH ----------
DEC_LEGS = [(25, -75, 10)]
def p_decline(J, G):
    s, h = J["shoulder"], J["hip"]
    a, b = offset(s, 285, .08), offset(h, 285, .08)
    return [("pad", a, b), ("equip", ((a[0]+b[0])/2, (a[1]+b[1])/2), ((a[0]+b[0])/2, G)), ("roller", (J["knee_n"][0]+.02, J["knee_n"][1]-.08), .05)] + plate(J["hand_n"], .17)
ex("negativbank", [
    ("Start", P(hip=(0, .62), torso=195, head=195, legs=DEC_LEGS, arms=[(95, 92)]), p_decline),
    ("Ende", P(hip=(0, .62), torso=195, head=195, legs=DEC_LEGS, arms=[(-40, 100)]), p_decline)])

ex("kh_fly", [
    ("Start", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(90, 90)]), p_bench_db),
    ("Ende", P(hip=(0, .45), torso=180, legs=BENCH_LEGS, arms=[(-75, -55)]), p_bench_db)])

ex("push_press", [
    ("Start", P(hip=(-.06, .88), torso=88, legs=[(-70, -108, 0)], arms=[(-75, 95)]), lambda J, G: plate(J["hand_n"], .2)),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(88, 92)]), lambda J, G: plate(J["hand_n"], .2))])

def p_landmine(J, G):
    return [("plateline", (1.45, G + .03), J["hand_n"]), ("dot", (1.45, G + .03))]
ex("landmine", [
    ("Start", P(hip=(0, .97), torso=85, legs=STAG, arms=[(-70, 100)]), p_landmine),
    ("Ende", P(hip=(0, .97), torso=80, legs=STAG, arms=[(35, 40)]), p_landmine)])

ex("frontheben", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-85, -85)]), lambda J, G: db(J["hand_n"])),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(0, 0)]), lambda J, G: db(J["hand_n"]))])

ex("ueberkopf_kh", [
    ("Start", P(hip=(0, .5), torso=92, legs=[(0, -90, 0)], arms=[(100, -75)]), lambda J, G: seat(J, G, True) + db(J["hand_n"])),
    ("Ende", P(hip=(0, .5), torso=92, legs=[(0, -90, 0)], arms=[(98, 92)]), lambda J, G: seat(J, G, True) + db(J["hand_n"]))])

ex("kickback", [
    ("Start", P(hip=(0, .85), torso=8, legs=OA_LEGS, arms=[(190, -90), (-90, -82)]), lambda J, G: p_onearm(J, G)),
    ("Ende", P(hip=(0, .85), torso=8, legs=OA_LEGS, arms=[(190, 188), (-90, -82)]), lambda J, G: p_onearm(J, G))])

ex("dips_aufrecht", [
    ("Start", P(hip=(0, 1.0), torso=92, legs=extra.DIP_LEGS, arms=[("ik", (.03, .96), -1)]), extra.p_dipbars),
    ("Ende", P(hip=(0, .74), torso=90, legs=extra.DIP_LEGS, arms=[("ik", (.03, .96), -1)]), extra.p_dipbars)], ground=None)

# ---------- PULL ----------
PL_FOOT = (.02, .05)
ex("pendlay", [
    ("Start", P(hip=(-.3, .8), torso=5, head=10, legs=[("ik", PL_FOOT, 1, 0)], arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .22)),
    ("Ende", P(hip=(-.3, .8), torso=5, head=10, legs=[("ik", PL_FOOT, 1, 0)], arms=[(175, -95)]), lambda J, G: plate(J["hand_n"], .22))], ground=0)

def p_tbar(J, G):
    return [("plateline", (-1.1, G + .03), J["hand_n"]), ("dot", (-1.1, G + .03))] + plate(J["hand_n"], .17)
ex("tbar", [
    ("Start", dict(extra.BO, arms=[(-90, -90)]), p_tbar),
    ("Ende", dict(extra.BO, arms=[(170, -95)]), p_tbar)])

IR_FOOT, IR_BAR = (-.85, .04), (.52, 1.1)
def p_ibar(J, G): return [("bar", IR_BAR), ("equip", (IR_BAR[0] + .3, IR_BAR[1]), (IR_BAR[0] + .3, G))]
ex("inverted", [
    ("Start", P(hip=(0, .36), torso=26, legs=[("ik", IR_FOOT, -1, -70)], arms=[("ik", IR_BAR, 1)]), p_ibar),
    ("Ende", P(hip=(.08, .62), torso=26, legs=[("ik", IR_FOOT, -1, -70)], arms=[("ik", IR_BAR, 1)]), p_ibar)], ground=0)

def p_straight(J, G): return tower(1.2, G, 2.2) + cable((1.15, 2.1), J["hand_n"])
ex("straightarm", [
    ("Start", P(hip=(0, .97), torso=75, legs=STAG, arms=[(35, 35)]), p_straight),
    ("Ende", P(hip=(0, .97), torso=75, legs=STAG, arms=[(-80, -78)]), p_straight)])

def p_rack(J, G):
    h = J["hand_n"]
    return [("box", h[0] - .3, G, .6, h[1] - .22 - G)] + plate(h, .22)
ex("rackpull", [
    ("Start", P(hip=(-.2, .82), torso=55, head=45, legs=[("ik", extra.DL_FOOT, 1, 0)], arms=[(-88, -88)]), p_rack),
    ("Ende", P(hip=(-.02, .97), torso=90, legs=[("ik", extra.DL_FOOT, 1, 0)], arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .22))], ground=0)

def p_hyper(J, G):
    h, a = J["hip"], J["ankle_n"]
    return [("roller", (h[0] + .07, h[1] - .07), .06), ("equip", (h[0] + .07, h[1] - .07), (h[0] + .07, G)),
            ("roller", (a[0] + .02, a[1] - .07), .045), ("equip", (a[0] + .02, a[1] - .07), (a[0] + .02, G)),
            ("equip", (a[0] + .02, G + .02), (h[0] + .07, G + .02))]
HX_LEGS = [(222, 222, 312)]
ex("hyperext", [
    ("Start", P(hip=(0, .95), torso=-70, head=-70, legs=HX_LEGS, arms=[(-70, -70)]), p_hyper),
    ("Ende", P(hip=(0, .95), torso=42, head=45, legs=HX_LEGS, arms=[(-120, 70)]), p_hyper)], ground=0)

def p_rbf(J, G):
    s = J["shoulder"]
    return seat(J, G) + [("pad", (s[0] + .1, s[1] - .3), (s[0] + .1, s[1] + .05)), ("equip", (s[0] + .1, s[1] - .3), (s[0] + .1, G))]
ex("rev_butterfly", [
    ("Start", P(hip=(0, .5), torso=90, legs=[(0, -90, 0)], arms=[(2, 2)]), lambda J, G: p_rbf(J, G) + [("handle", J["hand_n"])]),
    ("Ende", P(hip=(0, .5), torso=90, legs=[(0, -90, 0)], arms=[(172, 175)]), lambda J, G: p_rbf(J, G) + [("handle", J["hand_n"])])])

ex("vorgebeugt_seit", [
    ("Start", dict(extra.BO, arms=[(-90, -88)]), lambda J, G: db(J["hand_n"])),
    ("Ende", dict(extra.BO, arms=[(160, 165)]), lambda J, G: db(J["hand_n"]))])

def p_shrug(up):
    def f(J, G):
        out = db(J["hand_n"]) + db(J["hand_f"])
        if up:
            for k in ("sh_n", "sh_f"):
                x, y = J[k]
                out.append(("arrow", (x, y + .1)))
        return out
    return f
ex("shrugs", [
    ("Start", P(front=True, hip=(0, .97), torso=90, legs=FRONT_LEGS, arms=[(-88, -90), (-92, -90)]), p_shrug(False)),
    ("Ende", P(front=True, hip=(0, .97), torso=90, legs=FRONT_LEGS, arms=[(-88, -90), (-92, -90)]), p_shrug(True))])

ex("lh_curl", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-80, -78)]), lambda J, G: plate(J["hand_n"], .18)),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-80, 70)]), lambda J, G: plate(J["hand_n"], .18))])

def p_scott(J, G):
    s, e = J["shoulder"], J["elbow_n"]
    return seat(J, G) + [("pad", offset(s, -135, .07), offset(e, -135, .07)), ("equip", offset(e, -135, .07), (offset(e, -135, .07)[0], G))] + db(J["hand_n"])
ex("scott", [
    ("Start", P(hip=(0, .5), torso=80, legs=[(0, -90, 0)], arms=[(-45, -50)]), p_scott),
    ("Ende", P(hip=(0, .5), torso=80, legs=[(0, -90, 0)], arms=[(-45, 95)]), p_scott)])

ex("konzentration", [
    ("Start", P(hip=(0, .5), torso=55, head=40, legs=[(0, -90, 0)], arms=[(-82, -88)]), lambda J, G: seat(J, G) + db(J["hand_n"])),
    ("Ende", P(hip=(0, .5), torso=55, head=40, legs=[(0, -90, 0)], arms=[(-82, 100)]), lambda J, G: seat(J, G) + db(J["hand_n"]))])

def p_inccurl(J, G):
    h, s = J["hip"], J["shoulder"]
    return [("pad", offset(h, 210, .08), offset(s, 210, .08)), ("pad", (h[0] - .15, h[1] - .07), (h[0] + .25, h[1] - .07)),
            ("equip", (h[0] + .05, h[1] - .07), (h[0] + .05, G))] + db(J["hand_n"])
ex("schraeg_curl", [
    ("Start", P(hip=(0, .5), torso=122, head=110, legs=[(0, -90, 0)], arms=[(-98, -95)]), p_inccurl),
    ("Ende", P(hip=(0, .5), torso=122, head=110, legs=[(0, -90, 0)], arms=[(-98, 75)]), p_inccurl)])

# ---------- BEINE ----------
def p_front(J, G):
    t = math.degrees(math.atan2(J["shoulder"][1] - J["hip"][1], J["shoulder"][0] - J["hip"][0]))
    return [("plate", offset(J["shoulder"], t - 90, .09), .2, 0), ("dot", offset(J["shoulder"], t - 90, .09))]
ex("frontsquat", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-10, 160)]), p_front),
    ("Ende", P(hip=(-.18, .56), torso=70, head=75, legs=[(-8, -110, 0)], arms=[(10, 175)]), p_front)])

HS_FOOT = (.32, .05)
def p_hack(J, G):
    h, s = J["hip"], J["shoulder"]
    a, b = offset(h, 190, .09), offset(s, 190, .09)
    return [("pad", a, b), ("equip", (a[0] - .05, G), (b[0] - .05, b[1] + .3))]
ex("hacksquat", [
    ("Start", P(hip=(-.02, .93), torso=100, legs=[("ik", HS_FOOT, 1, 0)], arms=[(-60, 150)]), p_hack),
    ("Ende", P(hip=(-.2, .5), torso=100, legs=[("ik", HS_FOOT, 1, 0)], arms=[(-60, 150)]), p_hack)], ground=0)

def p_smith(J, G):
    pr = p_squat(J, G)
    x = pr[0][1][0]
    return [("equip_light", (x, G), (x, 2.05))] + pr
ex("smithsquat", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-120, 60)]), p_smith),
    ("Ende", P(hip=(-.26, .58), torso=50, head=65, legs=[(-12, -112, 0)], arms=[(-160, 20)]), p_smith)])

def p_step(J, G):
    return [("box", .05, 0, .5, .42)] + db(J["hand_n"])
ex("stepups", [
    ("Start", P(hip=(-.12, .93), torso=88, legs=[("ik", (.27, .47), 1, 0), ("ik", (-.3, .05), 1, 0)], arms=[(-92, -90)]), p_step),
    ("Ende", P(hip=(.2, 1.36), torso=90, legs=[("ik", (.27, .47), 1, 0), (-100, -120, -30)], arms=[(-92, -90)]), p_step)], ground=0)

ex("sissy", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-20, -10)]), lambda J, G: [("equip_light", (.6, G), (.6, 1.3))]),
    ("Ende", P(hip=(0, .6), torso=135, head=125, legs=[(-20, -112, -10)], arms=[(10, 10)]), lambda J, G: [("equip_light", (.6, G), (.6, 1.3))])])

ex("stiffleg", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .2)),
    ("Ende", P(hip=(-.1, .95), torso=22, head=10, legs=[(-82, -90, 0)], arms=[(-90, -90)]), lambda J, G: plate(J["hand_n"], .2))])

ex("einbein_kh", [
    ("Start", P(hip=(0, .95), torso=90, legs=[("ik", (.03, .05), 1, 0), (-100, -95, 0)], arms=[(-90, -90)]), lambda J, G: db(J["hand_n"])),
    ("Ende", P(hip=(-.1, .9), torso=8, head=5, legs=[("ik", (.03, .05), 1, 0), (188, 188, 270)], arms=[(-90, -90)]), lambda J, G: db(J["hand_n"]))], ground=0)

ex("goodmorning", [
    ("Start", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-120, 60)]), p_squat),
    ("Ende", P(hip=(-.18, .93), torso=25, head=15, legs=[(-68, -93, 0)], arms=[(-175, 0)]), p_squat)])

def p_lcurl(J, G):
    a = J["ankle_n"]
    return [("pad", (-.45, .47), (.6, .47)), ("equip", (-.3, .47), (-.3, G)), ("equip", (.45, .47), (.45, G)), ("roller", (a[0] + .02, a[1] + .07), .05)]
ex("beinbeuger_lieg", [
    ("Start", P(hip=(0, .56), torso=0, head=5, legs=[(182, 182, 270)], arms=[(-60, -10)]), p_lcurl),
    ("Ende", P(hip=(0, .56), torso=0, head=5, legs=[(182, 60, 150)], arms=[(-60, -10)]), p_lcurl)], ground=0)

def p_nordic(J, G):
    return [("roller", (J["ankle_n"][0], J["ankle_n"][1] + .08), .05), ("pad", (-.2, .02), (.15, .02))]
ex("nordic", [
    ("Start", P(hip=(0, .52), torso=90, legs=[(-90, 180, 185)], arms=[(-80, -60)]), p_nordic),
    ("Ende", P(hip=(.345, .36), torso=40, head=40, legs=[(220, 180, 185)], arms=[(-40, -10)]), p_nordic)], ground=0)

def p_gbridge(J, G):
    h = J["hip"]
    return [("plate", (h[0], h[1] + .12), .17, 0), ("dot", (h[0], h[1] + .12))]
ex("glutebridge", [
    ("Start", P(hip=(.42, .12), torso=180, head=180, legs=[("ik", HB_FOOT, 1, 0)], arms=[(188, 180)]), p_gbridge),
    ("Ende", P(hip=(.42, .34), torso=206, head=180, legs=[("ik", HB_FOOT, 1, 0)], arms=[(188, 180)]), p_gbridge)], ground=0)

def p_kick(J, G): return tower(1.0, G, 1.8) + cable((.95, .12), J["ankle_n"])
ex("kabel_kickback", [
    ("Start", P(hip=(0, .97), torso=78, legs=[(-92, -92, 0), (-90, -90, 0)], arms=[("ik", (.93, 1.25), -1)]), p_kick),
    ("Ende", P(hip=(0, .97), torso=72, legs=[(222, 230, 300), (-90, -90, 0)], arms=[("ik", (.93, 1.25), -1)]), p_kick)])

ex("kbswing", [
    ("Start", P(hip=(-.22, .85), torso=35, head=25, legs=[(-62, -95, 0)], arms=[(-105, -110)]), lambda J, G: [("plate", J["hand_n"], .09)]),
    ("Ende", P(hip=(0, .97), torso=90, legs=STAND_LEGS, arms=[(-5, -5)]), lambda J, G: [("plate", J["hand_n"], .09)])])

def p_abd(J, G, inside):
    out = [("box", -.35, J["hip"][1] - .3, .7, .22)]
    for s in ("n", "f"):
        k = J["knee_" + s]; dx = (-.07 if s == "n" else .07) if inside else (.07 if s == "n" else -.07)
        out.append(("roller", (k[0] + dx, k[1]), .045))
    return out
AB_IN = [(-80, -90, 0), (-100, -90, 180)]
AB_OUT = [(-40, -90, 0), (-140, -90, 180)]
ex("abduktoren", [
    ("Start", P(front=True, hip=(0, .97), torso=90, legs=AB_IN, arms=[(-60, -90), (-120, -90)]), lambda J, G: p_abd(J, G, False)),
    ("Ende", P(front=True, hip=(0, .97), torso=90, legs=AB_OUT, arms=[(-60, -90), (-120, -90)]), lambda J, G: p_abd(J, G, False))])
ex("adduktoren", [
    ("Start", P(front=True, hip=(0, .97), torso=90, legs=AB_OUT, arms=[(-60, -90), (-120, -90)]), lambda J, G: p_abd(J, G, True)),
    ("Ende", P(front=True, hip=(0, .97), torso=90, legs=AB_IN, arms=[(-60, -90), (-120, -90)]), lambda J, G: p_abd(J, G, True))])

def p_scalf(J, G):
    k, t = J["knee_n"], J["toe_n"]
    return seat(J, G) + [("roller", (k[0], k[1] + .08), .05), ("box", t[0] - .12, 0, .2, .1)]
ex("waden_sitz", [
    ("Start", P(hip=(0, .6), torso=92, legs=[(0, -90, 25)], arms=[(-60, -20)]), p_scalf),
    ("Ende", P(hip=(0, .6), torso=92, legs=[(10, -82, -40)], arms=[(-55, -15)]), p_scalf)], ground=0)

ex("waden_presse", [
    ("Start", P(hip=(0, .55), torso=150, legs=[(70, 5, 160)], arms=[(-60, -10)]), E.p_legpress),
    ("Ende", P(hip=(0, .55), torso=150, legs=[(70, 5, 100)], arms=[(-60, -10)]), E.p_legpress)], ground=0)

# ---------- BAUCH ----------
def p_cmach(J, G):
    return seat(J, G) + [("handle", J["hand_n"])]
ex("crunch_maschine", [
    ("Start", P(hip=(0, .5), torso=95, legs=[(0, -90, 0)], arms=[(-40, 120)]), p_cmach),
    ("Ende", P(hip=(0, .5), torso=50, head=30, legs=[(0, -90, 0)], arms=[(-85, 75)]), p_cmach)])

def p_captain(J, G):
    h, s, e = J["hip"], J["shoulder"], J["elbow_n"]
    return [("pad", offset(h, 180, .08), offset(s, 180, .08)), ("pad", (e[0] - .05, e[1] - .05), (e[0] + .32, e[1] - .05)),
            ("equip", (offset(h, 180, .12)[0], G), (offset(h, 180, .12)[0], s[1] + .1))]
ex("captain", [
    ("Start", P(hip=(0, 1.1), torso=90, legs=[(-90, -92, 0)], arms=[(-90, 0)]), p_captain),
    ("Ende", P(hip=(0, 1.1), torso=90, legs=[(15, -75, 0)], arms=[(-90, 0)]), p_captain)], ground=0)

ex("beinheben_lieg", [
    ("Start", P(hip=(.4, .1), torso=180, head=178, legs=[(2, 2, 80)], arms=[(-2, -2)]), None),
    ("Ende", P(hip=(.4, .1), torso=180, head=178, legs=[(88, 88, 0)], arms=[(-2, -2)]), None)], ground=0)

ex("reverse_crunch", [
    ("Start", P(hip=(.4, .1), torso=180, head=178, legs=[(85, 0, -80)], arms=[(-2, -2)]), None),
    ("Ende", P(hip=(.42, .22), torso=195, head=182, legs=[(125, 15, -70)], arms=[(-8, -8)]), None)], ground=0)

ex("side_plank", [
    ("Halten", P(hip=(0, .36), torso=18, legs=[(198, 198, -70)], arms=[(-90, -5), (90, 90)]), None)], ground=0)

ex("russian_twist", [
    ("Start", P(hip=(0, .12), torso=125, head=110, legs=[(35, -25, -10)], arms=[(-15, 70)]), lambda J, G: [("plate", J["hand_n"], .11, 0)]),
    ("Ende", P(hip=(0, .12), torso=125, head=110, legs=[(35, -25, -10)], arms=[(-75, -70)]), lambda J, G: [("plate", J["hand_n"], .11, 0)])], ground=0)

ex("bicycle", [
    ("Start", P(hip=(.4, .1), torso=150, head=130, legs=[(70, -20, -80), (8, 8, 60)], arms=[(130, -20)]), None),
    ("Ende", P(hip=(.4, .1), torso=150, head=130, legs=[(8, 8, 60), (70, -20, -80)], arms=[(130, -20)]), None)], ground=0)

def p_chop(J, G): return tower(-.75, G, 2.2) + cable((-.7, 2.1), J["hand_n"])
ex("woodchop", [
    ("Start", P(hip=(0, .97), torso=95, legs=STAG, arms=[(140, 140)]), p_chop),
    ("Ende", P(hip=(0, .97), torso=85, legs=STAG, arms=[(-45, -45)]), p_chop)])
