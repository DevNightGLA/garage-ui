# Notices d'utilisation

Une notice PDF par profil, téléchargée depuis le bas du menu de l'application (« Notice d'utilisation »).

| Fichier | Rôle |
| --- | --- |
| `<profil>.html` | Texte de la notice : `locataire`, `gestionnaire`, `consultant`, `admin` (une `<section class="page">` = une page A4) |
| `notice.css` | Mise en page commune à toutes les notices |
| `couverture.svg` | Dessin de la page de garde, commun à toutes les notices |
| `captures/<profil>/` | Copies d'écran, prises sur les données de démonstration |
| `generer.mjs` | Imprime les PDF dans `public/notices/` ; refuse une page qui déborde, une image absente ou un lien sans page |
| `capturer-<profil>.mjs` | Reprend les copies d'écran du profil, sans rien enregistrer dans l'application (sauf `compte`, voir plus bas) |
| `outils-captures.mjs` | Navigation, saisie et copie d'écran, communes à ces scripts |
| `donnees-<profil>.sql` | Cas montrés dans la notice (retard, paiement partiel, loyer à venir…). Admin et Consultant : celles du Gestionnaire |
| `activite-admin.mjs` | Quelques opérations faites par l'API, pour que le journal d'audit de l'Admin ait un contenu |

- Après un changement de texte : `node notices/generer.mjs <profil>`.
- **Pages reprises** : `<template data-reprise="gestionnaire#paiements"></template>` insère la page du Gestionnaire qui porte cet identifiant. L'Admin
  et le Consultant reprennent ainsi les pages communes : les corriger dans `gestionnaire.html`, avec un texte valable pour tous, puis régénérer
  **toutes** les notices (`node notices/generer.mjs`).
- Numéros de page, de chapitre, de la table des matières et des renvois (`<a class="renvoi" href="#paiement">`) : calculés à la génération.
- Après un changement d'écran : front sur le port 4200, back avec le profil `dev` sur une base **jetable**, compléter les données avec
  `donnees-<profil>.sql` (une base par profil), puis `MOT_DE_PASSE=… node notices/capturer-<profil>.mjs` et `node notices/generer.mjs <profil>`.
  Les données sont datées de novembre et décembre 2026 et le texte cite leurs montants : les adapter ensemble.
- Captures du Gestionnaire : par chapitre et en parallèle, par exemple `capturer-gestionnaire.mjs garages locataires`. Le script affiche la place
  calculée des repères numérotés (`--x`, `--y`) ; celle de la notice a parfois été décalée à la main pour ne cacher aucun texte : vérifier chaque page.
- `SITE=http://localhost:4201` fait travailler les scripts sur une autre adresse que `localhost:4200`, pour laisser de côté l'application en cours d'usage.
- Captures de l'Admin : lancer `activite-admin.mjs` une fois, puis `capturer-admin.mjs`. Son chapitre `compte` crée un utilisateur pour montrer le mot de
  passe temporaire : le lancer en dernier, une seule fois par base. C'est le seul script de captures qui enregistre quelque chose.
- La page de garde affiche la version de `package.json` : régénérer les notices à chaque changement de version.
- Nouveau profil : créer `<profil>.html` avec la même page de garde (nom du profil et phrase d'accroche adaptés à ce qu'il voit ou gère), générer,
  puis déclarer le PDF dans `src/app/layout/notices.ts`. Un PDF ajouté pendant que le front tourne répond 404 : le redémarrer.
