-- Complète les données de démonstration (profil dev) avec les cas montrés dans la notice du Locataire.
-- Sur une base jetable uniquement, une seule fois, après le premier démarrage du back.
INSERT INTO echeance (location_id, periode, montant_du)
SELECT l.id, p.periode, 90
FROM location l
JOIN garage g ON g.id = l.garage_id AND g.numero IN ('G01', 'G12')
CROSS JOIN (VALUES (DATE '2026-11-01'), (DATE '2026-12-01')) AS p (periode)
ON CONFLICT DO NOTHING;

-- Novembre : G01 payé, G12 impayé (en retard). Décembre : G01 payé, G12 payé en partie.
INSERT INTO versement (echeance_id, montant, mode_paiement, date_paiement)
SELECT e.id, v.montant, v.mode, v.jour
FROM (VALUES
  ('G01', DATE '2026-11-01', 90, 'virement', DATE '2026-11-03'),
  ('G01', DATE '2026-12-01', 90, 'virement', DATE '2026-12-02'),
  ('G12', DATE '2026-12-01', 30, 'especes', DATE '2026-12-04'),
  ('G12', DATE '2026-12-01', 20, 'virement', DATE '2026-12-15')
) AS v (numero, periode, montant, mode, jour)
JOIN garage g ON g.numero = v.numero
JOIN location l ON l.garage_id = g.id
JOIN echeance e ON e.location_id = l.id AND e.periode = v.periode;

-- Une ancienne location (G07) et un loyer à venir (G01).
INSERT INTO location (garage_id, locataire_id, date_debut, date_fin, nb_cles_remises)
SELECT g.id, t.id, DATE '2025-08-01', DATE '2026-03-31', 1
FROM garage g, locataire t WHERE g.numero = 'G07' AND t.nom = 'Dupont';
UPDATE loyer_garage SET date_fin = DATE '2027-01-31'
WHERE date_fin IS NULL AND garage_id = (SELECT id FROM garage WHERE numero = 'G01');
INSERT INTO loyer_garage (garage_id, montant, date_debut)
SELECT id, 95, DATE '2027-02-01' FROM garage WHERE numero = 'G01';
