// Copies d'écran de la notice du Gestionnaire, dans captures/gestionnaire/. Rien n'est enregistré : les fenêtres sont remplies puis quittées.
// Prérequis : front sur localhost:4200, back avec les données de démonstration (profil dev) complétées par donnees-gestionnaire.sql.
// MOT_DE_PASSE=… node notices/capturer-gestionnaire.mjs [chapitre…]   (mot de passe des comptes de démonstration, voir garage-api)
// Chapitres : acces, pilotage, garages, locataires, locations, paiements, remarques, messages, compte ; tous par défaut.
import { attendre } from './navigateur.mjs';
import { CARTE, LIGNES, MODALE, PAGE, ouvrirCaptures } from './outils-captures.mjs';

const { nav, taille, aller, cliquer, capturer, saisir, connexion } =
  await ouvrirCaptures('gestionnaire');
const CHARGE = "!document.body.innerText.includes('Chargement')";

/** Remplit un champ de fenêtre d'après son libellé. */
const remplir = (libelle, valeur) =>
  nav.evaluer(`(() => {
    const champ = [...document.querySelectorAll('app-form-field')]
      .find((f) => f.textContent.trim().startsWith(${JSON.stringify(libelle)})).querySelector('input, select');
    if (champ.tagName === 'SELECT') {
      champ.selectedIndex = [...champ.options].findIndex((o) => o.text.trim().startsWith(${JSON.stringify(valeur)}));
      champ.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      champ.value = ${JSON.stringify(valeur)};
      champ.dispatchEvent(new Event('input', { bubbles: true }));
      champ.dispatchEvent(new Event('blur', { bubbles: true }));
    }
  })()`);
/** Écrit au clavier dans l'éditeur riche. */
const ecrire = async (texte) => {
  await nav.evaluer("document.querySelector('.ql-editor').focus()");
  await nav.envoyer('Input.insertText', { text: texte });
  await attendre(200);
};
/** Clique une action de la ligne qui contient le texte. */
const action = async (ligne, rang) => {
  await nav.evaluer(`[...document.querySelectorAll('tbody tr')].find((tr) => tr.textContent.includes(${JSON.stringify(ligne)}))
    .querySelectorAll('.actions button')[${rang}].click()`);
  await attendre(500);
};

const chapitres = {
  async acces() {
    // Compte au mot de passe temporaire : l'écran est le même pour tous les profils.
    await connexion('nouveau');
    await cliquer('app-auth-card button[type=submit]');
    await nav.jusqua("document.querySelectorAll('app-password-input').length === 3");
    await attendre(500);
    await capturer('mot-de-passe-temporaire', CARTE, 14, {
      largeur: 56,
      reperes: [['app-password-input', 'gauche']],
    });
    await nav.evaluer('sessionStorage.clear(), localStorage.clear()');

    await aller('/mot-de-passe-oublie', "document.querySelector('app-auth-card form')");
    await saisir('input[formcontrolname=identifiant]', 'gestionnaire');
    await capturer('mot-de-passe-oublie', CARTE, 14);

    await connexion('gestionnaire');
    await capturer('connexion', CARTE, 14);
  },
  async pilotage() {
    await taille(1120, 800);
    await aller('/locataires', LIGNES);
    // Trois groupes du menu repliés, pour que son pied soit visible.
    for (const groupe of ['Garages', 'Envoi', 'Statistiques'])
      await cliquer(`.sb__toggle >> ${groupe}`);
    await capturer('ecran', null, 0, {
      reperes: [
        ['.shell__burger', 'droite'],
        ['.ls__btn', 'gauche'],
        ['.sb__link', 'droite'],
        ['app-filter-buttons button:last-child', 'droite'],
        ['app-search-input', 'droite'],
        ['.btn--primary', 'gauche'],
        ['th:last-child', 'gauche'],
        ['.sb__user', 'droite'],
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
    for (const [page, nom] of [
      ['loyers-encaisses', 'stat-loyers'],
      ['taux-occupation', 'stat-occupation'],
      ['repartition', 'stat-repartition'],
      ['remarques', 'stat-remarques'],
    ]) {
      await aller(`/statistiques/${page}`, `${CHARGE} && document.querySelector('.st-card')`);
      await attendre(1200);
      await capturer(nom, PAGE, 12);
    }
  },
  async garages() {
    await aller('/garages', LIGNES);
    await capturer('garages', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Nouveau', 'gauche'],
        ['th:nth-child(2)', 'haut'],
        ['th >> Loyer', 'haut'],
        ['th >> Remarques', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Historique', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await cliquer('.btn--primary >> Nouveau garage');
    await attendre(400);
    await remplir('Clés', '2');
    await remplir('Réserve', '1');
    await remplir('Loyer mensuel', '85');
    await remplir('Début du loyer', '01/01/2027');
    await capturer('garage-nouveau', MODALE, 14, {
      largeur: 72,
      reperes: [
        ['app-form-field >> Numéro', 'bord'],
        ['app-form-field >> Clés', 'bord'],
        ['app-form-field >> Statut', 'bord'],
        ['app-form-field >> Loyer', 'bord'],
      ],
    });
    await aller('/garages', LIGNES);
    await action('G01', 1);
    await cliquer('app-confirm .btn--primary');
    await attendre(500);
    await capturer('garage-suppression', MODALE, 14);
    await aller('/historique-loyers', `${LIGNES} && document.querySelector('.pick')`);
    await capturer('historique-loyers', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['.pick', 'droite'],
        ['.gh__numero', 'droite'],
        ['.btn--primary >> Nouveau', 'gauche'],
        ['.lh .icon-btn', 'gauche'],
      ],
    });
    await cliquer('.pick >> G12');
    await attendre(400);
    await cliquer('.btn--primary >> Nouveau loyer');
    await remplir('Montant', '94');
    await remplir('Date de début', '01/03/2027');
    await capturer('loyer-nouveau', MODALE, 14, {
      largeur: 66,
      reperes: [
        ['app-form-field >> Montant', 'bord'],
        ['app-form-field >> Date', 'bord'],
      ],
    });
    await aller('/historique-locations', `${LIGNES} && document.querySelector('.pick')`);
    await cliquer('.pick >> G07');
    await attendre(500);
    await capturer('historique-locations', PAGE, 12, {
      largeur: 164,
      hauteur: 560,
      reperes: [
        ['.pick >> G07', 'droite'],
        ['.lh__avatar', 'gauche'],
        ['.lh th:last-child', 'haut'],
      ],
    });
  },
  async locataires() {
    await aller('/locataires', LIGNES);
    await capturer('locataires', PAGE, 12, {
      hauteur: 560,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Nouveau', 'gauche'],
        ['th >> Remarques', 'haut'],
        ['th >> Garage', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await cliquer('.btn--primary >> Nouveau locataire');
    await remplir('Civilité', 'M.');
    await remplir('Nom', 'Simon');
    await remplir('Prénom', 'Nathan');
    await remplir('Rue', 'Rue du Parc');
    await remplir('N°', '18');
    await remplir('Code postal', '1000');
    await remplir('Localité', 'Bruxelles');
    await remplir('Téléphone 1', '0470 00 00 11');
    await remplir('E-mail', 'nathan.simon@example.com');
    await capturer('locataire-nouveau', MODALE, 14, {
      largeur: 100,
      reperes: [
        ['app-form-field >> Civilité', 'bord'],
        ['app-form-field >> Rue', 'bord'],
        ['app-form-field >> Téléphone 1', 'bord'],
        ['app-form-field >> E-mail', 'bord'],
      ],
    });
    await aller('/chronologie', `${CHARGE} && document.querySelector('.pick')`);
    await cliquer('.pick >> PD');
    await attendre(700);
    await capturer('chronologie', PAGE, 12, {
      hauteur: 720,
      reperes: [
        ['app-pick-list app-filter-buttons button:last-child', 'droite'],
        ['.ch__name', 'droite'],
        ['app-stat-tiles', 'haut'],
        ['.panel__actions app-filter-buttons button', 'gauche'],
      ],
    });
  },
  async locations() {
    await aller('/locations', LIGNES);
    await capturer('locations', PAGE, 12, {
      hauteur: 500,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Nouvelle', 'gauche'],
        ['th >> Fin', 'haut'],
        ['th >> Clés', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await action('G04', 0);
    await capturer('location-fin', MODALE, 14, {
      largeur: 76,
      reperes: [
        ['app-form-field >> Début', 'bord'],
        ['app-form-field >> Date de fin', 'droite'],
        ['app-form-field >> Clés', 'bord'],
      ],
    });
    await aller('/locations', LIGNES);
    await cliquer('.btn--primary >> Nouvelle location');
    await attendre(500);
    await saisir('.picker__field', 'willems');
    await attendre(800);
    await cliquer('.picker__row >> WILLEMS');
    await remplir('Garage libre', 'G08');
    await remplir('Début', '01/01/2027');
    await attendre(700);
    await capturer('location-nouvelle', MODALE, 14, {
      largeur: 82,
      reperes: [
        ['app-form-field >> Locataire', 'bord'],
        ['app-form-field >> Garage', 'bord'],
        ['app-form-field >> Clés', 'bord'],
        ['.lf-info', 'bord'],
      ],
    });
  },
  async paiements() {
    await aller('/paiements', LIGNES);
    await capturer('paiements', PAGE, 12, {
      largeur: 150,
      hauteur: 760,
      reperes: [
        ['.mois button', 'droite'],
        ['.kpi', 'haut'],
        ['app-filter-buttons button:last-child', 'droite'],
        ['th >> Montant', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await action('G12', 0);
    await capturer('paiement-total', MODALE, 14);
    await aller('/paiements', LIGNES);
    await action('G12', 1);
    await remplir('Montant reçu', '40');
    await capturer('paiement-partiel', MODALE, 14, {
      largeur: 66,
      reperes: [
        ['app-form-field >> Montant', 'bord'],
        ['app-form-field >> Mode', 'bord'],
        ['app-form-field >> Payé', 'bord'],
      ],
    });
    await aller('/paiements', LIGNES);
    await action('G09', 2);
    await capturer('versements', MODALE, 14, {
      largeur: 84,
      reperes: [
        ['.vd__totaux', 'bord'],
        ['.vd tbody tr', 'bord'],
        ['.vd .icon-btn', 'haut'],
      ],
    });
  },
  async remarques() {
    await aller('/garages', LIGNES);
    await nav.evaluer(`[...document.querySelectorAll('tbody tr')].find((tr) => tr.textContent.includes('G03'))
      .querySelector('app-remarques-button button').click()`);
    await nav.jusqua("document.querySelectorAll('.rem').length === 3");
    await attendre(400);
    await capturer('remarques', PAGE, 12, {
      largeur: 150,
      reperes: [
        ['.back-link', 'droite'],
        ['.btn--primary >> Nouvelle', 'gauche'],
        ['.rem__actions', 'gauche'],
        ['.rem__resolu', 'droite'],
      ],
    });
    await cliquer('.btn--primary >> Nouvelle remarque');
    await remplir('Type', 'Problème');
    await ecrire('Serrure grippée, à graisser.');
    await capturer('remarque-nouvelle', MODALE, 14, {
      largeur: 66,
      reperes: [
        ['app-form-field >> Type', 'bord'],
        ['app-form-field >> Texte', 'bord'],
      ],
    });
    await cliquer('.modal__close');
    await cliquer('.rem .icon-btn--round');
    await capturer('remarque-resolue', MODALE, 14);
  },
  async messages() {
    await aller('/avis-de-loyer', LIGNES);
    await capturer('avis', PAGE, 12, {
      largeur: 160,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Envoyer', 'gauche'],
        ['tbody .check', 'gauche'],
        ['th >> Loyer', 'haut'],
        ['th >> Action', 'haut'],
      ],
    });
    await action('G01', 0);
    await attendre(500);
    await capturer('avis-apercu', MODALE, 14);
    await aller('/avis-de-loyer', LIGNES);
    await cliquer('.btn--primary >> Envoyer');
    await capturer('avis-envoyer', MODALE, 14);
    await aller('/relances', LIGNES);
    await capturer('relances', PAGE, 12, {
      largeur: 160,
      reperes: [
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Envoyer', 'gauche'],
        ['tbody .check', 'gauche'],
        ['th >> Reste', 'haut'],
        ['tbody tr .actions', 'gauche'],
      ],
    });
    await action('G05', 0);
    await capturer('relance-contact', MODALE, 14);
    await aller('/message-libre', `${CHARGE} && document.querySelector('.ql-editor')`);
    await remplir('Locataire', 'Martin');
    await remplir('Objet', 'Nettoyage des allées le 15 janvier');
    await ecrire(
      'Bonjour {prenom}, les allées seront nettoyées le vendredi 15 janvier. Merci de laisser le passage libre devant le garage {garage}.',
    );
    await capturer('message-libre', PAGE, 12, {
      largeur: 112,
      reperes: [
        ['app-segmented', 'droite'],
        ['app-form-field >> Objet', 'bord'],
        ['.ql-toolbar', 'bord'],
        ['app-variable-chips', 'bord'],
        ['.ml__actions', 'gauche'],
      ],
    });
  },
  async compte() {
    await aller('/garages', LIGNES);
    await cliquer('.sb__action >> Modifier');
    await capturer('mot-de-passe', MODALE, 14);
    await taille(390, 780, true);
    await aller(
      '/tableau-de-bord',
      `${CHARGE} && document.querySelectorAll('.task-row').length > 5`,
    );
    await capturer('mobile-tableau');
    await cliquer('.shell__burger');
    await capturer('mobile-menu');
    await aller('/paiements', LIGNES);
    await capturer('mobile-paiements');
  },
};

try {
  await taille(1120, 720);
  const demandes = process.argv.slice(2);
  for (const chapitre of demandes.length ? demandes : Object.keys(chapitres)) {
    if (chapitre !== 'acces' && !(await nav.evaluer("!!document.querySelector('app-sidebar')"))) {
      await connexion('gestionnaire');
      await cliquer('app-auth-card button[type=submit]');
      await nav.jusqua("document.querySelector('app-sidebar')");
    }
    await chapitres[chapitre]();
  }
} finally {
  await nav.fermer();
}
