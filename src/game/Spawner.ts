import { World } from './World'
import { EnemyKind, LevelConfig, WaveConfig } from './types'

export class Spawner {
  private world: World
  private level?: LevelConfig
  private waveIndex = 0
  private time = 0
  private nextSpawnTimers: number[] = []
  private remainingCounts: number[] = []
  private active = false

  constructor(world: World) {
    this.world = world
  }

  loadLevel(level: LevelConfig) {
    this.level = level
    this.waveIndex = 0
    this.resetWave()
    this.active = true
  }

  private resetWave() {
    if (!this.level) return
    const wave = this.level.waves[this.waveIndex]
    this.time = 0
    this.nextSpawnTimers = wave.spawns.map(s => s.delay)
    this.remainingCounts = wave.spawns.map(s => s.count ?? 1)
  }

  update(dt: number) {
    if (!this.active || !this.level) return
    const wave = this.level.waves[this.waveIndex]
    this.time += dt

    for (let i = 0; i < wave.spawns.length; i++) {
      const s = wave.spawns[i]
      if (this.remainingCounts[i] <= 0) continue

      this.nextSpawnTimers[i] -= dt
      if (this.nextSpawnTimers[i] <= 0) {
        // spawn enemy
        const scaled = this.scaleStats(s.kind)
        this.world.spawnEnemy(s.kind, scaled.hp, scaled.speed)
        this.remainingCounts[i]--

        // schedule next for this group if more to go
        if (this.remainingCounts[i] > 0) {
          const interval = s.interval ?? 0.5
          this.nextSpawnTimers[i] = interval
        }
      }
    }
  }

  isWaveClear(): boolean {
    // wave clear when all counts are 0
    return this.remainingCounts.length > 0 && this.remainingCounts.every(c => c <= 0)
  }

  getWaveNumber() {
    return (this.waveIndex + 1)
  }

  advanceWave(): boolean {
    if (!this.level) return false
    if (this.waveIndex + 1 < this.level.waves.length) {
      this.waveIndex++
      this.resetWave()
      return true
    }
    return false
  }

  private scaleStats(kind: EnemyKind) {
    // ลดเลือดศัตรูช่วงต้นเกมให้เล่นง่ายขึ้น
    const hpBase = kind === 'tank' ? 80 : kind === 'fast' ? 18 : kind === 'boss' ? 250 : 25
    const spBase = kind === 'tank' ? 25 : kind === 'fast' ? 80 : kind === 'boss' ? 20 : 40
    const scaling = this.level?.scaling ?? { hp: 1, speed: 1 }
    return {
      hp: Math.round(hpBase * scaling.hp),
      speed: spBase * scaling.speed
    }
  }
}
