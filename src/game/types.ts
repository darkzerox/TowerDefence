export type Vec2 = { x: number; y: number }

export type EnemyKind = 'grunt' | 'fast' | 'tank' | 'boss'

export interface Enemy {
  id: number
  kind: EnemyKind
  pos: Vec2
  vel: Vec2
  radius: number
  hp: number
  maxHp: number
  speed: number
  alive: boolean
  // drop chance handled externally
}

export type ProjectileKind = 'normal' | 'pierce' | 'splash'

export interface Projectile {
  id: number
  pos: Vec2
  vel: Vec2
  radius: number
  damage: number
  ttl: number
  kind: ProjectileKind
  pierceLeft?: number
  splashRadius?: number
}

export interface Base {
  pos: Vec2
  radius: number
  hp: number
  maxHp: number
  clickDamage: number
}

export type ItemKind = 'heal' | 'dmg-buff' | 'gold'

export interface ItemDrop {
  id: number
  kind: ItemKind
  pos: Vec2
  radius: number
  ttl: number
  // UI feedback value (e.g., gold amount), optional
  value?: number
}

export interface WaveSpawn {
  delay: number
  kind: EnemyKind
  count?: number
  interval?: number
}

export interface WaveConfig {
  spawns: WaveSpawn[]
}

export interface LevelScaling {
  hp: number
  speed: number
  reward?: number
}

export interface LevelConfig {
  level: number
  waves: WaveConfig[]
  skillsUnlocked: string[]
  scaling: LevelScaling
}

export interface Rect {
  w: number
  h: number
}

export function len2(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return dx * dx + dy * dy
}

export function normalize(v: Vec2): Vec2 {
  const l = Math.hypot(v.x, v.y) || 1
  return { x: v.x / l, y: v.y / l }
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}
