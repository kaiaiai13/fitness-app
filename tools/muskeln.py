"""Muskelgruppen für die Sortierung in der App + Ergänzungen vom 31.12.2026.
cats bestimmen weiterhin, an welche Stelle eines Plans eine Übung passt. mg bestimmt, wo sie in der Liste steht."""
from exdata import X

# Bereich -> Muskelgruppen, in Anzeige-Reihenfolge
GROUPS = [
    dict(name="Brust", subs=[["brust_o", "Obere Brust"], ["brust_m", "Mittlere Brust"], ["brust_u", "Untere Brust"]]),
    dict(name="Schultern", subs=[["sch_v", "Vordere Schulter & Drücken"], ["sch_s", "Seitliche Schulter"], ["sch_h", "Hintere Schulter & Rotatoren"]]),
    dict(name="Trizeps", subs=[["trizeps", "Trizeps"]]),
    dict(name="Rücken", subs=[["lat", "Latissimus"], ["ruecken_o", "Oberer & mittlerer Rücken"], ["trapez", "Trapez & Nacken"], ["ruecken_u", "Unterer Rücken"]]),
    dict(name="Bizeps & Unterarme", subs=[["bizeps", "Bizeps"], ["unterarme", "Unterarme & Griffkraft"]]),
    dict(name="Beine & Po", subs=[["quad", "Quadrizeps"], ["einbeinig", "Quadrizeps & Po – Ausfallschritte, einbeinig"], ["po", "Po (Gesäß)"], ["beinbizeps", "Beinbizeps"], ["add", "Adduktoren & Abduktoren"], ["waden", "Waden & Schienbein"]]),
    dict(name="Bauch", subs=[["bauch_g", "Gerader Bauch"], ["bauch_u", "Unterer Bauch"], ["bauch_s", "Schräge Bauchmuskeln"], ["core", "Tiefe Bauchmuskeln (Core)"]]),
]

BY_GROUP = {
    "brust_o": "schraeg_kh schraeg_lh liegestuetz_erhoeht",
    "brust_m": "bank_lh bank_kh brustpresse fly_kabel butterfly liegestuetz kh_fliegende",
    "brust_u": "dips negativbank",
    "sch_v": "schulter_kh schulter_lh arnold schulter_maschine pike band_schulter push_press landmine_press frontheben",
    "sch_s": "seitheben seitheben_kabel seitheben_maschine band_seitheben",
    "sch_h": "facepull reverse_fly band_facepull reverse_butterfly vorgebeugt_seitheben",
    "trizeps": "trizeps_kabel ueberkopf_trizeps skullcrusher stuhldips diamond enges_bank dips_trizeps ueberkopf_kh kickbacks bankdips",
    "lat": "klimmzug chinups latzug_eng latzug_breit pullover_kh straightarm rudern_einarm band_latzug band_pulldown",
    "ruecken_o": "rudern_brust kabelrudern lh_rudern pendlay tbar rudermaschine inverted_rows band_rudern band_rudern_einarm",
    "trapez": "shrugs",
    "ruecken_u": "kreuzheben rackpulls hyperextensions",
    "bizeps": "curl kabelcurl sz_curl band_curl lh_curls scott_curls konzentrationscurls schraegbank_curls",
    "unterarme": "hammercurl reverse_curls",
    "quad": "kniebeuge goblet beinpresse frontsquat hacksquat multipresse_squat pendulum_squat beinstrecker sissy_squat kniebeuge_kg",
    "einbeinig": "bss_kh bss_kg ausfallschritt ausfallschritt_kg walking_lunges stepups",
    "po": "hipthrust glute_bridge huefte_einbein huefte_bruecke kabel_kickbacks kb_swings sumo_kreuzheben",
    "beinbizeps": "rdl rdl_einbein einbein_kreuzheben stiff_leg_dl good_mornings beinbeuger beinbeuger_liegend nordic_curls",
    "add": "abduktoren adduktoren",
    "waden": "wadenheben wadenheben_einbein waden_sitzend waden_beinpresse",
    "bauch_g": "crunch cable_crunch bauchmaschine abwheel",
    "bauch_u": "beinheben captains_chair beinheben_liegend reverse_crunches",
    "bauch_s": "side_plank russian_twists bicycle_crunches woodchopper pallof",
    "core": "plank deadbug",
}

# Übungen, denen bisher Muskel-/Equipment-Angaben fehlten: id -> (Hauptmuskel, Hilfsmuskeln, Equipment)
INFO = {
    "reverse_fly": ("Hintere Schulter", "Rhomboiden", "Kurzhanteln + Schrägbank"),
    "pike": ("Schultern", "Trizeps", "Körpergewicht"),
    "band_schulter": ("Schultern", "Trizeps", "Widerstandsband"),
    "band_seitheben": ("Seitliche Schulter", None, "Widerstandsband"),
    "band_facepull": ("Hintere Schulter", "Rotatorenmanschette, Trapez", "Widerstandsband"),
    "stuhldips": ("Trizeps", "Vordere Schulter", "Stuhl"),
    "band_rudern": ("Oberer Rücken", "Latissimus, Bizeps", "Widerstandsband"),
    "band_latzug": ("Latissimus", "Bizeps", "Widerstandsband"),
    "band_curl": ("Bizeps", "Unterarme", "Widerstandsband"),
    "wadenheben_einbein": ("Waden (Gastrocnemius)", None, "Körpergewicht / Kurzhantel"),
    "bss_kg": ("Quadrizeps, Gesäß", "Adduktoren", "Körpergewicht + Stuhl"),
    "ausfallschritt_kg": ("Quadrizeps, Gesäß", "Beinbizeps", "Körpergewicht"),
    "kniebeuge_kg": ("Quadrizeps, Gesäß", "Core", "Körpergewicht"),
    "huefte_einbein": ("Gesäß", "Beinbizeps", "Körpergewicht"),
    "huefte_bruecke": ("Gesäß", "Beinbizeps", "Körpergewicht"),
    "rdl_einbein": ("Beinbizeps, Gesäß", "Core", "Körpergewicht"),
    "liegestuetz_erhoeht": ("Obere Brust", "Trizeps, vordere Schulter", "Körpergewicht"),
    "band_rudern_einarm": ("Oberer Rücken", "Latissimus, Bizeps", "Widerstandsband"),
    "band_pulldown": ("Latissimus", "Trizeps (langer Kopf)", "Widerstandsband"),
}
# Damit alle Varianten unter „Ausfallschritte“ zu finden sind
NAMES = {"walking_lunges": "Ausfallschritte im Gehen (Walking Lunges)", "ausfallschritt": "Ausfallschritte vorwärts Kurzhantel"}


def n(id, name, mg, cats, fig, muscle, help, equip, tips, eq="gym", scheme=None):
    return dict(id=id, name=name, cats=cats, fig=fig, tips=tips, eq=eq, scheme=scheme, muscle=muscle, help=help, equip=equip, mg=mg)


NEW = [
    # Beine: Ausfallschritte
    n("ausfallschritt_rueck", "Ausfallschritte rückwärts (Reverse Lunges)", "einbeinig", ["einbeinig"], "ausfallschritt_rueck", "Quadrizeps, Gesäß", "Beinbizeps", "Kurzhanteln / Körpergewicht",
      ["Aus dem Stand einen großen Schritt nach hinten.", "Hinteres Knie Richtung Boden, Gewicht auf dem vorderen Fuß.", "Oft angenehmer fürs Knie als vorwärts. Im Hotel ohne Gewicht."], eq="beide", scheme="3 × 10 je Seite"),
    n("ausfallschritt_lh", "Ausfallschritte Langhantel", "einbeinig", ["einbeinig"], "ausfallschritt_lh", "Quadrizeps, Gesäß", "Beinbizeps, Core", "Langhantel",
      ["Stange auf dem oberen Rücken, Bauch fest.", "Großer Schritt nach vorn, hinteres Knie Richtung Boden.", "Mit wenig Gewicht starten, die Balance ist schwerer als mit Kurzhanteln."], scheme="3 × 8–10 je Seite"),
    n("ausfallschritt_multi", "Ausfallschritte an der Multipresse", "einbeinig", ["einbeinig"], "ausfallschritt_multi", "Quadrizeps, Gesäß", "Beinbizeps", "Multipresse",
      ["Schrittstellung unter der Stange, Füße bleiben stehen.", "Senkrecht absenken, bis das hintere Knie fast den Boden berührt.", "Geführte Stange: gut, um schwerer zu trainieren."], scheme="3 × 8–10 je Seite"),
    n("ausfallschritt_seit", "Ausfallschritte seitlich (Lateral Lunges)", "einbeinig", ["einbeinig"], "ausfallschritt_seit", "Quadrizeps, Gesäß, Adduktoren", "Beinbizeps", "Kurzhanteln / Körpergewicht",
      ["Weiter Schritt zur Seite, Po nach hinten schieben.", "Anderes Bein bleibt gestreckt, beide Fersen am Boden.", "Gut für seitliche Bewegungen wie beim Padel."], eq="beide", scheme="3 × 8–10 je Seite"),
    # Beine: Rest
    n("beinpresse_einbein", "Beinpresse einbeinig", "einbeinig", ["einbeinig"], "beinpresse_einbein", "Quadrizeps, Gesäß", "Beinbizeps", "Maschine",
      ["Einen Fuß mittig auf die Platte, der andere steht am Boden.", "Absenken, bis das Knie etwa 90° gebeugt ist, Becken bleibt gerade.", "Gleicht Unterschiede zwischen links und rechts aus."], scheme="3 × 10 je Seite"),
    n("wandsitz", "Wandsitzen", "quad", ["knie"], "wandsitz", "Quadrizeps", "Gesäß", "Körpergewicht",
      ["Rücken flach an der Wand, Knie etwa 90° gebeugt.", "Füße hüftbreit, Knie über den Füßen.", "Halten und ruhig weiteratmen."], eq="beide", scheme="3 × 45 s"),
    n("band_kniebeuge", "Kniebeuge mit Band", "quad", ["knie"], "band_kniebeuge", "Quadrizeps, Gesäß", "Core", "Widerstandsband",
      ["Auf das Band stellen, Griffe auf Schulterhöhe halten.", "Tief absetzen, Oberkörper aufrecht.", "Gegen den Zug des Bands hochdrücken."], eq="hotel", scheme="3 × 15–20"),
    n("trapbar", "Kreuzheben mit Trap-Bar (Hex-Bar)", "quad", ["huefte", "knie"], "kreuzheben", "Quadrizeps, Gesäß", "Beinbizeps, Rücken, Trapez", "Trap-Bar",
      ["In die Mitte der Stange stellen, Griffe seitlich fassen.", "Rücken gerade, mit den Beinen vom Boden drücken.", "Aufrechter als klassisches Kreuzheben, schont den unteren Rücken."]),
    n("pullthrough", "Cable Pull-Through", "po", ["huefte"], "pullthrough", "Gesäß", "Beinbizeps", "Kabelzug",
      ["Rücken zum Kabelturm, Seil zwischen den Beinen greifen.", "Hüfte weit nach hinten schieben, Rücken gerade.", "Hüfte nach vorn strecken, Po anspannen, Arme bleiben locker."], scheme="3 × 12–15"),
    n("band_rdl", "Rumänisches Kreuzheben mit Band", "beinbizeps", ["huefte"], "band_rdl", "Beinbizeps, Gesäß", "Unterer Rücken", "Widerstandsband",
      ["Auf das Band stellen, Griffe in den Händen.", "Hüfte nach hinten schieben, Rücken gerade.", "Gegen den Zug des Bands aufrichten."], eq="hotel", scheme="3 × 15–20"),
    n("copenhagen", "Copenhagen Plank", "add", ["beiniso"], "copenhagen", "Adduktoren", "Schräge Bauchmuskeln", "Bank",
      ["Seitstütz, oberes Bein liegt mit der Innenseite auf der Bank.", "Hüfte hochdrücken, Körper bildet eine Linie.", "Leichter: Knie statt Fuß auf die Bank legen."], scheme="3 × 20 s je Seite"),
    n("tibialis", "Schienbeinheben (Tibialis Raises)", "waden", ["waden"], "tibialis", "Vorderer Schienbeinmuskel", None, "Körpergewicht",
      ["Rücken an die Wand, Füße einen Schritt davor.", "Fußspitzen so weit wie möglich hochziehen, Fersen bleiben am Boden.", "Kräftigt das Schienbein, sinnvoll als Ausgleich zum Laufen."], eq="beide", scheme="3 × 15–20"),
    # Push
    n("schraeg_multi", "Schrägbankdrücken an der Multipresse", "brust_o", ["brust", "brust2"], "schraegbank", "Obere Brust", "Vordere Schulter, Trizeps", "Multipresse + Schrägbank",
      ["Bank auf etwa 30°, Stange über der oberen Brust.", "Kontrolliert zur oberen Brust senken.", "Geführt, daher auch ohne Trainingspartner sicher."]),
    n("schraeg_fliegende", "Kurzhantel-Fliegende auf der Schrägbank", "brust_o", ["brust2"], "schraeg_fly", "Obere Brust", "Vordere Schulter", "Kurzhanteln + Schrägbank",
      ["Bank auf etwa 30°, Hanteln über der Brust, Ellbogen leicht gebeugt.", "In weitem Bogen absenken, bis du die Dehnung spürst.", "Leichtes Gewicht wählen, langsam zurück."], scheme="3 × 10–12"),
    n("fly_kabel_unten", "Cable Fly von unten nach oben", "brust_o", ["brust2"], "fly_unten", "Obere Brust", "Vordere Schulter", "Kabelzug",
      ["Beide Rollen unten einstellen, einen Schritt nach vorn.", "Arme in einem Bogen nach vorn oben zusammenführen.", "Oben kurz anspannen, langsam zurück."], scheme="3 × 12–15"),
    n("band_brust", "Brustdrücken mit Band", "brust_m", ["brust", "brust2"], "band_brust", "Brust", "Trizeps, vordere Schulter", "Widerstandsband",
      ["Band hinter dir auf Brusthöhe in der Tür befestigen.", "Schrittstellung, Griffe nach vorn drücken.", "Langsam zurück, bis du die Dehnung spürst."], eq="hotel", scheme="3 × 12–20"),
    n("band_trizeps", "Überkopf-Trizepsstrecken mit Band", "trizeps", ["trizeps"], "band_trizeps", "Trizeps (langer Kopf)", None, "Widerstandsband",
      ["Auf das Band stellen, Griffe hinter dem Kopf.", "Arme nach oben strecken, Oberarme bleiben neben dem Kopf.", "Langsam wieder beugen."], eq="hotel", scheme="3 × 12–15"),
    # Pull
    n("klimmzug_neutral", "Klimmzüge neutraler Griff", "lat", ["vertikal"], "klimmzug", "Latissimus", "Bizeps, Brachialis", "Klimmzugstange",
      ["Handflächen zeigen zueinander.", "Brust zur Stange ziehen, Ellbogen nach unten.", "Meist der angenehmste Griff für Schultern und Ellbogen."]),
    n("latzug_einarm", "Latzug einarmig", "lat", ["vertikal"], "latzug", "Latissimus", "Bizeps", "Kabelzug",
      ["Einzelgriff, Oberkörper bleibt gerade.", "Ellbogen zur Hüfte ziehen.", "Oben den Arm ganz lang werden lassen."], scheme="3 × 10–12 je Seite"),
    n("kabelrudern_breit", "Kabelrudern breiter Griff", "ruecken_o", ["horizontal"], "kabelrudern", "Oberer Rücken", "Hintere Schulter, Bizeps", "Kabelzug",
      ["Breite Stange, Ellbogen zeigen nach außen.", "Zur unteren Brust ziehen, Schulterblätter zusammen.", "Betont oberen Rücken und hintere Schulter."]),
    n("reverse_fly_kabel", "Reverse Fly am Kabel", "sch_h", ["hinten"], "rev_fly_kabel", "Hintere Schulter", "Rhomboiden", "Kabelzug",
      ["Rollen auf Schulterhöhe oder höher, Kabel über Kreuz greifen.", "Arme fast gestreckt nach außen öffnen.", "Langsam zurück, Schultern bleiben unten."]),
    n("aussenrotation", "Außenrotation am Kabel oder Band", "sch_h", ["hinten"], "aussenrotation", "Rotatorenmanschette", "Hintere Schulter", "Kabelzug / Widerstandsband",
      ["Ellbogen am Körper, 90° gebeugt.", "Unterarm nach außen drehen, Ellbogen bleibt am Körper.", "Sehr leichtes Gewicht. Kräftigt die Schulter für Padel."], eq="beide", scheme="3 × 15 je Seite"),
    n("band_pullapart", "Band Pull-Aparts", "sch_h", ["hinten"], "band_pullapart", "Hintere Schulter", "Rhomboiden, Trapez", "Widerstandsband",
      ["Band mit gestreckten Armen vor der Brust halten.", "Arme nach außen ziehen, bis das Band die Brust berührt.", "Schultern unten lassen, langsam zurück."], eq="beide", scheme="3 × 15–20"),
    n("farmers_walk", "Farmer's Walk", "unterarme", ["trapez"], "farmers", "Unterarme, Trapez", "Core, Beine", "Kurzhanteln / Kettlebells",
      ["Schwere Hanteln seitlich, Schultern zurück.", "Aufrecht mit kurzen, ruhigen Schritten gehen.", "Trainiert Griffkraft und Rumpf."], scheme="3 × 30–40 m"),
    n("superman", "Superman", "ruecken_u", ["rueckenunten", "huefte"], "superman", "Unterer Rücken", "Gesäß, hintere Schulter", "Körpergewicht",
      ["Auf dem Bauch, Arme nach vorn gestreckt.", "Arme und Beine gleichzeitig leicht anheben.", "2 s halten, Blick zum Boden, langsam ablegen."], eq="beide", scheme="3 × 12–15"),
    n("hammercurl_seil", "Hammercurls am Seil", "unterarme", ["bizeps"], "kabelcurl", "Brachialis, Unterarme", "Bizeps", "Kabelzug",
      ["Rolle unten, Seil mit neutralem Griff.", "Ellbogen bleiben am Körper, Seil hochbeugen.", "Langsam ablassen."]),
    n("handgelenk_curls", "Handgelenk-Curls", "unterarme", ["bizeps"], "handgelenk", "Unterarme", None, "Kurzhanteln",
      ["Sitzend, Unterarme auf den Oberschenkeln, Hände frei.", "Nur das Handgelenk nach oben beugen.", "Langsam ablassen, leichtes Gewicht."], scheme="3 × 15–20"),
    # Bauch
    n("hollow_hold", "Hollow Hold", "core", ["bauch"], "hollow", "Tiefe Bauchmuskulatur (Core)", "Gerader Bauchmuskel, Hüftbeuger", "Körpergewicht",
      ["Auf dem Rücken, Arme über dem Kopf, Beine gestreckt.", "Schultern und Beine leicht anheben, unterer Rücken bleibt am Boden.", "Leichter: Beine höher oder Knie beugen."], eq="beide", scheme="3 × 20–30 s"),
    n("mountain_climbers", "Mountain Climbers", "core", ["bauch"], "mountain", "Tiefe Bauchmuskulatur (Core)", "Hüftbeuger, Schultern", "Körpergewicht",
      ["Liegestützposition, Hände unter den Schultern.", "Knie im Wechsel zur Brust ziehen.", "Hüfte bleibt unten, Bauch fest."], eq="beide", scheme="3 × 30 s"),
    n("bird_dog", "Bird Dog", "core", ["bauch"], "birddog", "Tiefe Bauchmuskulatur (Core)", "Unterer Rücken, Gesäß", "Körpergewicht",
      ["Vierfüßlerstand, Rücken gerade.", "Gegengleich Arm und Bein strecken, 2 s halten.", "Hüfte bleibt waagrecht."], eq="beide", scheme="3 × 10 je Seite"),
]


def apply():
    byid = {e["id"]: e for e in X}
    for mg, ids in BY_GROUP.items():
        for i in ids.split():
            assert "mg" not in byid[i], "doppelt zugeordnet: " + i
            byid[i]["mg"] = mg
    for i, (muscle, help, equip) in INFO.items():
        byid[i].update(muscle=muscle, help=help, equip=equip)
    for i, name in NAMES.items():
        byid[i]["name"] = name
    for e in NEW:
        assert e["id"] not in byid, "doppelt: " + e["id"]
        X.append(e); byid[e["id"]] = e
    known = {k for g in GROUPS for k, _ in g["subs"]}
    bad = [e["id"] for e in X if e.get("mg") not in known or not e.get("muscle") or not e.get("equip")]
    assert not bad, f"Muskelgruppe/Angaben fehlen: {bad}"
