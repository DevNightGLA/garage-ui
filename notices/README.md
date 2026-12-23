# Notices d'utilisation

Une notice PDF par profil, téléchargée depuis le bas du menu de l'application (« Notice d'utilisation »).

| Fichier | Rôle |
| --- | --- |
| `locataire.html` | Texte de la notice du Locataire (une `<section class="page">` = une page A4) |
| `notice.css` | Mise en page commune à toutes les notices |
| `captures/<profil>/` | Copies d'écran, prises sur les données de démonstration |
| `generer.mjs` | Imprime les PDF dans `public/notices/` ; refuse une page qui déborde, une image absente ou un numéro faux dans la table des matières |
| `capturer-locataire.mjs` | Reprend les copies d'écran du Locataire |
| `donnees-locataire.sql` | Cas montrés dans la notice du Locataire (retard, paiement partiel, loyer à venir) |

- Après un changement de texte : `node notices/generer.mjs locataire`.
- Après un changement d'écran : front sur le port 4200, back avec le profil `dev` sur une base **jetable**, compléter les données avec
  `donnees-locataire.sql`, puis `MOT_DE_PASSE=… node notices/capturer-locataire.mjs` et `node notices/generer.mjs locataire`. Vérifier la
  place des repères numérotés. Les données sont datées de novembre et décembre 2026 et le texte cite leurs montants : les adapter ensemble.
- La page de garde affiche la version de `package.json` : régénérer les notices à chaque changement de version.
- Nouveau profil : créer `<profil>.html`, générer, puis déclarer le PDF dans `src/app/layout/notices.ts`.
