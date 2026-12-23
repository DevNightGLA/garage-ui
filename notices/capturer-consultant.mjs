// Copies d'écran propres à la notice du Consultant, dans captures/consultant/. Rien n'est enregistré : ce profil ne peut que consulter.
// Prérequis : instance jetable (SITE, http://localhost:4200 par défaut), données de démonstration (profil dev) complétées par
// donnees-gestionnaire.sql.
// SITE=… MOT_DE_PASSE=… node notices/capturer-consultant.mjs [chapitre…]
// Chapitres : ecran, garages, locataires, paiements, remarques, messages ; tous par défaut.
import { attendre } from './navigateur.mjs';
import { CARTE, LIGNES, MODALE, PAGE, ouvrirCaptures } from './outils-captures.mjs';

const { nav, taille, aller, cliquer, capturer, saisir, connexion, action } =
  await ouvrirCaptures('consultant');
const CHARGE = "!document.body.innerText.includes('Chargement')";

const chapitres = {
  async ecran() {
    await taille(1120, 800);
    await aller('/garages', LIGNES);
    for (const groupe of ['Locataires', 'Envoi', 'Statistiques'])
      await cliquer(`.sb__toggle >> ${groupe}`);
    await capturer('ecran', null, 0, {
      reperes: [
        ['.shell__burger', 'droite'],
        ['.ls__btn', 'gauche'],
        ['.sb__link', 'gauche'],
        ['app-filter-buttons button:last-child', 'droite'],
        ['app-search-input', 'droite'],
        ['th >> Remarques', 'haut'],
        ['th >> Actions', 'haut'],
        ['.sb__user', 'gauche'],
      ],
    });
    await taille(1120, 720);
    await aller(
      '/tableau-de-bord',
      `${CHARGE} && document.querySelectorAll('.task-row').length > 5`,
    );
    await capturer('tableau-de-bord', PAGE, 12, {
      largeur: 108,
      reperes: [
        ['.kpi', 'haut'],
        ['app-task-card >> Impayés', 'haut'],
        ['app-task-card >> Remarques', 'haut'],
        ['app-task-card >> Avis', 'haut'],
      ],
    });
  },
  async garages() {
    await aller('/garages', LIGNES);
    await capturer('garages', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['th:nth-child(2)', 'haut'],
        ['th >> Loyer', 'haut'],
        ['th >> Remarques', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Historique', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await action('G01', 0);
    await capturer('garage', MODALE, 14);
    await aller('/historique-loyers', `${LIGNES} && document.querySelector('.pick')`);
    await capturer('historique-loyers', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['.pick', 'droite'],
        ['.gh__numero', 'droite'],
        ['.lh .icon-btn', 'gauche'],
      ],
    });
  },
  async locataires() {
    await aller('/locataires', LIGNES);
    await capturer('locataires', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['th >> Remarques', 'haut'],
        ['th >> Garage', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await aller('/locations', LIGNES);
    await capturer('locations', PAGE, 12, {
      hauteur: 500,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['th >> Fin', 'haut'],
        ['th >> Clés', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await action('G04', 0);
    await capturer('location', MODALE, 14);
  },
  async paiements() {
    await aller('/paiements', LIGNES);
    await capturer('paiements', PAGE, 12, {
      largeur: 150,
      hauteur: 760,
      reperes: [
        ['.mois button', 'droite'],
        ['.kpi', 'gauche'],
        ['app-filter-buttons button:last-child', 'droite'],
        ['th >> Montant', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await action('G09', 0);
    await capturer('versements', MODALE, 14);
  },
  async remarques() {
    await aller('/garages', LIGNES);
    await nav.evaluer(`[...document.querySelectorAll('tbody tr')].find((tr) => tr.textContent.includes('G03'))
      .querySelector('app-remarques-button button').click()`);
    await nav.jusqua("document.querySelectorAll('.rem').length === 3");
    await attendre(400);
    await capturer('remarques', PAGE, 12, {
      largeur: 142,
      reperes: [
        ['.back-link', 'droite'],
        ['.rem__actions', 'gauche'],
        ['.rem__resolu', 'droite'],
      ],
    });
  },
  async messages() {
    await aller('/avis-de-loyer', LIGNES);
    await capturer('avis', PAGE, 12, {
      largeur: 130,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['th >> Loyer', 'haut'],
        ['tbody tr .actions', 'gauche'],
      ],
    });
    await action('G01', 0);
    await attendre(500);
    await capturer('avis-apercu', MODALE, 14);
    await aller('/relances', LIGNES);
    await capturer('relances', PAGE, 12, {
      largeur: 130,
      reperes: [['tbody tr .actions', 'gauche']],
    });
    await aller('/message-libre', CHARGE);
    await attendre(600);
    await capturer('message-libre', PAGE, 12);
  },
};

const demandes = process.argv.slice(2);
try {
  await taille(1120, 720);
  if (!demandes.length || demandes.includes('ecran')) {
    await aller('/mot-de-passe-oublie', "document.querySelector('app-auth-card form')");
    await saisir('input[formcontrolname=identifiant]', 'consultant');
    await capturer('mot-de-passe-oublie', CARTE, 14);
  }
  await connexion('consultant');
  if (!demandes.length || demandes.includes('ecran')) await capturer('connexion', CARTE, 14);
  await cliquer('app-auth-card button[type=submit]');
  await nav.jusqua("document.querySelector('app-sidebar')");
  await attendre(600);
  for (const [nom, prendre] of Object.entries(chapitres)) {
    if (demandes.length && !demandes.includes(nom)) continue;
    await taille(1120, 720);
    await prendre();
  }
} finally {
  await nav.fermer();
}
