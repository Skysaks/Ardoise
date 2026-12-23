# Sécurité / Security policy

## Signaler une faille

Merci de **ne pas ouvrir d'issue publique** pour un problème de sécurité.

Signale-le en privé sur GitHub : **Security → Report a vulnerability** sur ce dépôt. Indique ce qui est
touché, comment le reproduire et l'impact attendu. Accusé de réception sous 7 jours ; merci de laisser un
délai raisonnable pour corriger avant toute divulgation.

*Please report vulnerabilities privately through GitHub's "Report a vulnerability" button, never in a
public issue.*

## Périmètre

Dans le périmètre : `dist/ardoise.html`, la démonstration GitHub Pages, les scripts de build et les workflows.
Hors périmètre : la plateforme d'hébergement elle-même, les données openfootball (source tierce) et les
failles de dépendances déjà suivies en amont (three.js, Playwright).

## Ce qui est déjà en place

- **Politique de sécurité (CSP) sur la version publiée** : la page ne peut ni charger ni envoyer quoi que ce soit ;
  même en cas d'injection, aucune donnée locale ne partirait vers un serveur.
- **Aucune requête réseau à l'ouverture**, polices et three.js compris : tout est embarqué dans le fichier.
  Le build et la CI échouent si une ressource externe réapparaît.
- **Aucun secret dans le code** : pas de clé d'API, pas de jeton, pas d'adresse personnelle ;
  `npm run verify` le contrôle à chaque push (`scripts/lib.mjs`, règles `privacyFindings`).
- **Données sous licence hors dépôt** : l'instantané et le build privé vivent dans des dossiers ignorés par git
  (`donnees/prive/`, `prive/`).
- Toutes les valeurs affichées passent par `esc()`, y compris les noms saisis et les résultats importés ;
  les situations et les matchs du carnet importés sont validés avant usage (champs reconstruits un à un, types et longueurs bornés). Textures et étiquettes 3D sont dessinées sur canvas,
  jamais interprétées comme HTML.
- Seuls des réglages et des contenus créés par l'utilisateur sont conservés dans `localStorage` ; rien ne quitte
  le navigateur.
- **Chaîne de build minimale** : aucune dépendance d'exécution ; une seule dépendance de développement
  (Playwright, pour les tests), contrôlée par `npm audit` à chaque exécution de la CI. three.js est vendu à une
  version épinglée et reconstruit par un script versionné. Actions GitHub épinglées par empreinte SHA ; jeton en
  lecture seule, sauf pour les deux workflows qui publient (Pages, Données).
