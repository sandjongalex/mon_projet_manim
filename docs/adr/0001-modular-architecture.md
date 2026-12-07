# ADR 0001 — Architecture modulaire
Statut : accepté pour les fondations P01.02.

## Contexte et problème
Automatiser la production pédagogique avec plusieurs outils spécialisés tout en maîtrisant la synchronisation, les licences, les ressources et la reprise.

## Décision
Huit moteurs indépendants, core transversal sans dépendance métier. Python orchestre; Manim réalise les animations; Remotion compose le montage. Les échanges passent par des contrats JSON validés (P02.01). La piste audio finale est la référence temporelle; timestamps en millisecondes, calcul audio précis aux échantillons.

## Alternatives
Monolithe Python : moins de frontières mais couplage fort et évolution des interfaces difficile. Composition exclusivement Manim : moins de technologies mais moins adaptée au workflow de composition React prévu. Services distribués : isolation accrue mais complexité opérationnelle disproportionnée pour le poste Windows.

## Conséquences
Tests isolables, composants réutilisables, reprise et traçabilité facilitées; coût de validation des contrats, gestion de processus externes, dépendances Python/Node et compatibilité des codecs. Respecter les limites RAM/disque, séparer sources et productions, ne pas coder les sujets pédagogiques dans les moteurs génériques.
