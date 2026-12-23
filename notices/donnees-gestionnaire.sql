-- Complète les données de démonstration (profil dev) avec les cas montrés dans la notice du Gestionnaire.
-- Sur une base jetable uniquement, une seule fois, après le premier démarrage du back (sans donnees-locataire.sql).

-- Loyers à venir : G01 et G03 (avis à envoyer), G05 (locataire sans e-mail, à contacter).
UPDATE loyer_garage SET date_fin = DATE '2027-01-31'
WHERE date_fin IS NULL AND garage_id IN (SELECT id FROM garage WHERE numero IN ('G01', 'G03', 'G05'));
INSERT INTO loyer_garage (garage_id, montant, date_debut)
SELECT g.id, v.montant, DATE '2027-02-01'
FROM (VALUES ('G01', 95), ('G03', 84), ('G05', 80)) AS v (numero, montant) JOIN garage g ON g.numero = v.numero;

-- Une échéance par mois de 2026 et par location en cours, au loyer du mois.
INSERT INTO echeance (location_id, periode, montant_du)
SELECT l.id, m.mois::date, y.montant
FROM location l
CROSS JOIN generate_series(DATE '2026-01-01', DATE '2026-12-01', INTERVAL '1 month') AS m (mois)
JOIN loyer_garage y ON y.garage_id = l.garage_id AND y.date_debut <= m.mois AND (y.date_fin IS NULL OR y.date_fin >= m.mois)
WHERE l.date_debut <= m.mois AND (l.date_fin IS NULL OR l.date_fin >= m.mois)
ON CONFLICT DO NOTHING;

-- Janvier à octobre : tout est soldé. Novembre : G03 a payé 30 €, G05 et G06 n'ont rien payé.
-- Décembre : G01, G02 et G04 ont payé, G09 a payé 50 €, les autres pas encore.
INSERT INTO versement (echeance_id, montant, mode_paiement, date_paiement)
SELECT e.id,
       CASE WHEN g.numero = 'G03' AND e.periode = DATE '2026-11-01' THEN 30
            WHEN g.numero = 'G09' AND e.periode = DATE '2026-12-01' THEN 50
            ELSE e.montant_du - COALESCE((SELECT SUM(v.montant) FROM versement v WHERE v.echeance_id = e.id), 0) END,
       CASE WHEN g.numero IN ('G02', 'G09') THEN 'especes' ELSE 'virement' END,
       e.periode + 1 + (g.id % 5)
FROM echeance e
JOIN location l ON l.id = e.location_id
JOIN garage g ON g.id = l.garage_id
WHERE e.montant_du > COALESCE((SELECT SUM(v.montant) FROM versement v WHERE v.echeance_id = e.id), 0)
  AND (e.periode < DATE '2026-11-01'
    OR (e.periode = DATE '2026-11-01' AND g.numero NOT IN ('G05', 'G06'))
    OR (e.periode = DATE '2026-12-01' AND g.numero IN ('G01', 'G02', 'G04', 'G09')));

-- Une location à venir : Thomas Maes, ancien locataire, revient au G07.
INSERT INTO location (garage_id, locataire_id, date_debut, nb_cles_remises)
SELECT g.id, t.id, DATE '2027-01-01', 1 FROM garage g, locataire t WHERE g.numero = 'G07' AND t.nom = 'Maes';

-- Remarques du G03 : une information, un problème résolu, un problème ouvert.
INSERT INTO remarque (garage_id, date_creation, type, texte, resolu, date_resolution)
SELECT g.id, v.creation, v.type, v.texte, v.resolu, v.resolution
FROM (VALUES
  (TIMESTAMP '2026-03-09 10:15', 'information', '<p>Marquage au sol refait devant la porte.</p>', NULL::boolean, NULL::date),
  (TIMESTAMP '2026-06-15 14:30', 'probleme', '<p>Infiltration d''eau au fond du garage.</p>', TRUE, DATE '2026-06-24'),
  (TIMESTAMP '2026-12-18 09:40', 'probleme', '<p>La <b>télécommande</b> ne répond plus : pile à remplacer.</p>', FALSE, NULL::date)
) AS v (creation, type, texte, resolu, resolution)
JOIN garage g ON g.numero = 'G03';

-- Expéditeur des e-mails : le compte de démonstration, à une adresse fictive.
UPDATE parametre SET valeur = 'Bruno Declercq' WHERE cle = 'expediteur_nom';
UPDATE parametre SET valeur = 'gestion@example.com' WHERE cle = 'expediteur_email';
