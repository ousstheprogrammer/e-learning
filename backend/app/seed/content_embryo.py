from .helpers import *

E = "Embryologie M116"

MODULE = {
    "id": "embryo",
    "title": "Embryologie et développement fœtal",
    "short": "Du zygote au fœtus : fécondation, organogenèse, annexes, surveillance",
    "color": "#8b5cf6",
    "icon": "Baby",
    "teacher": "M116 · SAFM1",
    "description": "Module M116 destiné aux étudiantes sages-femmes de 1re année : étapes du développement embryonnaire et fœtal, formation des organes, anomalies et surveillance de la grossesse.",
    "objectives": [
        "Décrire les étapes de la fécondation et de la nidation.",
        "Comprendre les processus de différenciation cellulaire.",
        "Identifier les phases du développement embryonnaire et fœtal.",
        "Comprendre la formation des principaux organes.",
        "Identifier les anomalies du développement.",
    ],
    "docs": [{"name": "Cours_Embryologie_Developpement_foetal_SAFM1.pdf", "corpus": "EMBRYO", "label": E}],
    "missing": [],
}

CHAPTERS = [
CH("emb-1", "Introduction à l'embryologie", f"{E} p.4-6",
   "Définition, importance en santé reproductive, périodes du développement et conversion SA/SD.",
   [
    S("Définition et importance", [
        "Science qui étudie la formation d'un être humain, de la rencontre ovocyte-spermatozoïde jusqu'à la naissance.",
        "Descriptive, expérimentale/moléculaire, tératologie (malformations et causes).",
        "Utile pour dater la grossesse, expliquer, prévenir (acide folique, vaccins, alcool, médicaments, infections), repérer les situations anormales, accompagner le dépistage.",
    ], f"{E} p.4", defs=[D("Embryologie", "Science qui étudie comment un être humain se forme, de la rencontre de deux cellules jusqu'à la naissance.", f"{E} p.4")]),
    S("Trois périodes du développement", [
        "Germinative (pré-embryonnaire) : semaines 1-2 — segmentation, blastocyste, nidation, disque à 2 feuillets.",
        "Embryonnaire : semaines 3-8 — gastrulation, organogenèse ; période la plus fragile.",
        "Fœtale : de la 9e semaine à la naissance — croissance et maturation.",
    ], f"{E} p.4"),
    S("SA ou SD ?", [
        "SA : semaines d'aménorrhée, comptées depuis le 1er jour des dernières règles (DDR) ; SD : semaines de développement, depuis la fécondation.",
        "SA = SD + 2 (retard de règles d'une semaine = 5 SA = 3 SD).",
        "Grossesse ≈ 40 SA (≈ 38 SD, 9 mois) ; terme : 37 SA à 41 SA + 6 j ; DPA = DDR + 280 jours.",
        "Trimestres : 1er jusqu'à 13 SA + 6 j ; 2e de 14 à 27 SA + 6 j ; 3e à partir de 28 SA. Les SA sont « révolues ».",
    ], f"{E} p.4-5", table={"head": ["Terme", "Définition"], "rows": [
        ["Gamète", "Cellule reproductrice à 23 chromosomes"],
        ["Zygote", "Première cellule, 46 chromosomes"],
        ["Blastomère", "Cellule issue des premières divisions du zygote"],
        ["Embryon", "3e à 8e SD (≈ jusqu'à 10 SA)"],
        ["Fœtus", "À partir de la 9e SD (≈ 11 SA)"],
        ["Tératogène", "Agent capable de provoquer une malformation"]]},
      defs=[D("SA = SD + 2", "Les semaines d'aménorrhée dépassent de 2 les semaines de développement.", f"{E} p.5")]),
   ],
   [
    single("Une femme est à 7 SA : de combien de semaines de développement est l'embryon ?", ["5", "7", "9", "3"], "5", "SA = SD + 2.", f"{E} p.6 (corrigé p.32)", "easy", "course"),
    single("Une grossesse de 8 SA correspond à combien de semaines de développement ?", ["6", "8", "10", "4"], "6", "QCM 9 du cours (réponse a).", f"{E} p.31", "easy", "course"),
    single("Quelle est la date présumée d'accouchement (DPA) ?", ["DDR + 280 jours", "DDR + 180 jours", "Date de fécondation + 280 jours", "DDR + 9 jours"], "DDR + 280 jours", "40 SA.", f"{E} p.5", "medium"),
    multi("Trimestres : lesquelles sont exactes ?", ["1er jusqu'à 13 SA + 6 j", "2e de 14 à 27 SA + 6 j", "3e à partir de 28 SA", "1er jusqu'à 20 SA"], ["1er jusqu'à 13 SA + 6 j", "2e de 14 à 27 SA + 6 j", "3e à partir de 28 SA"], "", f"{E} p.5", "medium"),
    match("Associez la période à son intervalle.", [["Germinative", "Semaines 1-2"], ["Embryonnaire", "Semaines 3-8"], ["Fœtale", "À partir de la 9e semaine"]], "", f"{E} p.4", "easy"),
    openq("Pourquoi l'embryologie est-elle utile pour conseiller une femme qui désire une grossesse ?", "Elle permet de dater la grossesse, d'expliquer, de prévenir (acide folique, vaccins, éviter les tératogènes) et de repérer les anomalies.", "Corrigé du cours.", f"{E} p.6, p.32", "medium", "course"),
   ],
   [F("Relation SA / SD ?", "SA = SD + 2.", f"{E} p.5"), F("Trois périodes ?", "Germinative (S1-2), embryonnaire (S3-8), fœtale (dès S9).", f"{E} p.5"), F("DPA ?", "DDR + 280 jours (40 SA).", f"{E} p.5")]),

CH("emb-2", "Fécondation et nidation", f"{E} p.6-9",
   "Gamétogenèse, étapes de la fécondation, nidation et implications cliniques.",
   [
    S("Gamétogenèse", [
        "Cellules du corps : 46 chromosomes (diploïdes, 2n) ; gamètes : 23 (haploïdes, n) ; passage de 46 à 23 par la méiose.",
        "Mitose = « photocopie » (2 cellules identiques) ; méiose = tirage au sort et mélange.",
    ], f"{E} p.6-7", table={"head": ["", "Spermatogenèse", "Ovogenèse"], "rows": [
        ["Début", "À la puberté", "Pendant la vie fœtale"],
        ["Rythme", "Continue", "1 ovocyte mûr environ par cycle"],
        ["Gamètes produits", "4 spermatozoïdes par spermatocyte I", "1 ovule par ovocyte I (+ globules polaires)"],
        ["Durée", "≈ 74 jours", "Des années (blocage en prophase I)"],
        ["Nombre", "Des dizaines de millions par jour", "1-2 millions à la naissance ; ≈ 400 ovulés"]]}),
    S("La fécondation", [
        "Ovocyte II expulsé à l'ovulation (≈ J14), fécondable 12-24 h ; spermatozoïdes survivent 3-5 jours ; période fertile ≈ 6 jours.",
        "Lieu : ampoule de la trompe utérine.",
        "Étapes : capacitation → traversée de la corona radiata → réaction acrosomique → fusion des membranes → réaction corticale (blocage de la polyspermie) → pronucléi mâle/femelle et syngamie → zygote.",
        "Apport : rétablit 46 chromosomes, détermine le sexe (X : fille 46,XX ; Y : garçon 46,XY), déclenche les divisions.",
        "1re division à 24-30 h ; le zygote descend la trompe en 4-5 jours.",
    ], f"{E} p.7"),
    S("La nidation", [
        "Enfouissement du blastocyste dans l'endomètre ; fenêtre d'implantation vers les jours 20-24 du cycle (progestérone).",
        "J5-J6 : éclosion et apposition ; J6-J7 : adhésion et invasion par le trophoblaste ; J8-J9 : le syncytiotrophoblaste sécrète l'hCG ; J10-J12 : blastocyste enfoui ; J12-J14 : villosités et circulation maternelle.",
        "Caduque (décidue) : basale, capsulaire, pariétale.",
        "Clinique : hCG (test de grossesse, 8-10 jours après la fécondation) ; GEU (95 % dans la trompe) = urgence ; implantation basse → placenta prævia.",
    ], f"{E} p.8-9", defs=[D("Nidation", "Implantation du blastocyste dans l'endomètre.", f"{E} p.34")]),
   ],
   [
    single("La fécondation a normalement lieu dans :", ["La cavité utérine", "L'ampoule de la trompe", "L'ovaire", "Le col de l'utérus"], "L'ampoule de la trompe", "QCM 1.", f"{E} p.31", "easy", "course"),
    single("Un gamète humain contient :", ["46 chromosomes", "92 chromosomes", "23 chromosomes", "44 chromosomes"], "23 chromosomes", "QCM 2.", f"{E} p.31", "easy", "course"),
    single("À l'ovulation, l'ovocyte est bloqué en :", ["Prophase I", "Anaphase I", "Télophase II", "Métaphase II"], "Métaphase II", "QCM 3 : il ne termine sa 2e division de méiose que s'il est fécondé.", f"{E} p.31, p.32", "hard", "course"),
    single("La nidation débute vers :", ["J1", "J3", "J6–J7", "J14"], "J6–J7", "QCM 4.", f"{E} p.31", "medium", "course"),
    single("Quelle hormone est sécrétée par le syncytiotrophoblaste ?", ["FSH", "hCG", "LH", "Prolactine"], "hCG", "QCM 5.", f"{E} p.31", "easy", "course"),
    multi("Étapes qui limitent la polyspermie ou favorisent la fécondation :", ["Capacitation", "Réaction acrosomique", "Réaction corticale", "Gastrulation"], ["Capacitation", "Réaction acrosomique", "Réaction corticale"], "Corrigé : capacitation, réaction acrosomique, réaction corticale.", f"{E} p.32", "medium", "course"),
    tf("La grossesse extra-utérine survient dans 95 % des cas dans la trompe.", True, "Urgence : douleurs pelviennes unilatérales et saignements.", f"{E} p.8", "easy"),
    fill("Spermatozoïde Y + ovocyte → zygote 46,___.", ["XY"], "Le sexe est déterminé à la fécondation.", f"{E} p.7", "easy"),
   ],
   [F("Où a lieu la fécondation ?", "Dans l'ampoule de la trompe utérine.", f"{E} p.7"), F("Qui sécrète l'hCG ?", "Le syncytiotrophoblaste (J8-J9).", f"{E} p.8"), F("Durée de vie de l'ovocyte / du spermatozoïde ?", "Ovocyte 12-24 h ; spermatozoïde 3-5 jours.", f"{E} p.7")]),

CH("emb-3", "Segmentation et gastrulation", f"{E} p.10-12",
   "Segmentation, blastocyste, 2e semaine et gastrulation avec dérivés des feuillets.",
   [
    S("Segmentation et blastocyste", [
        "Divisions rapides sans croissance : 2 cellules (≈ J1,5), 4 (≈ J2), 8 avec compaction (≈ J3), morula (≈ J3-J4), blastocyste (≈ J5).",
        "Blastocyste : blastocèle ; bouton embryonnaire (embryoblaste → embryon) ; trophoblaste (→ placenta et membranes) ; éclosion de la zone pellucide.",
        "Jumeaux monozygotes : séparation précoce d'un même groupe de cellules.",
    ], f"{E} p.10"),
    S("2e semaine : « la semaine des deux »", [
        "2 feuillets (épiblaste, hypoblaste), 2 cavités (amniotique, vésicule vitelline), 2 trophoblastes (cytotrophoblaste, syncytiotrophoblaste).",
    ], f"{E} p.10"),
    S("Gastrulation (3e semaine, vers J15)", [
        "Disque à 2 feuillets → 3 feuillets ; fixe les axes du corps.",
        "Ligne primitive + nœud de Hensen ; les cellules de l'épiblaste s'enfoncent : endoderme, puis mésoderme ; le reste = ectoderme.",
        "Chorde dorsale : induit le système nerveux.",
    ], f"{E} p.11", defs=[D("Gastrulation", "Passage du disque à 2 feuillets au disque à 3 feuillets (3e semaine).", f"{E} p.34")]),
    S("Dérivés des feuillets", [
        "Ectoderme : système nerveux, épiderme, poils, ongles, glandes sudoripares/mammaires, émail, cristallin, oreille interne, crêtes neurales.",
        "Mésoderme : muscles, os et cartilages, derme, cœur, vaisseaux, sang, reins, gonades, cortex surrénalien, rate.",
        "Endoderme : revêtement du tube digestif et des voies respiratoires, foie, pancréas, vessie (revêtement), thyroïde, parathyroïdes, thymus.",
    ], f"{E} p.12", note="Mémo du cours : Ecto = extérieur + cerveau ; Méso = milieu ; Endo = intérieur."),
   ],
   [
    single("La gastrulation se déroule pendant la :", ["1re semaine", "2e semaine", "3e semaine", "8e semaine"], "3e semaine", "QCM 6.", f"{E} p.31", "easy", "course"),
    single("Quel organe dérive de l'ectoderme ?", ["Le foie", "Le système nerveux", "Les reins", "Le cœur"], "Le système nerveux", "QCM 7.", f"{E} p.31", "easy", "course"),
    match("Associez organe et feuillet.", [["Foie", "Endoderme"], ["Cœur", "Mésoderme"], ["Peau (épiderme)", "Ectoderme"]], "Corrigé du cours.", f"{E} p.12, p.32", "medium", "course"),
    single("Que devient le trophoblaste ?", ["L'embryon", "Le placenta et les membranes", "Le cordon seulement", "La chorde"], "Le placenta et les membranes", "Le bouton embryonnaire donne l'embryon.", f"{E} p.10, p.32", "easy", "course"),
    single("Stade du blastocyste :", ["≈ J5", "≈ J1,5", "≈ J14", "≈ J22"], "≈ J5", "", f"{E} p.10", "medium"),
    fill("La structure qui apparaît à la surface de l'épiblaste lors de la gastrulation est la ligne ___.", ["primitive"], "Terminée par le nœud de Hensen.", f"{E} p.11", "medium"),
    tf("La 2e semaine est caractérisée par un disque embryonnaire à 3 feuillets.", False, "2 feuillets à la 2e semaine ; 3 feuillets à la 3e.", f"{E} p.10-11", "easy"),
   ],
   [F("Que fait la gastrulation ?", "Transforme le disque à 2 feuillets en 3 feuillets (ecto-, méso-, endoderme) et fixe les axes du corps.", f"{E} p.11"), F("Que devient le bouton embryonnaire ?", "L'embryon.", f"{E} p.10")]),

CH("emb-4", "Organogenèse", f"{E} p.13-16",
   "Différenciation, mécanismes, neurulation, cœur et autres systèmes, calendrier.",
   [
    S("Principes généraux", [
        "Période embryonnaire : 3e à 8e SD (5 à 10 SA) ; embryon ≈ 3 cm à la fin.",
        "Neurulation, formation des somites, plicature.",
        "Différenciation : activation/extinction de gènes ; potentialités : totipotente, pluripotente, multipotente, différenciée.",
    ], f"{E} p.13"),
    S("Les 5 mécanismes", [
        "Prolifération, migration, différenciation, induction (la chorde induit la plaque neurale), apoptose (séparation des doigts).",
        "Gènes Hox : axe tête-queue ; morphogènes.",
    ], f"{E} p.14"),
    S("Neurulation", [
        "Plaque neurale (vers J18) → gouttière → tube neural ; neuropores antérieur (≈ J25) et postérieur (≈ J27-28).",
        "Crêtes neurales ; somites en paires à partir de J20 (42-44 paires en fin de semaine 5).",
        "Échec de fermeture : spina bifida (postérieur) ou anencéphalie (antérieur) ; prévention : acide folique (B9) avant la conception et au 1er trimestre (0,4 mg/j en général).",
    ], f"{E} p.14"),
    S("Cœur et autres systèmes", [
        "Cœur : premier organe fonctionnel ; bat vers J22-J23 (≈ 5 SA) ; 4 cavités entre les semaines 4 et 7 ; visible à l'écho vers 6 SA ; cardiopathies ≈ 8/1000.",
        "Digestif : hernie physiologique (6e-10e SD) ; omphalocèle si persistance.",
        "Respiratoire : bourgeon dès 4e SD ; surfactant dès ≈ 24-26 SA.",
        "Urinaire : métanéphros dès 5e SD ; premières urines vers 9-10 SD.",
        "Génital : gène SRY → testicules (testostérone, AMH).",
        "Membres : bourgeons 4e SD, doigts séparés 7e-8e (apoptose) ; Face : lèvre 7e SD, palais 6e-12e SD.",
    ], f"{E} p.15", table={"head": ["SD", "SA", "Événements"], "rows": [
        ["3", "5", "Gastrulation ; début neurulation ; tube cardiaque ; premiers somites"],
        ["4", "6", "Fermeture des neuropores ; cœur qui bat ; bourgeons des membres"],
        ["5", "7", "Cerveau à 5 vésicules ; début des reins définitifs"],
        ["6", "8", "Palettes des mains ; face et palais ; hernie physiologique"],
        ["7", "9", "Doigts séparés ; fin du cloisonnement du cœur"],
        ["8", "10", "Aspect humain ; ≈ 3 cm : fin de la période embryonnaire"]]}),
    S("Période de vulnérabilité", ["Période la plus sensible : 5-10 SA, souvent avant la 1re consultation.", "Jusqu'à 4 SA : loi du « tout ou rien »."], f"{E} p.16"),
   ],
   [
    single("Quelle vitamine prévient les anomalies de fermeture du tube neural ?", ["Vitamine B9 (acide folique)", "Vitamine C", "Vitamine D", "Vitamine K"], "Vitamine B9 (acide folique)", "QCM 8.", f"{E} p.31", "easy", "course"),
    single("La période de plus grande sensibilité aux tératogènes (en SD) est :", ["1 à 2", "3 à 8", "12 à 20", "30 à 38"], "3 à 8", "QCM 10.", f"{E} p.31", "medium", "course"),
    single("Quel mécanisme explique la séparation des doigts ?", ["Induction", "Migration", "Apoptose", "Prolifération"], "Apoptose", "Mort cellulaire programmée.", f"{E} p.14, p.32", "medium", "course"),
    single("Le cœur commence à battre vers :", ["J10", "J22–J23", "J40", "J60"], "J22–J23", "≈ 5 SA.", f"{E} p.15", "medium"),
    match("Associez le potentiel cellulaire à l'exemple.", [["Totipotente", "Zygote, blastomères 2-4 cellules"], ["Pluripotente", "Cellules du bouton embryonnaire"], ["Multipotente", "Cellules souches du sang"], ["Différenciée", "Neurone"]], "", f"{E} p.13", "hard"),
    single("Le neuropore postérieur se ferme vers :", ["J10", "J18", "J25", "J27–J28"], "J27–J28", "L'antérieur vers J25.", f"{E} p.14", "hard"),
    openq("Pourquoi une femme peut-elle exposer son embryon à un risque avant de savoir qu'elle est enceinte ?", "Parce que la période la plus sensible se situe entre 5 et 10 SA, souvent avant la découverte de la grossesse.", "Corrigé du cours.", f"{E} p.16, p.32", "medium", "course"),
   ],
   [F("Les 5 mécanismes de l'organogenèse ?", "Prolifération, migration, différenciation, induction, apoptose.", f"{E} p.14"), F("Prévention des anomalies du tube neural ?", "Acide folique (B9) avant la conception et pendant le 1er trimestre.", f"{E} p.14"), F("Spina bifida / anencéphalie ?", "Défaut de fermeture du neuropore postérieur / antérieur.", f"{E} p.14")]),

CH("emb-5", "Développement fœtal", f"{E} p.17-20",
   "Croissance, modifications morphologiques, maturation des fonctions, circulation fœtale.",
   [
    S("Croissance du fœtus", ["À partir de la 9e SD (≈ 11 SA) : croissance et maturation ; hyperplasie, puis hypertrophie et dépôt de graisses au 3e trimestre.", "Poids multiplié par plus de 200 entre 12 SA et le terme."], f"{E} p.17,20", table={"head": ["Âge", "Taille/poids", "Repères"], "rows": [
        ["11-14 SA", "LCC 4-8 cm ; 14-45 g", "Visage reconnaissable ; déglutition"],
        ["15-20 SA", "11-25 cm ; 100-300 g", "Lanugo ; ossification ; mouvements perçus vers 18-20 SA"],
        ["21-28 SA", "25-37 cm ; 400-1000 g", "Vernix ; surfactant ; viabilité possible vers 24 SA"],
        ["29-36 SA", "37-47 cm ; 1100-2600 g", "Dépôt de graisse ; maturation pulmonaire"],
        ["37-41 SA", "≈ 50 cm ; 3000-3600 g", "Fœtus à terme"]]}),
    S("Maturation des fonctions", ["Poumons remplis de liquide ; surfactant dès 24-26 SA ; maturité pulmonaire vers 34-36 SA.", "Reins : urine dès ≈ 12 SA ; 2e moitié de grossesse : urine = principale source de liquide amniotique.", "HbF capte mieux l'O₂ ; IgG maternelles traversent surtout au 3e trimestre."], f"{E} p.18"),
    S("Circulation fœtale", ["3 shunts : canal d'Arantius (ductus venosus), foramen ovale (OD→OG), canal artériel (tronc pulmonaire→aorte ; ≈ 90 % du sang du VD).", "Naissance : poumons déployés, clampage du cordon, fermeture du foramen ovale (pression OG), canal artériel en heures-jours."], f"{E} p.18-19"),
    S("Seuils", ["Prématurité : avant 37 SA (extrême < 28 ; très grande 28-<32 ; modérée à tardive 32-<37). Terme : 37 SA à 41 SA + 6 j. Post-terme : ≥ 42 SA.", "Corticothérapie anténatale : maturation pulmonaire (prescrite par le médecin)."], f"{E} p.19"),
   ],
   [
    single("Le canal artériel relie :", ["L'oreillette droite et l'oreillette gauche", "Le tronc pulmonaire et l'aorte", "La veine ombilicale et la veine cave inférieure", "L'aorte et les artères ombilicales"], "Le tronc pulmonaire et l'aorte", "QCM 11.", f"{E} p.31", "medium", "course"),
    single("Au 3e trimestre, la principale source du liquide amniotique est :", ["L'urine fœtale", "Le sang maternel", "Les sécrétions du placenta", "La salive fœtale"], "L'urine fœtale", "QCM 14.", f"{E} p.31", "medium", "course"),
    multi("Shunts de la circulation fœtale :", ["Canal d'Arantius", "Foramen ovale", "Canal artériel", "Canal thoracique"], ["Canal d'Arantius", "Foramen ovale", "Canal artériel"], "", f"{E} p.18", "medium"),
    single("Naissance à terme :", ["Avant 37 SA", "37 SA à 41 SA + 6 j", "À partir de 42 SA", "28 à 32 SA"], "37 SA à 41 SA + 6 j", "", f"{E} p.19", "easy"),
    openq("Pourquoi le sang du ventricule droit passe-t-il en grande partie dans le canal artériel ?", "Les poumons ne fonctionnent pas : la résistance pulmonaire est élevée, le sang passe par le canal artériel vers l'aorte puis le placenta.", "Corrigé du cours.", f"{E} p.20, p.32", "hard", "course"),
   ],
   [F("Les 3 shunts fœtaux ?", "Canal d'Arantius, foramen ovale, canal artériel.", f"{E} p.18"), F("Prématurité ?", "Naissance avant 37 SA révolues.", f"{E} p.19")]),

CH("emb-6", "Annexes embryonnaires", f"{E} p.21-23",
   "Placenta, cordon, membranes, liquide amniotique, vésicule vitelline et grossesses gémellaires.",
   [
    S("Placenta", ["Villosités primaires, secondaires, tertiaires (J21) ; partie fœtale : chorion frondosum ; partie maternelle : décidue basale ; circulation intervilleuse établie vers 10-12 SA.", "À terme : 15-20 cm, 2-3 cm, ≈ 500 g ; 15-20 cotylédons.", "Sang maternel et fœtal ne se mélangent pas (barrière placentaire).", "Fonctions : respiratoire, nutritive, excrétrice, endocrine (hCG, progestérone, œstrogènes, hPL ; relais du corps jaune vers 8-12 SA), immunitaire.", "Barrière imparfaite : alcool, nicotine, médicaments, certains virus (rubéole, CMV, Zika, VIH) et bactéries (syphilis, listeria) traversent."], f"{E} p.21-22"),
    S("Cordon et membranes", ["Cordon : 50-60 cm ; 2 artères (sang pauvre en O₂) + 1 veine (sang oxygéné) ; gelée de Wharton.", "Membranes : amnios (interne) et chorion (externe), fusion vers 14-16 SA."], f"{E} p.22"),
    S("Liquide amniotique", ["Filtrat maternel puis, dès ≈ 16-20 SA, surtout urine fœtale ; réabsorbé par déglutition.", "Volume max ≈ 800-1000 mL vers 34-36 SA.", "Oligoamnios (poche < 2 cm ou IA ≤ 5) ; hydramnios (poche > 8 cm ou IA > 24-25)."], f"{E} p.22-23"),
    S("Grossesses gémellaires", ["Dizygotes : 2 placentas, 2 poches (bichoriale-biamniotique).", "Monozygotes : division avant J4 → bichoriale-biamniotique ; J4-J8 → monochoriale-biamniotique (la plus fréquente) ; J8-J13 → monochoriale-monoamniotique ; après J13 → conjoints.", "Chorionicité : à l'échographie du 1er trimestre."], f"{E} p.23"),
   ],
   [
    single("Un cordon ombilical normal contient :", ["1 artère et 2 veines", "2 artères et 1 veine", "2 artères et 2 veines", "1 artère et 1 veine"], "2 artères et 1 veine", "QCM 12.", f"{E} p.31", "easy", "course"),
    single("Des jumeaux monozygotes séparés entre J4 et J8 forment une grossesse :", ["Bichoriale-biamniotique", "Monochoriale-biamniotique", "Monochoriale-monoamniotique", "Avec jumeaux conjoints"], "Monochoriale-biamniotique", "QCM 13.", f"{E} p.31", "hard", "course"),
    openq("Quelles sont les deux parties du placenta ?", "Fœtale : chorion frondosum ; maternelle : décidue basale.", "Corrigé du cours.", f"{E} p.23, p.32", "medium", "course"),
    openq("Pourquoi une atrésie de l'œsophage provoque-t-elle un hydramnios ?", "Le fœtus ne peut pas avaler le liquide amniotique, qui s'accumule.", "Corrigé du cours.", f"{E} p.23, p.32", "hard", "course"),
    tf("Le sang maternel et le sang fœtal se mélangent dans le placenta.", False, "Ils sont séparés par la barrière placentaire.", f"{E} p.22", "easy"),
    single("Hormone qui permet de maintenir le corps jaune :", ["hCG", "hPL", "Insuline", "Œstrogènes seuls"], "hCG", "Le placenta prend le relais vers 8-12 SA.", f"{E} p.8, p.22", "medium"),
   ],
   [F("Contenu du cordon ?", "2 artères (sang désoxygéné) + 1 veine (sang oxygéné) dans la gelée de Wharton.", f"{E} p.22"), F("Oligoamnios ?", "Peu de liquide : poche verticale < 2 cm ou IA ≤ 5 cm.", f"{E} p.23")]),

CH("emb-7", "Anomalies du développement", f"{E} p.24-27",
   "Malformations, causes, tératogènes, anomalies chromosomiques et diagnostic prénatal.",
   [
    S("Malformations congénitales", ["Malformations majeures : environ 2-3 % des naissances.", "Types : malformation, disruption, déformation, dysplasie.", "Causes : chromosomiques/génétiques ≈ 15-25 %, environnementales ≈ 5-10 %, multifactorielles ≈ 20-25 %, inconnue ≈ 40-50 % (ordres de grandeur)."], f"{E} p.24"),
    S("Tératogènes", ["Dépendent du stade, de la dose/durée, de la sensibilité génétique, de la nature de l'agent, du type d'effet.", "Infections (rubéole, toxoplasmose, CMV, syphilis, herpès, varicelle, Zika), médicaments (isotrétinoïne, valproate, AVK, méthotrexate, misoprostol, thalidomide…), alcool/tabac/drogues, radiations/hyperthermie, maladies maternelles.", "Prévention : acide folique, vaccins avant la grossesse, zéro alcool/tabac, ne jamais arrêter/commencer un médicament seule."], f"{E} p.25"),
    S("Anomalies chromosomiques", ["Non-disjonction à la méiose.", "Trisomie 21 (47,XX/XY,+21) ≈ 1/700, risque augmentant avec l'âge maternel ; trisomie 18 (Edwards) et 13 (Patau) : pronostic sévère ; Turner 45,X ; Klinefelter 47,XXY."], f"{E} p.25-26"),
    S("Dépistage et diagnostic prénatal", ["Dépistage : estime un risque, sans danger (écho T1 avec clarté nucale, marqueurs sériques, ADN fœtal libre/DPNI).", "Diagnostic : confirme/exclut (biopsie de trophoblaste ≈ 11-14 SA, amniocentèse ≥ 15 SA, cordocentèse) ; faible risque de fausse couche (≈ 0,1-1 %).", "Un dépistage « positif » ne signifie pas que le fœtus est atteint."], f"{E} p.26"),
   ],
   [
    single("Quel examen est un diagnostic et non un dépistage ?", ["L'échographie du 1er trimestre", "Les marqueurs sériques", "L'amniocentèse", "Le calcul du risque selon l'âge"], "L'amniocentèse", "QCM 15.", f"{E} p.31", "medium", "course"),
    single("La trisomie 21 correspond au caryotype :", ["45,X", "47,XXY", "47,XX ou XY,+21", "47,XX,+18"], "47,XX ou XY,+21", "", f"{E} p.25", "medium"),
    match("Associez anomalie et caryotype.", [["Turner", "45,X"], ["Klinefelter", "47,XXY"], ["Trisomie 21", "47,+21"], ["Patau", "47,+13"]], "", f"{E} p.25", "hard"),
    openq("Quelle différence entre un test de dépistage et un diagnostic prénatal ?", "Le dépistage estime un risque ; le diagnostic confirme ou exclut l'anomalie.", "Corrigé du cours.", f"{E} p.27, p.32", "easy", "course"),
    multi("Tératogènes :", ["Valproate", "Alcool", "Rubéole", "Acide folique"], ["Valproate", "Alcool", "Rubéole"], "L'acide folique est préventif.", f"{E} p.25", "easy"),
   ],
   [F("Dépistage vs diagnostic ?", "Dépistage = risque ; diagnostic = certitude.", f"{E} p.26"), F("Anomalie chromosomique la plus fréquente ?", "Trisomie 21 (≈ 1/700).", f"{E} p.25")]),

CH("emb-8", "Croissance et surveillance fœtale", f"{E} p.27-29",
   "Datation, surveillance clinique, paramètres échographiques, signes d'alerte.",
   [
    S("Datation et surveillance clinique", ["Règle de Naegele : DPA = DDR + 1 an − 3 mois + 7 jours (≈ 280 j).", "LCC au 1er trimestre : méthode la plus précise (écart > 5-7 j avec les règles → datation échographique).", "HU ≈ nombre de SA en cm (± 2 cm) dès ≈ 20 SA ; BCF 110-160 bpm (Doppler dès ≈ 12 SA, Pinard dès 20-24 SA) ; MAF dès 18-20 SA."], f"{E} p.27"),
    S("Paramètres échographiques", ["LCC (7-14 SA), BIP, PC, PA (le plus sensible), LF, EPF ; courbes : normal entre 10e et 90e percentile.", "PAG < 10e percentile (peut être normal) ; RCIU pathologique ; macrosomie > 90e percentile ou ≥ 4000 g.", "3 échographies : 11-13 SA + 6 j, ≈ 22 SA, ≈ 32 SA ; ALARA."], f"{E} p.28"),
    S("Signes d'alerte", ["Diminution/absence de mouvements, BCF < 110 ou > 160, HU très différente (> 3-4 cm), saignement, perte de liquide, contractions régulières avant 37 SA, fièvre, douleur pelvienne précoce (GEU)."], f"{E} p.29"),
   ],
   [
    single("À 28 SA, la hauteur utérine attendue est d'environ :", ["18 cm", "38 cm", "10 cm", "28 cm (± 2)"], "28 cm (± 2)", "QCM 16.", f"{E} p.31", "medium", "course"),
    single("La fréquence cardiaque fœtale normale est de :", ["60 à 100/min", "110 à 160/min", "170 à 220/min", "200 à 260/min"], "110 à 160/min", "QCM 17.", f"{E} p.31", "easy", "course"),
    single("La méthode de datation la plus précise est :", ["La DDR seule", "La hauteur utérine", "La LCC au 1er trimestre", "Le poids fœtal à 32 SA"], "La LCC au 1er trimestre", "QCM 18.", f"{E} p.31", "easy", "course"),
    openq("Une femme à 30 SA a une HU de 24 cm : que suspectez-vous et que faites-vous ?", "HU attendue ≈ 30 ± 2 cm : écart de 6 cm → suspecter RCIU, oligoamnios ou erreur de date ; orienter pour une échographie de croissance avec Doppler.", "Corrigé du cours.", f"{E} p.29, p.32", "hard", "course"),
    single("Quel paramètre échographique est le plus sensible aux troubles de croissance ?", ["PA (périmètre abdominal)", "BIP", "PC", "LF"], "PA (périmètre abdominal)", "", f"{E} p.28", "medium"),
   ],
   [F("HU attendue ?", "≈ nombre de SA en cm (± 2) à partir de ≈ 20 SA.", f"{E} p.27"), F("BCF normal ?", "110 à 160 battements par minute.", f"{E} p.27"), F("PAG vs RCIU ?", "Un petit fœtus n'est pas toujours en souffrance : PAG (< 10e percentile) peut être constitutionnel ; RCIU pathologique.", f"{E} p.28")]),
]
