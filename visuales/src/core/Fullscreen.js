// Keep the whole stage (Parte 1, Fluids and Parte 2) in the same fullscreen.
// CSS hides overlays without changing the user's menu/FPS visibility settings.
export class Fullscreen {
  constructor({ document = globalThis.document } = {}) {
    this.document = document;
    this.sync = () => document.documentElement.classList.toggle('show-fullscreen', !!document.fullscreenElement);
    document.addEventListener('fullscreenchange', this.sync);
    this.sync();
  }
  async toggle() {
    if (this.pending) return;
    this.pending = true;
    try {
      if (this.document.fullscreenElement) await this.document.exitFullscreen();
      else await this.document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch (error) { console.warn('[vis] No se pudo cambiar la pantalla completa:', error.message); }
    finally { this.pending = false; this.sync(); }
  }
  async exit() {
    if (this.document.fullscreenElement) {
      try { await this.document.exitFullscreen(); }
      catch (error) { console.warn('[vis] No se pudo salir de pantalla completa:', error.message); }
    }
    this.sync();
  }
  dispose() { this.document.removeEventListener('fullscreenchange', this.sync); }
}
