# Übungsbibliothek der App. cats = Kategorien für die Zufallsauswahl, eq = gym | hotel | beide
X = []
def x(id, name, cats, fig, tips, eq="gym", scheme=None):
    X.append(dict(id=id, name=name, cats=cats, fig=fig, tips=tips, eq=eq, scheme=scheme))

# ---- Brust ----
x("bank_lh","Bankdrücken Langhantel",["brust"],"bank_lh",["Schulterblätter zusammen und nach unten ziehen, Füße fest am Boden.","Stange kontrolliert zur unteren Brust senken, Ellbogen etwa 45° vom Körper.","Gesäß bleibt auf der Bank, Stange gerade nach oben drücken."])
x("bank_kh","Bankdrücken Kurzhantel flach",["brust"],"bank_kh",["Hanteln seitlich der Brust absenken, bis du eine Dehnung spürst.","Freiere Bewegung, schont die Schultern.","Oben Hanteln leicht zueinander führen."])
x("schraeg_kh","Schrägbankdrücken Kurzhantel",["brust","brust2"],"schraegbank",["Bank auf 30–45° stellen.","Hanteln seitlich der oberen Brust absenken.","Oben nicht zusammenschlagen, Spannung halten."])
x("schraeg_lh","Schrägbankdrücken Langhantel",["brust","brust2"],"schraegbank",["Bank auf 30°, Stange zur oberen Brust senken.","Schulterblätter bleiben zusammen.","Ellbogen etwa 45° vom Körper."])
x("brustpresse","Brustpresse an der Maschine",["brust","brust2"],"brustpresse",["Sitz so einstellen, dass die Griffe auf Brusthöhe sind.","Rücken fest an der Lehne, Griffe nach vorn drücken.","Langsam zurück, bis du die Dehnung in der Brust spürst."])
x("dips","Dips am Barren",["brust","brust2","trizeps"],"dips",["Oberkörper leicht nach vorn geneigt, Schultern weg von den Ohren.","Absenken, bis die Oberarme etwa waagrecht sind.","Zu schwer: Dip-Maschine oder Gummiband zur Unterstützung."])
x("fly_kabel","Cable Fly (Kabelzug über Kreuz)",["brust2"],"fly",["Kabel auf Schulterhöhe, ein Schritt nach vorn.","Arme leicht gebeugt in einem Bogen vor der Brust zusammenführen.","Langsam öffnen, bis du die Dehnung in der Brust spürst."])
x("butterfly","Butterfly an der Maschine",["brust2"],"fly",["Griffe auf Brusthöhe, Rücken an der Lehne.","Arme leicht gebeugt vor der Brust zusammenführen, 1 s halten.","Kontrolliert öffnen, nicht nach hinten reißen lassen."])
x("liegestuetz","Liegestütze (an Griffen)",["brust","brust2"],"liegestuetz",["Hände oder Griffe schulterbreit, Körper bildet eine Linie.","Brust bis knapp über den Boden senken.","Schwerer: Füße erhöht oder Band über den Rücken."],eq="beide",scheme="3 × 8–15")
# ---- Schulter ----
x("schulter_kh","Schulterdrücken Kurzhantel sitzend",["schulter"],"schulterdruecken",["Rücken an der Lehne, Bauch angespannt, kein Hohlkreuz.","Hanteln starten auf Schulterhöhe, Handflächen nach vorn.","Über den Kopf drücken, oben nicht ganz durchstrecken."])
x("schulter_lh","Überkopfdrücken Langhantel stehend",["schulter"],"ueberkopfdruecken",["Stange vorn auf den Schultern, Griff etwas breiter als schulterbreit.","Po und Bauch fest, Kopf kurz nach hinten, Stange gerade nach oben.","Oben Kopf durch die Arme schieben."])
x("arnold","Arnold Press",["schulter"],"schulterdruecken",["Start mit Handflächen zum Gesicht vor der Brust.","Beim Hochdrücken die Hände nach außen drehen.","Unten wieder eindrehen, langsam."])
x("schulter_maschine","Schulterpresse an der Maschine",["schulter"],"schulterdruecken",["Sitz so, dass die Griffe auf Schulterhöhe starten.","Gerade nach oben drücken, Rücken an der Lehne.","Langsam ablassen."])
x("seitheben","Seitheben Kurzhantel",["seite"],"seitheben",["Leichtes Gewicht, Ellbogen minimal gebeugt.","Arme seitlich bis Schulterhöhe heben, nicht höher.","Ohne Schwung, langsam absenken (2–3 s)."])
x("seitheben_kabel","Seitheben am Kabel einarmig",["seite"],"seitheben",["Seitlich zum Kabelzug, Griff unten auf der anderen Seite.","Arm seitlich bis Schulterhöhe heben.","Konstante Spannung, langsam zurück."])
x("facepull","Face Pulls",["hinten"],"facepull",["Seil am Kabelzug auf Gesichtshöhe.","Zum Gesicht ziehen, Ellbogen hoch und weit nach außen.","Am Ende die Hände nach hinten drehen."])
x("reverse_fly","Reverse Fly auf der Schrägbank",["hinten"],"rudern_brust",["Brust auf der Schrägbank, leichte Kurzhanteln.","Arme seitlich nach außen heben, Ellbogen leicht gebeugt.","Schulterblätter zusammen, langsam ablassen."])
x("pike","Pike-Liegestütze",["schulter"],"pike",["Hüfte hoch, Körper bildet ein umgedrehtes V.","Kopf zwischen den Händen Richtung Boden senken.","Schwerer: Füße auf Bett oder Stuhl."],eq="hotel",scheme="3 × 6–10")
x("band_schulter","Schulterdrücken mit Band",["schulter"],"band_schulterdruecken",["Auf das Band stellen, Griffe auf Schulterhöhe.","Gerade nach oben drücken.","Schwerer: Band kürzer greifen."],eq="hotel")
x("band_seitheben","Seitheben mit Band",["seite"],"band_seitheben",["Auf das Band stellen, Griffe seitlich.","Arme bis Schulterhöhe heben.","Schwerer: Band kürzer greifen."],eq="hotel")
x("band_facepull","Face Pulls mit Band",["hinten"],"facepull",["Band in der Tür auf Gesichtshöhe befestigen.","Zum Gesicht ziehen, Ellbogen hoch und außen.","1 s halten."],eq="hotel")
# ---- Trizeps ----
x("trizeps_kabel","Trizepsdrücken am Kabel",["trizeps"],"trizeps_kabel",["Seil oder Stange am oberen Kabelzug, Oberkörper leicht nach vorn.","Ellbogen bleiben eng am Körper.","Unten Arme ganz strecken, kurz halten."])
x("ueberkopf_trizeps","Überkopf-Trizepsstrecken am Kabel",["trizeps"],"ueberkopf_trizeps",["Rücken zum Kabelzug, Schrittstellung.","Oberarme neben dem Kopf fixieren.","Nach vorn oben strecken, bis die Arme gerade sind."])
x("skullcrusher","French Press (SZ-Stange liegend)",["trizeps"],"skullcrusher",["Oberarme senkrecht halten, nur die Unterarme bewegen.","Stange Richtung Stirn oder knapp hinter den Kopf senken.","Ellbogen zeigen nach oben, nicht nach außen."])
x("stuhldips","Dips am Stuhl",["trizeps"],"stuhldips",["Hände auf der Stuhlkante, Ellbogen zeigen nach hinten.","Bis etwa 90° im Ellbogen absenken.","Schwerer: Beine gestreckt."],eq="hotel")
x("diamond","Diamant-Liegestütze",["trizeps"],"liegestuetz",["Hände unter der Brust, Daumen und Zeigefinger bilden eine Raute.","Ellbogen eng am Körper nach hinten führen.","Zu schwer: auf den Knien."],eq="beide",scheme="3 × 8–15")
# ---- Rücken ----
x("klimmzug","Klimmzüge (ggf. assistiert)",["vertikal"],"klimmzug",["Griff etwas breiter als schulterbreit, aus dem ganzen Hang starten.","Brust zur Stange ziehen, bis das Kinn darüber ist.","Zu schwer: Gummiband oder Klimmzug-Maschine."])
x("latzug_eng","Latzug enger Griff",["vertikal"],"latzug",["Oberschenkel unter dem Polster fixieren.","Griff zur oberen Brust ziehen, Ellbogen nach unten.","Oben Arme lang machen, Schultern nicht hochziehen."])
x("latzug_breit","Latzug breiter Griff",["vertikal"],"latzug",["Griff deutlich breiter als schulterbreit.","Stange zur oberen Brust, Brust raus.","Kontrolliert nach oben lassen."])
x("pullover_kh","Kurzhantel-Pullover",["vertikal"],"pullover",["Quer oder längs auf der Bank, Hantel mit beiden Händen.","Arme leicht gebeugt hinter den Kopf senken.","Über die Brust zurückziehen, Lat anspannen."])
x("rudern_brust","Brustgestütztes Rudern Kurzhantel",["horizontal"],"rudern_brust",["Bank auf 30–45°, Brust liegt auf dem Polster.","Ellbogen nah am Körper nach hinten oben ziehen.","Schulterblätter oben zusammendrücken."])
x("kabelrudern","Kabelrudern enger Griff",["horizontal"],"kabelrudern",["Knie leicht gebeugt, Rücken aufrecht.","Griff zum Bauchnabel ziehen, Brust raus.","Arme vorne strecken, ohne den Rücken rund zu machen."])
x("rudern_einarm","Einarmiges Kurzhantelrudern",["horizontal"],"rudern_einarm",["Ein Knie und eine Hand auf der Bank, Rücken gerade.","Hantel zur Hüfte ziehen, nicht zur Schulter.","Oberkörper dreht nicht mit."])
x("lh_rudern","Langhantelrudern vorgebeugt",["horizontal"],"lh_rudern",["Oberkörper etwa 45° vorgebeugt, Rücken gerade.","Stange zum Bauchnabel ziehen.","Kein Schwung aus dem Oberkörper."])
x("band_rudern","Rudern mit Band",["horizontal"],"band_rudern",["Sitzend mit Band um die Füße oder stehend mit Band in der Tür.","Ellbogen nah am Körper nach hinten ziehen.","Schulterblätter zusammen, 1 s halten."],eq="hotel")
x("band_latzug","Latzug mit Band, kniend",["vertikal"],"band_latzug",["Band oben in der Tür befestigen, davor knien.","Griffe zur oberen Brust ziehen, Ellbogen nach unten.","Langsam wieder nach oben lassen."],eq="hotel")
# ---- Bizeps ----
x("curl","Bizepscurls Kurzhantel",["bizeps"],"curl",["Ellbogen bleiben seitlich am Körper.","Ohne Schwung zur Schulter beugen, Handflächen nach oben.","Langsam ablassen, unten Arme ganz strecken."])
x("hammercurl","Hammercurls",["bizeps"],"curl",["Wie Bizepscurls, aber die Daumen zeigen nach oben.","Trainiert zusätzlich Unterarm.","Abwechselnd oder beidseitig."])
x("kabelcurl","Bizepscurls am Kabel",["bizeps"],"kabelcurl",["Stange oder Seil am unteren Kabelzug.","Ellbogen fest am Körper.","Oben kurz anspannen."])
x("sz_curl","SZ-Stangen-Curls",["bizeps"],"curl",["Griff schulterbreit an der SZ-Stange.","Ellbogen bleiben ruhig.","Langsam ablassen (2–3 s)."])
x("band_curl","Band-Curls",["bizeps"],"band_curl",["Auf das Band stellen, Ellbogen am Körper.","Hände zur Schulter beugen.","Langsam ablassen."],eq="hotel")
# ---- Beine ----
x("kniebeuge","Kniebeuge Langhantel",["knie"],"kniebeuge",["Stange auf dem oberen Rücken, Füße schulterbreit.","Hüfte nach hinten unten, Knie zeigen Richtung Zehen.","Mindestens bis Oberschenkel parallel, Rücken gerade."])
x("goblet","Goblet Squat",["knie"],"goblet",["Kurzhantel senkrecht vor der Brust halten.","Tief absetzen, Ellbogen zwischen die Knie.","Oberkörper aufrecht, über die Fersen hochdrücken."])
x("beinpresse","Beinpresse",["knie"],"beinpresse",["Füße schulterbreit mittig auf der Platte.","Absenken, bis die Knie etwa 90° gebeugt sind.","Oben die Knie nicht ganz durchdrücken."])
x("rdl","Rumänisches Kreuzheben",["huefte"],"rdl",["Knie leicht gebeugt, Stange nah an den Beinen.","Hüfte nach hinten schieben bis zur Dehnung hinten im Oberschenkel.","Rücken gerade, über das Gesäß aufrichten."])
x("kreuzheben","Kreuzheben",["huefte","rueckenunten"],"kreuzheben",["Stange über der Fußmitte, Rücken gerade, Brust raus.","Mit den Beinen vom Boden drücken, Stange nah am Körper.","Oben Hüfte strecken, nicht nach hinten lehnen."])
x("hipthrust","Hip Thrust",["huefte"],"hipthrust",["Oberer Rücken an der Bankkante, Stange mit Polster auf der Hüfte.","Hüfte hochdrücken, bis Oberkörper und Oberschenkel eine Linie bilden.","Oben Po fest anspannen."])
x("bss_kh","Bulgarian Split Squat Kurzhantel",["einbeinig"],"bss_kh",["Hinterer Fuß auf der Bank, vorderer Fuß ein großer Schritt davor.","Senkrecht nach unten, bis das hintere Knie fast den Boden berührt.","Über die vordere Ferse hochdrücken."],scheme="3 × 8–10 je Seite")
x("ausfallschritt","Ausfallschritte Kurzhantel",["einbeinig"],"ausfallschritt",["Großer Schritt nach vorn oder im Gehen.","Hinteres Knie Richtung Boden, Oberkörper aufrecht.","Über die vordere Ferse zurückdrücken."],scheme="3 × 10 je Seite")
x("beinbeuger","Beinbeuger sitzend",["beiniso"],"beinbeuger",["Knie auf Höhe der Drehachse, Polster über den Knöcheln.","Fersen kräftig unter den Sitz ziehen, kurz halten.","Langsam zurück (2–3 s)."])
x("beinstrecker","Beinstrecker",["beiniso"],"beinstrecker",["Knie auf Höhe der Drehachse, Polster vorn am Schienbein.","Beine strecken, oben 1 s halten.","Langsam zurück."])
x("wadenheben","Wadenheben stehend",["waden"],"wadenheben",["Fußballen auf einer Stufe, Fersen hängen frei.","Ganz nach unten in die Dehnung, dann so hoch wie möglich.","Oben 1 s halten, ohne zu federn."])
x("wadenheben_einbein","Wadenheben einbeinig",["waden"],"wadenheben",["Auf einer Stufe, mit einer Hand festhalten.","Volle Bewegung, oben 1 s halten.","Schwerer: Kurzhantel in der freien Hand."],eq="beide",scheme="3 × 12–15 je Seite")
x("bss_kg","Bulgarian Split Squat (Bett oder Stuhl)",["einbeinig"],"bss_kg",["Langsam absenken (3 s), unten kurz halten.","Oberkörper aufrecht, vorderes Knie über dem Fuß.","Schwerer: Rucksack mit Gewicht."],eq="hotel",scheme="3 × 12–15 je Seite")
x("ausfallschritt_kg","Ausfallschritte ohne Gewicht",["einbeinig","knie"],"ausfallschritt_kg",["Abwechselnd große Schritte nach vorn.","Hinteres Knie fast bis zum Boden.","Schwerer: langsam oder mit Rucksack."],eq="hotel",scheme="3 × 12 je Seite")
x("kniebeuge_kg","Kniebeuge mit Körpergewicht",["knie"],"kniebeuge_kg",["Füße schulterbreit, Arme nach vorn.","Tief absetzen, Fersen bleiben am Boden.","Schwerer: 3 s runter, unten 2 s halten."],eq="hotel",scheme="3 × 15–20")
x("huefte_einbein","Einbeinige Hüftbrücke",["huefte"],"huefte_einbein",["Rücken am Boden, ein Fuß aufgestellt, das andere Bein gestreckt.","Hüfte hochdrücken, oben 2 s halten.","Schwerer: Schultern auf der Bettkante."],eq="hotel",scheme="3 × 12–15 je Seite")
x("huefte_bruecke","Hüftbrücke beidbeinig, langsam",["huefte"],"glutebridge",["Rücken am Boden, beide Füße aufgestellt.","Hüfte hochdrücken, oben 3 s halten.","Schwerer: Rucksack auf die Hüfte."],eq="hotel",scheme="3 × 15–20")
x("rdl_einbein","Rumänisches Kreuzheben einbeinig",["huefte"],"einbein_kh",["Auf einem Bein stehen, Knie leicht gebeugt.","Oberkörper nach vorn, freies Bein nach hinten strecken.","Hüfte bleibt gerade. Schwerer: Rucksack in der Hand."],eq="hotel",scheme="3 × 10 je Seite")
x("liegestuetz_erhoeht","Liegestütze mit erhöhten Füßen",["brust"],"liegestuetz",["Füße auf Bett oder Stuhl, Hände auf den Griffen.","Körper bleibt eine Linie.","Betont die obere Brust."],eq="hotel",scheme="3 × 6–12")
x("band_rudern_einarm","Einarmiges Rudern mit Band",["horizontal"],"band_rudern",["Band in der Tür auf Bauchhöhe befestigen.","Ellbogen nah am Körper nach hinten ziehen.","Oberkörper bleibt ruhig."],eq="hotel",scheme="3 × 12 je Seite")
x("band_pulldown","Straight-Arm Pulldown mit Band",["vertikal"],"band_latzug",["Band oben in der Tür, Arme gestreckt.","Hände in einem Bogen zu den Oberschenkeln ziehen.","Lat anspannen, langsam zurück."],eq="hotel")
# ---- Bauch ----
x("cable_crunch","Cable Crunch kniend",["bauch"],"cable_crunch",["Vor dem Kabelzug knien, Seil seitlich am Kopf.","Brustkorb Richtung Becken einrollen.","Kraft kommt aus dem Bauch, nicht aus den Armen."],scheme="3 × 10–15")
x("beinheben","Hängendes Knie- oder Beinheben",["bauch"],"beinheben",["An der Stange hängen, Schultern aktiv.","Knie über Hüfthöhe ziehen, Becken einrollen.","Ohne Schwung absenken."],scheme="3 × 8–12")
x("pallof","Pallof Press am Kabel",["bauch"],"pallof",["Seitlich zum Kabelzug, Griff auf Brusthöhe.","Arme nach vorn drücken, 2 s halten.","Oberkörper dreht sich nicht zum Kabel."],scheme="3 × 10 je Seite")
x("abwheel","Ab Wheel",["bauch"],"abwheel",["Aus dem Knien nur so weit rollen, wie der Rücken gerade bleibt.","Bauch und Po fest, kein Hohlkreuz.","Langsam zurückrollen."],eq="beide",scheme="3 × 8–10")
x("plank","Plank",["bauch"],"plank",["Unterarme unter den Schultern, Körper eine Linie.","Bauch und Po fest anspannen.","Schwerer: Gewichtsscheibe auf dem Rücken."],eq="beide",scheme="3 × 40 s")
x("deadbug","Dead Bug",["bauch"],"deadbug",["Rücken bleibt flach am Boden.","Gegengleich Arm und Bein langsam strecken.","Dabei ausatmen."],eq="beide",scheme="3 × 10 je Seite")
x("crunch","Crunches",["bauch"],"crunch",["Füße aufgestellt, Hände an den Schläfen.","Schultern einrollen, unterer Rücken bleibt am Boden.","Langsam ablassen."],eq="beide",scheme="3 × 15–20")

# Pläne: Slots in Reihenfolge. cats = erlaubte Kategorien, scheme = Sätze × Wdh., keep = Hauptübung wechselt seltener
PLANS = [
 dict(id="push", name="Push", sub="Brust, Schulter, Trizeps", eq="gym", slots=[
   dict(cats=["brust"], scheme="4 × 6–8 · RIR 1–2", keep=True),
   dict(cats=["brust2"], scheme="3 × 8–10 · RIR 1–2"),
   dict(cats=["schulter"], scheme="3 × 8–10 · RIR 1–2"),
   dict(cats=["seite"], scheme="3 × 12–15 · RIR 0–1"),
   dict(cats=["trizeps"], scheme="3 × 10–12 · RIR 0–1"),
   dict(cats=["trizeps"], scheme="2 × 10–12 · RIR 0–1"),
   dict(cats=["bauch"], scheme="3 × 10–15")]),
 dict(id="pull", name="Pull", sub="Rücken, hintere Schulter, Bizeps", eq="gym", slots=[
   dict(cats=["vertikal"], scheme="4 × 6–10 · RIR 1–2", keep=True),
   dict(cats=["horizontal"], scheme="3 × 8–10 · RIR 1–2"),
   dict(cats=["horizontal","vertikal","rueckenunten","trapez"], scheme="3 × 10–12 · RIR 1"),
   dict(cats=["hinten"], scheme="3 × 12–15 · RIR 0–1"),
   dict(cats=["bizeps"], scheme="3 × 10–12 · RIR 0–1"),
   dict(cats=["bizeps"], scheme="2 × 10–12 · RIR 0–1"),
   dict(cats=["bauch"], scheme="3 × 10–15")]),
 dict(id="beine", name="Beine", sub="Oberschenkel, Po, Waden", eq="gym", slots=[
   dict(cats=["knie"], scheme="4 × 6–8 · RIR 2", keep=True),
   dict(cats=["huefte"], scheme="3 × 8–10 · RIR 2"),
   dict(cats=["einbeinig","knie"], scheme="3 × 10–12 · RIR 1–2"),
   dict(cats=["beiniso"], scheme="3 × 10–12 · RIR 0–1"),
   dict(cats=["waden"], scheme="3 × 12–15 · RIR 0–1"),
   dict(cats=["bauch"], scheme="3 × 8–12")]),
 dict(id="gk", name="Ganzkörper", sub="Moderat, alle Übungen RIR 2–3", eq="gym", slots=[
   dict(cats=["einbeinig","knie"], scheme="3 × 8–10 · RIR 2–3"),
   dict(cats=["huefte"], scheme="3 × 8–12 · RIR 2–3"),
   dict(cats=["brust"], scheme="3 × 8–12 · RIR 2–3"),
   dict(cats=["vertikal"], scheme="3 × 8–12 · RIR 2–3"),
   dict(cats=["horizontal"], scheme="2 × 10–12 · RIR 2–3"),
   dict(cats=["seite","hinten"], scheme="2 × 15 · RIR 2"),
   dict(cats=["bizeps","trizeps"], scheme="2 × 12 · RIR 2"),
   dict(cats=["bauch"], scheme="3 × 8–10")]),
 dict(id="hotel", name="Hotel", sub="Körpergewicht, Griffe, Band", eq="hotel", slots=[
   dict(cats=["einbeinig","knie"], scheme="3 × 12–15 · RIR 1–2"),
   dict(cats=["huefte"], scheme="3 × 12–15 · RIR 1–2"),
   dict(cats=["brust"], scheme="3 × 8–15 · RIR 1–2"),
   dict(cats=["horizontal"], scheme="3 × 10–15 · RIR 1–2"),
   dict(cats=["vertikal"], scheme="3 × 10–15 · RIR 1–2"),
   dict(cats=["schulter","seite","hinten"], scheme="2 × 12–20 · RIR 1"),
   dict(cats=["bizeps","trizeps"], scheme="2 × 12–15 · RIR 1"),
   dict(cats=["bauch"], scheme="3 × 40 s")]),
]
