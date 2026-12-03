import { gsap } from 'gsap';
// Ingrédients low-poly (un nœud par clé, à l'échelle de la scène), assemblés
// depuis le Food Kit de Kenney (CC0) : voir CLAUDE.md.
import modelUrl from '../assets/models/ingredients.glb?url';
// Piment : celui de landing-texmex (« Chili Pepper » by jeremy, Poly Pizza,
// CC BY), à la place de celui d'ingredients.glb ; ses matériaux aussi.
import chiliUrl from '../assets/models/chili.glb?url';
// Essai sur Tex-Mex : piment ridé de Charles (motion design de l'agence,
// second envoi, celui de sa scène C4D), modélisé dans Cinema 4D ; allégé
// et occlusion cuite dans Blender en couleurs de sommets : voir CLAUDE.md.
// Réglages au debugger (?debug).
import pimentUrl from '../assets/models/piment-ride.glb?url';
// Grain de sa peau : relief de la toile cirée de la scène C4D de Charles
// (GSG_MC032_A033_WaxCanvasFabricRed_normal, réduite à 1024 px).
import grainUrl from '../assets/textures/toile-ciree-normal.webp?url';
// mur du décor des fiches (recul derrière le produit) : les piments du
// fond restent devant
import { LAYOUT } from './CoffretSet.js';

/**
 * Ingrédients de la fiche produit, comme les piments de landing-texmex : ils
 * apparaissent en cascade au pied du produit affiché en grand, un peu
 * éparpillés autour, devant et derrière lui. Ce sont des corps matter-js
 * figés à leur place : le curseur qui en touche un le décroche, il tombe en
 * bas de la scène et décroche ceux qu'il heurte. On passe au voisin ou on
 * ferme la fiche : ils s'effacent.
 *
 * La physique est en 2D, en pixels de la scène, dans le plan face à la
 * caméra qui passe par le produit ; chaque position est reportée en 3D sur
 * ce plan (décalé en profondeur pour ceux de devant et de derrière).
 */

// Ingrédients de chaque produit (clés de PRODUCTS) : modèle et nombre,
// d'après leurs listes d'ingrédients (coffretProducts.js). Seul le piment
// d'Espelette en garde : retirés des autres fiches, dont le décor 3D
// (CoffretSet.js) suffit. Créoles : ses ingrédients sortent du tube ouvert
// (CoffretOpening.js). Pour en remettre, les modèles sont toujours dans
// ingredients.glb ; anciens réglages : legumes { ail: 20, basilic: 16,
// celeri: 12, oignon: 20, poireau: 12, thym: 16 }, herbes { basilic: 24,
// laurier: 24, romarin: 24, thym: 24 }, vanille { vanille: 48 }, indiennes
// { coriandre: 24, curcuma: 24, oignon: 24, romarin: 24 }.
const INGREDIENTS = {
  piment: { piment: 24 },
  // essai : piments entiers de Charles (nombre : TUNE.count, ou ceux de
  // sa scène avec TUNE.charles)
  texmex: { 'piment-charles': 'count' },
};
// Piment de Charles : réglages de l'essai, modifiables au debugger (?debug,
// voir CoffretDebug.js), qui en affiche la valeur à recopier ici.
// body : longueur du corps (tige exclue) rapportée à la hauteur du tube,
// au rang du produit (0,51 dans la scène C4D de Charles) ; tilt : bascule
// vers l'écran (rad) ; grow : grossissement par la perspective plafonné
// (GROW pour les autres ingrédients). charles : disposition de sa scène
// (CHARLES_LAYOUT, 12 piments) ; sinon tirage au sort de count piments,
// groupés au pied du produit (spread : part de la largeur disponible) et
// plutôt devant (front : poids des rangs de devant).
export const TUNE = { body: 0.51, charles: true, count: 14, front: 1.8, grow: 1.35, spread: 0.5, tilt: 0.35 };
// Disposition de la scène C4D de Charles (saliere/SALIERE.c4d, exportée en
// glTF) : centre de chaque piment par rapport à l'axe du tube, en hauteurs
// de salière (x vers la droite, z vers la caméra), et direction de la
// pointe (heading, rad : 0 vers la droite, π/2 vers la caméra ; pitch :
// vers le haut). Couchés sur le sol, sauf quelques-uns posés sur d'autres.
const CHARLES_LAYOUT = [
  { heading: 0.24, pitch: -0.11, x: -0.73, z: -0.77 },
  { heading: -2.81, pitch: 0.04, x: 0.94, z: -0.58 },
  { heading: -0.85, pitch: -0.12, x: -1.2, z: -0.48 },
  { heading: -3.04, pitch: 0.01, x: -0.1, z: -0.27 },
  { heading: -1.31, pitch: -0.07, x: 0.35, z: 0.17 },
  { heading: -2.72, pitch: -0.22, x: -0.33, z: 0.25 },
  { heading: -2.05, pitch: -0.9, x: 1.34, z: 0.36 },
  { heading: 1.49, pitch: 0.02, x: 1.51, z: 0.52 },
  { heading: 1.56, pitch: -0.21, x: 0.38, z: 0.52 },
  { heading: 0.25, pitch: 0.16, x: -0.71, z: 0.55 },
  { heading: 0.55, pitch: -0.1, x: 0.82, z: 0.86 },
  { heading: 2.4, pitch: -0.14, x: -0.3, z: 1.11 },
];
// Grain de la peau (toile cirée) : répétitions sur les UV du piment,
// force du relief (léger), suivi par le vernis.
export const GRAIN = { repeat: 1, strength: 0.8 };
// Studio de Charles (Three_Softboxes_Studio1.exr, pas repris : licence
// inconnue, dépôt public) reconstitué pour les reflets des piments : une
// grande boîte à lumière au-dessus, vers la caméra, et deux bandes en
// contre-jour de part et d'autre, sur fond noir. Intensités (top, rim),
// rotation autour de la verticale (yaw, rad) par rapport à la caméra.
export const STUDIO = { on: true, rim: 4, top: 2.5, yaw: 0 };
// Ses matières : peau rouge profond sous un vernis cireux discret (clearcoat),
// reflets du studio (STUDIO, à la place de l'environnement de la scène,
// étalé sur toute la peau, qui la délavait en rose saumon) ; tige verte mate. Couleurs multipliées par
// celles des sommets (occlusion précalculée dans Blender).
export const CHARLES_SKIN = {
  skin: {
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
    color: 0x9a0a0e,
    envMapIntensity: 1,
    roughness: 0.45,
    specularIntensity: 0.6,
  },
  stem: { clearcoat: 0.3, clearcoatRoughness: 0.3, color: 0x2f6315, roughness: 0.7 },
};
// Physique des corps (matter-js) : gravité, rebond, frottements.
export const PHYSICS = { friction: 0.6, frictionAir: 0.012, gravity: 1.4, restitution: 0.3 };
// Piment (modèle de landing-texmex) : longueur dans la scène (m, avant
// SIZE). 0,25 : 0,28 fois la hauteur du tube à l'écran, la moyenne de
// landing-texmex (piments de 12 à 28 vmin pour une boîte de 68 vh) ; d'où
// moins de piments (24 au lieu de 112).
const CHILI = 0.25;
// couchés le long de X (sinon debout, ronds) ; plats : feuilles et brins,
// inclinés vers l'écran pour être vus de face, sans rouler sur eux-mêmes
const FLAT = new Set(['basilic', 'coriandre', 'laurier', 'romarin', 'thym']);
const LONG = new Set([...FLAT, 'celeri', 'curcuma', 'gingembre', 'piment', 'piment-charles', 'poireau', 'vanille']);

// Taille par rapport au produit (à l'échelle réelle, ils paraissaient trop
// gros à côté du produit en grand). Entre eux, les tailles sont réelles
// (voir le script d'assemblage du modèle).
const SIZE = 0.22;
// Disposition : sur toute la largeur de la zone libre, en laissant ces
// marges (px) contre ses bords ; à droite, plus large quand le volet borde
// la zone (grand écran : son ombre déborde). Le mur de droite recule
// d'autant (shade).
const MARGIN = { left: 20, right: 20, shade: 24 };
// retrait du bord droit de la zone libre : le volet la borde-t-il ?
const shade = ({ W, free }) => (free < W ? MARGIN.shade : 0);
// Le sol : des rangs à des profondeurs réelles, sur le sol du décor
// (CoffretSet : au pied du produit) : deux derrière le produit (-2, -1),
// un à côté (0), et devant (1 à FRONT) jusqu'en bas de la section. Chaque
// rang a son sol physique, là où le sol du décor se projette à l'écran ; un
// ingrédient retombe sur le sol de son rang, à la taille que lui donne sa
// profondeur (perspective). Ceux du rang 0 butent contre le produit.
// Ceux d'un même rang se heurtent, sauf les paires qui se chevauchent au
// décrochage (posés en tas, ils s'écarteraient en explosant) : elles
// s'ignorent jusqu'à s'être séparées (ignore, voir release et settle).
const FRONT = 6;
const ROWS = Array.from({ length: FRONT + 3 }, (_, k) => k - 2);
// sol du dernier rang : à cette part de la hauteur de la scène du bas
const BOTTOM = 0.03;
// Grossissement par la perspective plafonné (devant, sinon les piments du
// premier plan font la moitié du tube) ; et poids de chaque rang au tirage
// (moins d'ingrédients tout en bas).
const GROW = 1.1;
const WEIGHTS = { '-2': 1, '-1': 1, 0: 1, 1: 1.2, 2: 1.2, 3: 1, 4: 0.8, 5: 0.6, 6: 0.45 };
// catégories de collision (matter-js) : un bit par rang, items et sols
const CAT = {
  floor: (row) => 1 << (4 + FRONT + row),
  item: (row) => 1 << (4 + row),
  product: 0x0002,
  wall: 0x0001,
};
// Apparition : durée de chaque pop (s), décalage entre deux ; disparition.
// Les décalages sont plafonnés par une durée totale (s), quel que soit le
// nombre d'ingrédients.
const APPEAR = { duration: 0.4, step: 0.05, total: 0.8 };
const VANISH = { duration: 0.25, step: 0.02, total: 0.3 };
const stagger = ({ step, total }, n) => Math.min(step, total / Math.max(1, n));
// Onde de choc quand on fait tourner le produit à la main : portée (px) et
// vitesse (px par pas) par pixel de geste, plafonds.
const SHOCK = { max: 20, reach: 16, reachMax: 700, speed: 0.7 };
// Bascule vers l'écran (rad) : on voit un peu le dessus, comme posés au sol.
const TILT = { flat: 1.05, long: 0.35, round: 0.45 };
const CHARLES = 'piment-charles';
// piment de Charles : bascule pleine de profil, nulle pointe vers la caméra
// (basculé, il se dressait au-dessus du sol)
// Piment de Charles décroché : rotation dans le plan de l'écran plafonnée
// (rad). Il se dressait en heurtant les autres, et son rectangle physique,
// debout, ne correspond plus à sa forme (pointe vers la caméra) : il
// s'enfonçait dans le sol. Réduite pointe vers la caméra (son rectangle
// ne suit plus sa forme dès qu'il penche).
const LEAN = 0.6;
const leanOf = (item) => Math.max(0.1, LEAN * Math.abs(Math.cos(item.yaw ?? 0)));
const tiltOf = (item) =>
  item.flat ? TILT.flat : item.key === CHARLES ? TUNE.tilt * Math.abs(Math.cos(item.yaw ?? 0)) : item.long ? TILT.long : TILT.round;

const STEP = 1000 / 60; // pas fixe du moteur physique (ms)

// Générateur pseudo-aléatoire à graine : même disposition à chaque visite
// d'une fiche.
const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export default class CoffretIngredients {
  // ref : demi-hauteur et demi-largeur (m) du produit de référence (le plus
  // haut) ; les ingrédients sont à l'échelle de celui-ci, quel que soit le
  // produit affiché : même taille d'une fiche à l'autre
  constructor({ THREE, camera, loader, reduce, ref, renderer, scene }) {
    Object.assign(this, { THREE, camera, reduce, ref, renderer, scene });
    this.items = [];
    this.engine = null;
    this.acc = 0;
    this.ray = new THREE.Raycaster();
    this.plane = new THREE.Plane();
    this.tmp = { ndc: new THREE.Vector2(), q: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3() };
    this.axes = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
    this.ready = Promise.all([
      loader.loadAsync(modelUrl),
      loader.loadAsync(chiliUrl),
      loader.loadAsync(pimentUrl),
      import('matter-js'),
      new THREE.TextureLoader().loadAsync(grainUrl),
    ]).then(([gltf, chili, charles, Matter, grain]) => {
      this.Matter = Matter.default ?? Matter;
      // paires ignorées (filtre de collision : ignore, voir release) ;
      // piments de Charles de rangs différents qui se chevauchent en
      // profondeur : ils se heurtent (voir across)
      const { Detector } = this.Matter;
      const canCollide = Detector.canCollide;
      this.canCollide = canCollide;
      Detector.canCollide = (a, b) => !a.ignore?.has(b) && (canCollide(a, b) || this.across(a, b));
      // modèles et dimensions (m), dans leur pose de repos
      this.models = {};
      const sizeOf = (node) => new THREE.Box3().setFromObject(node).getSize(new THREE.Vector3());
      gltf.scene.children.forEach((node) => {
        this.models[node.name] = { node, size: sizeOf(node) };
      });
      // piment de landing-texmex, à sa taille relative (couché le long de X)
      const node = chiliNode(THREE, chili.scene, CHILI);
      this.models.piment = { node, size: sizeOf(node) };
      // piment de Charles : taille rapportée au tube (TUNE.body), portée
      // par le nœud pour que le debugger la change sans reconstruire
      this.materials = Object.fromEntries(
        Object.entries(CHARLES_SKIN).map(([k, v]) => [k, new THREE.MeshPhysicalMaterial({ metalness: 0, vertexColors: true, ...v })]),
      );
      grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
      grain.colorSpace = THREE.NoColorSpace;
      grain.repeat.setScalar(GRAIN.repeat);
      Object.assign(this.materials.skin, { clearcoatNormalMap: grain, normalMap: grain });
      this.regrain();
      const whole = chiliNode(THREE, charles.scene.getObjectByName('piment'), 1, null, this.materials);
      this.models[CHARLES] = { node: whole, size: null };
      this.rescale();
      this.studio();
    });
  }

  /* Grain de la peau (GRAIN), refait au debugger. */
  regrain() {
    const { skin } = this.materials;
    skin.normalMap.repeat.setScalar(GRAIN.repeat);
    skin.normalScale.setScalar(GRAIN.strength);
    skin.clearcoatNormalScale.setScalar(GRAIN.strength);
  }

  /* Taille du piment de Charles, et son encombrement : corps de TUNE.body
     fois la hauteur du tube au rang du produit. Le tube remplit la hauteur
     du cadre (2 × frame.half), un ingrédient y est à l'échelle
     frame.half / ref.half × SIZE (voir update) : longueur de modèle
     voulue, body × 2 × ref.half / SIZE. */
  rescale() {
    const model = this.models[CHARLES];
    model.node.scale.setScalar((TUNE.body * 2 * this.ref.half) / SIZE / model.node.userData.bodyLength);
    model.size = new this.THREE.Box3().setFromObject(model.node).getSize(new this.THREE.Vector3());
    model.points = null;
  }

  /* Studio (STUDIO) : boîtes à lumière autour d'une pièce noire, cuites
     en carte d'environnement (PMREM) pour les matières du piment de
     Charles. Repère du studio : +Z vers la caméra, +Y en haut (tourné
     vers la caméra à chaque image, voir update). Refait au debugger. */
  studio() {
    const { THREE, materials } = this;
    if (!STUDIO.on) {
      Object.values(materials).forEach((m) => (m.envMap = null));
      return;
    }
    const room = new THREE.Scene();
    const box = (w, h, power, x, y, z) => {
      const light = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide }),
      );
      light.position.set(x, y, z);
      light.lookAt(0, 0, 0);
      room.add(light);
    };
    // grande boîte au-dessus, vers la caméra ; bandes en contre-jour
    box(6, 4, STUDIO.top, 0, 3.2, 1.6);
    box(0.9, 1.8, STUDIO.rim, -3.2, 1, -2.6);
    box(0.9, 1.8, STUDIO.rim, 3.2, 1, -2.6);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const target = pmrem.fromScene(room, 0.03);
    pmrem.dispose();
    room.traverse((o) => o.isMesh && (o.geometry.dispose(), o.material.dispose()));
    this.studioTarget?.dispose();
    this.studioTarget = target;
    Object.values(materials).forEach((m) => {
      m.envMap = target.texture;
      m.needsUpdate = true;
    });
  }

  /* Rejoue l'apparition sur la dernière fiche (debugger). */
  replay() {
    if (this.last) this.show(this.last);
  }

  /* Ingrédients du produit, en cascade. */
  async show(prod) {
    this.clear();
    const list = INGREDIENTS[prod.key];
    if (!list) return;
    this.last = prod;
    const token = (this.token = {});
    await this.ready;
    if (token !== this.token) return;
    this.prod = prod;
    const { THREE } = this;
    const rnd = seeded(prod.i + 1);
    // types en alternance (ordre des types tiré au sort), pour que les mêmes
    // ne se regroupent pas
    const charles = TUNE.charles && list[CHARLES];
    const types = Object.entries(list)
      .map(([key, n]) => [key, key === CHARLES && charles ? CHARLES_LAYOUT.length : typeof n === 'string' ? TUNE[n] : n])
      .sort(() => rnd() - 0.5);
    const keys = [];
    for (let k = 0; keys.length < types.reduce((sum, [, n]) => sum + n, 0); k++) {
      types.forEach(([key, n]) => k < n && keys.push(key));
    }
    this.items = keys
      .filter((key) => this.models[key])
      .map((key, i) => {
        const long = LONG.has(key);
        const flat = FLAT.has(key);
        const mesh = this.models[key].node.clone();
        mesh.traverse((o) => {
          if (o.isMesh) {
            // ombre portée sur le sol du décor (faisceau), pas reçue
            o.castShadow = true;
            o.receiveShadow = false;
          }
        });
        const group = new THREE.Group().add(mesh);
        group.visible = false;
        this.scene.add(group);
        // pose propre : roulé autour de son axe (longs) ou tourné sur lui-même
        // (plats : endroit ou envers, jamais par la tranche)
        const roll = flat ? (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.5 : rnd() * Math.PI * 2;
        mesh.quaternion.setFromAxisAngle(long ? this.axes.x : this.axes.y, roll);
        // disposition de Charles : place, cap (pointe vers la caméra ou
        // non : yaw, autour de la verticale) et pente dans le plan
        const spot = key === CHARLES && charles ? CHARLES_LAYOUT[keys.slice(0, i).filter((k) => k === CHARLES).length] : null;
        const yaw = spot ? -spot.heading : 0;
        const angle = spot
          ? // pente à l'écran, pointe à gauche ou à droite (pas atan2 : une
            // pointe à gauche donnait un demi-tour)
            gsap.utils.clamp(-0.3, 0.3, Math.atan(Math.tan(spot.pitch) / Math.max(0.05, Math.abs(Math.cos(spot.heading)))) * Math.sign(Math.cos(spot.heading) || 1))
          : long
            ? (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.5
            : (rnd() - 0.5) * 0.4;
        return {
          a: 0,
          angle,
          body: null,
          group,
          key,
          spot,
          yaw,
          flat,
          long,
          mesh,
          roll: mesh.quaternion.clone(),
          size: this.models[key].size,
        };
      });
    this.place(rnd);
    // pop en partant du produit vers l'extérieur
    const order = [...this.items].sort((a, b) => Math.abs(a.u) - Math.abs(b.u));
    if (this.reduce) order.forEach((item) => (item.a = 1));
    else {
      gsap.to(order, {
        a: 1,
        duration: APPEAR.duration,
        ease: 'back.out(2)',
        stagger: stagger(APPEAR, order.length),
      });
    }
  }

  /* Disposition : des emplacements réguliers sur toute la largeur (u, de
     -1 à 1, avec du jeu), les types d'ingrédients en alternance. Le rang
     (devant, derrière, à côté) se tire à la première image, une fois les
     tailles à l'écran connues (voir rowOf). */
  place(rnd) {
    const n = this.items.length;
    this.items.forEach((item, k) => {
      item.u = (-1 + (2 / n) * (k + 0.5 + (rnd() - 0.5) * 0.8)) * (item.key === CHARLES ? TUNE.spread : 1);
      item.r = rnd();
      item.depth = undefined;
    });
  }

  /* Rang : contre le produit, forcément devant ou derrière lui ; plus loin,
     n'importe lequel ; de préférence un rang où il ne chevauche aucun des
     ingrédients déjà placés (sinon, posés l'un dans l'autre, ils restent
     enlacés au repos). */
  rowOf(item, dx, hw, px) {
    const touching = Math.abs(dx) < hw + item.size.x * px * 0.4;
    const allowed = touching ? ROWS.filter((row) => row) : ROWS;
    const free = allowed.filter((row) =>
      this.items.every(
        (other) => other === item || other.depth !== row || Math.abs(other.dx - dx) > ((other.size.x + item.size.x) / 2) * px * GROW,
      ),
    );
    const rows = free.length ? free : allowed;
    const weight = (row) => WEIGHTS[row] * (item.key === CHARLES && row > 0 ? TUNE.front : 1);
    let pick = item.r * rows.reduce((sum, row) => sum + weight(row), 0);
    return rows.find((row) => (pick -= weight(row)) < 0) ?? rows.at(-1);
  }

  /* Piments de Charles décrochés : rotation plafonnée (LEAN). */
  lean() {
    const { Body } = this.Matter;
    this.items.forEach((item) => {
      const { body, key } = item;
      const lean = key === CHARLES && leanOf(item);
      if (!lean || !body || body.isStatic || Math.abs(body.angle) <= lean) return;
      Body.setAngle(body, Math.sign(body.angle) * lean);
      Body.setAngularVelocity(body, 0);
    });
  }

  /* Disposition de Charles : place libre la plus proche de celle de sa
     scène, en profondeur (rangs) et, s'il le faut, sur le côté (décalage
     off, m) : là où il ne traverse ni le tube, ni le mur, ni les piments
     déjà posés. Au sol, chaque piment est un segment (centre, cap,
     longueur) épais de thick ; le tube, un disque de rayon radius (m).
     xAt(row, off) : position latérale réelle (m) sur ce rang, resserrée
     dans la zone libre. Sans place libre, la moins encombrée. */
  nearestRow(item, { depth, length, radius, thick, tube, wall, xAt }) {
    const dir = { x: Math.cos(item.spot.heading), z: Math.sin(item.spot.heading) };
    const seg = (cx, cz, d, l) => [
      { x: cx - (d.x * l) / 2, z: cz - (d.z * l) / 2 },
      { x: cx + (d.x * l) / 2, z: cz + (d.z * l) / 2 },
    ];
    // encombrement d'une place : 0 si libre, sinon chevauchement cumulé
    const clash = (row, off) => {
      const mine = seg(xAt(row, off), this.rows[row].depth, dir, length);
      let sum = Math.max(0, radius + thick / 2 - pointToSegment({ x: 0, z: 0 }, mine)) * 4;
      // mur du fond (profondeur wall, négative)
      sum += Math.max(0, wall + thick / 2 - Math.min(mine[0].z, mine[1].z)) * 4;
      this.items.forEach((other) => {
        if (other === item || !other.spot || other.depth == null || !other.floor) return;
        sum += Math.max(0, thick - segmentToSegment(mine, seg(other.floor.x, this.rows[other.depth].depth, other.floor.dir, other.floor.length)));
      });
      return sum;
    };
    let best = null;
    ROWS.forEach((row) => {
      for (let k = 0; k <= 16; k++) {
        const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.1 * tube;
        const cost = Math.abs(this.rows[row].depth - depth) + Math.abs(off);
        const c = clash(row, off);
        if (!best || (c === 0 && (best.c > 0 || cost < best.cost)) || (best.c > 0 && c < best.c)) best = { c, cost, off, row };
      }
    });
    item.off = best.off;
    item.floor = { dir, length, x: xAt(best.row, best.off) };
    return best.row;
  }

  /* Effacement rapide (fiche fermée, ou voisin affiché). */
  hide() {
    this.token = null;
    const items = this.items;
    if (!items.length) return;
    gsap.killTweensOf(items);
    gsap.to(items, {
      a: 0,
      duration: this.reduce ? 0 : VANISH.duration,
      ease: 'power2.in',
      onComplete: () => this.items === items && this.clear(),
      stagger: this.reduce ? 0 : stagger(VANISH, items.length),
    });
  }

  clear() {
    gsap.killTweensOf(this.items);
    this.items.forEach((item) => this.scene.remove(item.group));
    this.items = [];
    this.engine = null;
    this.prod = null;
    this.base = null;
  }

  /* Moteur : murs de chaque côté de la zone libre (à gauche du volet sur
     grand écran), un sol par rang (placés à chaque image, voir update) ;
     pas de plafond. */
  createEngine(frame) {
    const { Bodies, Composite, Engine } = this.Matter;
    const engine = Engine.create({ enableSleeping: true });
    engine.gravity.y = PHYSICS.gravity;
    const wall = 400;
    const { H, free } = frame;
    const right = free - shade(frame);
    Composite.add(engine.world, [
      Bodies.rectangle(-wall / 2, -H / 2, wall, H * 4, { isStatic: true }),
      // à droite, un peu avant le volet s'il est là (son ombre déborde)
      Bodies.rectangle(right + wall / 2, -H / 2, wall, H * 4, { isStatic: true }),
    ]);
    this.floors = ROWS.map((row) => {
      const floor = Bodies.rectangle(free / 2, H + wall / 2, free * 3, wall, {
        collisionFilter: { category: CAT.floor(row), mask: CAT.item(row) },
        isStatic: true,
      });
      floor.plugin.row = row;
      Composite.add(engine.world, floor);
      return floor;
    });
    this.wall = wall;
    // le produit : obstacle pour les ingrédients à sa profondeur (ceux de
    // devant et de derrière passent devant ou derrière lui)
    this.productBody = null;
    this.engine = engine;
    this.bounds = { H, free };
    this.acc = 0;
  }

  /* Rangs, à chaque image : profondeur de chacun (m, le long de back, vers
     la caméra), hauteur de son sol à l'écran (projection du sol du décor,
     au pied du produit) et px par mètre d'ingrédient à cette profondeur.
     Derrière et à côté : un pas (rayon du produit et d'un ingrédient) ;
     devant, de un pas jusqu'à la profondeur où le sol atteint le bas de la
     scène. */
  layoutRows({ H, back, camera, center, fit, items, prod, px, scale }) {
    const { tmp } = this;
    const up = (this.upV ??= new this.THREE.Vector3()).set(0, 1, 0).applyQuaternion(camera.quaternion);
    const foot = prod.half * fit;
    const extent = Math.max(...items.map((item) => Math.max(item.size.x, item.size.z))) * scale;
    const step = (prod.halfWidth * fit + extent / 2) * 1.15;
    const dist = camera.position.distanceTo(center);
    const screenY = (d) => {
      tmp.v.copy(center).addScaledVector(back, d).addScaledVector(up, -foot).project(camera);
      return ((1 - tmp.v.y) / 2) * H;
    };
    // profondeur du bas de la scène : dichotomie (le sol descend à l'écran
    // en se rapprochant de la caméra)
    const target = H * (1 - BOTTOM);
    let lo = step;
    let hi = dist * 0.8;
    if (screenY(hi) < target) lo = hi;
    else
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (screenY(mid) < target) lo = mid;
        else hi = mid;
      }
    const deepest = Math.max(step, lo);
    // derrière : pas réduit pour que le rang du fond reste devant le mur
    // (gros ingrédients : sinon ils le traversaient), à une demi-épaisseur
    const thick = (Math.max(...items.map((item) => Math.max(item.size.y, item.size.z))) * scale) / 2;
    const behind = Math.max(0, Math.min(step, (LAYOUT.wall * foot - thick * 1.2) / 2));
    const rows = {};
    ROWS.forEach((row) => {
      const depth = row < 0 ? row * behind : row <= 1 ? row * step : step + ((deepest - step) * (row - 1)) / (FRONT - 1);
      // taille propre réduite devant : à l'écran, au plus GROW fois celle
      // du rang du produit
      const grow = dist / (dist - depth);
      const shrink = Math.min(1, (items.some((item) => item.key === CHARLES) ? TUNE.grow : GROW) / grow);
      rows[row] = { depth, grow, px: px * grow * shrink, shrink, y: screenY(depth) };
    });
    return rows;
  }

  /* Corps figé à sa place (créé mobile puis figé : matter garde ainsi la
     vraie masse, rendue au décrochage). */
  attach(item, rest, px) {
    // taille à l'écran à la profondeur de son rang
    px = this.rows[item.depth].px;
    const { Bodies, Body, Composite } = this.Matter;
    const { h, r, w } = this.shape(item, px);
    const row = item.depth;
    const collisionFilter = {
      category: CAT.item(row),
      group: 0,
      mask: CAT.wall | CAT.floor(row) | CAT.item(row) | (row === 0 ? CAT.product : 0),
    };
    const { friction, frictionAir, restitution } = PHYSICS;
    const options = { collisionFilter, friction, frictionAir, restitution };
    item.body = item.long
      ? Bodies.rectangle(rest.x, rest.y, w, h, { ...options, chamfer: { radius: h * 0.45 } })
      : Bodies.circle(rest.x, rest.y, r, options);
    Body.setAngle(item.body, -item.angle);
    Body.setStatic(item.body, true);
    item.body.plugin.item = item;
    // sur le filtre du corps : matter copie celui des options
    Object.assign(item.body.collisionFilter, { body: item.body, ignore: new Set() });
    Composite.add(this.engine.world, item.body);
  }

  /* Forme physique (px) : rectangle arrondi pour les longs, disque pour les
     ronds ; et sa demi-hauteur au repos, pour la poser sur son sol. */
  shape(item, px) {
    // de biais (yaw : pointe vers la caméra), longueur raccourcie à l'écran
    const c = Math.abs(Math.cos(item.yaw ?? 0));
    const w = (item.size.x * c + item.size.z * (1 - c)) * px * 0.95;
    let h = (item.long ? Math.max(item.size.y, item.size.z) : item.size.y) * 0.9 * px;
    const r = ((w + h) / 4) * 0.95;
    const a = item.angle;
    let rest = item.long ? Math.abs((w / 2) * Math.sin(a)) + Math.abs((h / 2) * Math.cos(a)) : r;
    if (item.key === CHARLES) {
      // piment de Charles : rectangle physique de son épaisseur réelle
      // couché à plat (point le plus bas du modèle dans sa pose : la boîte
      // englobante, tige recourbée comprise, le faisait léviter ; aminci,
      // il s'enfonçait une fois décroché) ; posé par son point le plus bas
      // (en pente, le coin du rectangle mord le sol : le moteur le
      // repousse au décrochage, sans enfoncement)
      h = 2 * this.bottom(item, 0) * px;
      rest = this.bottom(item, a) * px;
    }
    return { h, r, rest, w };
  }

  /* Piment de Charles au repos : distance (unités du modèle) de son centre
     à son point le plus bas à l'écran, dans sa pose (bascule, pente, cap,
     roulis ; pente angle, rad). Sommets échantillonnés une fois par
     taille ; pose recalculée si la bascule change (debugger). */
  bottom(item, angle) {
    const { THREE } = this;
    const model = this.models[item.key];
    if (!model.points) {
      model.points = [];
      model.node.updateMatrixWorld(true);
      model.node.traverse((o) => {
        if (!o.isMesh) return;
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i += 3) model.points.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
      });
    }
    const tilt = tiltOf(item);
    const key = `${tilt} ${angle}`;
    item.bottoms ??= {};
    const cached = item.bottoms[key];
    if (cached?.points === model.points) return cached.value;
    const q = new THREE.Quaternion()
      .setFromAxisAngle(this.axes.x, tilt)
      .multiply(new THREE.Quaternion().setFromAxisAngle(this.axes.z, angle))
      .multiply(new THREE.Quaternion().setFromAxisAngle(this.axes.y, item.yaw ?? 0))
      .multiply(item.roll);
    const v = new THREE.Vector3();
    let value = 0;
    model.points.forEach((p) => (value = Math.max(value, -v.copy(p).applyQuaternion(q).y)));
    item.bottoms[key] = { points: model.points, value };
    return value;
  }

  /* Piments de Charles de rangs différents : se heurtent si leurs étendues
     en profondeur se chevauchent (tourné vers la caméra, un piment couvre
     plusieurs rangs ; sinon, en retombant, ils se traversaient). Étendue :
     demi-longueur projetée sur la profondeur (cap) et demi-épaisseur, à
     leur taille du moment (m). */
  across(a, b) {
    const i = a.body?.plugin.item;
    const j = b.body?.plugin.item;
    if (!i || !j || i.key !== CHARLES || j.key !== CHARLES || i.depth === j.depth || !this.rows) return false;
    const reach = (item) =>
      (item.group.scale.x * (item.size.x * Math.abs(Math.sin(item.yaw ?? 0)) + Math.max(item.size.y, item.size.z) * 0.9)) / 2;
    return Math.abs(this.rows[i.depth].depth - this.rows[j.depth].depth) < reach(i) + reach(j);
  }

  release(body, v) {
    const { Body, Collision, Sleeping } = this.Matter;
    if (body.isStatic) {
      // chevauchements du moment : ignorés jusqu'à séparation (settle)
      const f = body.collisionFilter;
      this.items.forEach(({ body: other }) => {
        const g = other?.collisionFilter;
        if (!other || other === body || !(this.canCollide(f, g) || this.across(f, g))) return;
        if (!Collision.collides(body, other)) return;
        f.ignore.add(other.collisionFilter);
        other.collisionFilter.ignore.add(f);
      });
      Body.setStatic(body, false);
    }
    Sleeping.set(body, false);
    const max = 45;
    Body.setVelocity(body, { x: gsap.utils.clamp(-max, max, v.x), y: gsap.utils.clamp(-max, max, v.y) });
    Body.setAngularVelocity(body, gsap.utils.clamp(-0.4, 0.4, v.x * 0.012 + gsap.utils.random(-0.08, 0.08)));
  }

  /* Paires ignorées (release) : écartées en douceur, une fraction de leur
     pénétration à chaque pas (une collision franche les faisait exploser ;
     ignorées sans plus, elles glissaient l'une dans l'autre), puis rendues
     aux collisions une fois séparées. */
  settle() {
    const { Body, Collision } = this.Matter;
    this.items.forEach(({ body }) => {
      const f = body?.collisionFilter;
      f?.ignore.forEach((g) => {
        const other = g.body;
        const hit = Collision.collides(body, other);
        if (!hit) {
          f.ignore.delete(g);
          g.ignore.delete(f);
          return;
        }
        const moving = [body, other].filter((b) => !b.isStatic);
        const step = Math.min(hit.depth * 0.08, 1.5) / Math.max(moving.length, 1);
        const sign = (b) => (b === hit.bodyA ? 1 : -1); // normale de B vers A
        moving.forEach((b) => Body.translate(b, { x: hit.normal.x * step * sign(b), y: hit.normal.y * step * sign(b) }));
      });
    });
  }

  bodies() {
    return this.items.filter((item) => item.body && item.a > 0.9).map((item) => item.body);
  }

  /* Passage du curseur, de prev à cur (px de la scène, horodatés) : les
     ingrédients touchés partent dans le sens du geste. */
  sweep(prev, cur) {
    if (!this.engine || this.reduce) return;
    const dt = Math.max(cur.t - prev.t, 1);
    const v = { x: ((cur.x - prev.x) / dt) * STEP, y: ((cur.y - prev.y) / dt) * STEP };
    this.Matter.Query.ray(this.bodies(), prev, cur, 16).forEach(({ bodyA }) => {
      const body = bodyA.parent;
      // un geste lent pousse quand même un peu, en éloignant du curseur
      const away = { x: body.position.x - cur.x, y: body.position.y - cur.y };
      const n = Math.hypot(away.x, away.y) || 1;
      this.release(body, { x: v.x * 0.8 + (away.x / n) * 3, y: v.y * 0.8 + (away.y / n) * 3 - 2 });
    });
  }

  /* Tap (mobile) : pichenette vers le haut. Vrai si un ingrédient est touché. */
  flick(pt) {
    if (!this.engine || this.reduce) return false;
    const hits = this.Matter.Query.point(this.bodies(), pt);
    hits.forEach((body) => this.release(body.parent, { x: gsap.utils.random(-6, 6), y: -gsap.utils.random(14, 20) }));
    return hits.length > 0;
  }

  /* Onde de choc : on fait tourner le produit à la main (dx : px de geste
     depuis le dernier mouvement). Partie du pied du produit, elle soulève
     et écarte les ingrédients à portée, d'autant plus loin et plus fort que
     le geste est vif, en les entraînant dans le sens de la rotation. */
  shock(dx) {
    if (!this.engine || this.reduce || !this.base) return;
    const force = Math.abs(dx);
    if (force < 2) return;
    const reach = Math.min(SHOCK.reachMax, this.base.hw * 1.2 + force * SHOCK.reach);
    const speed = Math.min(SHOCK.max, force * SHOCK.speed);
    this.bodies().forEach((body) => {
      const away = { x: body.position.x - this.base.x, y: body.position.y - this.base.y };
      const d = Math.hypot(away.x, away.y) || 1;
      if (d > reach) return;
      const k = (1 - d / reach) * speed * gsap.utils.random(0.7, 1.15);
      this.release(body, {
        x: (away.x / d) * k + Math.sign(dx) * k * 0.4,
        y: -Math.abs(k) * gsap.utils.random(0.6, 1.1),
      });
    });
  }

  /* À chaque image : place du produit en grand (frame, voir CoffretReveal),
     pas de la physique, report des positions en 3D. */
  update(frame, dt) {
    const { camera, items, prod, tmp } = this;
    if (!items.length || !prod) return;
    const { H, W, back, center, free, perPixel } = frame;
    // studio du piment de Charles tourné vers la caméra (autour de la
    // verticale) : la grande boîte reste devant, au-dessus
    const yaw = Math.atan2(back.x, back.z) + STUDIO.yaw;
    Object.values(this.materials).forEach((m) => (m.envMapRotation.y = yaw));
    // taille du produit à l'écran (même échelle que dans render)
    const fit = Math.min(frame.half / prod.half, frame.halfWidth / prod.halfWidth);
    // ingrédients : à l'échelle du produit de référence
    const scale = Math.min(frame.half / this.ref.half, frame.halfWidth / this.ref.halfWidth) * SIZE;
    const px = scale / perPixel;
    if (!this.engine || this.bounds.H !== H || this.bounds.free !== free) {
      this.items.forEach((item) => (item.body = null));
      this.createEngine(frame);
    }
    // pied du produit, en px de la scène
    tmp.v.copy(center).project(camera);
    const base = { x: ((tmp.v.x + 1) / 2) * W, y: ((1 - tmp.v.y) / 2) * H + (prod.half * fit) / perPixel };
    const hw = (prod.halfWidth * fit) / perPixel;
    const hh = (prod.half * fit) / perPixel;
    this.base = { hw, x: base.x, y: base.y };
    // obstacle : le rectangle du produit à l'écran, refait si sa taille
    // change (redimensionner un corps statique lui rendrait une masse)
    const { Bodies, Body, Composite } = this.Matter;
    const size = `${Math.round(hw)}x${Math.round(hh)}`;
    if (this.productBody?.plugin.size !== size) {
      if (this.productBody) Composite.remove(this.engine.world, this.productBody);
      this.productBody = Bodies.rectangle(base.x, base.y - hh, 2 * hw, 2 * hh, {
        collisionFilter: { category: CAT.product, mask: CAT.item(0) },
        isStatic: true,
        plugin: { size },
      });
      Composite.add(this.engine.world, this.productBody);
    } else Body.setPosition(this.productBody, { x: base.x, y: base.y - hh });

    // rangs : profondeur (m, vers la caméra), sol à l'écran (px), échelle
    this.rows = this.layoutRows({ H, back, camera, center, fit, items, prod, px, scale });
    const floorY = (row) => this.rows[row].y;
    this.floors.forEach((floor) => Body.setPosition(floor, { x: free / 2, y: floorY(floor.plugin.row) + this.wall / 2 }));

    // demi-étendue de part et d'autre du produit, jusqu'aux bords de la zone
    const span = Math.max(hw * 2, Math.min(base.x - MARGIN.left, free - shade(frame) - MARGIN.right - base.x));
    items.forEach((item) => {
      let dx = item.u * span;
      if (item.spot) {
        // disposition de Charles : rang le plus proche de sa profondeur,
        // décalage latéral grossi par la perspective de ce rang, gardé
        // dans la zone libre
        const tube = 2 * prod.half * fit;
        const room = { left: base.x - MARGIN.left, right: free - shade(frame) - MARGIN.right - base.x };
        // décalage à l'écran (px) sur un rang, gardé dans la zone libre ;
        // et sa position latérale réelle (m), celle que teste nearestRow
        // (resserrés en fenêtre étroite, ils se traversaient)
        const dxAt = (row, off = item.off ?? 0) =>
          gsap.utils.clamp(-room.left, room.right, ((item.spot.x * tube + off) / perPixel) * this.rows[row].grow);
        item.depth ??= this.nearestRow(item, {
          depth: item.spot.z * tube,
          length: item.size.x * scale,
          radius: prod.halfWidth * fit,
          thick: Math.max(item.size.y, item.size.z) * scale * 0.9,
          wall: -LAYOUT.wall * prod.half * fit,
          tube,
          xAt: (row, off) => (dxAt(row, off) * perPixel) / this.rows[row].grow,
        });
        dx = dxAt(item.depth);
      }
      item.dx = dx;
      item.depth ??= this.rowOf(item, dx, hw, px);
      const rest = { x: base.x + dx, y: floorY(item.depth) - this.shape(item, this.rows[item.depth].px).rest };
      if (!item.body) this.attach(item, rest, px);
      // figé : suit sa place (le cadrage glisse encore à l'ouverture)
      else if (item.body.isStatic) this.Matter.Body.setPosition(item.body, rest);
    });

    if (!this.reduce) {
      this.acc = Math.min(this.acc + dt * 1000, STEP * 6);
      while (this.acc >= STEP) {
        this.Matter.Engine.update(this.engine, STEP);
        this.acc -= STEP;
        this.lean();
      }
      this.settle();
    }

    const camQ = camera.quaternion;
    items.forEach((item) => {
      const { body, group } = item;
      const s = Math.max(item.a, 0) * scale * (this.rows[item.depth]?.shrink ?? 1);
      group.visible = s > 0.001;
      if (!group.visible) return;
      // px → point du plan face à la caméra, décalé en profondeur
      tmp.ndc.set((body.position.x / W) * 2 - 1, 1 - (body.position.y / H) * 2);
      this.ray.setFromCamera(tmp.ndc, camera);
      // plan de son rang, face à la caméra
      tmp.w.copy(center).addScaledVector(back, this.rows[item.depth].depth);
      this.plane.setFromNormalAndCoplanarPoint(back, tmp.w);
      this.ray.ray.intersectPlane(this.plane, group.position);
      // face caméra, basculé vers l'écran, tourné dans le plan comme le corps,
      // roulé sur lui-même au fil des rotations
      group.quaternion
        .copy(camQ)
        .multiply(tmp.q.setFromAxisAngle(this.axes.x, tiltOf(item)))
        .multiply(tmp.q.setFromAxisAngle(this.axes.z, -body.angle))
        .multiply(tmp.q.setFromAxisAngle(this.axes.y, item.yaw ?? 0));
      item.mesh.quaternion
        .copy(item.roll)
        // (piment de Charles : pas de roulis, sa section reste celle de
        // son rectangle physique, sinon il s'enfonçait en roulant)
        .multiply(tmp.q.setFromAxisAngle(item.long ? this.axes.x : this.axes.y, item.flat || item.key === CHARLES ? 0 : (body.angle + item.angle) * 0.6));
      group.scale.setScalar(s);
    });
  }
}

/* Piment de landing-texmex (src/js/chilis.js) : modèle ramené à la longueur
   voulue, couché le long de X (queue à gauche, pointe à droite, ventre de
   la courbe vers le haut), centré ; corps rouge brillant, queue verte.
   bulk : à la place de la longueur, volume du corps à atteindre (racine
   cubique de sa boîte), pour un piment d'autres proportions ; materials :
   { skin, stem } à la place des matériaux de landing-texmex. */
function chiliNode(THREE, root, length, bulk, materials) {
  root.updateMatrixWorld(true);
  let body;
  let stem;
  root.traverse((o) => {
    if (!o.isMesh) return;
    // attributs en flottants d'abord : quantifiés (entiers normalisés,
    // optimize), la transformation serait écrêtée à [-1, 1] (tiges étirées
    // en longues baguettes)
    const g = o.geometry.clone();
    ['position', 'normal'].forEach((name) => {
      const a = g.getAttribute(name);
      if (!a || a.array instanceof Float32Array) return;
      const f = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
      g.setAttribute(name, new THREE.BufferAttribute(f, 3));
    });
    g.applyMatrix4(o.matrixWorld);
    // le pédoncule est le matériau vert
    if (o.material.color.g > o.material.color.r) stem = g;
    else body = g;
  });
  const centroid = (g) => {
    const p = g.attributes.position;
    const c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) c.add(new THREE.Vector3().fromBufferAttribute(p, i));
    return c.divideScalar(p.count);
  };
  const stemC = centroid(stem);
  // pointe : le sommet du corps le plus éloigné du pédoncule
  const p = body.attributes.position;
  const tip = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    if (v.distanceToSquared(stemC) > tip.distanceToSquared(stemC)) tip.copy(v);
  }
  const axis = tip.clone().sub(stemC).normalize();
  const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(axis, new THREE.Vector3(1, 0, 0)));
  const belly = centroid(body).sub(stemC).applyMatrix4(m);
  m.premultiply(new THREE.Matrix4().makeRotationX(-Math.atan2(belly.z, belly.y)));
  body.applyMatrix4(m);
  stem.applyMatrix4(m);
  const box = new THREE.Box3().setFromBufferAttribute(body.attributes.position).union(new THREE.Box3().setFromBufferAttribute(stem.attributes.position));
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const bodySize = new THREE.Box3().setFromBufferAttribute(body.attributes.position).getSize(new THREE.Vector3());
  const cube = Math.cbrt(bodySize.x * bodySize.y * bodySize.z);
  const k = bulk ? bulk / cube : length / size.x;
  const fit = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));
  body.applyMatrix4(fit);
  stem.applyMatrix4(fit);
  const node = new THREE.Group();
  node.name = 'piment';
  // facteur appliqué au modèle d'origine (pour mettre d'autres pièces du
  // même fichier à la même échelle)
  node.userData.scale = k;
  node.userData.bulk = cube * k;
  node.userData.bodyLength = bodySize.x * k;
  node.add(
    new THREE.Mesh(body, materials?.skin ?? new THREE.MeshStandardMaterial({ color: 0xd9121b, metalness: 0, roughness: 0.32 })),
    new THREE.Mesh(stem, materials?.stem ?? new THREE.MeshStandardMaterial({ color: 0x3d7a1c, metalness: 0, roughness: 0.6 })),
  );
  return node;
}

/* Distance (2D, au sol) d'un point à un segment [a, b]. */
function pointToSegment(p, [a, b]) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz);
}

/* Distance entre deux segments (2D) : nulle s'ils se croisent. */
function segmentToSegment(s1, s2) {
  const cross = (o, a, b) => (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);
  const [a, b] = s1;
  const [c, d] = s2;
  if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return 0;
  return Math.min(pointToSegment(a, s2), pointToSegment(b, s2), pointToSegment(c, s1), pointToSegment(d, s1));
}
