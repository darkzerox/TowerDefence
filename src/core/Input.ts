export class Input {
  private canvas: HTMLCanvasElement
  private rect: DOMRect
  private _pointer = { x: 0, y: 0 }
  private _inside = false

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.rect = canvas.getBoundingClientRect()
    window.addEventListener('resize', () => {
      this.rect = this.canvas.getBoundingClientRect()
    })
    canvas.addEventListener('mousemove', (e) => {
      const p = this.toCanvasPos(e.clientX, e.clientY)
      this._pointer = p
      this._inside = true
    })
    canvas.addEventListener('mouseleave', () => {
      this._inside = false
    })
  }

  private toCanvasPos(clientX: number, clientY: number) {
    const x = ((clientX - this.rect.left) / this.rect.width) * this.canvas.width
    const y = ((clientY - this.rect.top) / this.rect.height) * this.canvas.height
    return { x, y }
  }

  getPointerPos(e: MouseEvent) {
    const x = ((e.clientX - this.rect.left) / this.rect.width) * this.canvas.width
    const y = ((e.clientY - this.rect.top) / this.rect.height) * this.canvas.height
    return { x, y }
  }

  get pointer() { return this._pointer }
  get inside() { return this._inside }
}
