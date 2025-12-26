# 🧠 Vidéographie 5.0 - Google Drive + Transcription Gemini

**Plateforme de métacognition collaborative avec stockage Google Drive et transcription IA**

---

## 🎯 **CONCEPT**

Vidéographie est un outil de **métacognition et introspection** qui permet d'**extérioriser, archiver et revisiter** tes réflexions pour améliorer ta pensée.

### **Philosophie : Transformer l'extériorisation en métacognition active**

```
Idée → Extériorisation → Archivage → Revisitation → Réflexion → Amélioration
```

---

## 🏛️ **LES 3 PILIERS**

### **1. EXTÉRIORISATION** 📹
Capte tes pensées avec des outils puissants :
- **Google Drive** : Stockage vidéos/présentations
- **Gemini** : Transcription et analyse IA
- **Notebook LM** : Débats audio objectifs
- **Suno** : Incarnation émotionnelle musicale

### **2. ARCHIVAGE INTELLIGENT** 🗂️
Organisation par :
- **Nature** : Réflexion, Projet, Idée (keywords principaux)
- **Type** : Vidéo, Présentation, Débat, Musique
- **Keywords secondaires** : Tags multiples personnalisables
- **Transcription Gemini** : Contenu textuel analysable

### **3. REVISITATION & MÉTACOGNITION** 🔄
- **Filtrage avancé** par type et keywords
- **Recherche textuelle** dans titres/descriptions/transcriptions
- **Lecture vidéo intégrée** (iframe Google Drive)
- **Analyse des patterns** de pensée

---

## 👥 **SYSTÈME MULTI-UTILISATEURS**

**2 utilisateurs** avec comptes sécurisés :
- **Mélissa** (`melissa-2024` / `melissa123`)
- **Romain** (`romain-2024` / `romain123`)

**Fonctionnalités** :
- Modification de mot de passe intégrée
- Collections personnelles privées
- Authentification sécurisée

---

## 📱 **PAGES PRINCIPALES**

### **1. CONNEXION** 🔐
- Sélection utilisateur
- Authentification par mot de passe
- Modification de mot de passe

### **2. MES RÉFLEXIONS** 📚 (Page d'accueil)
- Affichage de toutes tes réflexions archivées
- Preview vidéo Google Drive intégrée
- Filtres : Type (Vidéo/Présentation/Débat/Musique)
- Recherche textuelle
- Actions : Supprimer, Transcrire

### **3. CRÉER** ✨
**Outils d'extériorisation** :
- **Google Drive** : Upload vidéos/présentations
- **Gemini** : Transcription et analyse
- **Notebook LM** : Débats audio
- **Suno** : Création musicale

**Formulaire d'archivage** :
- Lien Google Drive
- Titre et description
- Mot-clé principal (Réflexion/Projet/Idée)
- Mots-clés secondaires (multi-tags)
- Type de contenu

---

## 💾 **ARCHITECTURE DE DONNÉES**

### **Table `videos`**
| Champ | Type | Description |
|-------|------|-------------|
| `id` | text | UUID unique |
| `user_id` | text | ID utilisateur |
| `user_name` | text | Nom utilisateur |
| **`video_url`** | **text** | **URL Google Drive** |
| `title` | text | Titre |
| `description` | text | Description |
| `type` | text | video/presentation/debat/musique |
| `keyword_main` | text | Réflexion/Projet/Idée |
| `keywords_secondary` | array | Tags multiples |
| `is_showcase` | bool | Partagé (non utilisé) |
| `showcase_date` | datetime | Date partage |
| **`transcription`** | **rich_text** | **Transcription Gemini** |
| **`transcription_date`** | **datetime** | **Date transcription** |

### **Table `keywords`**
| Champ | Type | Description |
|-------|------|-------------|
| `id` | text | UUID |
| `label` | text | Nom (Réflexion/Projet/Idée) |
| `usage_count` | number | Nombre d'utilisations |

### **Table `users`**
| Champ | Type | Description |
|-------|------|-------------|
| `id` | text | ID unique (ex: melissa-2024) |
| `name` | text | Prénom |
| `avatar_icon` | text | Emoji avatar |
| `avatar_color` | text | Couleur (optionnel) |
| `password` | text | Mot de passe |

---

## 🚀 **GUIDE D'UTILISATION**

### **1. Comment partager un fichier Google Drive ?**

1. **Upload** ton fichier sur Google Drive
2. **Clic droit** → "Partager"
3. Choisir **"Accessible à tous avec le lien"** ou partager avec les 4 utilisateurs
4. **Copier le lien** (format accepté : `https://drive.google.com/file/d/[FILE_ID]/view`)

### **2. Comment archiver une réflexion ?**

1. **Connexion** avec ton compte
2. **Page Créer** → Sélectionne le type (Vidéo/Présentation/Débat/Musique)
3. **Colle le lien Google Drive**
4. Remplis : Titre, Description
5. Choisis : Mot-clé principal (Réflexion/Projet/Idée)
6. Ajoute : Mots-clés secondaires (tags)
7. **Enregistrer**

### **3. Comment transcrire une vidéo avec Gemini ?**

**Option 1 : Manuel** (actuellement)
1. Sur une carte de réflexion, clique **"Transcrire"**
2. Gemini s'ouvre automatiquement
3. Importe ton fichier Drive
4. Demande : *"Transcris cette vidéo en détail"*
5. Copie la transcription

**Option 2 : Automatique** (bientôt)
- API Gemini intégrée
- Transcription automatique en 1 clic
- Stockage direct en base de données

### **4. Formats Google Drive acceptés**

✅ Acceptés :
```
https://drive.google.com/file/d/FILE_ID/view
https://drive.google.com/file/d/FILE_ID/edit
https://drive.google.com/open?id=FILE_ID
```

❌ Non acceptés :
```
Liens privés sans partage
Dossiers (seulement fichiers individuels)
```

---

## 🛠️ **TECHNOLOGIES**

- **HTML5** : Structure sémantique
- **CSS3** : Design glassmorphism, animations GPU, responsive mobile-first
- **JavaScript ES6+** : Logique applicative
- **RESTful Table API** : Persistance de données
- **Google Drive API** : Stockage et preview vidéos
- **Font Awesome 6** : Icônes
- **Google Fonts (Inter)** : Typographie moderne

---

## 🎨 **DESIGN - PREMIUM EDITION**

- **Mobile-First** responsive
- **Glassmorphism** avec effets de transparence
- **Système de gradient** (violet → rose)
- **Micro-interactions** fluides
- **Ombres superposées** pour profondeur
- **Animations GPU-accelerated** pour performance

---

## 📊 **NOUVEAUTÉS VERSION 5.0**

### ✨ **Changements majeurs**
1. **Google Drive au lieu de YouTube** :
   - Stockage contrôlé
   - Pas de limitations de plateforme
   - Confidentialité totale

2. **Système de transcription Gemini** :
   - Champ `transcription` en DB
   - Bouton "Transcrire" sur chaque réflexion
   - Preview transcription sur les cartes
   - Intégration Gemini directe

3. **Keywords simplifiés** :
   - **Principaux** : Réflexion, Projet, Idée (au lieu de 8+)
   - **Secondaires** : Multi-tags libres

4. **Interface améliorée** :
   - Preview vidéo Drive intégrée (iframe)
   - Affichage transcription si disponible
   - Boutons adaptés (Drive, Gemini)

5. **Architecture nettoyée** :
   - Page "Organiser" supprimée
   - Menu réduit à 2 pages (Mes Réflexions + Créer)
   - Modification mot de passe intégrée

---

## 🔮 **ÉVOLUTIONS FUTURES**

- **API Gemini automatique** : Transcription 1-clic
- **Recherche par contenu** : Dans les transcriptions
- **Résumé automatique** : Génération Gemini
- **Tags automatiques** : Suggestion IA
- **Statistiques** : Visualisation patterns de pensée
- **Dark Mode**
- **Export PDF/Markdown**

---

## 📦 **DÉPLOIEMENT**

### **Via l'interface "Publier"**
1. Onglet **"Publier"**
2. Clic sur **"Deploy"**
3. Attendre le déploiement (Cloudflare Pages)
4. URL générée automatiquement

### **Post-déploiement : Initialisation manuelle**
Sur la première utilisation :
1. Ouvre la **console** (F12)
2. Tape : `await initializeDatabase()`
3. Attendre la création des utilisateurs et keywords
4. Recharger la page (F5)
5. Se connecter normalement

---

## 🏆 **POINTS FORTS**

✅ **Contrôle total** : Tes fichiers sur ton Drive  
✅ **Transcription illimitée** : Gemini sans limites  
✅ **Multi-utilisateurs** : 4 comptes sécurisés  
✅ **Recherche puissante** : Filtres + texte + transcriptions  
✅ **Mobile-first** : Interface optimisée smartphone  
✅ **Premium design** : Glassmorphism futuriste  

---

## 📞 **SUPPORT**

Pour toute question sur :
- Partage Google Drive
- Transcription Gemini
- Connexion/Mot de passe
- Bugs/Features

→ Contacte Romain

---

## 📝 **CHANGELOG**

### **Version 5.0** (2025-01-20)
- ✅ Migration YouTube → Google Drive
- ✅ Système de transcription Gemini (structure)
- ✅ Keywords simplifiés (Réflexion/Projet/Idée)
- ✅ Modification mot de passe intégrée
- ✅ Preview vidéo Drive intégrée
- ✅ Interface nettoyée (2 pages principales)

### **Version 4.0**
- Système multi-utilisateurs (4 comptes)
- Keywords personnalisables
- Likes et commentaires (désactivés)

### **Version 3.0**
- Page "Journal" avec double filtrage
- Types de contenu : Vidéo/Présentation/Débat/Musique

---

**Vidéographie 5.0** - *Transforme ta pensée en connaissance* 🧠✨
