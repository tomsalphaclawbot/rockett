export class ResizeSystem {
  constructor({ onResize, windowRef = window }) {
    this.onResize = onResize;
    this.windowRef = windowRef;
    this.handleResize = this.handleResize.bind(this);

    this.windowRef.addEventListener('resize', this.handleResize);
    this.handleResize();
  }

  handleResize() {
    this.onResize({
      width: this.windowRef.innerWidth,
      height: this.windowRef.innerHeight,
      devicePixelRatio: this.windowRef.devicePixelRatio || 1,
    });
  }

  destroy() {
    this.windowRef.removeEventListener('resize', this.handleResize);
  }
}
