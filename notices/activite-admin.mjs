// Alimente le journal d'audit montré dans la notice de l'Admin : quelques opérations fictives, faites par l'API comme dans l'application.
// Écrit dans la base : instance jetable uniquement, une seule fois, après donnees-gestionnaire.sql. SITE est donc obligatoire.
// SITE=http://localhost:4201 MOT_DE_PASSE=… node notices/activite-admin.mjs
const { SITE, MOT_DE_PASSE } = process.env;
if (!SITE || !MOT_DE_PASSE) throw new Error('SITE et MOT_DE_PASSE sont obligatoires.');

const appel = async (jeton, methode, chemin, corps) => {
  const reponse = await fetch(`${SITE}/api${chemin}`, {
    method: methode,
    headers: {
      'Content-Type': 'application/json',
      ...(jeton && { Authorization: `Bearer ${jeton}` }),
    },
    body: corps && JSON.stringify(corps),
  });
  if (!reponse.ok)
    throw new Error(`${methode} ${chemin} : ${reponse.status} ${await reponse.text()}`);
  return reponse.status === 204 ? null : reponse.json();
};
const jeton = async (login) =>
  (await appel(null, 'POST', '/auth/connexion', { login, motDePasse: MOT_DE_PASSE })).accessToken;
const premier = async (compte, chemin) => (await appel(compte, 'GET', chemin)).content[0];

const admin = await jeton('admin');
await appel(admin, 'PUT', '/parametres/organisation', {
  parametres: [
    { cle: 'org_nom', valeur: 'Garages des Tilleuls' },
    { cle: 'org_adresse', valeur: 'Rue des Tilleuls 1, 1000 Bruxelles' },
    { cle: 'org_tel', valeur: '0470 00 00 00' },
    { cle: 'org_iban', valeur: 'BE00 0000 0000 0000' },
  ],
});

const gestionnaire = await jeton('gestionnaire');
const claes = await premier(gestionnaire, '/locataires?q=claes');
// Deux modifications : la seconde montre un avant et un après (la première part d'une fiche encore absente du journal).
const ailleurs = {
  rue: 'Rue de la Loi',
  numeroRue: '12',
  codePostal: '1040',
  localite: 'Etterbeek',
};
await appel(gestionnaire, 'PUT', `/locataires/${claes.id}`, { ...claes, ...ailleurs });
await appel(gestionnaire, 'PUT', `/locataires/${claes.id}`, claes);
const g09 = await premier(gestionnaire, '/garages?q=G09');
await appel(gestionnaire, 'POST', `/garages/${g09.id}/remarques`, {
  type: 'INFORMATION',
  texte: '<p>Ampoule remplacée.</p>',
});
const g12 = await premier(gestionnaire, '/paiements?mois=2026-12&q=G12');
await appel(gestionnaire, 'POST', '/paiements', {
  locationId: g12.locationId,
  mois: '2026-12',
  type: 'TOTAL',
  modePaiement: 'VIREMENT',
  datePaiement: '2026-12-23',
});
console.log('Journal alimenté.');
