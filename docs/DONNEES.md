# Données

## Source publique : openfootball

- **Dépôt** : [openfootball/football.json](https://github.com/openfootball/football.json), saison `2026-27`, fichiers `en.1`, `es.1`, `it.1`, `de.1`, `fr.1`.
- **Licence** : domaine public (CC0 1.0). Aucune attribution n’est exigée ; elle est faite quand même, dans l’outil et ici.
- **Contenu utilisé** : date, équipe à domicile, équipe à l’extérieur, score final s’il existe. Un match sans score est un match du calendrier restant.
- **Copie brute** : `donnees/openfootball/2026-27-*.json`, telle que téléchargée.
- **Référentiel** : `donnees/equipes.json` relie chaque nom openfootball à une abréviation et à un nom court, et fixe par championnat le nombre de places européennes, de relégations directes et de barrage.

`npm run donnees` télécharge la saison, vérifie que chaque équipe est connue du référentiel (sinon il échoue en nommant l’équipe) et régénère `src/js/coeur/01-donnees.js`. `npm run donnees -- --local` régénère sans réseau à partir de la copie brute. Le workflow **Données** le fait chaque lundi, reconstruit, rejoue tous les tests et ne publie que si les tests passent.

**Fraîcheur.** Les scores sont saisis par des bénévoles ; ils peuvent avoir plusieurs semaines de retard. L’outil affiche partout la date du dernier résultat pris en compte et propose d’ajouter les résultats manquants (ils restent dans le navigateur, clé `ardoise.resultats` de `localStorage`). Un match déjà présent dans les données ouvertes est refusé à l’import, pour ne jamais compter deux fois le même résultat.

## Instantané sous licence : jamais publié

Un flux commercial (classements, derniers résultats, prochaines affiches avec probabilités du marché) peut être injecté dans un **build privé** :

```bash
# donnees/prive/instantane.json, au format :
# { "date": "AAAA-MM-JJ",
#   "ligues": { "epl": { "table": { "ARS": [V, N, D, pts], … },
#                        "resultats": [["ARS", "CHE", 2, 0], …],
#                        "prochains": [["TOT", "ARS", "AAAA-MM-JJTHH:MM:SS+01:00", pDom, pNul, pExt], …] }, … } }
npm run prive        # → prive/ardoise.html
```

`donnees/prive/` et `prive/` sont ignorés par git : ni l’instantané ni le fichier qui l’embarque ne quittent la machine. Dans ce mode, les notes de force sont recalées sur les points par match du classement (le flux ne donne pas les buts), les probabilités du marché s’affichent sous celles du modèle et le calendrier restant commence à la date de l’instantané.

## Ce qui reste local

| Clé `localStorage` | Contenu |
|---|---|
| `ardoise.resultats` | résultats ajoutés à la main, par championnat |
| `cr.cust`, `cr.names` | positions modifiées et noms de joueurs (Tactique) |
| `ml.custom` | situations créées dans le laboratoire de mouvement |
| `studio.brand`, `studio.custom` | marque, pseudonyme, thème, couleur, situation importée (Studio) |

Rien n’est envoyé nulle part.
