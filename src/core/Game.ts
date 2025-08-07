type UpdateFn = (dt: number) => void

export class Game {
  private fixedUpdateFns: UpdateFn[] = []
  private renderFns: UpdateFn[] = []
  private running = false
  private last = 0
  private accumulator = 0
  private readonly step = 1 / 60
  private readonly maxAccum = 0.25

  onFixedUpdate(fn: UpdateFn) {
    this.fixedUpdateFns.push(fn)
  }

  onRender(fn: UpdateFn) {
    this.renderFns.push(fn)
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now() / 1000
    requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
  }

  private loop = (tms: number) => {
    if (!this.running) return
    const now = tms / 1000
    let dt = now - this.last
    this.last = now
    if (dt > this.maxAccum) dt = this.maxAccum
    this.accumulator += dt

    while (this.accumulator >= this.step) {
      for (const fn of this.fixedUpdateFns) fn(this.step)
      this.accumulator -= this.step
    }

    for (const fn of this.renderFns) fn(dt)
    requestAnimationFrame(this.loop)
  }
}
