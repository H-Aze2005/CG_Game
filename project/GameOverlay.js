export class GameOverlay {
  constructor() {
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.display = "none";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.background = "rgba(0, 0, 0, 0.65)";
    overlay.style.zIndex = "9999";

    const text = document.createElement("div");
    text.style.color = "rgb(255, 255, 255)";
    text.style.fontSize = "28px";
    text.style.fontWeight = "700";
    text.style.letterSpacing = "1px";
    text.style.textTransform = "uppercase";
    text.style.fontFamily = "monospace";
    text.style.textAlign = "center";
    text.style.whiteSpace = "pre-line";
    text.style.padding = "16px 24px";
    text.style.background = "rgba(10, 10, 10, 0.8)";
    text.style.borderRadius = "8px";

    overlay.appendChild(text);
    document.body.appendChild(overlay);

    this.container = overlay;
    this.text = text;
  }

  show(message) {
    this.text.textContent = message;
    this.container.style.display = "flex";
  }

  hide() {
    this.container.style.display = "none";
  }

  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
