import { World } from '../World'
import { Enemy } from '../types'

export class CombatSystem {
  constructor(private world: World) {}

  update(_dt: number) {
    // projectile-enemy collisions (circle-circle)
    const enemies = this.world.enemies
    const projectiles = this.world.projectiles

    for (const p of projectiles) {
      if (p.ttl <= 0) continue

      for (const e of enemies) {
        if (!e.alive) continue
        const dx = p.pos.x - e.pos.x
        const dy = p.pos.y - e.pos.y
        const rr = (p.radius + e.radius) * (p.radius + e.radius)
        if (dx * dx + dy * dy <= rr) {
          // hit!
          if (p.kind === 'splash' && p.splashRadius) {
            this.applySplashDamage(p, e)
            p.ttl = 0
            break
          } else if (p.kind === 'pierce') {
            e.hp -= p.damage
            if (e.hp <= 0) e.alive = false
            // reduce pierce count and continue; if out, remove
            if (p.pierceLeft !== undefined) {
              p.pierceLeft!--
              if (p.pierceLeft! <= 0) {
                p.ttl = 0
                break
              }
            }
            // do not break to allow piercing more enemies this frame
          } else {
            e.hp -= p.damage
            if (e.hp <= 0) e.alive = false
            p.ttl = 0
            break
          }
        }
      }
    }
  }

  private applySplashDamage(p: { pos: { x: number; y: number }, damage: number, splashRadius?: number }, primary: Enemy) {
    const r = p.splashRadius ?? 0
    for (const e of this.world.enemies) {
      if (!e.alive) continue
      const dx = e.pos.x - primary.pos.x
      const dy = e.pos.y - primary.pos.y
      if (dx * dx + dy * dy <= r * r) {
        // falloff: full at center, half at edge
        const d = Math.hypot(dx, dy)
        const t = Math.max(0, 1 - d / r)
        const dmg = p.damage * (0.5 + 0.5 * t)
        e.hp -= dmg
        if (e.hp <= 0) e.alive = false
      }
    }
  }
}
