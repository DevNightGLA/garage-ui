// Copies d'écran de la notice du Locataire, dans captures/locataire/.
// Prérequis : front sur localhost:4200 et back avec les données de démonstration (profil dev).
// MOT_DE_PASSE=… node notices/capturer-locataire.mjs   (mot de passe des comptes de démonstration, voir garage-api)
import { attendre } from './navigateur.mjs';
import { CARTE, LIGNES, MODALE, PAGE, ouvrirCaptures } from './outils-captures.mjs';

const { nav, taille, aller, cliquer, capturer, saisir, connexion } = await ouvrirCaptures('locataire');

try {
  await taille(1120, 720);
  // Compte au mot de passe temporaire : l'écran est le même pour tous les profils.
  await connexion('nouveau');
  await cliquer('app-auth-card button[type=submit]');
  await nav.jusqua("location.pathname === '/mot-de-passe-temporaire' || document.querySelectorAll('app-password-input').length === 3");
  await attendre(500);
  await capturer('mot-de-passe-temporaire', CARTE, 14);
  await nav.evaluer('sessionStorage.clear(), localStorage.clear()');

  await aller('/mot-de-passe-oublie', "document.querySelector('app-auth-card form')");
  await saisir('input[formcontrolname=identifiant]', 'mdupont');
  await capturer('mot-de-passe-oublie', CARTE, 14);

  await connexion('mdupont');
  await capturer('connexion', CARTE, 14);
  await cliquer('app-auth-card button[type=submit]');
  await nav.jusqua("document.querySelector('app-sidebar')");

  await aller('/garages', LIGNES);
  await capturer('ecran');
  await capturer('garages', PAGE, 12);
  await cliquer('tbody [aria-haspopup=true]');
  await capturer('garages-menu', '[role=menu], tbody tr:first-child', 10);
  await aller('/historique-loyers', LIGNES);
  await capturer('historique-loyers', PAGE, 12);
  await aller('/historique-locations?garage=7', LIGNES);
  await capturer('historique-locations', PAGE, 12);
  await aller('/locations', LIGNES);
  await capturer('locations', PAGE, 12);
  await cliquer('tbody tr:first-child .actions button');
  await capturer('location', MODALE, 14);
  await aller('/paiements', LIGNES);
  await capturer('paiements', PAGE, 12);
  await cliquer('tbody tr:last-child .icon-btn--round');
  await capturer('versements', MODALE, 14);
  // Un loyer en retard : novembre (le onzième bouton), réduit à la ligne du G12.
  await aller('/paiements', LIGNES);
  await cliquer('.mp__btn');
  await cliquer('.mp__month:nth-child(11)');
  await saisir('app-search-input input', 'G12');
  await nav.jusqua("document.querySelectorAll('tbody tr').length === 1");
  await attendre(400);
  await capturer('retard', 'thead, tbody', 0);
  await aller('/garages', LIGNES);
  await cliquer('button.sb__action');
  await capturer('mot-de-passe', MODALE, 14);

  await taille(390, 780, true);
  await aller('/paiements', LIGNES);
  await capturer('mobile-paiements');
  await cliquer('.shell__burger');
  await capturer('mobile-menu');
} finally {
  await nav.fermer();
}
