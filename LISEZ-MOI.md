# Mon budget

Appli de budget personnel. Aucune donnée ici : ce dossier ne contient que l'appli.
Les opérations restent sur l'appareil et dans le fichier « Mon budget.json ».
Ne dépose jamais ce fichier à côté de ceux-ci : ce dossier est public.

## Mettre en ligne (GitHub Pages)

1. Sur github.com, crée un compte personnel, puis un dépôt public nommé `budget`.
2. Dans le dépôt : Add file > Upload files, et dépose tous les fichiers de ce dossier (pas le dossier lui-même). Valide avec Commit changes.
3. Settings > Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis Save.
4. Après une à deux minutes, l'appli est à l'adresse `https://TON-NOM.github.io/budget/`.

## Installer sur l'iPhone et l'iPad

Ouvre l'adresse dans Safari, puis Partager > « Sur l'écran d'accueil ».
Saisis toujours depuis l'icône : Safari et l'appli installée ne partagent pas leurs données.

## Mettre à jour

Dépose les nouveaux fichiers par-dessus les anciens. L'appli propose de se recharger. Les données ne bougent pas.

## Bon à savoir

- Changer un budget ne modifie que le mois en cours et les suivants.
- Une recette datée du 25 ou après compte pour le mois suivant (réglable).
- Le solde calculé suit toutes les opérations saisies depuis le premier solde indiqué.
- Deux appareils : le fichier ouvert est fusionné. En cas de différence, la saisie la plus récente gagne.

## Feuille de route

- [x] 1.0 : point de la semaine, contrôle du solde, récurrentes, bilan, sauvegarde et fusion iPhone / iPad, import CSV, export Excel, hors ligne
- [x] 1.0.1 : rappel de sauvegarde visible sur l'accueil dès la première modification, réglages compris
- [ ] Bilan pensé pour l'iPad, avec l'évolution sur six mois (à maquetter)
- [ ] Projection de fin de mois
- [ ] Budgets annuels lissés (assurances, impôts, vacances)
- [ ] Report du reste d'un mois sur le suivant
