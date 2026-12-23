# Notices d'utilisation

Une notice PDF par profil, téléchargée depuis le bas du menu de l'application (« Notice d'utilisation »).

| Fichier | Rôle |
| --- | --- |
| `<profil>.html` | Texte de la notice : `locataire`, `gestionnaire` (une `<section class="page">` = une page A4) |
| `notice.css` | Mise en page commune à toutes les notices |
| `couverture.svg` | Dessin de la page de garde, commun à toutes les notices |
| `captures/<profil>/` | Copies d'écran, prises sur les données de démonstration |
| `generer.mjs` | Imprime les PDF dans `public/notices/` ; refuse une page qui déborde, une image absente ou un numéro faux dans la table des matières |
| `capturer-<profil>.mjs` | Reprend les copies d'écran du profil, sans rien enregistrer dans l'application |
| `outils-captures.mjs` | Navigation, saisie et copie d'écran, communes à ces scripts |
| `donnees-<profil>.sql` | Cas montrés dans la notice (retard, paiement partiel, loyer à venir…) |

- Après un changement de texte : `node notices/generer.mjs <profil>`.
- Après un changement d'écran : front sur le port 4200, back avec le profil `dev` sur une base **jetable**, compléter les données avec
  `donnees-<profil>.sql` (une base par profil), puis `MOT_DE_PASSE=… node notices/capturer-<profil>.mjs` et `node notices/generer.mjs <profil>`.
  Les données sont datées de novembre et décembre 2026 et le texte cite leurs montants : les adapter ensemble.
- Captures du Gestionnaire : par chapitre et en parallèle, par exemple `capturer-gestionnaire.mjs garages locataires`. Le script affiche la place
  calculée des repères numérotés (`--x`, `--y`) ; celle de la notice a parfois été décalée à la main pour ne cacher aucun texte : vérifier chaque page.
- La page de garde affiche la version de `package.json` : régénérer les notices à chaque changement de version.
- Nouveau profil : créer `<profil>.html` avec la même page de garde (nom du profil et phrase d'accroche adaptés à ce qu'il voit ou gère), générer,
  puis déclarer le PDF dans `src/app/layout/notices.ts`. Un PDF ajouté pendant que le front tourne répond 404 : le redémarrer.
