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
  : (await readdir(ici))
      .filter((nom) => nom.endsWith('.html'))
      .map((nom) => nom.replace('.html', ''));

await mkdir(sortie, { recursive: true });
const nav = await ouvrirNavigateur();
try {
  for (const profil of profils) {
    await nav.envoyer('Page.navigate', { url: new URL(`${profil}.html`, ici).href });
    await nav.jusqua(
      `location.href.endsWith('/${profil}.html') && document.readyState === 'complete'`,
    );
    await nav.evaluer('document.fonts.ready.then(() => 1)');
    await nav.evaluer(
      `document.querySelector('[data-version]').textContent = ${JSON.stringify(version)}`,
    );
    // Pages reprises d'une autre notice : <template data-reprise="gestionnaire#paiements"></template>. Une même tâche n'est ainsi écrite qu'une fois.
    for (const reprise of await nav.evaluer(
      "[...document.querySelectorAll('template[data-reprise]')].map((t) => t.dataset.reprise)",
    )) {
      const [notice, id] = reprise.split('#');
      const source = await readFile(new URL(`${notice}.html`, ici), 'utf8');
      await nav.evaluer(`(() => {
        const source = new DOMParser().parseFromString(${JSON.stringify(source)}, 'text/html');
        const page = source.getElementById(${JSON.stringify(id)})?.closest('.page');
        if (!page) throw new Error('Page à reprendre absente : ' + ${JSON.stringify(reprise)});
        document.querySelector('template[data-reprise="' + ${JSON.stringify(reprise)} + '"]').replaceWith(document.adoptNode(page));
      })()`);
    }
    // Numéros des pages, des chapitres, de la table des matières et des renvois : calculés, donc toujours justes.
    await nav.evaluer(`(() => {
      const pages = [...document.querySelectorAll('.page')];
      const titre = document.querySelector('.pied span').textContent;
      let chapitre = 0;
      const numeros = {};
      pages.forEach((page, i) => {
        const [nom, numero] = page.querySelectorAll('.pied span');
        if (nom) [nom.textContent, numero.textContent] = [titre, i + 1];
        const repere = page.querySelector('.entete small');
        if (!repere?.textContent.startsWith('Chapitre')) return;
        const suite = repere.textContent.includes('(suite)');
        if (!suite) chapitre++;
        repere.textContent = 'Chapitre ' + chapitre + (suite ? ' (suite)' : '');
        numeros[page.querySelector('.entete').id] = chapitre;
      });
      const cible = (lien) => pages.indexOf(document.querySelector(lien.getAttribute('href'))?.closest('.page')) + 1;
      for (const lien of document.querySelectorAll('.toc a')) {
        lien.querySelector('.toc__page').textContent = cible(lien) || 'absente';
        const numero = numeros[lien.getAttribute('href').slice(1)];
        if (lien.matches('.toc__chapitre') && numero) lien.querySelector('.num').textContent = numero;
      }
      for (const lien of document.querySelectorAll('a.renvoi')) lien.textContent = 'page ' + (cible(lien) || 'absente');
    })()`);
    await nav.jusqua('[...document.images].every((img) => img.complete)');
    // Une page trop remplie serait coupée sans prévenir, une image absente laisserait un trou,
    // et un lien sans page serait inutile.
    const defauts = await nav.evaluer(`[
      ...[...document.querySelectorAll('.page:not(.couverture)')].flatMap((page, i) => {
        const pied = page.querySelector('.pied').getBoundingClientRect().top;
        const bas = Math.max(...[...page.children].filter((e) => !e.matches('.pied')).map((e) => e.getBoundingClientRect().bottom));
        return bas > pied ? ['Page ' + (i + 2) + ' : dépasse de ' + Math.ceil(bas - pied) + ' px'] : [];
      }),
      ...[...document.querySelectorAll('.toc a, a.renvoi')].filter((lien) => lien.textContent.includes('absente'))
        .map((lien) => 'Lien sans page : ' + lien.getAttribute('href')),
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
