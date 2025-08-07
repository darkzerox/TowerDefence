import { Base, Enemy, ItemDrop, ItemKind, LevelConfig, Projectile, ProjectileKind, Vec2, clamp, len2, normalize } from './types'
import { SkillManager } from './Skills/SkillManager'

let NEXT_ID = 1
function nextId() { return NEXT_ID++ }

export class World {
  readonly width: number
  readonly height: number
  readonly center: Vec2
  enemies: Enemy[] = []
  projectiles: Projectile[] = []
  items: ItemDrop[] = []
  base: Base
  skillManager: SkillManager

  // effects
  hits: { x: number; y: number; life: number; max: number }[] = []
  floatTexts: { x: number; y: number; vY: number; text: string; life: number; max: number }[] = []
  hoveredEnemyId: number | null = null
  baseHitFlash: number = 0

  // input/attack
  cursor: Vec2 = { x: 0, y: 0 }
  private hoverAttackCD = 0.0
  private hoverAttackInterval = 0.15

  // runtime
  private enemySpawnedThisFrame = 0

  // buffs/state
  private dmgBuffTimer = 0
  private dmgBuffMultiplier = 1
  gold = 0

  constructor(canvas: HTMLCanvasElement) {
    this.width = canvas.width
    this.height = canvas.height
    this.center = { x: this.width / 2, y: this.height / 2 }

    this.base = {
      pos: { ...this.center },
      radius: 32,
      hp: 100,
      maxHp: 100,
      clickDamage: 10,
    }

    this.skillManager = new SkillManager()
    this.skillManager.attachWorld(this)
  }

  resetForLevel(lv: LevelConfig) {
    this.enemies = []
    this.projectiles = []
    this.items = []
    this.base.hp = this.base.maxHp
    this.enemySpawnedThisFrame = 0
    // skills: keep unlocked set in SkillManager externally
  }

  spawnEnemy(kind: Enemy['kind'], hp: number, speed: number) {
    const edge = this.randomEdgeSpawn()
    const dir = normalize({ x: this.center.x - edge.x, y: this.center.y - edge.y })
    const e: Enemy = {
      id: nextId(),
      kind,
      pos: edge,
      vel: { x: dir.x * speed, y: dir.y * speed },
      radius: kind === 'boss' ? 20 : kind === 'tank' ? 16 : 12,
      hp,
      maxHp: hp,
      speed,
      alive: true,
    }
    this.enemies.push(e)
    this.enemySpawnedThisFrame++
  }

  spawnProjectile(pos: Vec2, target: Vec2, speed: number, damage: number, ttl: number = 2, kind: ProjectileKind = 'normal') {
    const dir = normalize({ x: target.x - pos.x, y: target.y - pos.y })
    const p: Projectile = {
      id: nextId(),
      pos: { x: pos.x, y: pos.y },
      vel: { x: dir.x * speed, y: dir.y * speed },
      radius: kind === 'splash' ? 5 : 4,
      damage: damage * this.dmgBuffMultiplier,
      ttl,
      kind,
      pierceLeft: kind === 'pierce' ? 3 : undefined,
      splashRadius: kind === 'splash' ? 28 : undefined
    }
    this.projectiles.push(p)
  }

  damageEnemy(e: Enemy, dmg: number) {
    if (!e.alive) return
    e.hp -= dmg
    this.addHitEffect(e.pos.x, e.pos.y)
    this.addFloatText(e.pos.x, e.pos.y, `-${Math.round(dmg)}`)
    if (e.hp <= 0) {
      e.alive = false
      this.tryDropItem(e.pos.x, e.pos.y)
    }
  }

  handleClickAttack(x: number, y: number) {
    // kept for compatibility (not used now)
    const e = this.pickEnemyAt(x, y)
    if (e) this.damageEnemy(e, this.base.clickDamage)
  }

  isAllEnemiesCleared() {
    return this.enemies.every(e => !e.alive)
  }

  update(dt: number) {
    // skills update tick
    this.skillManager.update(dt)

    // hover attack
    this.hoveredEnemyId = null
    const h = this.pickEnemyAt(this.cursor.x, this.cursor.y)
    if (h) this.hoveredEnemyId = h.id
    this.hoverAttackCD -= dt
    if (h && this.hoverAttackCD <= 0) {
      this.hoverAttackCD = this.hoverAttackInterval
      this.damageEnemy(h, this.base.clickDamage)
    }

    // cleanup projectiles
    this.projectiles = this.projectiles.filter(p => (p.ttl -= dt) > 0)

    // items decay
    this.items = this.items.filter(it => (it.ttl -= dt) > 0)

    // effects update
    this.hits = this.hits.filter(h => (h.life -= dt) > 0)
    this.floatTexts = this.floatTexts.filter(ft => {
      ft.life -= dt
      ft.y += ft.vY * dt
      return ft.life > 0
    })

    // remove dead enemies (keep a short time? for now immediate)
    this.enemies = this.enemies.filter(e => e.alive)
    if (this.baseHitFlash > 0) this.baseHitFlash = Math.max(0, this.baseHitFlash - dt)

    // buff timers
    if (this.dmgBuffTimer > 0) {
      this.dmgBuffTimer = Math.max(0, this.dmgBuffTimer - dt)
      if (this.dmgBuffTimer === 0) this.dmgBuffMultiplier = 1
    }
  }

  private tryDropItem(x: number, y: number) {
    // 20% drop chance, equally split among 3 types
    if (Math.random() > 0.2) return
    const kinds: ItemKind[] = ['heal', 'dmg-buff', 'gold']
    const kind = kinds[Math.floor(Math.random() * kinds.length)]
    const drop: ItemDrop = {
      id: nextId(),
      kind,
      pos: { x, y },
      radius: 8,
      ttl: 8,
      value: kind === 'gold' ? 5 + Math.floor(Math.random() * 6) : undefined
    }
    this.items.push(drop)
  }

  collectItem(it: ItemDrop) {
    // apply effects
    if (it.kind === 'heal') {
      this.base.hp = Math.min(this.base.maxHp, this.base.hp + 15)
      this.addFloatText(it.pos.x, it.pos.y, '+HP')
    } else if (it.kind === 'dmg-buff') {
      this.dmgBuffMultiplier = 1.5
      this.dmgBuffTimer = 6
      this.addFloatText(it.pos.x, it.pos.y, 'DMG UP')
    } else if (it.kind === 'gold') {
      const v = it.value ?? 5
      this.gold += v
      this.addFloatText(it.pos.x, it.pos.y, `+${v}G`)
    }
    // remove from list
    this.items = this.items.filter(d => d.id !== it.id)
  }

  private pickEnemyAt(x: number, y: number): Enemy | null {
    let best: Enemy | null = null
    let bestD2 = Infinity
    const p = { x, y }
    for (const e of this.enemies) {
      if (!e.alive) continue
      const d2 = len2(e.pos, p)
      if (d2 <= e.radius * e.radius && d2 < bestD2) {
        best = e
        bestD2 = d2
      }
    }
    return best
  }

  addHitEffect(x: number, y: number) {
    this.hits.push({ x, y, life: 0.2, max: 0.2 })
  }

  addFloatText(x: number, y: number, text: string) {
    this.floatTexts.push({ x, y: y - 10, vY: -30, text, life: 0.8, max: 0.8 })
  }

  private randomEdgeSpawn(): Vec2 {
    // spawn around edges uniformly
    const side = Math.floor(Math.random() * 4)
    switch (side) {
      case 0: return { x: Math.random() * this.width, y: 0 } // top
      case 1: return { x: this.width, y: Math.random() * this.height } // right
      case 2: return { x: Math.random() * this.width, y: this.height } // bottom
      default: return { x: 0, y: Math.random() * this.height } // left
    }
  }
}
