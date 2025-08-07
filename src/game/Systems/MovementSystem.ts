import { World } from '../World'
import { normalize } from '../types'

export class MovementSystem {
  constructor(private world: World) {}

  update(dt: number) {
    // enemies move toward base
    for (const e of this.world.enemies) {
      if (!e.alive) continue
      const dir = normalize({ x: this.world.base.pos.x - e.pos.x, y: this.world.base.pos.y - e.pos.y })
      e.vel.x = dir.x * e.speed
      e.vel.y = dir.y * e.speed
      e.pos.x += e.vel.x * dt
      e.pos.y += e.vel.y * dt

      // reached base?
      const dx = e.pos.x - this.world.base.pos.x
      const dy = e.pos.y - this.world.base.pos.y
      const r = this.world.base.radius + e.radius
      if (dx * dx + dy * dy <= r * r) {
        // damage base and kill enemy
        this.world.base.hp = Math.max(0, this.world.base.hp - 5)
        this.world.baseHitFlash = 0.25
        e.alive = false
      }
    }

    // projectiles move
    for (const p of this.world.projectiles) {
      p.pos.x += p.vel.x * dt
      p.pos.y += p.vel.y * dt
    }

    // collect nearby items when base is close
    this.collectItemsIfNearBase()
  }

  private collectItemsIfNearBase() {
    const items = this.world.items
    const b = this.world.base
    for (const it of items) {
      const dx = it.pos.x - b.pos.x
      const dy = it.pos.y - b.pos.y
      const r = it.radius + b.radius + 6 // small pickup margin
      if (dx * dx + dy * dy <= r * r) {
        this.world.collectItem(it)
      }
    }
  }
}
