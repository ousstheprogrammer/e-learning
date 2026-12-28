from .helpers import *

S1, S2, S3, S4, S6, PN = "MTU séance 1", "MTU séance 2", "MTU séance 3", "MTU séance 4", "MTU séance 6", "Prise de notes (fiche)"

MODULE = {
    "id": "mtu",
    "title": "Méthodologie du Travail Universitaire (MTU)",
    "short": "Apprendre, s'organiser, rechercher et traiter l'information",
    "color": "#0ea5e9",
    "icon": "Compass",
    "teacher": "MTU · 1re année",
    "description": "Outils et méthodes pour réussir à l'université : modes d'enseignement, organisation du temps, recherche, sélection et traitement de l'information.",
    "objectives": [
        "Distinguer apprentissage synchrone et asynchrone et les modes d'enseignement.",
        "Définir son style d'apprentissage ; planifier son travail ; gérer temps et stress.",
        "Rechercher et sélectionner l'information selon des critères de qualité.",
        "Reformuler, mémoriser, schématiser, résoudre des problèmes et exercer sa pensée critique.",
    ],
    "docs": [
        {"name": "MTU séances 1, 2, 3, 4, 6", "corpus": "MTU1,MTU2,MTU3,MTU4,MTU6", "label": "MTU"},
        {"name": "Prise_de_notes_MTU.pdf", "corpus": "NOTES", "label": PN},
    ],
    "missing": ["Séance 5 (non fournie)", "Chapitre 5 « Compétences complémentaires » (annoncé au plan, S1 p.2)"],
}

CHAPTERS = [
CH("mtu-1", "Outils numériques et modes d'enseignement", f"{S1} p.3-15", "Synchrone/asynchrone et six modes d'enseignement.",
   [
    S("Synchrone ou asynchrone ?", ["Synchrone : au même moment, en temps réel (en salle ou à distance) ; interaction immédiate.", "Asynchrone : à des moments différents ; flexibilité, contenu revisible (cours préenregistrés, forums, modules en ligne).", "La différence : le moment de l'interaction. Les deux se complètent."], f"{S1} p.4-8", defs=[
        D("Apprentissage synchrone", "Enseignants et étudiants interagissent au même moment (salle, visioconférence, webinaire).", f"{S1} p.5"),
        D("Apprentissage asynchrone", "Chacun accède aux contenus à un moment différent, à son rythme.", f"{S1} p.6")]),
    S("Les 6 modes d'enseignement", ["Cours en classe ; présentiel-hybride ; à distance-hybride ; à distance asynchrone ; à distance synchrone ; comodal.", "Hybride : séances en classe + à distance (synchrones ou asynchrones).", "Comodal : synchrone, chaque semaine l'étudiant choisit salle OU distance, même horaire."], f"{S1} p.9-14"),
    S("Activités", ["Associer chaque image au bon mode ; identifier le mode du cours de MTU ; visiter le site de l'établissement ; récupérer l'e-mail institutionnel et se connecter à Moodle."], f"{S1} p.15"),
   ],
   [
    single("Synchrone signifie :", ["En ligne uniquement", "Au même moment, en temps réel", "À son rythme", "Enregistré"], "Au même moment, en temps réel", "Cela peut se dérouler en salle ou à distance.", f"{S1} p.5", "easy", "course"),
    multi("Outils ASYNCHRONES :", ["Classe enregistrée", "E-mail", "Webinaire en direct", "Forum de discussion"], ["Classe enregistrée", "E-mail", "Forum de discussion"], "Le webinaire en direct est synchrone.", f"{S1} p.6-7", "medium"),
    single("Dans un cours comodal :", ["Tout le monde est en salle", "Tous suivent au même moment, en salle ou connectés", "Tout est préenregistré", "Aucun contact avec l'enseignant"], "Tous suivent au même moment, en salle ou connectés", "", f"{S1} p.14", "medium"),
    tf("Synchrone veut dire « en ligne ».", False, "Une classe en salle est aussi synchrone.", f"{S1} p.5", "easy"),
   ], [F("Synchrone vs asynchrone ?", "Synchrone : même moment ; asynchrone : moments différents.", f"{S1} p.4"), F("Les 6 modes ?", "En classe, présentiel-hybride, à distance-hybride, à distance asynchrone, à distance synchrone, comodal.", f"{S1} p.9")]),

CH("mtu-2", "Apprendre et s'organiser : styles d'apprentissage", f"{S1} p.16-21", "Registres sensoriels et trois styles d'apprentissage.",
   [S("Registres et styles", ["Registres sensoriels : vue, ouïe, toucher, goût, odorat ; connaître ses préférences optimise l'apprentissage.", "Visuel : images, graphiques, vidéos, schémas. Auditif : discours, discussions. Kinesthésique : pratique, manipulation, mouvement.", "Goût et odorat : associations mémorables (moins utilisés à l'école).", "Activité : test de 10 questions (A, B, C) pour identifier la mémoire la plus développée."], f"{S1} p.17-21")],
   [multi("Les trois grands styles d'apprentissage sont :", ["Visuel", "Auditif", "Kinesthésique", "Olfactif"], ["Visuel", "Auditif", "Kinesthésique"], "Goût et odorat : aides inattendues.", f"{S1} p.19", "easy", "course"),
    single("Un apprenant qui apprend en pratiquant est :", ["Visuel", "Auditif", "Kinesthésique", "Logique"], "Kinesthésique", "", f"{S1} p.19", "easy")],
   [F("Style kinesthésique ?", "J'apprends en pratiquant : activités concrètes, manipulation, mouvement.", f"{S1} p.19")]),

CH("mtu-3", "Gestion du temps, procrastination et stress", f"{S2} p.1-7 ; {S3} p.1-5", "Procrastination, types de temps, matrice d'Eisenhower, Pomodoro et stress.",
   [
    S("La procrastination", ["Remettre à plus tard l'exécution d'une tâche ; face au devoir ou face au vouloir.", "Causes : peur de l'échec, perfectionnisme, manque de motivation, émotions négatives, mauvaise organisation, impulsivité (réseaux, jeux), faible estime de soi, manque de confiance.", "Stratégies : objectifs clairs, gérer la peur de l'échec, gestion du temps, gérer le perfectionnisme, discipline personnelle."], f"{S2} p.1-3, p.7", defs=[D("Procrastination", "Fait de remettre à plus tard l'exécution d'une tâche importante.", f"{S2} p.1")]),
    S("Gérer son temps", ["Trois types de temps : créateur (valeur ajoutée), nécessaire (exécuter les tâches), inutile (perdu par inadvertance, habitude ou négligence).", "Urgent : conséquences immédiates ; important : objectifs à long terme.", "Matrice d'Eisenhower (urgence × importance) : à faire en priorité, à planifier, à déléguer, à abandonner."], f"{S2} p.4-6", defs=[D("Matrice d'Eisenhower", "Outil de gestion des tâches basé sur l'urgence et l'importance : 4 catégories.", f"{S2} p.6")]),
    S("Technique Pomodoro", ["25 minutes de travail sans interruption, puis pause de 5 minutes.", "Après la 4e période : pause plus longue de 15 à 30 minutes ; cocher une croix par « tomate » terminée."], f"{S3} p.1"),
    S("Formes de stress et problèmes académiques", ["Stress productif : tension qui stimule la performance. Stress paralysant/improductif : tension si élevée qu'on ne peut plus agir.", "10 problèmes académiques liés au stress : stress académique, syndrome de l'imposteur, burn-out, procrastination, manque de motivation, difficultés d'apprentissage, gestion du temps inefficace, problèmes de concentration, stress des examens, manque de planification."], f"{S3} p.3-5"),
   ],
   [
    single("Qu'est-ce que la procrastination ?", ["Une perception subjective du temps", "Le fait de remettre à plus tard une tâche importante", "Un comportement génétiquement hérité"], "Le fait de remettre à plus tard une tâche importante", "Annexe 2 du cours.", f"{S3} p.2", "easy", "course"),
    single("Utilité de la grille d'Eisenhower :", ["Classer les tâches selon leur priorité", "Évaluer les attentes de l'université", "Réduire le temps nécessaire"], "Classer les tâches selon leur priorité", "", f"{S3} p.2", "easy", "course"),
    single("Facteurs contribuant à la procrastination :", ["Le manque de motivation", "La peur de l'échec", "La difficulté des tâches", "Toutes les réponses ci-dessus"], "Toutes les réponses ci-dessus", "", f"{S3} p.2", "easy", "course"),
    fill("Dans la technique Pomodoro, on travaille ___ minutes puis on fait 5 minutes de pause.", ["25"], "Après 4 périodes : pause de 15 à 30 min.", f"{S3} p.1", "easy"),
    match("Associez le type de temps à sa définition.", [["Temps créateur", "Génère de la valeur ajoutée"], ["Temps nécessaire", "Requis pour exécuter les tâches"], ["Temps inutile", "Perdu par inadvertance, habitude ou négligence"]], "", f"{S2} p.4", "medium"),
    single("Une tâche importante mais non urgente doit être :", ["Abandonnée", "Planifiée / anticipée", "Déléguée immédiatement", "Ignorée"], "Planifiée / anticipée", "Les tâches importantes doivent être anticipées pour ne pas devenir urgentes.", f"{S2} p.5", "medium"),
   ], [F("Pomodoro ?", "25 min de travail + 5 min de pause ; après 4 cycles, pause de 15-30 min.", f"{S3} p.1"), F("Urgent vs important ?", "Urgent : conséquences immédiates. Important : objectifs à long terme, à anticiper.", f"{S2} p.5")]),

CH("mtu-4", "Recherche de l'information", f"{S4} p.1-7", "Techniques et outils de recherche : moteurs, types de recherche, bibliothèques.",
   [
    S("Recherche d'information", ["Acquérir et mettre à jour ses connaissances, authentifier en croisant les sources.", "Documents : monographies, articles de revues, thèses, vidéos ; ressources : catalogues, bases de données, moteurs web, portails spécialisés.", "Objectif : trier, hiérarchiser, corréler et structurer."], f"{S4} p.2-3"),
    S("Moteurs de recherche", ["Site permettant une recherche par mots-clés ; repose sur l'indexation préalable du contenu.", "Ouverts : sans limitation de contenu (Google, Yahoo, Bing). Restrictifs : limités à un type de contenu ou à une communauté (LinkedIn, WolframAlpha)."], f"{S4} p.4-5"),
    S("Types de recherche", ["Simple : informations générales. Avancée : critères (domaine, date, format, langue). Booléenne : opérateurs ET, OU, SAUF/NON.", "Bibliothèques domiciliées : sources fiables et pertinentes (livres, bases de données, e-books, archives)."], f"{S4} p.6-7"),
   ],
   [single("Google, Yahoo et Bing sont des moteurs de recherche :", ["Restrictifs", "Ouverts", "Privés", "Spécialisés images"], "Ouverts", "", f"{S4} p.5", "easy", "course"),
    multi("Opérateurs booléens cités :", ["ET", "OU", "SAUF", "PUIS"], ["ET", "OU", "SAUF"], "Le cours cite aussi NON.", f"{S4} p.6", "medium"),
    single("LinkedIn est un exemple de moteur :", ["Ouvert", "Restrictif", "Booléen", "Indexé"], "Restrictif", "", f"{S4} p.5", "medium")],
   [F("Recherche avancée ?", "Précise les résultats avec des critères : domaine, date, format de fichier, langue.", f"{S4} p.6")]),

CH("mtu-5", "Sélection de l'information", f"{S6} p.1-3", "Critères de qualité et techniques de sélection.",
   [S("Critères de qualité", ["Pertinence : lien avec le sujet.", "Validité : véracité et authenticité.", "Exactitude : précision, données non altérées.", "Intégralité : exhaustivité.", "Récence : actualité."], f"{S6} p.1-2"),
    S("Techniques de sélection", ["Lecture rapide : lecteur moyen 150-250 mots/min ; lecteur rapide > 300 mots/min ; survol, repérage, écrémage.", "Prise de notes : sélection et organisation des informations importantes ; pas de méthode universelle."], f"{S6} p.3")],
   [multi("Critères de qualité de sélection :", ["Pertinence", "Validité", "Récence", "Popularité"], ["Pertinence", "Validité", "Récence"], "Aussi exactitude et intégralité.", f"{S6} p.1", "easy", "course"),
    single("Le « repérage » en lecture rapide sert à :", ["Trouver rapidement une information précise", "Examiner les éléments clés", "Cerner les idées pertinentes", "Mémoriser"], "Trouver rapidement une information précise", "Survol : éléments clés ; écrémage : idées pertinentes.", f"{S6} p.3", "hard"),
    fill("Un lecteur rapide lit plus de ___ mots par minute.", ["300"], "Lecteur moyen : 150 à 250.", f"{S6} p.3", "medium")],
   [F("Les 5 critères de qualité ?", "Pertinence, validité, exactitude, intégralité, récence.", f"{S6} p.1")]),

CH("mtu-6", "Reformulation", f"{S6} p.5-7", "Reformuler avec ses propres mots : reflet et reformulation inversée.",
   [S("Types de reformulation", ["Facilite la communication en exprimant les idées plus clairement.", "« Reflet » : réexprimer avec des synonymes / en changeant l'organisation de la phrase.", "« Inversée » : passer de l'affirmatif au négatif ou l'inverse, pour montrer objectivité et compréhension."], f"{S6} p.7")],
   [single("La reformulation « reflet » consiste à :", ["Passer à la forme négative", "Réexprimer le contenu avec des synonymes", "Résumer en une ligne", "Traduire"], "Réexprimer le contenu avec des synonymes", "", f"{S6} p.7", "easy", "course"),
    single("La reformulation inversée :", ["Change le mode affirmatif en négatif ou inversement", "Ne change aucun mot", "Supprime les verbes", "Est un schéma"], "Change le mode affirmatif en négatif ou inversement", "", f"{S6} p.7", "medium")],
   [F("Reflet vs inversée ?", "Reflet : synonymes/réorganisation. Inversée : affirmatif ↔ négatif.", f"{S6} p.7")]),

CH("mtu-7", "Mémorisation", f"{S6} p.8-10", "Trois étapes de la mémoire et types de mémoire.",
   [S("Trois étapes", ["Encodage/décodage : format verbal, visuel ou sémantique.", "Conservation/classification : conservation temporaire ou rétention limitée.", "Restitution/rappel : spontané ou délibéré (révision, résolution)."], f"{S6} p.8-9"),
    S("Types de mémoire", ["Court terme : secondes ou minutes, capacité limitée (ex. numéro de téléphone).", "Long terme : informations persistantes si bien organisées, capacité illimitée."], f"{S6} p.10")],
   [single("La mémoire à court terme est caractérisée par :", ["Une capacité et une durée limitées", "Une capacité illimitée", "Une durée de plusieurs années", "Le stockage des normes sociales"], "Une capacité et une durée limitées", "", f"{S6} p.10", "easy", "course"),
    multi("Formats d'encodage :", ["Verbal", "Visuel", "Sémantique", "Thermique"], ["Verbal", "Visuel", "Sémantique"], "", f"{S6} p.8", "medium"),
    match("Associez l'étape à son nom.", [["Encodage/Décodage", "Traduire l'information en un format traitable"], ["Conservation/Classification", "Stocker pour garder une trace"], ["Restitution/Rappel", "Récupérer l'information stockée"]], "", f"{S6} p.8-9", "medium")],
   [F("3 étapes de la mémorisation ?", "Encodage/décodage, conservation/classification, restitution/rappel.", f"{S6} p.8-9")]),

CH("mtu-8", "Schématisation", f"{S6} p.11-12", "Types de schémas et caractéristiques pré-attentives.",
   [S("Schémas", ["Schéma : réseau de connaissances organisées reflétant la classification et la hiérarchisation du traitement de l'information.", "Schéma conceptuel (développer les pensées), heuristique (compétences de lecture), imagé (analyse).", "Utile pour : prise de notes, révision, travaux écrits, approfondissement.", "Caractéristiques pré-attentives : souligner, encadrer, espacer, agrandir, gras ; formes ou couleurs pour les graphiques."], f"{S6} p.11-12")],
   [single("Le schéma « heuristique » améliore :", ["Les compétences en lecture", "Les travaux d'analyse", "Le développement des pensées", "La mémoire sensorielle"], "Les compétences en lecture", "Conceptuel : pensées ; imagé : analyse.", f"{S6} p.11", "hard", "course"),
    multi("Caractéristiques pré-attentives :", ["Souligner", "Encadrer", "Mettre en gras", "Effacer"], ["Souligner", "Encadrer", "Mettre en gras"], "", f"{S6} p.12", "easy")],
   [F("Trois types de schémas ?", "Conceptuel, heuristique, imagé.", f"{S6} p.11")]),

CH("mtu-9", "Prise de notes", f"{PN} ; {S6} p.3", "Reconnaître et synthétiser l'essentiel d'un cours.",
   [S("Comment faire", ["Noter l'essentiel sans tout écrire ; repérer les répétitions et les phrases de transition (cependant, particulièrement, en conclusion, en raison de…).", "Organisation : date, titre, pages numérotées, plan du cours, présentation aérée, listes/tableaux/schémas."], PN),
    S("Règles d'or", ["Être concentré(e) : repos, alimentation, gestion du stress.", "Se préparer avant chaque cours (revoir le précédent, lire les documents de préparation).", "Créer son système d'abréviations et son code couleur.", "Reprendre ses notes en fin de journée."], PN)],
   [single("Un enseignant qui répète une information :", ["Cherche à transmettre un élément clé", "Perd le fil", "Fait une digression", "Ne prépare pas son cours"], "Cherche à transmettre un élément clé", "", PN, "easy", "course"),
    tf("Il faut écrire tout ce que dit l'enseignant.", False, "Il faut noter l'essentiel.", PN, "easy"),
    single("Quand compléter ses notes ?", ["À la fin de la journée", "Une semaine plus tard", "Jamais", "Avant le cours suivant seulement"], "À la fin de la journée", "Sinon on oublie le sens des espaces et symboles laissés.", PN, "medium")],
   [F("Que repérer pendant un cours ?", "Les répétitions et les phrases de transition (cependant, en conclusion…).", PN)]),

CH("mtu-10", "Résolution de problèmes et pensée critique", f"{S6} p.13-14", "Problématique, question de recherche, raisonnements inductif et déductif.",
   [S("Résolution de problèmes", ["Problématiser le fait (diagnostic) et son contexte (besoin insatisfait).", "La problématique décrit le problème ; la question de recherche mobilise les pistes à explorer.", "Qualités de la question : précise, claire, pertinente, originale, réaliste/réalisable."], f"{S6} p.13"),
    S("Pensée critique", ["Raisonnement fondé sur des postulats vérifiables.", "Induction : combiner observations et expériences pour une conclusion générale.", "Déduction : partir d'une théorie, la décomposer en hypothèses vérifiables par des tests, les confirmer ou les rejeter."], f"{S6} p.14")],
   [single("Le raisonnement déductif commence par :", ["L'énoncé d'une théorie", "Des observations", "Une conclusion", "Un schéma"], "L'énoncé d'une théorie", "", f"{S6} p.14", "medium", "course"),
    single("Le raisonnement inductif :", ["Combine des observations pour tirer une conclusion", "Part d'une théorie", "Rejette les données", "Est un type de schéma"], "Combine des observations pour tirer une conclusion", "", f"{S6} p.14", "medium"),
    multi("Qualités d'une bonne question de recherche :", ["Précise", "Claire", "Originale", "Vague"], ["Précise", "Claire", "Originale"], "Aussi pertinente et réaliste/réalisable.", f"{S6} p.13", "easy")],
   [F("Induction vs déduction ?", "Induction : observations → conclusion générale. Déduction : théorie → hypothèses testables.", f"{S6} p.14")]),
]
