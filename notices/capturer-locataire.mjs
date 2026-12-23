// Copies d'écran de la notice du Locataire, dans captures/locataire/.
// Prérequis : front sur localhost:4200 et back avec les données de démonstration (profil dev).
// MOT_DE_PASSE=… node notices/capturer-locataire.mjs   (mot de passe des comptes de démonstration, voir garage-api)
import { writeFile } from 'node:fs/promises';
import { attendre, ouvrirNavigateur } from './navigateur.mjs';

const SITE = 'http://localhost:4200';
const DOSSIER = new URL('./captures/locataire/', import.meta.url);
const motDePasse = process.env.MOT_DE_PASSE;
if (!motDePasse) throw new Error('MOT_DE_PASSE manquant.');

const nav = await ouvrirNavigateur();

const taille = (width, height, mobile = false) =>
  nav.envoyer('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile });
const aller = async (chemin, condition) => {
  await nav.envoyer('Page.navigate', { url: SITE + chemin });
  await nav.jusqua(`location.pathname === '${chemin.split('?')[0]}' && (${condition})`);
  await nav.evaluer('document.fonts.ready.then(() => 1)');
  await attendre(350);
};
const cliquer = async (selecteur) => {
  await nav.evaluer(`document.querySelector(${JSON.stringify(selecteur)}).click()`);
  await attendre(400);
};
/**
 * Capture la fenêtre, ou le rectangle qui entoure les éléments donnés, avec un peu de marge.
 * Le pointeur et le champ actif ne laissent pas de trace (info-bulle, halo, curseur).
 */
const capturer = async (nom, selecteur = null, marge = 0) => {
  await nav.evaluer('document.activeElement?.blur()');
  await attendre(250);
  const clip = selecteur
    ? await nav.evaluer(`(() => {
        const rects = [...document.querySelectorAll(${JSON.stringify(selecteur)})]
          .map((element) => element.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0);
        const x = Math.max(0, Math.min(...rects.map((r) => r.left)) - ${marge});
        const y = Math.max(0, Math.min(...rects.map((r) => r.top)) - ${marge});
        const width = Math.min(innerWidth, Math.max(...rects.map((r) => r.right)) + ${marge}) - x;
        const height = Math.max(...rects.map((r) => r.bottom)) + ${marge} - y;
        return { x: x + scrollX, y: y + scrollY, width, height, scale: 1 };
      })()`)
    : undefined;
  const { data } = await nav.envoyer('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: !!clip });
  await writeFile(new URL(`${nom}.png`, DOSSIER), Buffer.from(data, 'base64'));
  console.log(nom);
};
const CARTE = '.auth__card';
const MODALE = '.modal';
/** La page sans le menu ni l'en-tête. */
const PAGE = '.shell__main > router-outlet + * > *';
const saisir = (selecteur, valeur) =>
  nav.evaluer(`(() => {
    const champ = document.querySelector(${JSON.stringify(selecteur)});
    champ.value = ${JSON.stringify(valeur)};
    champ.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);

const LIGNES = "document.querySelectorAll('tbody tr').length > 0 && !document.body.innerText.includes('Chargement')";

const connexion = async (login) => {
  await aller('/connexion', "document.querySelector('app-auth-card form')");
  await saisir('input[formcontrolname=login]', login);
  await saisir('app-password-input input', motDePasse);
};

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
