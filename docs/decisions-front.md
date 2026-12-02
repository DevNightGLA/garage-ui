# Décisions du front v2

Branche `feature/v2-gestion-garages`. Les décisions validées par Gregory sont dans `CLAUDE.md` (« Décisions du projet »).
Ce document liste les choix faits pendant la réalisation des écrans, là où la maquette, les règles et le contrat d'API ne
tranchaient pas ou se contredisaient. **Tous sont à valider** lors de la validation complète de l'application ; une fois
validé, un choix passe dans `CLAUDE.md` ou est corrigé.

## Cadre et navigation

| Sujet | Sources | Choix retenu |
| --- | --- | --- |
| Ordre du menu | RG-NAV-01 : six sections ; maquette : groupes Garages et Locataires dépliables, Locations et Paiements à part | **Maquette** : menu dans l'ordre et avec les groupes de la maquette |
| « Contacter le support » | Bouton de la maquette avec une adresse de démonstration | Non repris |
| Choix de la langue | Maquette : FR / EN | Sélecteur gardé dans l'en-tête |
| Route interdite | RG-DRO : un écran sans droit `v` « redirige » | Retour à l'accueil (premier écran autorisé) |
| Écran retiré pour l'appareil | RG-APP-04 | Message de la maquette, avec le renvoi vers « Accès selon l'appareil » |

## Envoi de messages

| Sujet | Sources | Choix retenu |
| --- | --- | --- |
| Sélection des avis et relances | Maquette : toutes les lignes avec e-mail cochées d'office | **Maquette** : cochées d'office sur toutes les pages, on décoche ; « Tout sélectionner » porte sur toutes les pages |
| Lien du tableau de bord vers une relance | `?echeance=` | Seule la relance de cette échéance est cochée |
| Locataire sans e-mail (relances) | Maquette : icônes « Marquer comme relancé » et « Renseigner l'e-mail » | Les deux ; « Renseigner l'e-mail » ouvre Locataires avec la recherche sur son nom |
| Aperçu du message libre | API : `POST /api/messages/libre/apercu` ; maquette : pas de bouton | Bouton « Aperçu » ajouté (premier destinataire) |
| Après l'envoi d'un message libre | Maquette | Objet et message vidés, destinataires conservés |

## Configuration

| Sujet | Sources | Choix retenu |
| --- | --- | --- |
| Création d'un utilisateur | Handoff : deux étapes ; maquette : quatre (Identité, Connexion, Profil, Récapitulatif) | **Maquette** : quatre étapes ; une erreur du back ramène à l'étape du champ concerné |
| Compte Locataire | Contrat : `locataireId` obligatoire ; maquette : rien | Choix de la fiche locataire (liste de recherche des locations) à l'étape Profil |
| « Dernier administrateur actif » | RG-USR-09 ; l'API ne dit pas quels admins sont actifs | Icône grisée d'avance seulement s'il n'existe qu'un compte Admin ; sinon c'est le refus du back qui s'affiche dans la confirmation |
| Paramètres : changement de catégorie | Maquette | Les saisies non enregistrées sont abandonnées |
| Paramètres : contrôles | RG-PAR-11 | Seul « obligatoire » est contrôlé dans le front ; e-mail et bornes sont contrôlés par le back, dont les messages s'affichent sous les champs |
| Signature (modèles) | Maquette : variables remplacées dans l'affichage | Affichée avec ses variables (`{expediteur}`…) |
| Journal : troisième mode | Maquette : « Par wizard » | Intitulé « Par critères » |
| Journal : navigation | Maquette : compteur par utilisateur et par concept | Pas de compteurs (l'API ne les fournit pas) |
| Journal : liste | Maquette : deux champs modifiés résumés sous chaque entrée | Détail chargé à l'ouverture de l'entrée (l'API de liste ne renvoie pas les champs) |
| Maintenance : aperçu | Maquette : ouvre la page dans la même fenêtre | Nouvel onglet ; rappel de l'intervalle `maintenance_verif_sec` avec un lien vers Paramètres |

## Icônes des boutons

Choisies avec Gregory le 02/12/2026, sur le principe : **une action a une seule icône dans toute l'application**, reprise telle quelle
sur l'action de ligne, le bouton de page et le bouton de confirmation. Pas d'icône sur les réponses et fermetures de fenêtre ni sur
les raccourcis de sélecteur. L'icône est dans le gabarit, donc identique sur ordinateur, tablette et smartphone.

| Libellé | Icône | Raison |
| --- | --- | --- |
| Annuler, Fermer, Oui, Non | aucune | Réponses de fenêtre ; la croix est déjà dans l'en-tête (maquette identique) |
| Aujourd'hui, Année en cours | aucune | Raccourcis du calendrier et du sélecteur d'année |
| Enregistrer, Enregistrer quand même | `fa-floppy-disk` | Maquette : disquette sur tous les « Enregistrer » |
| Réessayer | `fa-rotate-right` | Déjà sur la page Site en maintenance ; même icône sur tous les écrans |
| Supprimer, Désactiver, Réinitialiser (mot de passe) | `fa-trash-can`, `fa-user-slash`, `fa-key` | Même icône que l'action de ligne (`Confirm [confirmIcon]`) |
| Mettre en maintenance | `fa-screwdriver-wrench` | Même icône que le bouton de la page Maintenance |
| Afficher plus (n) | `fa-chevron-down` | Même sens que « Voir plus » |
| Se connecter, Se déconnecter | `fa-right-to-bracket`, `fa-right-from-bracket` | Se déconnecter : même icône que le menu latéral |
| Envoyer le lien | `fa-paper-plane` | Envoyer = avion en papier partout |
| Modifier (actions de ligne, boutons Modèles, récapitulatif utilisateur) | `fa-pen`, et `fa-eye` en consultation, en style plein | La maquette code `fa-solid fa-pen` / `fa-solid fa-eye` ; Utilisateurs et Modèles utilisaient `fa-pen-to-square` en style fin, alignés le 02/12/2026 (`fa-pen-to-square` reste celui du menu « Message libre ») |
| Quitter l'aperçu | `fa-arrow-left` | Revient à la page Maintenance, comme les liens « Retour » |
| Accès administrateur | `fa-user-shield` | Ferme la session : ne doit pas ressembler à Se connecter ni à Se déconnecter |
| n autre(s) avis | `fa-arrow-up-right-from-square` | Ouvre un autre écran, comme « Ouvrir » sur les remarques du tableau de bord |

Écart avec la maquette : seul « Enregistrer » y porte déjà une icône ; les autres libellés de ce tableau n'en ont pas dans la maquette.

Confirmations (décidé le 02/12/2026) : garages, locataires, locations et déconnexion gardent « Non / Oui » sans icône (maquette Garages, RG-LOC-31).
Les comptes utilisateurs et la maintenance gardent « Annuler » + verbe + icône (maquette Utilisateurs). Les deux modèles coexistent volontairement.

Suppression d'un loyer ou d'une remarque (décidé le 02/12/2026) : la maquette supprime d'un clic, sans confirmation ; une fenêtre « Non / Oui » est ajoutée
(« Supprimer ce loyer ? », montant et début rappelés ; « Supprimer cette remarque ? »), sur le modèle des suppressions de garage, locataire et location.
Les erreurs du back s'affichent comme avant, dans l'écran après la fermeture de la fenêtre.

Attente du back (décidé le 02/12/2026) : dès qu'un bouton attend le back, un spinner (classe partagée `.btn__spin`) remplace son icône, le bouton est
désactivé et porte `aria-busy`. Comme dans la maquette, le libellé devient « Enregistrement… », « Connexion… », « Envoi… » ou « Chargement… » quand il existe ;
sinon il ne change pas. Concerne : tous les « Enregistrer », Se connecter, Envoyer le lien, Envoyer (avis, relances, message libre), Afficher plus, le bouton de
la page Maintenance et le bouton de confirmation (`Confirm [pending]`), y compris les suppressions de garage, locataire, location, loyer et remarque (la fenêtre
reste ouverte jusqu'à la réponse). Boutons d'icône seule : Rouvrir une remarque, Annuler un versement, Réactiver un compte.

## Corrections faites en passant

- Un clic dans l'éditeur riche (fenêtre des remarques) activait le bouton Gras : le champ était dans un `<label>`. Corrigé par `FormField [group]`.
