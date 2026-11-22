# MRC3 — Les Mercenaires · Guide de design

> À lire avant toute modification d'interface du dashboard MRC3.
> Ce dossier `design/` est la référence visuelle. Les valeurs exactes sont dans `design/tokens.css`.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `tokens.css` | Variables CSS (couleurs, polices, tailles, espacements) + classes de base `.mrc-*` |
| `logo/mrc3-emblem.svg` | Emblème principal (fond sombre) |
| `logo/mrc3-emblem-light.svg` | Emblème pour fond clair |
| `logo/mrc3-mono.svg` | Une couleur (`currentColor`) : filigrane, tampon |
| `logo/mrc3-icon-small.svg` | Galons seuls, sans texte : favicon, en-tête, toute taille < 48 px |
| `logo/mrc3-app-icon.svg` | Icône d'application 512×512 (PWA / écran d'accueil) |
| `reference/*.dc.html` | Maquettes de référence (logo, charte, Accueil, VS, Desert Storm) |

Les maquettes `reference/*.dc.html` viennent d'un canvas de design : les `{{…}}` sont des variables
calculées dans le bloc `<script>` en bas de fichier. Lis-les pour la structure, les tailles et les couleurs ;
ne les copie pas telles quelles dans l'app.

## Identité

- Nom : **Les Mercenaires** · tag **[MRC3]** · « THE MERCENARY 3 ».
- Emblème : un bouclier (l'alliance protège ses membres) portant **MRC3** — le « 3 » en ambre — au-dessus de **trois galons** (montée en grade, ligue VS jusqu'au Diamant).
- Version horizontale (en-tête) : emblème + « LES MERCENAIRES » (Saira Condensed 700, majuscules) + « MRC3 » en ambre dessous.
- Sous 48 px : utiliser `mrc3-icon-small.svg` (galons seuls). Ne jamais écrire « MRC3 » en tout petit dans le bouclier.
- Les SVG avec texte utilisent Saira Condensed : en `<img>`, la police peut ne pas se charger. Préférer le **SVG inline** dans une page qui charge déjà la police, ou vectoriser le texte (Inkscape/Figma) avant d'en faire un PNG.
- Ne pas déformer, recolorer (hors monochrome), ajouter d'ombre ou de dégradé au logo.

## Couleurs

Thème **sombre par défaut** (lisible en jeu, la nuit, sur mobile).

| Rôle | Variable | Valeur |
|---|---|---|
| Fond | `--mrc-bg` | `#12161B` |
| Surface (cartes, barres) | `--mrc-surface` | `#1B2129` |
| Bordure | `--mrc-border` | `#2A323D` |
| Texte | `--mrc-text` | `#E8ECF1` |
| Texte secondaire | `--mrc-text-2` | `#9AA4B2` |
| **Ambre — action & marque** | `--mrc-accent` | `#F2A33A` (texte dessus : `#12161B`) |
| Validé / objectif atteint | `--mrc-ok` | `#3DD68C` |
| En cours / en attente R4 | `--mrc-info` | `#5AA9FF` |
| Sous l'objectif | `--mrc-alert` | `#FF7A6B` |

Règles :
- L'ambre est **rare** : bouton principal, chiffre clé, onglet actif, logo. Jamais en fond de grande surface.
- Pas de dégradés décoratifs, pas d'emoji dans l'interface (icônes SVG trait 2 px, `currentColor`).

## Typographie

- **Saira Condensed 700**, MAJUSCULES : titres d'écran (28 px), chiffres clés (44 px, `tabular-nums`).
- **Inter** : tout le reste. Texte 16 px, libellés de section 13 px 600 MAJUSCULES `letter-spacing: 1px` en `--mrc-text-2`, minimum 12 px.
- **Noto Kufi Arabic** pour l'arabe.

## Mise en page mobile (prioritaire)

- En-tête 60 px : logo (petite icône + « MRC3 ») à gauche, sélecteur de langue à droite (bouton 44×56 px).
- Contenu : marges 16 px, cartes `--mrc-surface`, rayon 14 px, bordure 1 px, espacement 14 px entre cartes.
- **Barre d'onglets en bas, 76 px, 4 onglets** : Accueil · VS · Train · Desert Storm. Icône 24 px + libellé 12 px ; actif en ambre (`aria-current="page"`).
- Sur grand écran : même contenu, largeur max ~ 720 px centrée, ou onglets en barre latérale qui repasse en bas sous 768 px.

## Écrans de référence

1. **Accueil** — « Salut, [pseudo] » ; carte *Mon VS du jour* (score en grand / 7,2 M, barre, rappel « lun.–ven., plafonné à 100 %/jour ») ; carte *Train de la semaine* (conducteur, siège VIP) ; carte *Mon score semaine* (VS + dons combinés, puce Éligible / Non éligible train-VIP) ; bouton principal vers l'action du moment (ex. inscription Desert Storm).
2. **VS** — sélecteur de jour Lun→Ven (boutons 44 px, `aria-pressed`) ; carte du jour (%, puce d'état) ; classement de l'alliance (rang, pseudo, score combiné, pastille statut avec icône + `aria-label`).
3. **Desert Storm** — 1 · choix d'équipe (A/B, cartes 64 px), 2 · rôle (Titulaire / Remplaçant), suivi en 3 étapes (Demande envoyée → Validation par un R4 → Confirmée), bouton principal en bas, désactivé tant que le choix est incomplet.
4. **Train** — à concevoir dans le même esprit (planning conducteur / VIP, règle des 80 %).

## Règles UX

1. **Une seule action principale (ambre) par écran.**
2. **Les chiffres d'abord** : la valeur en grand, l'explication en petit dessous.
3. **Statut = couleur + mot + icône**, jamais la couleur seule.
4. **Cibles tactiles ≥ 44 px**, navigation au pouce (onglets en bas).
5. **Toutes les langues, une seule mise en page** : pas de largeur fixe sur les libellés (l'allemand est ~30 % plus long), troncature avec `text-overflow: ellipsis` sur les pseudos ; en arabe `dir="rtl"` sur `<html>` et mise en page miroir (utiliser `margin-inline-*`, `padding-inline-*`, `inset-inline-*` plutôt que left/right).
6. **Les règles visibles là où elles comptent** : objectif 7,2 M/jour (lun.–ven., plafonné à 100 %), seuil 90 % VS + 90 % dons compensables, 80 % pour être conducteur/VIP.
7. Membres anciens : puce neutre **EX**.

## Accessibilité

- Contraste texte ≥ 4.5:1 (les couleurs ci-dessus le respectent sur `--mrc-bg` et `--mrc-surface`).
- Vrais éléments : `<button>`, `<a href>`, `<input>` + `<label>`, `<fieldset>`/`<legend>` pour les choix.
- Boutons icône seule : `aria-label`. Icônes décoratives : `aria-hidden="true"`.

## Pour l'intégration

- Importer `design/tokens.css` (ou recopier les variables dans `public/assets/styles.css`) et remplacer les couleurs codées en dur par les variables `--mrc-*`.
- Appliquer le style progressivement, écran par écran, sans toucher à la logique (API, i18n, auth).
