import { World } from '../World'
import { Enemy } from '../types'

type SkillId = 'auto-attack' | 'bomb' | 'chain' | 'slow-aura'

interface SkillState {
  id: SkillId
  unlocked: boolean
  cooldown: number
  cdLeft: number
  // internal fields
  enabled?: boolean
}

export class SkillManager {
  private world?: World
  private skills: Map<SkillId, SkillState> = new Map()

  constructor() {
    // initialize known skills
    this.skills.set('auto-attack', { id: 'auto-attack', unlocked: false, cooldown: 0.2, cdLeft: 0 })
    this.skills.set('bomb', { id: 'bomb', unlocked: false, cooldown: 6, cdLeft: 0 })
    this.skills.set('chain', { id: 'chain', unlocked: false, cooldown: 8, cdLeft: 0 })
    this.skills.set('slow-aura', { id: 'slow-aura', unlocked: false, cooldown: 0, cdLeft: 0, enabled: false })
  }

  attachWorld(w: World) {
    this.world = w
  }

  unlockByIds(ids: string[]) {
    for (const id of ids) {
      const s = this.skills.get(id as SkillId)
      if (s) s.unlocked = true
    }
  }

  isUnlocked(id: SkillId) {
    return this.skills.get(id)?.unlocked ?? false
  }

  tryActivate(id: SkillId, world: World) {
    const s = this.skills.get(id)
    if (!s || !s.unlocked) return false
    if (s.cdLeft > 0) return false

    if (id === 'auto-attack') {
      // toggle enable/disable auto attack
      s.enabled = !s.enabled
      return true
    }

    // Placeholder for actives
    if (id === 'bomb') {
      // future: drop bomb on cursor or target cluster
      s.cdLeft = s.cooldown
      return true
    }

    if (id === 'chain') {
      // future: chain lightning logic
      s.cdLeft = s.cooldown
      return true
    }

    if (id === 'slow-aura') {
      s.enabled = !s.enabled
      return true
    }

    return false
  }

  update(dt: number) {
    const w = this.world
    if (!w) return

    // cooldown tick
    for (const s of this.skills.values()) {
      if (s.cdLeft > 0) s.cdLeft = Math.max(0, s.cdLeft - dt)
    }

    // passive auto-attack behavior
    const auto = this.skills.get('auto-attack')
    if (auto?.unlocked && auto.enabled) {
      auto.cdLeft -= dt
      if (auto.cdLeft <= 0) {
        auto.cdLeft = auto.cooldown
        const target = this.pickNearestEnemy()
        if (target) {
          w.spawnProjectile(w.base.pos, target.pos, 360, 10, 1.2)
        }
      }
    }

    // optional: slow aura (not yet affecting movement system, placeholder toggle)
  }

  private pickNearestEnemy(): Enemy | undefined {
    const w = this.world!
    let best: Enemy | undefined
    let bestD2 = Infinity
    for (const e of w.enemies) {
      if (!e.alive) continue
      const dx = e.pos.x - w.base.pos.x
      const dy = e.pos.y - w.base.pos.y
      const d2 = dx * dx + dy * dy
      if (d2 < bestD2) {
        bestD2 = d2
        best = e
      }
    }
    return best
  }
}
