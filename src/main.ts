import { Game } from './core/Game'
import { Input } from './core/Input'
import { World } from './game/World'
import { RenderSystem } from './game/Systems/RenderSystem'
import { MovementSystem } from './game/Systems/MovementSystem'
import { CombatSystem } from './game/Systems/CombatSystem'
import { UISystem } from './game/Systems/UISystem'
import { Spawner } from './game/Spawner'
import { level1, level2 } from './game/levels/levels'

const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
const input = new Input(canvas)

const world = new World(canvas)
world.cursor = { x: canvas.width / 2, y: canvas.height / 2 }
const game = new Game()

// Systems
const render = new RenderSystem(ctx, world)
const movement = new MovementSystem(world)
const combat = new CombatSystem(world)
const ui = new UISystem(world)

/**
 * Levels
 * - Keep existing level1, level2 as seeds then procedurally generate up to 50 using scaling.
 */
const spawner = new Spawner(world)

type Seed = typeof level1
const seeds: Seed[] = [level1, level2]

function genLevels(maxLv: number) {
  const result: Seed[] = []
  // push seeds first
  for (const s of seeds) result.push(s)

  // generate others
  for (let lv = result.length + 1; lv <= maxLv; lv++) {
    // simple scaling relative to previous
    const prev = result[result.length - 1]
    const hpScale = Number((prev.scaling.hp * 1.12).toFixed(3))
    const spdScale = Number((prev.scaling.speed * 1.02).toFixed(3))
    // alternate unlocks as an example: every 5 levels unlock auto-attack if not already
    const skillsUnlocked: string[] = []
    if (lv === 3) skillsUnlocked.push('auto-attack') // ensure early unlock
    if (lv === 10) skillsUnlocked.push('bomb')
    if (lv === 15) skillsUnlocked.push('chain')
    if (lv === 20) skillsUnlocked.push('slow-aura')

    // waves pattern: increase counts gradually and sprinkle fast/tank, boss every 5 levels
    const waves = [
      { spawns: [{ delay: 0.4, kind: 'grunt' as const, count: 6 + Math.floor(lv * 0.6), interval: 0.45 }] },
      { spawns: [
        { delay: 0.2, kind: 'grunt' as const, count: 4 + Math.floor(lv * 0.5), interval: 0.4 },
        { delay: 2.0, kind: 'fast' as const, count: 2 + Math.floor(lv * 0.3), interval: 0.45 },
      ]},
      { spawns: [
        { delay: 0.0, kind: 'tank' as const, count: 1 + Math.floor(lv * 0.2), interval: 1.1 },
        { delay: 2.2, kind: 'fast' as const, count: 2 + Math.floor(lv * 0.35), interval: 0.45 },
      ]},
    ]
    if (lv % 5 === 0) {
      waves.push({ spawns: [{ delay: 1.5, kind: 'boss' as const, count: 1, interval: 999 }] })
    }

    result.push({
      level: lv,
      waves: waves as any,
      skillsUnlocked,
      scaling: { hp: hpScale, speed: spdScale }
    })
  }
  return result
}

const levels = genLevels(50)
let currentLevelIndex = 0

function loadLevel(idx: number) {
  const lv = levels[idx]
  world.resetForLevel(lv)
  spawner.loadLevel(lv)
  ui.setLevelInfo(lv.level, 1)
  // update skills unlocked
  world.skillManager.unlockByIds(lv.skillsUnlocked)
}

loadLevel(currentLevelIndex)

/**
 * เปลี่ยนเป็นโจมตีด้วย hover:
 * อัปเดตตำแหน่งเคอร์เซอร์ทุกครั้งที่เมาส์ขยับ แล้วให้ World จัดการ DPS ตาม interval ภายใน update()
 */
canvas.addEventListener('mousemove', () => {
  const p = input.pointer
  world.cursor = { x: p.x, y: p.y }
})

/**
 * Skill buttons and icons (simple canvas/vector icons via CSS/HTML)
 * We maintain only existing button in DOM but logic supports more if added later.
 */
const autoBtn = document.getElementById('skill-auto') as HTMLButtonElement
if (autoBtn) {
  autoBtn.title = 'Auto Attack'
  autoBtn.addEventListener('click', () => {
    world.skillManager.tryActivate('auto-attack', world)
  })
}

game.onFixedUpdate((dt) => {
  // order: spawn -> movement -> combat -> cleanup
  spawner.update(dt)
  movement.update(dt)
  combat.update(dt)
  world.update(dt) // skills update, effects, etc.

  // wave/level progression
  if (spawner.isWaveClear() && world.isAllEnemiesCleared()) {
    if (spawner.advanceWave()) {
      ui.setWave(spawner.getWaveNumber())
    } else {
      // level clear -> next level if exists
      currentLevelIndex++
      if (currentLevelIndex < levels.length) {
        loadLevel(currentLevelIndex)
      } else {
        // loop back or just stop spawning
        currentLevelIndex = 0
        loadLevel(currentLevelIndex)
      }
    }
  }
})

game.onRender(() => {
  render.update(0) // render ignores dt
  ui.updateHud()
})

game.start()
