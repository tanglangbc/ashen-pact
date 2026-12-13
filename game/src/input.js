// Mouse and keyboard: hover tracking for card lift, clicks for every
// screen, number keys to play hand cards, Space to end the turn.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = -1;
    this.mouseY = -1;
    this.keys = {};
    this.onKey = null;
    this.onClick = null;
    this.onMove = null;
    this.boundKeyDown = (e) => this.keyDown(e);
    this.boundMouseMove = (e) => this.mouseMove(e);
    this.boundClick = (e) => this.click(e);
    window.addEventListener('keydown', this.boundKeyDown);
    canvas.addEventListener('mousemove', this.boundMouseMove);
    canvas.addEventListener('click', this.boundClick);
  }

  detach() {
    window.removeEventListener('keydown', this.boundKeyDown);
    this.canvas.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('click', this.boundClick);
  }

  keyDown(e) {
    const k = e.key.toLowerCase();
    if (k === ' ') e.preventDefault();
    if (e.repeat) return;
    this.keys[k] = true;
    if (this.onKey) this.onKey(k);
  }

  mouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
    if (this.onMove) this.onMove(this.mouseX, this.mouseY);
  }

  click(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (this.onClick) this.onClick(x, y);
  }
}
