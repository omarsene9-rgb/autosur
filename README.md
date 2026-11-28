# AutoSur.sn – Plateforme de l'automobiliste sénégalais

Application web (front-end) prête à l'emploi : tableau de bord, pages avec tableau de bord, redirections entre pages, pagination et filtres.

## Structure

```
autosur/
├── index.html      # Page principale (connexion + application)
├── css/
│   └── style.css   # Styles
├── js/
│   └── app.js      # Logique, données de démonstration, pages
└── README.md
```

## Lancer dans VS Code

1. `Fichier > Ouvrir un dossier…` puis choisir le dossier `autosur`.
2. Installer l'extension **Live Server** (Ritwick Dey).
3. Clic droit sur `index.html` > **Open with Live Server**.

Sans extension : double-cliquez sur `index.html` (ouverture directe dans le navigateur, aucun serveur requis).

## Connexion (démo)

- Téléphone : `77 123 45 67` (ou un e-mail valide)
- Cliquer sur « Recevoir le code OTP », code : `123456`
- Profil : Automobiliste ou Administrateur (pages Statistiques et Utilisateurs réservées à l'admin)

## Fonctionnalités

- Tableau de bord global + tableau de bord sur chaque page
- Liens de redirection entre toutes les pages
- Tableaux avec recherche, filtres, période, tri et pagination
- Véhicules, coffre-fort, alertes, assurance (commission 5–12 %), visite technique (1 500–3 000 FCFA), démarches carte grise, SOS Panne géolocalisé, prestataires, paiements Wave / Orange Money, historique, profil (2FA)

## Données

Stockées dans le navigateur (localStorage). Bouton « Réinitialiser les données » dans la page Profil.

## Étape suivante (production)

Backend/API (Node.js, Laravel, Django…), base de données, passerelle SMS pour l'OTP, API Wave / Orange Money, stockage sécurisé des fichiers.
