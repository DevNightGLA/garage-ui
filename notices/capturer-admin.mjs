// Copies d'écran propres à la notice de l'Admin, dans captures/admin/ ; les écrans de tous les jours viennent de captures/gestionnaire/.
// Prérequis : instance jetable (SITE, http://localhost:4200 par défaut), données de démonstration (profil dev) complétées par
// donnees-gestionnaire.sql puis activite-admin.mjs. Le chapitre « compte » crée un utilisateur fictif pour montrer son mot de passe temporaire :
// le lancer en dernier, une seule fois. Les autres n'enregistrent rien.
// SITE=… MOT_DE_PASSE=… node notices/capturer-admin.mjs [chapitre…]
// Chapitres : ecran, utilisateurs, droits, parametres, modeles, journal, maintenance, compte ; tous par défaut.
import { attendre } from './navigateur.mjs';
import { CARTE, LIGNES, MODALE, PAGE, ouvrirCaptures } from './outils-captures.mjs';

const { nav, taille, aller, cliquer, capturer, connexion, remplir, action } =
  await ouvrirCaptures('admin');
const CHARGE = "!document.body.innerText.includes('Chargement')";
const suivant = () => cliquer('.uf__foot .btn--primary');

const chapitres = {
  async ecran() {
    await taille(1120, 980);
    await aller('/utilisateurs', LIGNES);
    for (const groupe of ['Garages', 'Locataires', 'Envoi', 'Statistiques'])
      await cliquer(`.sb__toggle >> ${groupe}`);
    await capturer('ecran', null, 0, {
      reperes: [
        ['.shell__burger', 'droite'],
        ['.ls__btn', 'gauche'],
        ['.sb__link', 'gauche'],
        ['.sb__toggle >> Configuration', 'gauche'],
        ['app-search-input', 'droite'],
        ['.btn--primary >> Nouvel', 'gauche'],
        ['th:last-child', 'haut'],
        ['.sb__user', 'gauche'],
      ],
    });
  },
  async utilisateurs() {
    await taille(1440, 800);
    await aller('/utilisateurs', LIGNES);
    await cliquer('app-filter-buttons button >> Tous');
    await attendre(500);
    await capturer('utilisateurs', PAGE, 12, {
      reperes: [
        ['.up__card', 'haut'],
        ['app-filter-buttons button:last-child', 'droite'],
        ['.btn--primary >> Nouvel', 'gauche'],
        ['th >> Dernière', 'haut'],
        ['th >> Statut', 'haut'],
        ['th >> Actions', 'haut'],
      ],
    });
    await taille(1120, 720);
    await cliquer('.btn--primary >> Nouvel');
    await remplir('Nom', 'Simon');
    await remplir('Prénom', 'Nathan');
    await suivant();
    await remplir('E-mail', 'nathan.simon@example.com');
    await remplir('Login', 'nsimon');
    await capturer('utilisateur-connexion', MODALE, 14);
    await suivant();
    await capturer('utilisateur-profil', MODALE, 14);
    await suivant();
    await capturer('utilisateur-recapitulatif', MODALE, 14);
    await aller('/utilisateurs', LIGNES);
    await action('Wouters', 1);
    await capturer('utilisateur-reinitialiser', MODALE, 14);
  },
  async droits() {
    // Assez haut pour que la barre d'enregistrement ne cache pas la grille.
    await taille(1120, 960);
    const page = `${CHARGE} && document.querySelector('.dp__table')`;
    await aller('/droits-acces', page);
    await cliquer('.dp__nav-btn >> Garages');
    await capturer('droits-ecrans', PAGE, 12, {
      reperes: [
        ['app-segmented button:last-child', 'droite'],
        ['.dp__head', 'haut'],
        ['.dp__nav-btn >> Garages', 'bord'],
        ['.dp__th:nth-child(2)', 'haut'],
      ],
    });
    await cliquer('app-segmented button >> Actions');
    await cliquer('.dp__nav-btn >> Garages');
    await nav.evaluer(
      "document.querySelectorAll('.dp__table app-toggle-cell')[3].querySelector('button').click()",
    );
    await attendre(400);
    await capturer('droits-actions', PAGE, 12, {
      reperes: [
        ['.dp__profil app-segmented', 'droite'],
        ['.dp__th:last-child', 'haut'],
        ['.dp__draft', 'droite'],
        ['.dp__save .btn--primary', 'haut'],
      ],
    });
    await aller('/droits-acces', page);
    await cliquer('app-segmented button >> Accès selon');
    await cliquer('.dp__nav-btn >> Configuration');
    await capturer('droits-appareils', PAGE, 12);
  },
  async parametres() {
    await aller('/parametres', `${CHARGE} && document.querySelector('.pp__card')`);
    await cliquer('app-segmented button >> Paiements');
    await capturer('parametres', PAGE, 12, {
      largeur: 150,
      reperes: [
        ['app-segmented button >> Paramètres de', 'droite'],
        ['app-segmented button >> Paiements', 'droite'],
        ['app-form-field', 'bord'],
        ['.pp__actions .btn', 'droite'],
      ],
    });
  },
  async modeles() {
    await aller(
      '/modeles-messages',
      `${CHARGE} && document.querySelector('.mp__signature')?.textContent.trim()`,
    );
    await capturer('modeles', PAGE, 12);
    await cliquer('.mp__btn');
    await attendre(800);
    await capturer('modele-avis', MODALE, 14, {
      largeur: 84,
      reperes: [
        ['app-form-field >> Objet', 'bord'],
        ['.ql-toolbar', 'bord'],
        ['app-variable-chips', 'bord'],
      ],
    });
  },
  async journal() {
    await aller(
      '/journal-audit',
      `${CHARGE} && document.querySelectorAll('.jp__nav-btn').length > 3`,
    );
    await cliquer('.jp__head-actions .btn--primary');
    await nav.jusqua("document.querySelectorAll('.jl__entry').length > 3");
    await cliquer('.jl__entry-head >> Modification');
    await nav.jusqua("document.querySelector('app-diff-table')");
    await attendre(500);
    await capturer('journal', PAGE, 12, {
      hauteur: 900,
      reperes: [
        ['app-segmented button:last-child', 'droite'],
        ['.jp__nav-btn', 'haut'],
        ['.jp__filters', 'gauche'],
        ['.jl__entry-head >> Modification', 'gauche'],
        ['app-diff-table', 'gauche'],
        ['.jl__detail-actions .btn', 'gauche'],
      ],
    });
    await aller(
      '/journal-audit',
      `${CHARGE} && document.querySelectorAll('.jp__nav-btn').length > 3`,
    );
    await cliquer('app-segmented button:last-child');
    await capturer('journal-criteres', PAGE, 12);
  },
  async maintenance() {
    await aller('/maintenance', `${CHARGE} && document.querySelector('.mn__profile')`);
    await capturer('maintenance', PAGE, 12, {
      largeur: 160,
      reperes: [
        ['.mn__status-row .btn', 'gauche'],
        ['.mn__preview .btn', 'droite'],
        ['.mn__access', 'gauche'],
      ],
    });
    await cliquer('.mn__status-row .btn');
    await capturer('maintenance-confirmer', MODALE, 14);
    await aller('/site-en-maintenance?apercu=1', "document.querySelector('.mnt__card')");
    await capturer('maintenance-page', '.mnt__card', 14);
  },
  async compte() {
    await aller('/utilisateurs', LIGNES);
    await cliquer('.btn--primary >> Nouvel');
    await remplir('Nom', 'Simon');
    await remplir('Prénom', 'Nathan');
    await suivant();
    await remplir('E-mail', 'nathan.simon@example.com');
    await remplir('Login', 'nsimon');
    await suivant();
    await suivant();
    await suivant();
    await nav.jusqua("document.querySelector('app-temp-password-dialog')");
    await attendre(500);
    await capturer('utilisateur-mot-de-passe', MODALE, 14);
  },
};

const demandes = process.argv.slice(2);
try {
  await taille(1120, 720);
  await connexion('admin');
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
