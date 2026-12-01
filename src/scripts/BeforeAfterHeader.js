/**
 * Bandeau avant / après.
 *
 * Reprend la mécanique de l'entête d'accueil des Arcs :
 * - parallaxe au scroll : le plan image (photos et textes, qui partagent le
 *   repère de la maquette) descend de 60px sur la hauteur du bandeau ;
 * - bascule entre deux états via un toggle.
 *
 * La bascule, ici, n'est pas un rechargement AJAX : l'image « après » se
 * révèle en cercle depuis le bouton cliqué (clip-path), et les textes de
 * chaque époque montent de derrière la ligne d'horizon ou y redescendent
 * (tout en CSS, sur data-state). Un clic n'importe où ailleurs dans le
 * bandeau passe à l'autre époque, le cercle partant alors du point cliqué.
 */
const IMAGE_COURSE = 60;

export default class BeforeAfterHeader {
  constructor(container) {
    this.container = container;
    this.image = container.querySelector('[data-before-after="image"]');
    this.after = container.querySelector('[data-before-after="after"]');
    this.epochs = Array.from(container.querySelectorAll('[data-before-after="epoch"]'));
    this.buttons = Array.from(container.querySelectorAll('[data-before-after="button"]'));
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    this.ticking = false;
    this.isVisible = false;

    this.onScroll = this.onScroll.bind(this);
    this.updateParallax = this.updateParallax.bind(this);

    this.buttons.forEach((button) => {
      button.addEventListener('click', () => this.setState(button));
    });
    this.container.addEventListener('click', (event) => this.onContainerClick(event));

    this.initParallax();
  }

  /* ---------- Bascule avant / après ---------- */

  /**
   * Clic dans le bandeau, hors boutons et liens : bascule vers l'autre
   * époque. Ignoré si le clic termine une sélection de texte.
   */
  onContainerClick(event) {
    if (event.target.closest('button, a')) return;
    if (window.getSelection()?.toString()) return;

    const other = this.buttons.find((b) => b.dataset.state !== this.container.dataset.state);
    if (other) this.setState(other, { x: event.clientX, y: event.clientY });
  }

  /**
   * @param {HTMLElement} button bouton de l'état visé
   * @param {{x: number, y: number}} [point] origine du cercle (coordonnées
   *   de la fenêtre) ; par défaut, le centre du bouton.
   */
  setState(button, point) {
    const state = button.dataset.state;
    if (state === this.container.dataset.state) return;

    this.setRevealOrigin(point ?? this.centerOf(button));
    this.buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    this.container.dataset.state = state;
    // seuls les textes de l'époque affichée sont lus
    this.epochs.forEach((epoch) => {
      if (epoch.dataset.state === state) epoch.removeAttribute('aria-hidden');
      else epoch.setAttribute('aria-hidden', 'true');
    });
  }

  centerOf(element) {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  /**
   * Le cercle de révélation part du point donné (centre du bouton ou point
   * cliqué), exprimé dans le repère de l'image « après » (le cadre de la
   * maquette, plus grand que le bandeau et décalé par la parallaxe).
   */
  setRevealOrigin(point) {
    const rect = this.after.getBoundingClientRect();
    this.container.style.setProperty('--reveal-x', `${Math.round(point.x - rect.left)}px`);
    this.container.style.setProperty('--reveal-y', `${Math.round(point.y - rect.top)}px`);
  }

  /* ---------- Parallaxe (repris des Arcs) ---------- */

  initParallax() {
    if (this.reducedMotion.matches) return;

    this.io = new IntersectionObserver((entries) => {
      this.isVisible = entries[0]?.isIntersecting ?? false;
      this.updateParallax();
    });
    this.io.observe(this.container);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.updateParallax();
  }

  onScroll() {
    if (this.ticking || !this.isVisible) return;
    this.ticking = true;
    requestAnimationFrame(this.updateParallax);
  }

  updateParallax() {
    const rect = this.container.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, -rect.top) / rect.height);
    this.image?.style.setProperty('--img-y', `${Math.round(ratio * IMAGE_COURSE)}px`);
    this.ticking = false;
  }
}
