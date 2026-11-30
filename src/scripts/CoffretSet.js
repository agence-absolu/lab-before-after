/**
 * Décor 3D d'une fiche produit (essai : Tex-Mex), d'après le slide « Tous
 * les sels de mer sont iodés » : mur et sol rouges en crépi, faisceau de
 * lumière en diagonale sur le mur, le tube posé au sol avec son ombre.
 *
 * Construit dans le repère de la caméra, autour du produit en grand (sur
 * l'axe de la caméra, voir CoffretReveal) : X vers la droite de l'écran,
 * Y vers le haut, -Z vers le fond. Tout est en hauteurs de produit (H),
 * recalculé à chaque image : le décor suit le cadrage. Il apparaît en fondu
 * avec la fiche (visibilité = avancement de la fiche du produit).
 */

// Couleurs (sRGB) : mur et sol, rebond rouge sur le produit.
const COLORS = { bounce: 0xff2a1a, floor: 0x8c0a13, wall: 0x7a0811 };
// Mise en place, en hauteurs de produit : recul du mur derrière le produit,
// étendue des plans.
const LAYOUT = { size: 60, wall: 2.6 };
// Faisceau : spot projeté à travers une bande diagonale (« cookie ») ; place
// de la source et de sa cible, ouverture, intensités.
const BEAM = { angle: 0.95, intensity: 14, penumbra: 0.15, source: [-2.4, 5.5, 2.5], target: [0.6, 0.6, -2.6] };
const AMBIENT = { bounce: 0.7, fill: 0.25 };
// Le produit sous le faisceau : couleur ramenée à cette part (sinon
// l'étiquette, claire, sature et rosit sous la lumière chaude).
const PRODUCT_TONE = 0.72;
// Lumière générale de la scène (soleil, environnement) atténuée d'autant
// quand le décor est là : sinon elle éclaire le mur uniformément et noie
// le faisceau.
const DIM = { environment: 0.75, sun: 0.85 };

export default class CoffretSet {
  constructor({ THREE, scene, sun }) {
    Object.assign(this, { THREE, scene, sun });
    this.base = { environment: scene.environmentIntensity, sun: sun.intensity };
    this.visibility = 0;
    const group = new THREE.Group();
    group.visible = false;
    scene.add(group);
    this.group = group;

    // crépi : bruit en relief, répété
    const bump = noiseTexture(THREE, 256);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(14, 14);
    const material = (color) =>
      new THREE.MeshStandardMaterial({
        bumpMap: bump,
        bumpScale: 1.5,
        color: new THREE.Color(color),
        envMapIntensity: 0.2,
        roughness: 0.88,
        transparent: true,
      });
    const plane = new THREE.PlaneGeometry(1, 1);
    this.wall = new THREE.Mesh(plane, material(COLORS.wall));
    this.floor = new THREE.Mesh(plane, material(COLORS.floor));
    this.floor.rotation.x = -Math.PI / 2;
    [this.wall, this.floor].forEach((m) => {
      m.receiveShadow = true;
      group.add(m);
    });

    // faisceau : spot à motif (bande diagonale floue), portant les ombres
    const beam = new THREE.SpotLight(0xfff1e0, 0, 0, BEAM.angle, BEAM.penumbra, 0);
    beam.map = bandTexture(THREE, 512);
    beam.castShadow = true;
    beam.shadow.mapSize.set(1024, 1024);
    beam.shadow.bias = -0.0004;
    beam.shadow.radius = 5;
    group.add(beam, beam.target);
    this.beam = beam;
    // ambiance : rebond rouge depuis le sol, et un peu de lumière générale
    this.bounce = new THREE.PointLight(COLORS.bounce, 0, 0, 0);
    this.fill = new THREE.HemisphereLight(0xff8a80, 0x5a0008, 0);
    group.add(this.bounce, this.fill);
  }

  /* À chaque image. visibility : 0 à 1 ; camera ; center : centre du produit
     en grand (monde) ; H : sa demi-hauteur (monde) ; product : son nœud. */
  update({ H, camera, center, product, visibility }) {
    const { group } = this;
    this.scene.environmentIntensity = this.base.environment * (1 - DIM.environment * visibility);
    this.sun.intensity = this.base.sun * (1 - DIM.sun * visibility);
    this.tone(product, visibility);
    group.visible = visibility > 0.001;
    if (!group.visible) return;
    group.position.copy(center);
    group.quaternion.copy(camera.quaternion);

    // sol au pied du produit, mur derrière lui ; plans assez grands pour
    // couvrir le cadre, quel que soit le décentrement de l'objectif
    const size = LAYOUT.size * H;
    this.floor.position.set(0, -H, -size / 2 + 3 * H);
    this.floor.scale.set(size, size, 1);
    this.wall.position.set(0, -H + size / 2, -LAYOUT.wall * H);
    this.wall.scale.set(size, size, 1);
    [this.wall, this.floor].forEach((m) => (m.material.opacity = visibility));

    const at = (v, out) => out.set(v[0] * H, v[1] * H, v[2] * H);
    at(BEAM.source, this.beam.position);
    at(BEAM.target, this.beam.target.position);
    this.beam.intensity = BEAM.intensity * visibility;
    const cam = this.beam.shadow.camera;
    if (cam.far !== 30 * H) {
      cam.near = 0.5 * H;
      cam.far = 30 * H;
      cam.updateProjectionMatrix();
    }
    this.bounce.position.set(0.6 * H, -0.9 * H, 2.2 * H);
    this.bounce.intensity = AMBIENT.bounce * visibility;
    this.fill.intensity = AMBIENT.fill * visibility;
  }

  /* Produit assombri sous le faisceau (couleurs d'origine gardées). */
  tone(node, visibility) {
    if (!node || visibility === this.lastTone) return;
    this.lastTone = visibility;
    const k = 1 - (1 - PRODUCT_TONE) * visibility;
    node.traverse((o) => {
      if (!o.isMesh) return;
      o.userData.baseColor ??= o.material.color.clone();
      o.material.color.copy(o.userData.baseColor).multiplyScalar(k);
    });
  }
}

/* Bruit gris (relief du crépi). */
function noiseTexture(THREE, n) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = 110 + Math.random() * 60;
    img.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(img, 0, 0);
  // adoucit le grain (deux passes de flou léger)
  ctx.filter = 'blur(0.8px)';
  ctx.drawImage(canvas, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

/* Motif du faisceau : une large bande claire en diagonale, bords flous, sur
   fond sombre (un peu de lumière diffuse autour). */
function bandTexture(THREE, n) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgb(20,20,20)';
  ctx.fillRect(0, 0, n, n);
  ctx.save();
  ctx.translate(n / 2, n / 2);
  ctx.rotate(-0.75);
  ctx.filter = `blur(${n * 0.006}px)`;
  ctx.fillStyle = '#fff';
  ctx.fillRect(-n, -n * 0.07, 2 * n, n * 0.14);
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
