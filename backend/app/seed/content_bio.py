from .helpers import *

P1 = "Biologie cellulaire P1"
P2 = "Biologie cellulaire P2"

MODULE = {
    "id": "bio",
    "title": "Biologie cellulaire",
    "short": "Structure, organisation et fonctionnement de la cellule",
    "color": "#4f6bff",
    "icon": "Microscope",
    "teacher": "Pr. El Haboussi",
    "description": (
        "Étude de la cellule : sa structure, ses organites, sa composition chimique et ses processus vitaux. "
        "Le cours suit les diapositives du Pr. El Haboussi (Partie 1 : introduction, organisation générale, "
        "composition chimique ; Partie 2 : membrane, noyau, organites, TP de microscopie)."
    ),
    "objectives": [
        "Structure et organisation cellulaire (support : connaissances à acquérir, P1 p.2).",
        "Fonctionnement et processus cellulaires.",
        "Méthodes et observation : utilisation du microscope.",
        "Lier structure et fonction ; appliquer ces connaissances à la santé, à la biotechnologie et à la recherche.",
    ],
    "docs": [
        {"name": "Biologie_cellulaire_Partie_1.pdf", "corpus": "BIO1", "label": P1},
        {"name": "Biologie_cellulaire_Partie_2.pdf", "corpus": "BIO2", "label": P2},
    ],
    "missing": [
        "Unité IV — Cycle cellulaire et division (mitose, méiose)",
        "Unité V — Communication et signalisation cellulaire (au-delà de la signalisation membranaire)",
        "Unité VI — Applications et perspectives",
        "Exposés : chloroplaste, vacuole, paroi, génétique cellulaire, mort cellulaire, dysfonctionnements cellulaires",
    ],
}

CHAPTERS = [
CH("bio-1", "Introduction à la biologie cellulaire", f"{P1} p.9-28",
   "Définition de la biologie cellulaire, histoire du microscope et de la théorie cellulaire, applications et niveaux de structuration du vivant.",
   [
    S("Qu'est-ce que la biologie cellulaire ?", [
        "Science (ou cytologie) qui étudie la cellule : sa structure et ses organites.",
        "Elle étudie aussi les processus vitaux : transport, communication, métabolisme, reproduction.",
        "Elle s'intéresse aux mécanismes moléculaires de la vie et de la mort cellulaire (apoptose).",
    ], f"{P1} p.10", defs=[D("Biologie cellulaire (cytologie)", "Science qui étudie la cellule, ses organites, ses processus vitaux et les mécanismes moléculaires de la vie et de la mort cellulaire (apoptose).", f"{P1} p.10")]),
    S("Naissance de la biologie cellulaire", [
        "Découverte du microscope au XVIIe siècle ; Robert Hooke (1665) nomme la « cellule » en observant le liège.",
        "Antonie van Leeuwenhoek révèle d'autres cellules : bactéries, protozoaires, spermatozoïdes, globules rouges.",
        "Théorie cellulaire au XIXe siècle (Schleiden, Schwann), complétée par Virchow : toute cellule provient d'une cellule préexistante.",
    ], f"{P1} p.11-13", table={
        "head": ["Chercheur", "Découverte", "Organisme", "Année"],
        "rows": [
            ["Oscar Hertwig", "Fécondation", "Oursin", "1876"],
            ["Hermann Fol", "Pénétration du spermatozoïde dans l'ovocyte", "Étoile de mer", "1879"],
            ["Walther Flemming", "Mitose", "Salamandre", "1878-1882"],
            ["August Weismann", "Non héritabilité des caractères acquis", "Oursin", "1880-1892"],
            ["Edouard van Beneden", "Description de la méiose et du spermatocyte", "Lapin ; Ascaride", "1875-1887"],
            ["Theodor Boveri", "Théorie chromosomique de l'hérédité", "Ascaride ; Oursin", "1885-1910"],
            ["Hans de Winiwarter", "Mécanismes de la méiose", "Mammifères", "1901-1909"],
            ["E. B. Wilson / Nettie Stevens", "Détermination du sexe par les chromosomes XY", "Homme ; Insecte", "1905"],
            ["Thomas Hunt Morgan", "Recombinaison génétique", "Drosophile", "1911"],
        ]}),
    S("Histoire du microscope", [
        "1665 — Hooke (Angleterre) : Micrographia, description du liège, terme « cellula ».",
        "1674 — Leeuwenhoek (Pays-Bas) : microscopes simples à une lentille, grossissement jusqu'à ×270 ; « père de la microbiologie ».",
        "Microscope photonique : lumière visible et lentilles.",
        "MET (microscope électronique à transmission) : faisceau d'électrons qui traverse un échantillon très fin → structure interne, image 2D.",
        "MEB (à balayage) : faisceau qui balaie la surface, électrons réfléchis → image détaillée 3D de la surface.",
        "Avancées actuelles : cryo-microscopie électronique (3D à résolution quasi atomique) et microscopes optiques à super-résolution.",
    ], f"{P1} p.12-14", defs=[
        D("MET", "Microscope électronique à transmission : le faisceau d'électrons traverse un échantillon très fin et révèle sa structure interne (image 2D).", f"{P1} p.14"),
        D("MEB", "Microscope électronique à balayage : le faisceau balaie la surface et les électrons réfléchis forment une image 3D de la surface.", f"{P1} p.14"),
    ]),
    S("Applications de la biologie cellulaire", [
        "Médecine et soins infirmiers : diagnostic (hématologie/NFS, histologie, tests génétiques), thérapie cellulaire par cellules souches, compréhension des pathologies (cancer, anémie, infections), cicatrisation, immunologie, culture in vitro.",
        "Biotechnologie et pharmacie : vaccins, enzymes, hormones (insuline recombinante) ; test de médicaments sur cultures cellulaires ; nouvelles cibles thérapeutiques.",
        "Nutrition : métabolisme cellulaire, signalisation nutritionnelle (insuline, leptine), fonction mitochondriale.",
        "Sciences du sport : fatigue musculaire, régénération (cellules satellites), adaptations à l'entraînement.",
        "Recherche : marquage (immunofluorescence, sondes ADN), PCR, Western blot, modèles cellulaires.",
    ], f"{P1} p.15-18"),
    S("Théories de la vie", [
        "Théorie cellulaire : tous les êtres vivants sont constitués d'une ou plusieurs cellules ; toute cellule provient d'une autre cellule préexistante (Schleiden 1838, Schwann 1839, Virchow 1855).",
        "Génération spontanée (Aristote, Van Helmont) : la vie apparaîtrait à partir de matière inerte ; réfutée par Pasteur (1861, ballon à col de cygne).",
        "Reproduction : épigenèse (l'être se construit peu à peu, différenciation) contre préformation (l'être est déjà formé, simple croissance : ovisme, spermisme).",
        "Conclusion : toute vie provient d'une autre vie ; la cellule est l'unité de base du vivant.",
    ], f"{P1} p.19-22", defs=[D("Omnis cellula e cellula", "« Toute cellule provient d'une autre cellule » (Virchow).", f"{P1} p.13, p.20")],
      note="À vérifier : P1 p.23 situe la théorie cellulaire au « 18ème siècle » alors que p.11 et p.20 la situent au XIXe siècle (1838-1855)."),
    S("La théorie cellulaire", [
        "« La cellule est la plus petite unité structurale, fonctionnelle et reproductrice de tous les êtres vivants ».",
        "Toute cellule dérive d'une cellule préexistante.",
        "Une cellule peut former à elle seule un organisme unicellulaire (bactérie, protozoaire, champignon) ou s'assembler avec d'autres (animaux, végétaux).",
        "Totipotence : une cellule méristématique peut se différencier en tous les types cellulaires d'un organisme.",
        "Les cellules sont faites de molécules (lipides, protéines, glucides), elles-mêmes formées d'atomes (C, O, H…).",
    ], f"{P1} p.23", defs=[D("Totipotence", "Capacité d'une cellule méristématique à se différencier en tous les types de cellules d'un organisme.", f"{P1} p.23")]),
    S("Niveaux de structuration du vivant", [
        "Cellule → Tissu → Organe → Système (appareil) → Organisme.",
        "Cellule : plus petite unité structurale et fonctionnelle du vivant (ex. neurone, fibre musculaire, érythrocyte).",
        "Tissu : cellules similaires, même structure et même fonction (musculaire, nerveux, épithélial, conjonctif).",
        "Organe : plusieurs tissus différents pour une fonction précise (cœur, poumon, estomac).",
        "Système : organes qui collaborent pour une grande fonction (digestif, respiratoire, musculaire, nerveux).",
        "Organisme : être vivant complet, unicellulaire (E. coli, levure, amibe, paramécie) ou pluricellulaire.",
    ], f"{P1} p.24-27", defs=[
        D("Tissu", "Ensemble de cellules similaires ayant la même structure et la même fonction.", f"{P1} p.25"),
        D("Organe", "Structure formée de plusieurs tissus différents travaillant ensemble pour une fonction précise.", f"{P1} p.25"),
        D("Système (appareil)", "Ensemble d'organes qui collaborent pour accomplir une grande fonction physiologique.", f"{P1} p.26"),
        D("Organisme", "Être vivant complet, constitué de plusieurs systèmes fonctionnant de manière coordonnée pour assurer la survie.", f"{P1} p.26"),
    ]),
    S("Nombre de cellules par organisme", [
        "Bactérie (E. coli), levure, paramécie, algue verte : 1 cellule. E. coli se divise toutes les 20 min.",
        "Ver de terre ≈ 500 millions ; grenouille ≈ 1 milliard.",
        "Être humain ≈ 37 000 milliards (3,7 × 10¹³), environ 200 types cellulaires.",
        "Baleine bleue ≈ 10¹⁶ cellules.",
    ], f"{P1} p.28"),
   ],
   [
    single("Qui a employé le terme « cellule » après avoir observé du liège ?", ["Robert Hooke", "Antonie van Leeuwenhoek", "Rudolf Virchow", "Louis Pasteur"], "Robert Hooke", "En 1665, Hooke publie Micrographia, décrit le liège et introduit le terme « cellula ».", f"{P1} p.11-12", "easy", "course"),
    single("Qui a observé pour la première fois bactéries, protozoaires, spermatozoïdes et globules rouges ?", ["Hooke", "Leeuwenhoek", "Schwann", "Morgan"], "Leeuwenhoek", "Leeuwenhoek (1674) construit des microscopes simples (jusqu'à ×270) ; il est le « père de la microbiologie ».", f"{P1} p.12", "easy"),
    single("L'adage « omnis cellula e cellula » est attribué à :", ["Schleiden", "Schwann", "Virchow", "Pasteur"], "Virchow", "Virchow (cité p.13 et p.20) : toute cellule provient d'une autre cellule.", f"{P1} p.13, p.20", "easy"),
    tf("Pasteur a réfuté la théorie de la génération spontanée en 1861 grâce au ballon à col de cygne.", True, "Tableau comparatif des théories de la vie.", f"{P1} p.20", "easy"),
    single("Quel microscope fournit une image 3D de la surface d'un échantillon ?", ["Microscope photonique", "MET", "MEB", "Microscope rudimentaire"], "MEB", "Le MEB balaie la surface ; le MET traverse un échantillon fin (image 2D).", f"{P1} p.14", "medium"),
    multi("Parmi ces éléments, lesquels sont des TISSUS ?", ["Tissu musculaire", "Cœur", "Tissu nerveux", "Tissu épithélial", "Poumon"], ["Tissu musculaire", "Tissu nerveux", "Tissu épithélial"], "Cœur et poumon sont des organes (plusieurs tissus).", f"{P1} p.25", "medium"),
    fill("Cellule → Tissu → ___ → Système → Organisme", ["organe", "Organe"], "Hiérarchie des niveaux de structuration.", f"{P1} p.27", "easy"),
    single("Nombre approximatif de cellules chez l'être humain :", ["37 milliards", "37 000 milliards", "10 000 milliards de milliards", "1 milliard"], "37 000 milliards", "≈ 3,7 × 10¹³ ; environ 200 types cellulaires. 10¹⁶ concerne la baleine bleue.", f"{P1} p.28", "medium"),
    match("Associez le chercheur à sa découverte.", [["Oscar Hertwig", "Fécondation"], ["Walther Flemming", "Mitose"], ["Thomas Hunt Morgan", "Recombinaison génétique"], ["Theodor Boveri", "Théorie chromosomique de l'hérédité"]], "Tableau historique.", f"{P1} p.11", "hard"),
    single("La totipotence désigne :", ["La capacité de se diviser indéfiniment", "La capacité d'une cellule méristématique à se différencier en tous types cellulaires", "La perte du noyau", "La production d'énergie"], "La capacité d'une cellule méristématique à se différencier en tous types cellulaires", "Définition donnée dans le cours.", f"{P1} p.23", "medium"),
    openq("Énoncez la théorie cellulaire.", "La cellule est la plus petite unité structurale, fonctionnelle et reproductrice de tous les êtres vivants ; toute cellule dérive d'une cellule préexistante ; un organisme peut être unicellulaire ou pluricellulaire.", "Éléments attendus : unité structurale/fonctionnelle, origine par une cellule préexistante.", f"{P1} p.23", "medium"),
    single("Différence épigenèse / préformation :", ["Épigenèse : l'être se construit peu à peu ; préformation : il est déjà formé", "Épigenèse : l'être est déjà formé ; préformation : il se construit peu à peu", "Ce sont deux noms de la théorie cellulaire", "Ce sont deux types de microscopes"], "Épigenèse : l'être se construit peu à peu ; préformation : il est déjà formé", "Épigenèse = différenciation progressive ; préformation = simple croissance (ovisme, spermisme).", f"{P1} p.20", "hard"),
   ],
   [F("Qui a nommé la cellule ?", "Robert Hooke (1665), en observant du liège (Micrographia).", f"{P1} p.12"),
    F("Quel appareil donne une image 2D de la structure interne ?", "Le microscope électronique à transmission (MET).", f"{P1} p.14"),
    F("Quels sont les 5 niveaux de structuration du vivant ?", "Cellule → Tissu → Organe → Système → Organisme.", f"{P1} p.27"),
    F("Combien de types cellulaires chez l'humain ?", "Environ 200 (≈ 37 000 milliards de cellules).", f"{P1} p.28"),
    F("Qui a réfuté la génération spontanée ?", "Louis Pasteur (1861), ballon à col de cygne.", f"{P1} p.20")]),

CH("bio-2", "Organisation générale de la cellule", f"{P1} p.28-36",
   "Cellules procaryotes et eucaryotes, cellule animale et végétale, champignons, virus et modes de nutrition.",
   [
    S("Généralités", [
        "La cellule : petite usine microscopique autonome, délimitée par une membrane plasmique (avec ou sans paroi), avec un cytoplasme contenant les organites, dont le noyau qui renferme l'ADN.",
        "Deux grands types : procaryote (pas de vrai noyau, ex. bactérie) et eucaryote (noyau délimité par l'enveloppe nucléaire).",
    ], f"{P1} p.29"),
    S("Procaryotes et eucaryotes", [
        "Procaryote : organisme unicellulaire simple, sans noyau ni organites membranaires ; ADN libre dans le cytoplasme ; bactéries et archées.",
        "Eucaryote : cellule différenciée, structurée et spécialisée ; chez un même organisme, le génome est identique mais l'expression de gènes spécifiques explique la différenciation.",
        "Deux grands types d'eucaryotes : cellule animale et cellule végétale.",
    ], f"{P1} p.29-31", defs=[
        D("Cellule procaryote", "Cellule sans noyau ni organites membranaires ; matériel génétique libre dans le cytoplasme (bactéries, archées).", f"{P1} p.30"),
        D("Cellule eucaryote", "Cellule à noyau délimité par une enveloppe nucléaire et possédant des organites ; cellules différenciées.", f"{P1} p.29-30")]),
    S("Champignons et virus", [
        "Fungi (mycètes) : eucaryotes uni- ou pluricellulaires, règne indépendant distinct des animaux et des végétaux (levures, Aspergillus).",
        "Virus : ni eucaryotes ni procaryotes, ce ne sont pas des cellules ; ni noyau ni cytoplasme ; se reproduisent uniquement en parasitant une cellule hôte (état acaryote).",
    ], f"{P1} p.32-33"),
    S("Nutrition des cellules", [
        "Autotrophes : fabriquent leur matière organique à partir de matière minérale (CO₂, H₂O, sels) en utilisant une source d'énergie (lumière ou oxydation chimique).",
        "Photosynthèse : cellules végétales chlorophylliennes, dans les chloroplastes (plantes, algues, cyanobactéries).",
        "Chimiosynthèse : certaines bactéries (nitrifiantes, sulfureuses), au niveau de la membrane plasmique (pas de chloroplaste).",
        "Hétérotrophes : se nourrissent de matière organique préexistante.",
    ], f"{P1} p.34-36", defs=[
        D("Cellule autotrophe", "Cellule qui produit sa propre matière organique à partir de matière minérale.", f"{P1} p.34-35"),
        D("Cellule hétérotrophe", "Cellule qui doit se nourrir de matière organique préexistante.", f"{P1} p.34")]),
   ],
   [
    tf("Une cellule procaryote possède un noyau délimité par une enveloppe nucléaire.", False, "Le procaryote n'a ni noyau ni organites membranaires.", f"{P1} p.29-30", "easy", "course"),
    multi("Quels organismes sont procaryotes ?", ["Bactéries", "Archées", "Levures", "Cellules végétales"], ["Bactéries", "Archées"], "Les levures sont des champignons (eucaryotes).", f"{P1} p.30", "easy"),
    single("Les virus sont :", ["Des cellules procaryotes", "Des cellules eucaryotes", "Ni procaryotes ni eucaryotes (acaryotes)", "Des champignons"], "Ni procaryotes ni eucaryotes (acaryotes)", "Ils ne se reproduisent qu'en parasitant une cellule hôte.", f"{P1} p.33", "medium"),
    single("Où se déroule la chimiosynthèse chez les bactéries ?", ["Chloroplaste", "Membrane plasmique", "Noyau", "Mitochondrie"], "Membrane plasmique", "Les bactéries n'ont pas de chloroplaste.", f"{P1} p.35", "hard"),
    single("Une cellule autotrophe :", ["Se nourrit de matière organique préexistante", "Fabrique sa matière organique à partir de substances minérales", "N'a pas besoin d'énergie", "Est toujours animale"], "Fabrique sa matière organique à partir de substances minérales", "CO₂, H₂O, sels minéraux + énergie lumineuse ou chimique.", f"{P1} p.35", "easy"),
    tf("Les champignons appartiennent au règne végétal.", False, "Les Fungi forment un règne indépendant.", f"{P1} p.32", "easy"),
   ],
   [F("Qu'est-ce qu'un procaryote ?", "Organisme unicellulaire sans noyau ni organites membranaires (bactéries, archées).", f"{P1} p.30"),
    F("Pourquoi les virus ne sont-ils pas des cellules ?", "Ni noyau ni cytoplasme ; reproduction uniquement en parasitant une cellule hôte (état acaryote).", f"{P1} p.33"),
    F("Autotrophe vs hétérotrophe ?", "Autotrophe : fabrique sa matière organique à partir de minéraux ; hétérotrophe : se nourrit de matière organique préexistante.", f"{P1} p.34")]),

CH("bio-3", "Composition chimique de la cellule", f"{P1} p.39-52",
   "Eau, sels minéraux, et les quatre familles de molécules organiques : protéines, glucides, lipides, acides nucléiques.",
   [
    S("Molécules minérales : eau et sels", [
        "L'eau représente jusqu'à 90 % du poids cellulaire ; toutes les réactions ont lieu en phase aqueuse.",
        "Molécule d'eau : polaire (dipôle électrique) → caractère hydrophile ou hydrophobe des autres molécules.",
        "Osmose : passage d'un solvant à travers une membrane hémiperméable, de la solution hypotonique vers l'hypertonique, jusqu'à l'isotonie ; transport passif.",
        "Sels minéraux : macroéléments (Ca, P, K, Cl, Na, Mg) et oligoéléments (Fe, Zn, Cu, Mn, I, Mo…) ; rôles structuraux (os, dents) et fonctionnels (équilibre hydrique, pH, catalyseurs).",
    ], f"{P1} p.40-42", defs=[D("Osmose", "Passage d'un solvant à travers une membrane hémiperméable, de la solution hypotonique vers la solution hypertonique, jusqu'à l'isotonie.", f"{P1} p.41")]),
    S("Les protéines", [
        "Polymères d'acides aminés (monomères) liés par une liaison peptidique CO-NH ; 20 acides aminés (chaîne latérale variable).",
        "Structure primaire : séquence ; secondaire : hélice α et feuillet β ; tertiaire : repliement 3D d'une chaîne ; quaternaire : association de sous-unités.",
        "Dénaturation : perte de conformation (chaleur, pH, sels) ; réversible si le milieu redevient normal. La séquence est dictée par un gène ; une mutation modifie la protéine.",
        "Rôles : structural, enzymatique, transport (canaux, pompes), signalisation, immunitaire, contractile (actine/myosine).",
    ], f"{P1} p.44-46"),
    S("Les glucides", [
        "Formule brute CnH2nOn, molécules hydrophiles ; isomères : glucose, galactose, fructose.",
        "Disaccharides (ex. maltose) ; polysaccharides : amidon, glycogène, cellulose.",
        "Rôles : réserve, énergie, composants de la paroi pectocellulosique, des acides nucléiques et des membranes, reconnaissance cellulaire.",
    ], f"{P1} p.47"),
    S("Les lipides", [
        "Acides gras : CH₃-(CH₂)n-COOH, 14 ≤ n ≤ 24 ; hydrophobes ou amphiphiles.",
        "Glycérides : estérification glycérol + 1, 2 ou 3 AG (mono-, di-, triglycérides).",
        "Phospholipides (membranes, signalisation), sphingolipides (système nerveux, gaine de myéline), stérols (cholestérol chez les animaux).",
        "Rôles : réserve d'énergie (9 kcal/g), membranes, précurseurs d'hormones stéroïdiennes, transport des vitamines liposolubles A, D, E, K, isolation thermique.",
    ], f"{P1} p.48-50"),
    S("Les acides nucléiques", [
        "Macromolécules formées de nucléotides ; support de l'information génétique ; ADN et ARN.",
        "ADN : double hélice (Watson et Crick, 1953), désoxyribose, bases A, T, C, G ; A—T (2 liaisons H) et C—G (3 liaisons H) ; noyau, mitochondries, chloroplastes ; gènes.",
        "ARN : généralement simple brin, ribose, bases A, U, C, G (l'uracile remplace la thymine).",
    ], f"{P1} p.50-52", defs=[D("Gène", "Segment d'ADN qui code pour une caractéristique spécifique.", f"{P1} p.51")]),
   ],
   [
    single("Quelle liaison relie les acides aminés dans une protéine ?", ["Liaison peptidique CO-NH", "Liaison hydrogène A-T", "Liaison ester", "Liaison glycosidique"], "Liaison peptidique CO-NH", "Polymères d'acides aminés.", f"{P1} p.44", "easy", "course"),
    single("Le repliement 3D complet d'une chaîne polypeptidique est la structure :", ["Primaire", "Secondaire", "Tertiaire", "Quaternaire"], "Tertiaire", "La quaternaire associe plusieurs sous-unités.", f"{P1} p.44", "medium"),
    multi("Quelles bases azotées sont présentes dans l'ARN ?", ["A", "U", "C", "G", "T"], ["A", "U", "C", "G"], "L'uracile remplace la thymine.", f"{P1} p.52", "medium"),
    fill("Dans l'ADN, A s'apparie avec ___ par 2 liaisons hydrogène.", ["T", "thymine", "Thymine"], "A—T (2 liaisons H) ; C—G (3).", f"{P1} p.51", "easy"),
    single("Quel glucide est un polymère du glucose de réserve ?", ["Amidon", "Saccharose seul", "Fructose", "Galactose"], "Amidon", "Amidon, glycogène et cellulose sont des polysaccharides.", f"{P1} p.47", "medium"),
    tf("L'eau est une molécule apolaire.", False, "C'est une molécule polaire (dipôle).", f"{P1} p.40", "easy"),
    single("Osmose : l'eau se déplace…", ["Du milieu hypertonique vers l'hypotonique", "Du milieu hypotonique vers l'hypertonique", "Contre le gradient, avec ATP", "Uniquement dans le noyau"], "Du milieu hypotonique vers l'hypertonique", "Transport passif jusqu'à l'isotonie.", f"{P1} p.41", "medium"),
    multi("Rôles des lipides :", ["Réserve d'énergie", "Constitution des membranes", "Précurseurs d'hormones stéroïdiennes", "Transport des vitamines liposolubles", "Code génétique"], ["Réserve d'énergie", "Constitution des membranes", "Précurseurs d'hormones stéroïdiennes", "Transport des vitamines liposolubles"], "Le support du code génétique, ce sont les acides nucléiques.", f"{P1} p.50", "hard"),
    single("Un lipide spécifique du règne animal parmi les stérols :", ["Cholestérol", "Phytostérol", "Triglycéride", "Amidon"], "Cholestérol", "Les phytostérols sont végétaux.", f"{P1} p.49", "medium"),
   ],
   [F("Formule brute des glucides ?", "CnH2nOn", f"{P1} p.47"),
    F("Quelles sont les 4 familles de molécules organiques ?", "Protéines, glucides, lipides, acides nucléiques.", f"{P1} p.43"),
    F("Quelles différences entre ADN et ARN ?", "ADN : double hélice, désoxyribose, T. ARN : simple brin, ribose, U à la place de T.", f"{P1} p.51-52"),
    F("Énergie des lipides ?", "9 kcal/g.", f"{P1} p.50")]),

CH("bio-4", "La membrane plasmique", f"{P2} p.2-10",
   "Composition, perméabilité, transports passif et actif, signalisation.",
   [
    S("Structure et composition", [
        "Barrière entre la partie vivante et le milieu extérieur ; les membranes des organites ont la même structure (unité membranaire).",
        "≈ 60 % de protéines et glycoprotéines, ≈ 40 % de lipides (surtout phospholipides).",
        "Phospholipides : tête hydrophile, queues hydrophobes (bicouche).",
        "Protéines : récepteurs, transporteurs, adhérence, catalyse, messagers ; extrinsèques (hors bicouche) ou transmembranaires (traversent les 2 feuillets).",
        "Glucides : surtout sous forme de glycoprotéines, un peu de glycolipides ; jamais à l'état libre.",
    ], f"{P2} p.2-4", defs=[D("Unité membranaire", "Structure commune à la membrane plasmique et aux membranes des organites.", f"{P2} p.2")]),
    S("Transport passif (sans ATP, selon le gradient)", [
        "Diffusion simple : petites molécules (O₂, CO₂, lipides) à travers la bicouche, sans protéines.",
        "Diffusion facilitée : molécules hydrophiles (glucose, ions, acides aminés) via canaux protéiques ou protéines porteuses.",
        "Osmose : eau, du milieu le moins concentré en soluté vers le plus concentré.",
    ], f"{P2} p.5-6"),
    S("Transport actif (avec ATP, contre le gradient)", [
        "Pompes membranaires, ex. Na⁺/K⁺-ATPase (potentiel de membrane).",
        "Endocytose : phagocytose (solides), pinocytose (liquides), endocytose médiée par récepteur.",
        "Exocytose : export d'hormones, enzymes, neurotransmetteurs par fusion de vésicules.",
    ], f"{P2} p.6"),
    S("Signalisation", [
        "Communication intercellulaire par molécules informatives (hormones, neurotransmetteurs, facteurs de croissance).",
        "Cellule de transmission : synthétise et libère le signal (souvent par exocytose). Cellule cible : récepteur (partie externe + partie catalytique interne).",
        "Transduction : réception d'un signal externe et formation d'un second signal intracellulaire. Exemple : insuline (pancréas → foie).",
    ], f"{P2} p.7-8", defs=[D("Transduction", "Réception d'un signal externe et formation d'un deuxième signal intracellulaire pour y répondre.", f"{P2} p.8")]),
   ],
   [
    single("Composition approximative de la membrane plasmique :", ["60 % protéines / 40 % lipides", "40 % protéines / 60 % lipides", "90 % eau", "50 % glucides"], "60 % protéines / 40 % lipides", "Protéines et glycoprotéines 60 %, lipides 40 %.", f"{P2} p.2", "medium", "course"),
    multi("Transports PASSIFS :", ["Diffusion simple", "Diffusion facilitée", "Osmose", "Pompe Na⁺/K⁺", "Exocytose"], ["Diffusion simple", "Diffusion facilitée", "Osmose"], "Pompes et exocytose = transport actif.", f"{P2} p.5-6", "medium"),
    single("L'ingestion de particules solides (bactéries) par la cellule est :", ["Pinocytose", "Phagocytose", "Exocytose", "Osmose"], "Phagocytose", "Pinocytose = liquides.", f"{P2} p.6", "easy"),
    tf("Le transport actif ne nécessite aucune dépense d'énergie.", False, "Il nécessite de l'ATP et va contre le gradient.", f"{P2} p.5", "easy"),
    single("La pompe Na⁺/K⁺-ATPase est un exemple de :", ["Diffusion simple", "Transport actif", "Osmose", "Endocytose"], "Transport actif", "Essentielle pour le potentiel de membrane.", f"{P2} p.6", "medium"),
    fill("La réception d'un signal externe et la formation d'un second signal intracellulaire s'appelle la ___.", ["transduction", "Transduction"], "Définition p.8.", f"{P2} p.8", "medium"),
    single("Les protéines qui traversent les deux feuillets sont :", ["Extrinsèques", "Transmembranaires", "Motrices", "Ribosomales"], "Transmembranaires", "", f"{P2} p.3", "easy"),
   ],
   [F("Transport passif vs actif ?", "Passif : sans ATP, selon le gradient. Actif : avec ATP, contre le gradient.", f"{P2} p.5"),
    F("Trois formes d'endocytose ?", "Phagocytose, pinocytose, endocytose médiée par récepteur.", f"{P2} p.6"),
    F("Exemple de signalisation ?", "L'insuline synthétisée dans le pancréas agit sur le foie.", f"{P2} p.8")]),

CH("bio-5", "Le noyau", f"{P2} p.11-16",
   "Structure et fonctions du noyau, états de la chromatine, chromosomes.",
   [
    S("Structure du noyau", [
        "Organite caractéristique des eucaryotes ; cellules mononucléées, anucléées (hématies) ou polynucléées (fibres musculaires striées squelettiques).",
        "R.N.P = volume du noyau / volume du cytoplasme ; augmente avec la différenciation, diminue fortement en division.",
        "Enveloppe nucléaire : double membrane percée de pores (contrôle des échanges).",
        "Nucléoplasme : gel interne, milieu des réactions nucléaires (réplication, transcription).",
        "Nucléole : sans membrane, riche en ARNr et protéines ; synthèse et assemblage des sous-unités des ribosomes.",
    ], f"{P2} p.11-13", defs=[D("R.N.P", "Rapport nucléoplasmique = volume du noyau / volume du cytoplasme.", f"{P2} p.11")]),
    S("Matériel génétique", [
        "Deux états de la chromatine : hétérochromatine (condensée) et euchromatine (décondensée) ; on les distingue au microscope optique.",
        "Chromosomes : support physique des gènes (ADN + protéines) ; nombre caractéristique de l'espèce (46 chez l'homme) ; caryotype.",
    ], f"{P2} p.14-15",
      note="À vérifier avec l'enseignant : la diapo p.14 associe « hétérochromatine = condensée » à des descriptions (filamenteux, accessible aux enzymes, cellule qui ne se divise pas) qui correspondent habituellement à la chromatine décondensée."),
    S("Fonctions du noyau", [
        "Stockage de l'information génétique.",
        "Réplication de l'ADN avant chaque division.",
        "Transcription ADN → ARNm (ARN polymérase) ; l'ARNm sort par les pores nucléaires vers les ribosomes (traduction).",
        "Synthèse des ribosomes (nucléole).",
        "Régulation de l'activité cellulaire : cycle cellulaire, réparation de l'ADN, apoptose.",
    ], f"{P2} p.15-16", table={"head": ["Élément", "Structure", "Fonction principale"], "rows": [
        ["Enveloppe nucléaire", "Double membrane + pores", "Protection et échanges"],
        ["Chromatine", "ADN + histones", "Support de l'information génétique"],
        ["Nucléole", "Zone dense sans membrane", "Synthèse des ribosomes"],
        ["Nucléoplasme", "Gel interne du noyau", "Milieu réactionnel"],
        ["Pores nucléaires", "Ouvertures de l'enveloppe", "Passage des ARN et protéines"]]}),
   ],
   [
    single("Le nucléole assure :", ["La réplication de l'ADN", "La synthèse et l'assemblage des sous-unités ribosomiques", "La digestion", "La production d'ATP"], "La synthèse et l'assemblage des sous-unités ribosomiques", "Il n'a pas de membrane.", f"{P2} p.13", "medium", "course"),
    single("Les hématies sont des cellules :", ["Mononucléées", "Anucléées", "Polynucléées", "À deux noyaux"], "Anucléées", "Fibres musculaires striées squelettiques = polynucléées.", f"{P2} p.11", "easy"),
    single("Nombre de chromosomes chez l'homme :", ["23", "46", "92", "44"], "46", "Nombre caractéristique de l'espèce.", f"{P2} p.15", "easy"),
    single("Le rapport nucléoplasmique d'une cellule en division :", ["Augmente fortement", "Diminue fortement", "Reste nul", "Est égal à 1"], "Diminue fortement", "Plus une cellule est différenciée, plus le R.N.P augmente.", f"{P2} p.11", "hard"),
    multi("Fonctions du noyau :", ["Stockage de l'information génétique", "Réplication de l'ADN", "Transcription", "Respiration cellulaire", "Synthèse des ribosomes (nucléole)"], ["Stockage de l'information génétique", "Réplication de l'ADN", "Transcription", "Synthèse des ribosomes (nucléole)"], "La respiration cellulaire est mitochondriale.", f"{P2} p.15", "medium"),
    tf("L'ARNm quitte le noyau par les pores nucléaires.", True, "Il rejoint les ribosomes du cytoplasme où a lieu la traduction.", f"{P2} p.15", "easy"),
   ],
   [F("Rôle des pores nucléaires ?", "Passage des ARN et des protéines entre noyau et cytoplasme.", f"{P2} p.16"),
    F("Rôle du nucléole ?", "Fabrication des ARNr et assemblage des sous-unités ribosomiques.", f"{P2} p.15")]),

CH("bio-6", "Hyaloplasme et cytosquelette", f"{P2} p.16-19",
   "Substance fondamentale de la cellule, cytosol, réserves, cytosquelette et protéines motrices, ATP.",
   [
    S("Hyaloplasme", [
        "Substance fondamentale, 50-60 % du volume cellulaire ; solution aqueuse (cytosol) consolidée par le cytosquelette.",
        "Cytoplasme = hyaloplasme + organites (sans le noyau).",
        "Cytosol : eau 70 %, protéines 15-20 %, ARNm, ARNt, sucres, acides aminés, nucléotides, ions.",
        "Réserves : glycogène (polymère de glucose) et lipides.",
    ], f"{P2} p.16-18", defs=[D("Cytoplasme", "Hyaloplasme + organites (sans le noyau).", f"{P2} p.16")]),
    S("Cytosquelette et protéines motrices", [
        "Ensemble de protéines fibreuses, uniquement chez les eucaryotes.",
        "Kinésines (vers l'extrémité +) et dynéines (vers l'extrémité −) transportent organites et vésicules sur les microtubules, grâce à l'hydrolyse de l'ATP.",
    ], f"{P2} p.18-19", note="Les schémas du cytosquelette (p.17) sont uniquement des images dans le PDF."),
    S("Métabolisme et ATP", [
        "Le cytosol héberge des voies métaboliques ; ex. glycolyse : glucose → 2 molécules d'acide pyruvique.",
        "ATP : forme d'énergie directement utilisable ; ATP → ADP + P + énergie (réversible), sous l'action d'une ATPase.",
    ], f"{P2} p.19"),
   ],
   [
    single("Le hyaloplasme représente environ :", ["5-10 % du volume", "50-60 % du volume", "90 % du volume", "100 %"], "50-60 % du volume", "", f"{P2} p.16", "medium", "course"),
    single("Les kinésines se déplacent vers :", ["L'extrémité (+)", "L'extrémité (−)", "Le noyau uniquement", "La membrane uniquement"], "L'extrémité (+)", "Les dynéines vers (−).", f"{P2} p.19", "medium"),
    single("La glycolyse transforme le glucose en :", ["2 molécules d'acide pyruvique", "ATP seulement", "Glycogène", "Acétyl-CoA"], "2 molécules d'acide pyruvique", "Elle a lieu dans le cytosol.", f"{P2} p.19", "medium"),
    fill("Cytoplasme = hyaloplasme + ___ (sans le noyau).", ["organites", "Organites"], "Définition p.16.", f"{P2} p.16", "easy"),
   ],
   [F("Kinésines vs dynéines ?", "Kinésines vers (+), dynéines vers (−), sur les microtubules, avec l'ATP.", f"{P2} p.19"),
    F("Équation de l'ATP ?", "ATP → ADP + P + énergie (réversible).", f"{P2} p.19")]),

CH("bio-7", "La mitochondrie", f"{P2} p.20-22",
   "Structure, ADN mitochondrial et respiration cellulaire.",
   [
    S("Description et rôle", [
        "Organite à deux membranes séparées par un espace ; la membrane interne forme des crêtes et des cloisons.",
        "Fabrique l'ATP via la respiration cellulaire.",
        "Matrice : réactions métaboliques, granules denses, mitoribosomes, ADN mitochondrial circulaire (≈ 20 % de ses protéines) → organite semi-autonome.",
    ], f"{P2} p.20-21", defs=[D("Organite semi-autonome", "La mitochondrie synthétise une partie de ses protéines (ADNmt, ≈ 20 %) mais dépend de l'ADN nucléaire pour la plupart.", f"{P2} p.21")]),
    S("Respiration cellulaire (3 étapes simultanées)", [
        "1. Oxydation des substrats (matrice) : pyruvate et acides gras → H₂ captés par NAD⁺ (NADH,H⁺) ou FAD (FADH₂) ; acétyl-CoA → cycle de Krebs.",
        "2. Chaîne respiratoire (membrane interne : crêtes).",
        "3. Phosphorylation oxydative : formation d'ATP.",
        "Échanges gazeux : absorption d'O₂ et dégagement de CO₂.",
    ], f"{P2} p.22"),
   ],
   [
    single("La chaîne respiratoire se trouve :", ["Dans la matrice", "Dans la membrane mitochondriale interne", "Dans le noyau", "Dans le cytosol"], "Dans la membrane mitochondriale interne", "Crêtes mitochondriales.", f"{P2} p.22", "medium", "course"),
    tf("La mitochondrie possède son propre ADN circulaire.", True, "ADNmt : ≈ 20 % de ses protéines.", f"{P2} p.21", "easy"),
    single("Le cycle de Krebs est alimenté par :", ["L'acétyl-CoA", "Le glycogène", "Le NAD⁺ uniquement", "L'ARNm"], "L'acétyl-CoA", "Issu de l'oxydation du pyruvate et des AG, dans la matrice.", f"{P2} p.22", "hard"),
    single("Rôle principal de la mitochondrie :", ["Synthèse protéique", "Production d'ATP", "Digestion", "Stockage du calcium"], "Production d'ATP", "", f"{P2} p.20", "easy"),
   ],
   [F("Pourquoi la mitochondrie est-elle semi-autonome ?", "Elle a son ADN circulaire et ses mitoribosomes (≈ 20 % de ses protéines) mais dépend de l'ADN nucléaire pour le reste.", f"{P2} p.21"),
    F("3 étapes de la respiration cellulaire ?", "Oxydation des substrats (matrice), chaîne respiratoire (membrane interne), phosphorylation oxydative (ATP).", f"{P2} p.22")]),

CH("bio-8", "Système endomembranaire : RE et Golgi", f"{P2} p.22-27",
   "Réticulum endoplasmique granuleux et lisse, appareil de Golgi.",
   [
    S("Réticulum endoplasmique", [
        "Réseau de tubules et de citernes issu des membranes nucléaires ; synthèse des protéines (REG) et des lipides (REL) ; stockage du calcium (muscles striés).",
        "REG : couvert de ribosomes, en continuité avec la membrane nucléaire ; incorpore les protéines, ajoute des sucres, les emballe dans des vésicules de transition vers le Golgi ; produit des membranes.",
        "REL : sans ribosomes ; synthèse des lipides, détoxication (foie), libération de glucose (hépatocytes), stockage de Ca²⁺ (muscle).",
    ], f"{P2} p.22-25"),
    S("Appareil de Golgi", [
        "Dictyosomes : empilements de saccules ; dérive des vésicules de transition du REG.",
        "Modifie les protéines reçues (étiquette moléculaire), les trie et les emballe : vésicules de sécrétion ou lysosomes.",
        "Produits de sécrétion : hormones, enzymes digestifs, acide hyaluronique, collagène.",
        "Cellule animale : en général 1 Golgi (réseau de dictyosomes) ; cellule végétale : dizaines à centaines de dictyosomes indépendants.",
    ], f"{P2} p.25-27"),
   ],
   [
    single("Quel organite est recouvert de ribosomes ?", ["REL", "REG", "Golgi", "Lysosome"], "REG", "Aspect rugueux.", f"{P2} p.23", "easy", "course"),
    single("Les protéines du REG sont transportées vers :", ["Le noyau", "L'appareil de Golgi", "La mitochondrie", "Le cytosol"], "L'appareil de Golgi", "Via des vésicules de transition.", f"{P2} p.24", "medium"),
    multi("Rôles du REL :", ["Synthèse des lipides", "Détoxication des médicaments (foie)", "Stockage du Ca²⁺ (muscle)", "Synthèse des protéines liées"], ["Synthèse des lipides", "Détoxication des médicaments (foie)", "Stockage du Ca²⁺ (muscle)"], "La synthèse protéique concerne le REG.", f"{P2} p.25", "medium"),
    single("Le Golgi trie les protéines et les emballe dans :", ["Des vésicules de sécrétion ou des lysosomes", "Des mitochondries", "Des ribosomes", "Des chromosomes"], "Des vésicules de sécrétion ou des lysosomes", "", f"{P2} p.26", "medium"),
   ],
   [F("Rôle du REG ?", "Incorpore les protéines synthétisées par ses ribosomes, ajoute des sucres, les envoie au Golgi et produit des membranes.", f"{P2} p.24"),
    F("Rôles du Golgi ?", "Modifier, trier et emballer les protéines (sécrétion ou lysosomes).", f"{P2} p.26")]),

CH("bio-9", "Ribosomes, lysosomes et peroxysomes", f"{P2} p.27-29",
   "Organites non membraneux et compartiments de digestion et de détoxification.",
   [
    S("Ribosomes", [
        "Organites non membraneux ; synthétisent les protéines.",
        "Deux sous-unités (grande et petite) assemblées par le nucléole.",
        "Deux populations : libres dans le cytosol ou liés au REG.",
    ], f"{P2} p.27-28", note="La diapo p.28 mentionne « ARNm et ARNt ribosomique » : probablement une coquille pour ARNr."),
    S("Lysosomes", ["Digèrent et recyclent macromolécules, organites usés et débris.", "Enzymes hydrolytiques (hydrolases acides) en milieu acide.", "Proviennent de vésicules du Golgi."], f"{P2} p.29"),
    S("Peroxysomes", ["Décomposent acides gras et acides aminés, neutralisent des composés toxiques.", "Réactions d'oxydoréduction produisant H₂O₂, puis dégradé en eau et O₂.", "Hors système endomembranaire : protéines codées par le noyau (cytosol ou RE).", "« Centre de détoxification »."], f"{P2} p.29"),
   ],
   [
    single("Les lysosomes proviennent de :", ["Vésicules de l'appareil de Golgi", "Des mitochondries", "Du noyau", "Des peroxysomes"], "Vésicules de l'appareil de Golgi", "", f"{P2} p.29", "medium", "course"),
    single("Les peroxysomes dégradent le peroxyde d'hydrogène en :", ["Eau et oxygène", "CO₂ et ATP", "Glucose", "Acide pyruvique"], "Eau et oxygène", "", f"{P2} p.29", "medium"),
    tf("Les ribosomes sont des organites membraneux.", False, "Organites non membraneux.", f"{P2} p.27", "easy"),
    match("Associez organite et fonction.", [["Ribosome", "Synthèse des protéines"], ["Lysosome", "Digestion intracellulaire"], ["Peroxysome", "Détoxification"], ["Mitochondrie", "Production d'ATP"]], "", f"{P2} p.20-29", "medium"),
   ],
   [F("Lysosome ?", "Organite à enzymes hydrolytiques acides qui digère et recycle ; issu du Golgi.", f"{P2} p.29"),
    F("Peroxysome ?", "Centre de détoxification : neutralise toxines et H₂O₂.", f"{P2} p.29")]),

CH("bio-10", "TP : observation de la cellule au microscope", f"{P2} p.30",
   "Principe du microscope optique et calcul du grossissement.",
   [S("Microscope optique", [
        "Observation d'une coupe très fine ; la lumière (photons) doit traverser l'objet.",
        "Étapes : préparation de l'échantillon, mise au point, changement de grossissement, observation.",
        "Grossissement total = grossissement de l'objectif × grossissement de l'oculaire. Exemple : 40 × 20 = 800.",
        "L'oculaire grossit généralement de 5× à 20×.",
    ], f"{P2} p.30", defs=[D("Grossissement total", "Produit du grossissement de l'objectif par celui de l'oculaire.", f"{P2} p.30")])],
   [fill("Objectif ×40 et oculaire ×10 : le grossissement total est ___.", ["400", "×400", "x400"], "40 × 10 = 400.", f"{P2} p.30", "easy"),
    single("Pourquoi l'échantillon doit-il être mince ?", ["Pour que la lumière puisse le traverser", "Pour qu'il soit coloré", "Pour qu'il chauffe", "Pour augmenter l'oculaire"], "Pour que la lumière puisse le traverser", "", f"{P2} p.30", "easy")],
   [F("Calcul du grossissement total ?", "Objectif × oculaire (ex. 40 × 20 = 800×).", f"{P2} p.30")]),

CH("bio-missing", "Unités IV à VI (non fournies)", f"{P1} p.8", "Cycle cellulaire et division, communication cellulaire, applications : ces supports n'ont pas été fournis.",
   [S("Contenu attendu selon le plan du cours", ["Unité IV : Cycle cellulaire et division.", "Unité V : Communication et signalisation cellulaire.", "Unité VI : Applications et perspectives.", "Importez vos diapositives dans « Documents » ou demandez à l'admin d'ajouter ces chapitres."], f"{P1} p.8")],
   status="missing", note="Aucun contenu n'est inventé pour ces unités."),
]
