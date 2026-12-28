# EduSmart — Your Intelligent Learning Platform

Plateforme de préparation aux examens construite à partir de **vrais supports de cours** (Biologie cellulaire, Embryologie, MTU, Anatomie).
Backend FastAPI + SQLAlchemy, frontend React 19 + TypeScript + Tailwind + Recharts.

## Lancement rapide (sans Node, frontend déjà compilé)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```
Ouvrez <http://localhost:8000>. Au premier démarrage, la base est créée et les contenus sont chargés.

Comptes de démonstration (**à changer avant toute mise en ligne**, voir `.env.example`) :
| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@edusmart.app | Admin2026! |
| Étudiant | etudiant@edusmart.app | Etudiant2026! |

## Développement frontend
```bash
cd frontend && npm install && npm run dev      # http://localhost:5173 (proxy /api → :8000)
npm run build                                   # recompile frontend/dist, servi par FastAPI
```
Pour l'OCR des scans/images : installer Tesseract (`tesseract-ocr`, `tesseract-ocr-fra`, `-eng`, `-ara`) et `pip install pytesseract pillow pdf2image`.

## Configuration de l'IA (variables d'environnement côté serveur uniquement)
Copiez `backend/.env.example` en `backend/.env`, collez votre clé, relancez (lu automatiquement ; ignoré par Git). **Sans clé, rien n'est simulé** :
- fonctionnent : lecture des cours, QCM/examens/flashcards/planning/stats, recherche dans les cours, tuteur en mode « passages + références », fiche *extractive* (phrases du cours reprises telles quelles) ;
- nécessitent `LLM_API_KEY` + `LLM_MODEL` (+ `LLM_API_URL`) : réponses rédigées du tuteur (FR/AR), résumés IA, génération de QCM, flashcards, questions ouvertes, exercices, examens blancs. L'interface affiche alors précisément les variables manquantes.

## PostgreSQL / pgvector
`DATABASE_URL=postgresql+psycopg://…` + `pip install "psycopg[binary]"`. Les embeddings sont stockés en JSON par défaut ; pour la production, migrer la colonne vers `pgvector` (`CREATE EXTENSION vector`) et remplacer la similarité cosinus de `services/rag.py` par une requête `<=>`.

## Principes de contenu
- Chaque question/section porte une **origine** : *Cours du professeur*, *Dérivé du cours (à valider)*, *Généré par IA (à valider)*, *Source externe*.
- Chaque notion cite sa **page/diapositive** d'origine. Aucune référence bibliographique n'est inventée ; PubMed (si activé) n'affiche que les articles réellement renvoyés, avec lien et date de consultation.
- Les questions dérivées et générées sont à valider dans **Administration → Validation**.
- Supports non fournis (non inventés) : Biologie cellulaire unités IV–VI, MTU séance 5 / chapitre 5. Les diapositives d'anatomie sont des images : seules les informations clairement lisibles sont reprises (chapitres marqués « à vérifier »). Voir `Rapport_analyse_documents_EduSmart.md`.
- Les images d'anatomie proviennent des supports du professeur (crédits Getty/Alamy/Shutterstock/Visible Body/Netter) : usage pédagogique privé uniquement.

## Ressources & vidéos YouTube
Page « Ressources & vidéos » (menu), section « Ressources pour réviser » sous chaque chapitre et bloc sur le tableau de bord. Collez un lien YouTube, un site ou un PDF : la vidéo se lit dans la plateforme (lecteur youtube-nocookie), le titre/la chaîne sont pré-remplis si le serveur a accès à Internet. Un administrateur peut **partager** une ressource avec tous les étudiants ; sinon elle reste personnelle. Les ressources sont toujours étiquetées *source externe* (jamais présentées comme le cours du professeur), et aucun lien n'est inventé par la plateforme : le bouton « Chercher sur YouTube » ouvre simplement une recherche.

## Pages
Accueil · Inscription/Connexion · Tableau de bord · Modules · Détail module · Lecteur de cours · Fiches/génération · Tuteur IA · QCM · Examens blancs (+ examen final) · Flashcards (SM-2) · Planning · Statistiques · Documents · Paramètres · Administration.

## Tests rapides
`cd backend && PYTHONPATH=. python -c "from fastapi.testclient import TestClient; from app.main import app; ..."` (voir le dépôt) — les flux auth, quiz, cartes, planning, analytics, upload, recherche et admin ont été vérifiés de bout en bout, de même que le parcours navigateur (quiz → résultats, flashcards, planning, fiche, tuteur, thème sombre).


## Rubrique « Métier : sage-femme au Maroc »

Page d'orientation (menu **Métier : sage-femme**) : définition du métier, cadre légal (loi n° 44-13), formation (licence en ISPITS), concours d'accès, poursuite d'études, avec la liste des sources.

- Le contenu d'origine (`backend/app/seed/info_sage_femme.py`) ne reprend que des informations tirées de sources publiques citées ; il est toujours étiqueté **Source externe**, jamais présenté comme le cours du professeur. Aucun salaire n'est indiqué faute de source officielle.
- Les **administrateurs** peuvent tout modifier depuis l'application (bouton **Modifier** : titre, introduction, sections, icônes, sources, date de vérification) ou restaurer le contenu d'origine. Les modifications ne sont jamais écrasées au redémarrage.
- API : `GET /api/info/{slug}` (tous les utilisateurs connectés), `PUT /api/info/{slug}` et `POST /api/info/{slug}/reset` (administrateurs). Les liens sont validés côté serveur (http/https uniquement).
- Les chiffres (places, dates du concours) changent chaque année : vérifiez l'avis officiel sur ispits.sante.gov.ma.
