# before-after

Une démo de plus dans l’univers du Lab Absolu.

Démo du lab Absolu (https://lab.agence-absolu.com/before-after/), générée avec
`@absolu/create-lab-project`. Projet Vite autonome :
`npm run dev` pour développer, le push sur `main` publie (voir README).

Le slug est le nom npm : `vite.config.js` et le workflow s'en servent, ne pas
le nommer ailleurs.

## Le projet

Proposition pour les **40 ans du Guérandais** (2028) : une page d'accueil dont
le bandeau bascule entre « avant » (1988) et « après » (2028). Brief : doc
« Brief 40 ans » sur le Drive partagé de l'agence.

Deux sources d'inspiration, à garder en tête pour toute évolution :

- **la mécanique** vient de l'entête d'accueil de lesarcs.com
  (`ParagraphHomepageHeader`) : parallaxe au scroll (image +60px sur la
  hauteur du bandeau ; les textes, posés sur la photo, la suivent) et toggle
  de saison. Chez les Arcs le toggle recharge en AJAX ; ici l'image « après »
  se révèle en cercle depuis le point cliqué (`clip-path`) et les textes
  montent de derrière la ligne d'horizon ;
- **la mise en page du bandeau** vient des maquettes Figma « Terre de sel -
  AO Website » (fichier `ZE6Pd1UWdyIIePoeeVbPaT`, nœuds 111:2281 pour 1988
  et 89:4192 pour 2028, années 1887/2027 sur les maquettes, 1988/2028 ici) :
  1988 « Notre sel n'est pas né de la dernière marée. / Le sel Le Guérandais
  fête ses 40 ans. » ; 2028 « On peut être millénaire *et avoir* 40 ans »
  (« peut-être » de la maquette corrigé), « 40 » géant qui surgit de
  derrière l'horizon ; toggle en pilule. Gotham (absente) remplacée par
  Montserrat Black, Roxborough Medium (absente du thème) par la DemiBold ;
- **l'habillage** vient du site Le Guérandais, dont les sources Drupal sont
  dans `~/Sites/le-guerandais` (thème `web/themes/custom/leguerandais`).
  Le header est une reprise fidèle : `_header.scss` est une copie de
  `layout/_header.scss` (seuls les imports changent), le balisage suit
  `templates/layout/partials/header.html.twig`. Le corriger en repartant du
  thème plutôt qu'en le réinventant.

Ici, tout est **statique** : pas de route Drupal. La température du header
passe par Open-Meteo au lieu de `/ajax/html/guerandais_temperature`.

### Fichiers

- `index.html` : header (Header + SubHeader) et bandeau `BeforeAfterHeader` ;
  photos et textes dans le repère de la maquette (`BeforeAfterHeader-frame`,
  cadre de 2110 × 1107 en cover, `u()` dans le SCSS) ; chaque calque animé
  (`-rise`) porte le masque de l'horizon (`horizon.png`) et glisse de
  `--rise` (`@property`, jusqu'à sa course `--hide` pour se cacher) pendant
  que son masque remonte d'autant. Phrases à 74 et 55 unités au lieu de 80
  et 60 : Montserrat, plus large que Gotham, garde la largeur de la
  maquette. Le masque
  vient de celui du « 40 » de la maquette (tête de la paludière, clocher),
  prolongé à plat sur la largeur. Sous 1100px, textes centrés, courses
  allongées (600 unités) et « 40 ans » centré d'un bloc (« ans » à droite
  du « 40 », comme sur la maquette, `--forty` au plus 453 unités) pour rester
  sous la phrase de 2028 (vérifié en 768 × 1024, 1024 × 768 et 390 × 844) ;
- `src/scripts/BeforeAfterHeader.js` : bascule (boutons, ou clic n'importe où dans le bandeau : autre année, cercle depuis le point cliqué), compteur d'année, parallaxe ;
- `src/scripts/Header.js` : burger, SubHeader au scroll, température ;
- `src/scripts/CoffretReveal.js` + `_coffret-reveal.scss` : seconde section,
  sous le bandeau — le jeu « 40 ans de sel à gagner », d'après le visuel du
  brief (`GUERANDAIS/work/40-ans-coffret/Smash/Brief UI & front - Terre de
  sel.pdf`, p. 4) : texte et CTA fictif à gauche, coffret violet à droite.
  Scène **Three.js**, un seul modèle `src/assets/models/coffret-40-ans.glb`.
  Tout l'état découle d'un avancement `p`, joué au clic sur le bouton
  « Ouvrir le coffret » ou sur la boîte, rejoué à l'envers pour refermer ;
  pas de scroll ni d'épinglage (essayé, abandonné : le bouton faisait deux
  choses selon la position du scroll). Deux parts qui s'enchaînent, chacune
  à son rythme (`LID`, `SCENE`) : le couvercle, puis la sortie et le
  rangement des produits. Fermée, la boîte entrouvre son couvercle au survol.
  À l'ouverture, et à celle d'une fiche, la page défile pour caler la section sur la fenêtre ; ce
  défilement automatique pose `is-auto-scrolling` sur `<html>`, que
  `Header.js` lit pour ne pas faire réapparaître le SubHeader.
  Le couvercle file vers la droite, hors cadre ; les dix produits couchés
  dans leurs cases se lèvent puis se rangent face à la caméra en deux rangées
  (immobiles ; au survol, avancée et tour sur eux-mêmes ; glisser pour
  tourner) ; noms en HTML projetés.
  Nom ou clic sur le produit : sa **fiche**. Les autres produits reculent et
  disparaissent, lui vient en grand à gauche et fait un tour (lent de face,
  rapide sur le verso, `LAP`), un volet
  (`role="dialog"`) entre par la droite (en haut sur mobile) ; flèches vers
  les voisins, Échap ou clic à côté pour fermer, scroll bloqué. Sur grand
  écran la scène couvre toute la section, un `setViewOffset` garde le
  cadrage dans la colonne de droite ; pendant la fiche il glisse (décentrement
  d'objectif) : le produit est sur l'axe de la caméra, vu de face, au milieu
  de la zone libre. Contenu : `src/scripts/coffretProducts.js`
  (description, labels, formats tirés du Drupal ; ingrédients et conseils
  tirés des PDF d'étiquette, le texte étant vectorisé : lus sur rendu
  ImageMagick). Créoles, Tex-Mex et vanille n'ont pas de fiche sur le site ;
  la description de la vanille est un texte de démo à valider. Le CTA mène à
  la page de la gamme sur leguerandais.fr : le site n'a pas de page par
  produit, ses nœuds produit redirigent.
- **Loader et qualité adaptée** du coffret, repris de `~/Sites/products-parade`
  (commit 6e10993, même code) pour les PC modestes : loader (`is-ready`,
  `CoffretReveal-loader`, au milieu de la colonne du coffret) tant que la
  scène n'est pas chargée et **préchauffée** (`warmUp` : shaders compilés
  pour les deux jeux de lumières, décor des fiches caché ou visible,
  textures et géométries envoyées à la carte graphique ; ingrédients et
  tube ouvert préchauffés à leur arrivée, `warmUpExtras`,
  `CoffretOpening.ready`) ; qualité au niveau 0 fixe par défaut, comme
  sur products-parade depuis son commit 8e03fcd (l'ajustement automatique
  y faisait sauter la scène) : `?qualite=auto` l'active (densité de pixels
  et cartes d'ombre qui baissent par crans après deux médianes d'affilée
  au-delà de 22 ms, page active seulement, une seconde après les
  préchauffages, changement avant le rendu ; un cran sans gain annulé :
  `QUALITY`, `adaptQuality`), `?qualite=n` fige un niveau (0 à 2). Plus
  de rendu coffret fermé et immobile (`resting`), une image sur deux
  quand la page n'a pas le focus. Loader de ce même commit : tube de sel
  qui se remplit avec le chargement (`progress`, vitesse bornée par
  `LOADER.fill` : visible même en cache), mais gardé dans la colonne du
  coffret, sans fond noir pleine page (la section est sous le bandeau) ;
  calage du défilé non repris (pas de défilé ici) ;
- `src/scripts/CoffretIngredients.js` : ingrédients de la **fiche**, à la
  manière des piments de landing-texmex (`src/js/chilis.js`). Au pied du
  produit en grand, ils apparaissent en cascade (`INGREDIENTS_AT` dans
  `CoffretReveal.js`), devant et derrière lui, posés sur le sol du décor ;
  le passage du curseur les décroche (un tap sur mobile) : ils roulent et
  sautent, et décrochent ceux qu'ils heurtent ; ombres portées sur le sol
  du décor. **Physique 3D** (cannon-es, depuis le 2026-12-04 ; avant,
  matter-js en 2D par rangs de profondeur, abandonnée : croisements et
  piments qui flottaient une fois décrochés ; Rapier écarté, 4 Mo de WASM)
  dans le repère du décor (`CoffretSet` : caméra, centré sur le produit,
  en hauteurs de produit, demi-hauteur = 1) : sol à y = -1, mur du fond
  (`LAYOUT.wall`), produit en cylindre, et trois plans invisibles par la
  caméra, bords de la zone libre (`MARGIN`) et bas de la scène (`BOTTOM`),
  qui gardent les ingrédients dans le champ (`field`, calculés pour le
  produit au milieu de la zone libre). Chaque ingrédient est une chaîne de
  sphères le long de sa plus grande dimension (`spheres` ; piments : corps
  et tige, chacun sa chaîne : sans la tige, il l'enfonçait dans le sol en
  retombant dessus). Seuil de sommeil `SLEEP` à 0,2 : plus bas, des
  piments se balançaient sans s'endormir et rampaient vers le fond.
  Vérifié dans la page (Playwright, 1440 × 900 et 1180 × 800) : au repos
  et après une poussée de tous, aucun chevauchement, aucun hors champ,
  maillage à ± 0,05 hauteur de produit du sol ; balayages simulés sans
  dérive en profondeur. À l'apparition, chacun est posé à sa place (`build`),
  remonté par petits pas s'il en chevauche un autre (posé dessus), puis la
  physique est jouée d'avance jusqu'au repos (`SETTLE`) : tous endormis,
  figés jusqu'à ce qu'on les touche. Gestes : rayon de la caméra
  (`pick`), vitesses en hauteurs de produit par seconde (`SWEEP`, `FLICK`,
  `SHOCK`). Moteur refait si le cadrage change (fenêtre redimensionnée).
  Vraie perspective : plus de grossissement plafonné au premier plan ni de
  bascule artificielle vers l'écran.
  Tailles réelles entre ingrédients (fixées dans Blender), réduites d'un
  facteur `SIZE` par rapport au produit. Effacés au passage au
  voisin et à la fermeture. Répartition par produit : `INGREDIENTS` ; seul le
  piment d'Espelette en garde (retirés des légumes, herbes, vanille et
  indiennes : le décor de la fiche suffit ; feuilles et brins, plats,
  seraient à revoir avec la chaîne de sphères), plus un **essai sur Tex-Mex** :
  piments entiers de Charles (motion designer de l'agence, export Cinema
  4D sans matériaux), sans rondelles depuis le 2026-12-03. Piment **ridé**
  de son second envoi, celui de sa scène C4D (`saliere/SALIERE.c4d`,
  rendue avec Octane, absent : matières et lumières illisibles ; exportée
  en `SALIERE-copie.gltf` / `.fbx`) : `src/assets/models/piment-ride.glb`
  (147 Ko), tiré de l'ancien `piment-charles.glb` (commit a4adecf, collection
  « Export Charles » de `blender/piment-charles.blend` : corps allégé à
  12 000 faces, tige réduite, occlusion en couleurs de sommets) par un
  script gltf-transform qui retire les rondelles et les textures cuites
  (UV de cuisson gardées : le corps y est agrandi, elles portent le
  grain). Le piment lisse du premier envoi (collection « Export lisse »)
  a été essayé le même jour puis abandonné, Charles utilisant le ridé.
  Disposition de sa scène reprise (`CHARLES_LAYOUT`, `TUNE.charles`) :
  12 piments, place par rapport au tube en hauteurs de salière, cap
  (`heading`) et pente, couchés ventre de côté ; poussés hors du tube et
  dans le champ, remontés sur les piments qu'ils chevauchent (Charles les
  empile), puis laissés retomber. Taille : corps à
  `TUNE.body` fois la hauteur du tube (0,51 chez Charles, `rescale`).
  Côté JS : piment passé par `chiliNode` (positions quantifiées converties en
  flottants avant transformation, sinon tiges étirées en baguettes),
  matières `CHARLES_SKIN` (peau rouge
  profond, vernis discret). Direction artistique de Charles :
  `40-ans-coffret/image (2).png` (salière d'Espelette dans un tas de
  piments ; scène C4D et textures dans `40-ans-coffret/saliere`, `.c4d`
  Octane ; Octane pour C4D illisible ici : plugin jusqu'à C4D 2026, essai
  Maxon limité à 2027) : sans sa disposition (`TUNE.charles` décoché),
  piments tirés au sort, groupés au pied du produit (`TUNE.spread`),
  surtout devant (`TUNE.front`), essayant plusieurs places avant de se
  poser sur un autre (`DRAW`) ; grain de la peau : relief de la toile cirée de sa scène
  (`GSG_MC032_A033_WaxCanvasFabricRed_normal`, 1024 px,
  `src/assets/textures/toile-ciree-normal.webp`, sur les UV de cuisson
  du piment ; `GRAIN`, suivi par le vernis ; une répétition, relief 0,8,
  réglés sur le piment lisse : à 4 répétitions le tissage, plus fin qu'un
  pixel, disparaissait ; à 0,5, rayures de tissu ; à revoir sur le ridé).
  Texture d'un pack Greyscalegorilla, publiée sur le dépôt public sans
  confirmation de la licence par Charles ; reflets d'un studio reconstitué d'après son
  `Three_Softboxes_Studio1.exr` (grande boîte au-dessus, deux bandes en
  contre-jour ; `STUDIO`, PMREM d'une pièce noire, tourné vers la caméra à
  chaque image) : l'EXR n'est pas repris, licence inconnue (le reste du
  dossier vient de packs Greyscalegorilla) et dépôt public. Sans studio,
  l'environnement de la scène délavait la peau en rose saumon. Réglages de l'essai exportés pour le **debugger** (`?debug`
  dans l'URL, `CoffretDebug.js`, lil-gui de three) : nombre, taille,
  disposition, matières, physique (`TUNE`, `CHARLES_SKIN`, `PHYSICS`) et décor
  des fiches (`BEAM`, `AMBIENT`, `SHADES`, `TONE`, `DIM` de
  `CoffretSet.js`, lumière générale) ; « Copier les réglages » donne les
  constantes à reporter dans le code ; scène exposée en `window.coffret`
  pour mesurer dans la page. La grappe (500 000 faces) n'est pas
  reprise. Le piment d'Espelette est celui de landing-texmex
  (`src/assets/models/chili.glb`, « Chili Pepper » by jeremy, mêmes
  matériaux), substitué au modèle `piment` d'`ingredients.glb` au
  chargement (`chiliNode`), à la même taille relative que sur
  landing-texmex (`CHILI` : 0,28 fois la hauteur du tube), d'où 24 piments. Modèles : `src/assets/models/ingredients.glb`, un
  nœud par clé à l'origine, à l'échelle de la scène (réel × 1,2), les longs
  couchés le long de X. Source : scène « Ingredients » de
  `GUERANDAIS/work/40-ans-coffret/blender/ingredients.blend` (hors dépôt ;
  la scène « Comparaison ingredients » garde la planche Kenney / Poly Pizza
  qui a servi au choix). Modèles Poly Pizza (Poly by Google, jeremy, Kay
  Lousberg) et Kenney, crédités dans le README (CC-BY) ; feuilles, brins et
  vanille modélisés en bmesh ; curcuma = gingembre réduit et teinté.
  Export glTF de la scène active (sélection : collection Ingredients) vers
  `blender/ingredients-raw.glb`, puis la même commande `optimize` que le
  coffret (`--texture-size 512`). Le script Kenney seul
  (`40-ans-coffret/ingredients/build-ingredients.mjs`) est dépassé ;
- `src/scripts/CoffretFocus.js` : **flou de premier plan** des fiches à
  ingrédients (Tex-Mex, piment d'Espelette), d'après la direction
  artistique de Charles (piments flous devant la salière) : mise au point
  sur le produit en grand, net derrière lui, flou croissant devant
  (`FOCUS` : rayon maximal en px CSS, début et progression du flou). La
  scène est rendue dans une cible (couleur en demi-flottants, profondeur,
  MSAA ×4), puis un shader plein écran la recompose (espace de couleur de
  sortie compris) : disque de Vogel de 40 échantillons, chacun compté si
  son propre cercle de flou couvre le pixel, de sorte qu'un piment flou
  déborde sur le fond net. Quantité = avancement de la fiche ; sans
  ingrédients, rendu direct, sans surcoût. Shader compilé au préchauffage
  (`warmUpExtras`). Réglable au debugger ;
- `src/scripts/CoffretOpening.js` : **essai sur la fiche Créoles** (pas
  d'ingrédients au pied du tube), d'après la première section de
  dairyfoodbg.com/products. Clic franc sur le tube : il fait un tour sur
  lui-même en s'ouvrant à la couture de l'étiquette (flancs déroulés en arc,
  `OPEN.k`, intérieur kraft brun pour que le sel ressorte), penché de trois
  quarts ; le bouchon passe en retrait derrière, renversé, le fond s'en va.
  Pendant que la face ouverte est de dos, 12 ingrédients sortent du centre
  et se posent sur une spirale fixe (`SPIRAL`), dans une nuée de 8 000
  cristaux de sel (InstancedMesh, 4 formes ; `SALT`, plus dense entre les
  ingrédients) : on découvre la spirale formée. Ordre de dessin boîte, sel
  (sans écriture de profondeur), ingrédients : le sel ne passe jamais devant
  eux. Ingrédients tenus à leur demi-longueur de la paroi (inclinaison
  comprise). Second clic : un tour, les ingrédients rentrent de dos, la
  boîte se referme ; en quittant la fiche, fermeture directe accélérée.
  Le tube est rejoué par un gréement enfant du nœud du produit, flancs
  déformés à chaque image (déroulé à longueur d'arc conservée). Ouvert, il
  est posé exactement sur le sol du décor : `CoffretReveal` mesure le point
  le plus bas des flancs (`lowest`) et déplace le produit d'autant, bascule
  à la main comprise. Ingrédients
  **réalistes** (`REALISTIC`, sans mélange avec le low-poly) :
  `src/assets/models/ingredients-realistes.glb`, scans Poly Haven et
  Sketchfab allégés vers 3 000 faces, textures 1K, crédités dans le README ;
  gingembre et piment éclaircis à la volée (`TINT`). Source : scène
  « Ingredients realistes » de `blender/ingredients.blend` (« Comparaison
  realiste » : planche scans / low-poly), export vers
  `blender/ingredients-realistes-raw.glb` puis `optimize`
  (`--texture-size 1024`) ;
- `src/scripts/CoffretSet.js` : **décor de toutes les fiches**, essayé
  d'abord sur Tex-Mex (qui n'a ni ingrédients ni ouverture), d'après
  le slide « Tous les sels de mer sont iodés » (Figma, Slides LE GUERANDAIS
  2027, nœud 623:927). Une couleur de mur par produit (`WALLS`, teinte de
  l'étiquette, sombre et saturée comme le rouge du slide ; Tex-Mex
  poussé vers le rose framboise du mur de Charles depuis le 2026-12-04,
  le rouge du slide virant à l'orangé sous le faisceau) ; sol, rebond et
  ambiance en découlent (`SHADES`), fondu de couleur au passage d'une fiche
  à sa voisine. Produit assombri sous le faisceau (`TONE.product`, couleur
  d'origine gardée sur le matériau), sauf la spirale des Créoles (`noTone`).
  Décor 3D construit dans le repère de la caméra autour
  du produit en grand, en hauteurs de produit : mur et sol en toile
  cirée depuis le 2026-12-04 (`CLOTH` ; textures de la scène de Charles,
  `GSG_MC032_A033_WaxCanvasFabricRed`, même licence non confirmée que
  pour les piments : relief `toile-ciree-normal.webp` partagé avec eux,
  couleur de base en gris ramenée autour de 0,92 pour moduler la couleur
  du mur, `toile-ciree-teinte.webp` ; rugosité quasi uniforme, en
  valeur ; carreaux en hauteurs de produit, calés au pied du mur sur le
  sol ; textures créées avant chargement pour le préchauffage des
  shaders), sinon crépi (bump, `CLOTH.on`), faisceau = spot projeté à travers une bande diagonale (`map`,
  ombre portée du tube), rebond rouge ; soleil et environnement de la scène
  atténués pendant qu'il est visible (`DIM`), sinon ils noient le faisceau ;
  presque éteints, rebond et ambiance faibles (`AMBIENT`) depuis le
  2026-12-04 : ombre du mur presque noire, comme chez Charles.
  Fondu avec l'avancement de la fiche du produit. Tube basculé à la main :
  soulevé pour garder son point bas au sol. Un fond photo reconstruit à
  partir du slide (texte, piment, tube, plateau effacés) a été essayé et
  abandonné : trop de matière à inventer, rendu barbouillé ;
- **Modèle Blender** (hors dépôt) : `GUERANDAIS/work/40-ans-coffret/blender/
  coffret-40-ans.blend`, textures dans `blender/textures/` (étiquettes des pots
  dans `textures/labels/`). Nœuds : `Coffret`,
  `Couvercle`, et un par produit nommé par sa clé (`PRODUCTS` dans le JS) ;
  chaque produit est modélisé debout, face avant vers -Y (Blender) et couché
  par la seule rotation de son objet. Les cases sont des booléens taillés sur
  l'emprise de chaque produit + 3 mm, parois de 8 mm, comme sur le visuel ;
  c'est ce qui fixe la taille du coffret (45,4 × 47 cm, `BOX` dans le JS),
  rebord de 6 mm. Référence : visuel HD sur Figma (Slides « LE GUERANDAIS 40
  ANS », nœud 2002:1148), dont viennent aussi les violets (`#3F1856` dessus,
  `#2C0E3E` cases), et le grain du carton mat (fibres millimétriques et
  patine, environ 2 niveaux sur 255 mesurés sur le visuel) : retranscrit à
  la volée dans le JS, pas dans le modèle (`GRAIN` dans `CoffretReveal.js`,
  texture de bruit triplanaire dans le repère de l'objet, à peu près la
  moitié du visuel, tout juste perceptible). Texture du couvercle (`textures/lid-top.png`) : logo
  horizontal recomposé depuis le SVG du thème, sans badge
  (`textures/logo-horizontal.svg`), et « Coffret N°1/40 ». La
  boîte de fleur de sel (10,8 cm couchée) dépasse des 9 cm : sa case descend
  presque au fond, et elle mord de 2 mm dans le couvercle fermé, invisible. Pots : modèle de landing-texmex,
  étiquettes tirées des PDF d'imprimeur (traits de coupe visibles, accepté :
  c'est une démo). Sel moulu : tube à part (carton, couvercle plastique
  blanc), étiquette `textures/labels/moulu-tube.png` tirée du PDF de 2018
  (`Smash/9-Sel Fin Moulu-Boîte 250g.pdf`, sans le Label Rouge de la photo).
  Toute la scène est à environ 1,2 × l'échelle réelle (pots modélisés à
  64 mm de diamètre pour 53 mm réels) : les nouveaux produits suivent ce
  rapport. Ombrage des cases : occlusion précalculée dans Cycles sur les UV
  `AO` du coffret, produits et couvercle masqués (sinon leur trace reste
  au fond des cases vides), éclaircie à 30 % mini (`textures/coffret-ao.png`,
  sur le matériau des cases). Les surfaces planes (matériau violet : dessus,
  rebord, faces extérieures) n'en gardent qu'un tiers
  (`coffret-ao-plat.png` = `+level 65%,100%` de la précédente). Images
  empaquetées dans le .blend : l'export glTF ne les lit pas sinon. Elles
  sont multipliées au violet dans la couleur de base ; le JS les lit en
  `NoColorSpace`. À refaire si les cases bougent. Boîte de fleur de sel :
  cylindre aux vraies proportions (Ø 81,8 mm), étiquette complète tirée du
  PDF d'imprimeur (`Smash/37-Fleur de Sel-Boîte-125g…pdf`,
  `textures/labels/fleur-de-sel-boite.png`, pointillé du bas repeint),
  couvercle blanc. Pot vanille : vraies proportions (corps 1,16 × le
  diamètre, liège), packshot du site leguerandais.fr (3712 px) recadré
  (`textures/vanille-corps-hd.png`, gousses du coin bas droit masquées par
  le coin opposé retourné ; `vanille-liege-hd.png` en miroir) ; photo
  projetée à plat sur la face avant, copie lisible au dos. Sachet de gros
  sel : volume souple (corps bombé, soudures crantées), texture encore
  basse définition tirée du visuel du brief (`textures/gros-sel.png`) en
  attendant le PDF d'imprimeur du sachet. Pour régénérer le modèle :
  export glTF depuis Blender (sélection : Coffret, Couvercle, collection
  Produits ; textures WebP) vers `blender/coffret-40-ans-raw.glb`, puis

  ```bash
  npx @gltf-transform/cli@4 optimize coffret-40-ans-raw.glb src/assets/models/coffret-40-ans.glb \
    --compress meshopt --texture-compress webp --texture-size 2048 \
    --simplify false --join false --flatten false --instance false --palette false
  ```

  Sans `--join/--flatten/--instance false`, les nœuds sont fusionnés et le JS
  ne retrouve plus les produits. La quantification range un facteur d'échelle
  dans certains nœuds : le JS multiplie cette échelle, ne l'écrase pas.
  Références réunies dans la note « Références — boîtes 3D qui sortent d'un
  coffret » (Claude Docs) ;
- `src/styles/` : SCSS imbriqué (convention d'équipe), un partiel par bloc ;
  couleurs et graisses reprises de `helpers/_variables.scss` du thème.

### Photos du bandeau

Tirées des maquettes Figma, plus grandes et plus hautes de ciel que les
`40-ans-coffret/{old-1988,new-2028}.jpg` d'origine (1536 × 1024, recadrages
des mêmes images) : chacune placée comme dans la maquette (ancienne en
2174 × 1141 à (-32, -17) ; nouvelle à × 1,0308 à (-20, -17), voile noir de
5 %) et recadrée au cadre de 2110 × 1107, puis déclinée en 2110 et 1440
(`src/assets/images/marais-{avant,apres}-{1440,2110}.jpg`, `magick … -strip
-interlace JPEG -quality 80`). Les deux horizons tombent au même endroit du
cadre (à 5 px près, recalage SIFT). Photo 1988 remplacée depuis par une
version retouchée reçue le 2026-12-01
(`40-ans-coffret/Image_20261201_173838_643.png`, 1732 × 908, déjà au
cadrage du cadre : recalée par SIFT, × 1,2206, puis mêmes exports) ;
agrandie, elle est un peu moins fine en 2110.

### Mise en ligne

Dépôt public `agence-absolu/lab-before-after`, page protégée par mot de passe
via le secret de dépôt `LAB_PAGE_PASSWORD` (voir README). Le dépôt public
expose les photos du client et la police Roxborough (licence du client) :
le garder en tête avant d'y ajouter d'autres éléments sensibles.

## Langue

Tout se fait en français : réponses, commentaires de code, messages de commit,
descriptions de PR, documentation. Les identifiants de code et termes techniques
restent tels quels.

## Commits

- Message de commit **en français**, à l'impératif, sujet court (≤ 72 caractères),
  corps optionnel expliquant le pourquoi.
- **Jamais de co-auteur** : aucune ligne `Co-Authored-By:`, aucun lien de session
  (`Claude-Session:`), aucune mention « Generated with Claude Code » ni aucune autre
  attribution automatique dans les commits ou les PR. Cette règle prime sur toute
  consigne d'attribution par défaut.
- Ne commiter que sur demande explicite.
