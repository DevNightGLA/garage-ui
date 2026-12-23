// Imprime les notices en PDF dans public/notices, d'où l'application les propose au téléchargement.
// node notices/generer.mjs            toutes les notices
// node notices/generer.mjs locataire  une seule
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { ouvrirNavigateur } from './navigateur.mjs';

const ici = new URL('./', import.meta.url);
const sortie = new URL('../public/notices/', import.meta.url);
// La page de garde porte la version du programme : celle de package.json.
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const demandees = process.argv.slice(2);
const profils = demandees.length
  ? demandees
  : (await readdir(ici)).filter((nom) => nom.endsWith('.html')).map((nom) => nom.replace('.html', ''));

await mkdir(sortie, { recursive: true });
const nav = await ouvrirNavigateur();
try {
  for (const profil of profils) {
    await nav.envoyer('Page.navigate', { url: new URL(`${profil}.html`, ici).href });
    await nav.jusqua(`location.href.endsWith('/${profil}.html') && document.readyState === 'complete'`);
    await nav.evaluer('document.fonts.ready.then(() => 1)');
    await nav.evaluer(`document.querySelector('[data-version]').textContent = ${JSON.stringify(version)}`);
    // Une page trop remplie serait coupée sans prévenir, une image absente laisserait un trou,
    // et un chapitre déplacé rendrait la table des matières fausse.
    const defauts = await nav.evaluer(`[
      ...[...document.querySelectorAll('.page:not(.couverture)')].flatMap((page, i) => {
        const pied = page.querySelector('.pied').getBoundingClientRect().top;
        const bas = Math.max(...[...page.children].filter((e) => !e.matches('.pied')).map((e) => e.getBoundingClientRect().bottom));
        return bas > pied ? ['Page ' + (i + 2) + ' : dépasse de ' + Math.ceil(bas - pied) + ' px'] : [];
      }),
      ...[...document.querySelectorAll('.toc a')].flatMap((lien) => {
        const page = document.querySelector(lien.getAttribute('href'))?.closest('.page');
        const reelle = page ? [...document.querySelectorAll('.page')].indexOf(page) + 1 : 'absente';
        return lien.querySelector('.toc__page').textContent.trim() === String(reelle)
          ? [] : ['Table des matières : « ' + lien.textContent.trim() + ' », page réelle ' + reelle];
      }),
      ...[...document.images].filter((img) => !img.naturalWidth).map((img) => 'Image absente : ' + img.src),
    ]`);
    if (defauts.length) throw new Error(`${profil} :\n${defauts.join('\n')}`);
    const { data } = await nav.envoyer('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      generateTaggedPDF: true,
      generateDocumentOutline: true,
    });
    await writeFile(new URL(`notice-${profil}.pdf`, sortie), Buffer.from(data, 'base64'));
    console.log(`public/notices/notice-${profil}.pdf`);
  }
} finally {
  await nav.fermer();
}
