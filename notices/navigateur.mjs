// Pilote Chrome sans fenêtre par son protocole de débogage : sert à prendre les captures et à imprimer les PDF.
// Aucune dépendance : Node ≥ 22 (WebSocket intégré) et Google Chrome (ou CHROME=/chemin/du/navigateur).
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function ouvrirNavigateur() {
  const profil = await mkdtemp(join(tmpdir(), 'notices-'));
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profil}`,
    '--no-first-run',
    '--hide-scrollbars',
    '--lang=fr-FR',
    'about:blank',
  ]);
  const adresse = await new Promise((resolve, reject) => {
    let sortie = '';
    chrome.on('error', reject);
    chrome.on('exit', () => reject(new Error(`Chrome s'est arrêté :\n${sortie}`)));
    chrome.stderr.on('data', (texte) => {
      sortie += texte;
      const trouve = /listening on (ws:\S+)/.exec(sortie);
      if (trouve) resolve(trouve[1]);
    });
  });
  const port = new URL(adresse).port;
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));

  let numero = 0;
  const enAttente = new Map();
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const appel = enAttente.get(id);
    if (appel) {
      enAttente.delete(id);
      error ? appel.reject(new Error(error.message)) : appel.resolve(result);
    }
  });
  const envoyer = (method, params = {}) =>
    new Promise((resolve, reject) => {
      enAttente.set(++numero, { resolve, reject });
      socket.send(JSON.stringify({ id: numero, method, params }));
    });

  /** Exécute une expression dans la page et renvoie sa valeur. */
  const evaluer = async (expression) => {
    const { result, exceptionDetails } = await envoyer('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };

  /** Attend qu'une condition soit vraie dans la page (10 s au plus). */
  const jusqua = async (condition) => {
    for (let essai = 0; essai < 100; essai++) {
      if (await evaluer(`Boolean(${condition})`)) return;
      await attendre(100);
    }
    throw new Error(`Condition jamais remplie : ${condition}`);
  };

  return {
    envoyer,
    evaluer,
    jusqua,
    async fermer() {
      socket.close();
      const arret = new Promise((resolve) => chrome.once('exit', resolve));
      chrome.kill();
      await Promise.race([arret, attendre(3000)]);
      await rm(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
