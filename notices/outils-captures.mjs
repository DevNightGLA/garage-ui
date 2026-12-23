// Outils communs aux scripts de copies d'écran : navigation, saisie, clic et capture dans captures/<profil>/.
import { mkdir, writeFile } from 'node:fs/promises';
import { attendre, ouvrirNavigateur } from './navigateur.mjs';

/** Adresse de l'application à photographier : une instance jetable, jamais celle qui contient de vraies données. */
export const SITE = process.env.SITE ?? 'http://localhost:4200';
const motDePasse = process.env.MOT_DE_PASSE;

export const CARTE = '.auth__card';
export const MODALE = '.modal';
/** La page sans le menu ni l'en-tête. */
export const PAGE = '.shell__main > router-outlet + * > *';
export const LIGNES =
  "document.querySelectorAll('tbody tr').length > 0 && !document.body.innerText.includes('Chargement')";

export async function ouvrirCaptures(profil) {
  if (!motDePasse) throw new Error('MOT_DE_PASSE manquant.');
  const dossier = new URL(`./captures/${profil}/`, import.meta.url);
  await mkdir(dossier, { recursive: true });
  const nav = await ouvrirNavigateur();

  /** « .btn >> Nouveau » : le premier .btn dont le texte commence par « Nouveau » ; sans >>, un sélecteur CSS. */
  const element = (cible) => {
    const [selecteur, texte = ''] = cible.split(' >> ');
    return `([...document.querySelectorAll(${JSON.stringify(selecteur)})].find((e) => e.textContent.trim().startsWith(${JSON.stringify(texte)})))`;
  };

  const taille = (width, height, mobile = false) =>
    nav.envoyer('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile,
    });
  const aller = async (chemin, condition) => {
    await nav.envoyer('Page.navigate', { url: SITE + chemin });
    await nav.jusqua(`location.pathname === '${chemin.split('?')[0]}' && (${condition})`);
    await nav.evaluer('document.fonts.ready.then(() => 1)');
    await attendre(350);
  };
  const cliquer = async (cible) => {
    await nav.evaluer(`${element(cible)}.click()`);
    await attendre(400);
  };
  /**
   * Capture la fenêtre, ou le rectangle qui entoure les éléments donnés, avec un peu de marge.
   * Le pointeur et le champ actif ne laissent pas de trace (info-bulle, halo, curseur).
   *
   * `reperes` : [cible, côté] pour chaque numéro à poser ; le côté est gauche, droite, haut, bas ou bord (à cheval sur le
   * bord gauche de l'image). Leurs positions (--x, --y)
   * s'affichent, prêtes à copier dans la notice, pour une image imprimée sur `largeur` mm.
   * `hauteur` coupe l'image, en pixels de l'écran.
   */
  const capturer = async (
    nom,
    selecteur = null,
    marge = 0,
    { reperes = [], largeur = 178, hauteur = Infinity } = {},
  ) => {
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
    if (clip) clip.height = Math.min(clip.height, hauteur);
    const { data } = await nav.envoyer('Page.captureScreenshot', {
      format: 'png',
      clip,
      captureBeyondViewport: !!clip,
    });
    await writeFile(new URL(`${nom}.png`, dossier), Buffer.from(data, 'base64'));
    console.log(nom);
    for (const [i, [cible, cote]] of reperes.entries()) {
      const r =
        await nav.evaluer(`(({ left, right, top, bottom }) => ({ left, right, top, bottom, l: innerWidth, h: innerHeight }))(
        ${element(cible)}.getBoundingClientRect())`);
      const zone = clip ?? { x: 0, y: 0, width: r.l, height: r.h };
      const ecart = (4.2 / largeur) * zone.width;
      const x =
        cote === 'bord'
          ? zone.x + 0.015 * zone.width
          : cote === 'gauche'
            ? r.left - ecart
            : cote === 'droite'
              ? r.right + ecart
              : (r.left + r.right) / 2;
      const y =
        cote === 'haut'
          ? r.top - ecart
          : cote === 'bas'
            ? r.bottom + ecart
            : (r.top + r.bottom) / 2;
      const pour100 = (valeur, total) => Math.round((valeur / total) * 1000) / 10;
      console.log(
        `  ${i + 1}  --x: ${pour100(x - zone.x, zone.width)}; --y: ${pour100(y - zone.y, zone.height)}  ${cible}`,
      );
    }
  };
  const saisir = (selecteur, valeur) =>
    nav.evaluer(`(() => {
      const champ = document.querySelector(${JSON.stringify(selecteur)});
      champ.value = ${JSON.stringify(valeur)};
      champ.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);

  const connexion = async (login) => {
    await aller('/connexion', "document.querySelector('app-auth-card form')");
    await saisir('input[formcontrolname=login]', login);
    await saisir('app-password-input input', motDePasse);
  };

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
  /** Clique une action de la ligne qui contient le texte. */
  const action = async (ligne, rang) => {
    await nav.evaluer(`[...document.querySelectorAll('tbody tr')].find((tr) => tr.textContent.includes(${JSON.stringify(ligne)}))
      .querySelectorAll('.actions button')[${rang}].click()`);
    await attendre(500);
  };

  return { nav, taille, aller, cliquer, capturer, saisir, connexion, remplir, action };
}
