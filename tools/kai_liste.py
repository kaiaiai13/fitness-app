"""Kais Übungsliste (uebungsliste.xlsx, Dez 2026) -> App-Übungen.
Jede Zeile der Liste: vorhandene Übung (nur Muskeln/Equipment ergänzen) oder neue Übung mit Kategorie, Bild und Tipps."""
import os, openpyxl
from exdata import X

HERE = os.path.dirname(os.path.abspath(__file__))
# (Blatt, Nr.) -> vorhandene id  ODER  dict(id, cats, fig, tips, eq?, scheme?)
N = lambda id, cats, fig, tips, **kw: dict(id=id, cats=cats, fig=fig, tips=tips, **kw)
MAP = {
 ("Push", 1): "bank_lh", ("Push", 2): "schraeg_lh",
 ("Push", 3): N("negativbank", ["brust", "brust2"], "negativbank", ["Bank leicht nach unten geneigt (15–30°), Beine fest einhaken.", "Stange zur unteren Brust senken, Ellbogen etwa 45° vom Körper.", "Kontrolliert hochdrücken, Schulterblätter bleiben zusammen."]),
 ("Push", 4): "bank_kh", ("Push", 5): "schraeg_kh",
 ("Push", 6): N("kh_fliegende", ["brust2"], "kh_fly", ["Flach auf der Bank, Hanteln über der Brust, Ellbogen leicht gebeugt.", "Arme in einem weiten Bogen seitlich absenken, bis du die Dehnung spürst.", "Im gleichen Bogen zurück, oben nicht zusammenschlagen."]),
 ("Push", 7): "butterfly", ("Push", 8): "fly_kabel", ("Push", 9): "brustpresse", ("Push", 10): "dips", ("Push", 11): "liegestuetz",
 ("Push", 12): "schulter_lh", ("Push", 13): "schulter_kh", ("Push", 14): "arnold", ("Push", 15): "schulter_maschine",
 ("Push", 16): N("push_press", ["schulter"], "push_press", ["Stange vorn auf den Schultern, Füße hüftbreit.", "Kurz in die Knie gehen und mit Schwung aus den Beinen hochdrücken.", "Oben Arme strecken, kontrolliert zurück auf die Schultern."]),
 ("Push", 17): N("landmine_press", ["schulter", "brust2"], "landmine", ["Stangenende in der Landmine, freies Ende auf Schulterhöhe.", "Schräg nach vorn oben drücken, Bauch fest.", "Langsam zurück zur Schulter."]),
 ("Push", 18): "seitheben", ("Push", 19): "seitheben_kabel",
 ("Push", 20): N("seitheben_maschine", ["seite"], "seitheben", ["Sitz so einstellen, dass die Schulter auf Höhe der Drehachse ist.", "Arme seitlich bis Schulterhöhe heben.", "Langsam absenken, Spannung halten."]),
 ("Push", 21): N("frontheben", ["seite"], "frontheben", ["Hanteln vor den Oberschenkeln, Ellbogen minimal gebeugt.", "Arme gestreckt nach vorn bis Schulterhöhe heben.", "Ohne Schwung, langsam absenken."]),
 ("Push", 22): "trizeps_kabel", ("Push", 23): "ueberkopf_trizeps", ("Push", 24): "skullcrusher",
 ("Push", 25): N("enges_bank", ["trizeps"], "bank_lh", ["Griff etwa schulterbreit, nicht zu eng.", "Ellbogen nah am Körper zur unteren Brust führen.", "Hochdrücken, Fokus auf den Trizeps."]),
 ("Push", 26): N("dips_trizeps", ["trizeps"], "dips_aufrecht", ["Oberkörper aufrecht, Ellbogen zeigen nach hinten.", "Absenken, bis die Ellbogen etwa 90° gebeugt sind.", "Hochdrücken, oben die Arme strecken."]),
 ("Push", 27): N("ueberkopf_kh", ["trizeps"], "ueberkopf_kh", ["Kurzhantel mit beiden Händen über dem Kopf, Rücken an der Lehne.", "Hantel hinter dem Kopf absenken, Oberarme bleiben neben dem Kopf.", "Nach oben strecken."]),
 ("Push", 28): N("kickbacks", ["trizeps"], "kickback", ["Oberkörper nach vorn, Oberarm eng am Körper und parallel zum Boden.", "Unterarm nach hinten strecken, bis der Arm gerade ist.", "Kurz halten, langsam zurück."]),
 ("Push", 29): N("bankdips", ["trizeps"], "stuhldips", ["Hände auf der Bankkante, Ellbogen zeigen nach hinten.", "Bis etwa 90° im Ellbogen absenken.", "Schwerer: Beine gestreckt oder Füße erhöht."], eq="beide", scheme="3 × 10–15"),
 ("Push", 30): "diamond",
 ("Pull", 1): "kreuzheben", ("Pull", 2): "klimmzug",
 ("Pull", 3): N("chinups", ["vertikal", "bizeps"], "klimmzug", ["Untergriff, Hände schulterbreit.", "Brust zur Stange ziehen, Ellbogen nach unten.", "Langsam in den ganzen Hang ablassen."]),
 ("Pull", 4): "latzug_breit", ("Pull", 5): "latzug_eng", ("Pull", 6): "lh_rudern",
 ("Pull", 7): N("pendlay", ["horizontal"], "pendlay", ["Oberkörper fast waagrecht, Stange liegt vor jeder Wiederholung am Boden.", "Explosiv zum unteren Brustbein ziehen.", "Stange kontrolliert wieder ablegen."]),
 ("Pull", 8): "rudern_einarm",
 ("Pull", 9): N("tbar", ["horizontal"], "tbar", ["Über der Stange stehen, Rücken gerade, Knie leicht gebeugt.", "Griff zur Brust ziehen, Schulterblätter zusammen.", "Langsam ablassen, ohne rund zu werden."]),
 ("Pull", 10): "kabelrudern",
 ("Pull", 11): N("rudermaschine", ["horizontal"], "kabelrudern", ["Brust ans Polster, Griffe vor dir.", "Ellbogen nach hinten ziehen, Schulterblätter zusammen.", "Kontrolliert zurück, Arme lang."]),
 ("Pull", 12): "rudern_brust",
 ("Pull", 13): N("inverted_rows", ["horizontal"], "inverted", ["Unter einer Stange (z. B. Multipresse) hängen, Körper gerade.", "Brust zur Stange ziehen.", "Leichter: Knie beugen. Schwerer: Füße erhöhen."], eq="beide", scheme="3 × 8–12"),
 ("Pull", 14): N("straightarm", ["vertikal"], "straightarm", ["Kabel oben, Arme gestreckt, Oberkörper leicht vorgeneigt.", "Stange in einem Bogen bis zu den Oberschenkeln ziehen.", "Lat anspannen, langsam zurück."]),
 ("Pull", 15): "pullover_kh",
 ("Pull", 16): N("rackpulls", ["rueckenunten"], "rackpull", ["Stange im Rack auf Kniehöhe ablegen.", "Rücken gerade, Stange nah am Körper hochziehen.", "Oben Hüfte strecken, Schultern zurück."]),
 ("Pull", 17): N("hyperextensions", ["rueckenunten", "huefte"], "hyperext", ["Hüfte am Polster, Füße fest eingehakt.", "Mit geradem Rücken nach unten beugen.", "Bis in eine Linie mit den Beinen hochkommen, nicht überstrecken."], scheme="3 × 12–15"),
 ("Pull", 18): "facepull",
 ("Pull", 19): N("reverse_butterfly", ["hinten"], "rev_butterfly", ["Brust an das Polster der Butterfly-Maschine.", "Arme gestreckt nach hinten öffnen.", "Schulterblätter zusammen, langsam zurück."]),
 ("Pull", 20): N("vorgebeugt_seitheben", ["hinten"], "vorgebeugt_seit", ["Oberkörper vorgebeugt, Rücken gerade, leichte Kurzhanteln.", "Arme seitlich nach außen heben, Ellbogen leicht gebeugt.", "Langsam ablassen."]),
 ("Pull", 21): N("shrugs", ["trapez"], "shrugs", ["Hanteln seitlich, Arme gestreckt.", "Schultern gerade nach oben zu den Ohren ziehen.", "Oben 1 s halten, nicht kreisen."], scheme="3 × 12–15"),
 ("Pull", 22): N("lh_curls", ["bizeps"], "lh_curl", ["Stange schulterbreit im Untergriff.", "Ellbogen bleiben am Körper, ohne Schwung beugen.", "Langsam ablassen."]),
 ("Pull", 23): "sz_curl", ("Pull", 24): "curl", ("Pull", 25): "hammercurl",
 ("Pull", 26): N("scott_curls", ["bizeps"], "scott", ["Oberarme flach auf dem Scott-Polster.", "Gewicht hochbeugen, oben kurz anspannen.", "Unten nicht ganz in die Streckung fallen lassen."]),
 ("Pull", 27): N("konzentrationscurls", ["bizeps"], "konzentration", ["Sitzend, Ellbogen innen am Oberschenkel abstützen.", "Hantel zur Schulter beugen.", "Langsam ablassen."], scheme="3 × 10–12 je Seite"),
 ("Pull", 28): N("schraegbank_curls", ["bizeps"], "schraeg_curl", ["Bank auf 45–60°, Arme hängen gerade nach unten.", "Hanteln beugen, Ellbogen bleiben hinten.", "Langsam in die Dehnung ablassen."]),
 ("Pull", 29): "kabelcurl",
 ("Pull", 30): N("reverse_curls", ["bizeps"], "lh_curl", ["SZ-Stange im Obergriff.", "Ellbogen am Körper, Stange hochbeugen.", "Trainiert Unterarme und Brachialis."]),
 ("Beine", 1): "kniebeuge",
 ("Beine", 2): N("frontsquat", ["knie"], "frontsquat", ["Stange vorn auf den Schultern, Ellbogen hoch.", "Oberkörper aufrecht, tief absetzen.", "Über die ganze Fußsohle hochdrücken."]),
 ("Beine", 3): "beinpresse",
 ("Beine", 4): N("hacksquat", ["knie"], "hacksquat", ["Rücken und Schultern an die Polster.", "Tief absenken, Knie zeigen in Richtung Zehen.", "Hochdrücken, Knie oben nicht durchdrücken."]),
 ("Beine", 5): N("multipresse_squat", ["knie"], "smithsquat", ["Stange auf dem oberen Rücken, Füße etwas vor der Stange.", "Absenken bis Oberschenkel parallel.", "Gleichmäßig hochdrücken."]),
 ("Beine", 6): N("pendulum_squat", ["knie"], "hacksquat", ["Schultern unter die Polster, Füße mittig.", "Tief absenken, Rücken bleibt am Polster.", "Kontrolliert hochdrücken."]),
 ("Beine", 7): "goblet", ("Beine", 8): "bss_kh", ("Beine", 9): "ausfallschritt",
 ("Beine", 10): N("walking_lunges", ["einbeinig"], "ausfallschritt", ["Große Schritte nach vorn, im Wechsel.", "Hinteres Knie fast bis zum Boden.", "Oberkörper aufrecht."], scheme="3 × 10 je Seite"),
 ("Beine", 11): N("stepups", ["einbeinig"], "stepups", ["Ganzen Fuß auf eine kniehohe Box stellen.", "Über das vordere Bein hochdrücken, nicht vom hinteren abstoßen.", "Kontrolliert absteigen."], scheme="3 × 10 je Seite"),
 ("Beine", 12): "beinstrecker",
 ("Beine", 13): N("sissy_squat", ["beiniso"], "sissy", ["Mit einer Hand festhalten, auf die Fußballen gehen.", "Knie nach vorn schieben, Oberkörper nach hinten lehnen.", "Hüfte bleibt gestreckt, langsam zurück."], eq="beide", scheme="3 × 8–12"),
 ("Beine", 14): "rdl",
 ("Beine", 15): N("stiff_leg_dl", ["huefte"], "stiffleg", ["Beine fast gestreckt, Rücken gerade.", "Stange nah an den Beinen absenken.", "Über die hintere Kette aufrichten."]),
 ("Beine", 16): N("einbein_kreuzheben", ["huefte", "einbeinig"], "einbein_kh", ["Auf einem Bein, Knie leicht gebeugt.", "Oberkörper vor, freies Bein nach hinten strecken.", "Hüfte bleibt gerade."], scheme="3 × 10 je Seite"),
 ("Beine", 17): N("sumo_kreuzheben", ["huefte"], "kreuzheben", ["Breiter Stand, Zehen nach außen, Griff zwischen den Beinen.", "Knie nach außen drücken, Rücken gerade.", "Hüfte nach vorn strecken."]),
 ("Beine", 18): N("good_mornings", ["huefte"], "goodmorning", ["Stange auf dem oberen Rücken, Knie leicht gebeugt.", "Hüfte nach hinten schieben, Rücken gerade.", "Über das Gesäß aufrichten."]),
 ("Beine", 19): N("beinbeuger_liegend", ["beiniso"], "beinbeuger_lieg", ["Bauch auf dem Polster, Rolle über den Fersen.", "Fersen Richtung Gesäß ziehen, Hüfte bleibt unten.", "Langsam zurück."]),
 ("Beine", 20): "beinbeuger",
 ("Beine", 21): N("nordic_curls", ["beiniso"], "nordic", ["Knien, Fersen fixiert (Partner oder Polster).", "Oberkörper so langsam wie möglich nach vorn sinken lassen.", "Mit den Händen abfangen und zurückdrücken."], eq="beide", scheme="3 × 4–8"),
 ("Beine", 22): "hipthrust",
 ("Beine", 23): N("glute_bridge", ["huefte"], "glutebridge", ["Rücken am Boden, Füße aufgestellt.", "Hüfte hochdrücken, Po fest anspannen.", "Schwerer: Langhantel auf der Hüfte."], eq="beide"),
 ("Beine", 24): N("kabel_kickbacks", ["beiniso"], "kabel_kickback", ["Kabel unten an der Fußschlaufe, am Turm festhalten.", "Bein gestreckt nach hinten führen.", "Po anspannen, ohne Hohlkreuz."], scheme="3 × 12–15 je Seite"),
 ("Beine", 25): N("kb_swings", ["huefte"], "kbswing", ["Kettlebell zwischen die Beine schwingen, Hüfte nach hinten.", "Explosiv die Hüfte strecken, Glocke auf Brusthöhe.", "Kraft aus der Hüfte, nicht aus den Armen."], scheme="3 × 15–20"),
 ("Beine", 26): N("abduktoren", ["beiniso"], "abduktoren", ["Polster außen an den Knien.", "Beine nach außen drücken, kurz halten.", "Langsam zurück."]),
 ("Beine", 27): N("adduktoren", ["beiniso"], "adduktoren", ["Polster innen an den Knien.", "Beine zusammendrücken, kurz halten.", "Langsam öffnen."]),
 ("Beine", 28): "wadenheben",
 ("Beine", 29): N("waden_sitzend", ["waden"], "waden_sitz", ["Polster auf den Knien, Fußballen auf der Stufe.", "Fersen ganz absenken, dann so hoch wie möglich.", "Oben 1 s halten."], scheme="3 × 12–20"),
 ("Beine", 30): N("waden_beinpresse", ["waden"], "waden_presse", ["Nur die Fußballen auf der Plattenkante, Beine gestreckt.", "Platte über die Fußgelenke wegdrücken.", "Langsam zurück in die Dehnung."], scheme="3 × 12–20"),
 ("Bauch", 1): "crunch", ("Bauch", 2): "cable_crunch",
 ("Bauch", 3): N("bauchmaschine", ["bauch"], "crunch_maschine", ["Griffe fassen, Rücken an der Lehne.", "Oberkörper einrollen, Bauch fest.", "Langsam zurück."], scheme="3 × 10–15"),
 ("Bauch", 4): "beinheben",
 ("Bauch", 5): N("captains_chair", ["bauch"], "captain", ["Rücken am Polster, Unterarme auf den Stützen.", "Knie zur Brust ziehen, Becken leicht einrollen.", "Ohne Schwung absenken."], scheme="3 × 10–15"),
 ("Bauch", 6): N("beinheben_liegend", ["bauch"], "beinheben_lieg", ["Auf dem Rücken, Hände neben dem Po.", "Gestreckte Beine bis senkrecht heben.", "Langsam absenken, unterer Rücken bleibt am Boden."], eq="beide", scheme="3 × 10–15"),
 ("Bauch", 7): N("reverse_crunches", ["bauch"], "reverse_crunch", ["Auf dem Rücken, Knie gebeugt.", "Knie zur Brust ziehen und das Becken anheben.", "Langsam ablegen."], eq="beide", scheme="3 × 12–15"),
 ("Bauch", 8): "plank",
 ("Bauch", 9): N("side_plank", ["bauch"], "side_plank", ["Seitlich auf den Unterarm, Ellbogen unter der Schulter.", "Hüfte hoch, Körper bildet eine Linie.", "Halten, dann Seite wechseln."], eq="beide", scheme="3 × 30 s je Seite"),
 ("Bauch", 10): N("russian_twists", ["bauch"], "russian_twist", ["Sitzen, Oberkörper leicht zurück, Füße evtl. anheben.", "Gewicht von Seite zu Seite neben die Hüfte führen.", "Drehung aus dem Oberkörper."], eq="beide", scheme="3 × 10 je Seite"),
 ("Bauch", 11): N("bicycle_crunches", ["bauch"], "bicycle", ["Auf dem Rücken, Hände an den Schläfen.", "Ellbogen zum gegenüberliegenden Knie, anderes Bein strecken.", "Im Wechsel, ruhig und kontrolliert."], eq="beide", scheme="3 × 12 je Seite"),
 ("Bauch", 12): N("woodchopper", ["bauch"], "woodchop", ["Seitlich zum Kabelzug, Griff oben.", "Diagonal nach unten über den Körper ziehen, Hüfte dreht mit.", "Kontrolliert zurück."], scheme="3 × 10 je Seite"),
 ("Bauch", 13): "pallof", ("Bauch", 14): "abwheel", ("Bauch", 15): "deadbug",
}
GYM_EQ = ("Körpergewicht",)


def apply():
    wb = openpyxl.load_workbook(os.path.join(HERE, "uebungsliste.xlsx"), data_only=True)
    byid = {e["id"]: e for e in X}
    order = []
    for ws in wb:
        for row in ws.iter_rows(min_row=2, values_only=True):
            if row[0] is None:
                continue
            nr, name, main, helpm, equip = row[:5]
            m = MAP[(ws.title, nr)]
            if isinstance(m, str):
                e = byid[m]
            else:
                e = dict(dict(name=name, eq="gym", scheme=None), **m)
                if e["id"] in byid:
                    raise SystemExit("doppelt: " + e["id"])
                X.append(e); byid[e["id"]] = e
            e["muscle"] = main
            e["help"] = None if helpm in ("–", "-", None) else helpm
            e["equip"] = equip
            e["list"] = ws.title
            order.append(e["id"])
    return order
