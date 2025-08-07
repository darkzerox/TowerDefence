import { World } from '../World'

export class UISystem {
  private hpEl = document.getElementById('hud-hp') as HTMLSpanElement
  private lvEl = document.getElementById('hud-lv') as HTMLSpanElement
  private waveEl = document.getElementById('hud-wave') as HTMLSpanElement
  private enemiesEl = document.getElementById('hud-enemies') as HTMLSpanElement

  private level = 1
  private wave = 1

  constructor(private world: World) {}

  setLevelInfo(level: number, wave: number) {
    this.level = level
    this.wave = wave
    this.lvEl.textContent = String(level)
    this.waveEl.textContent = String(wave)
  }

  setWave(wave: number) {
    this.wave = wave
    this.waveEl.textContent = String(wave)
  }

  updateHud() {
    this.hpEl.textContent = String(Math.max(0, Math.ceil(this.world.base.hp)))
    this.enemiesEl.textContent = String(this.world.enemies.filter(e => e.alive).length)

    // simple game over overlay (optional)
    if (this.world.base.hp <= 0) {
      this.showGameOver()
    }
  }

  private showGameOver() {
    if (document.getElementById('gameover')) return
    const div = document.createElement('div')
    div.id = 'gameover'
    div.textContent = 'Game Over - Reload to retry'
    Object.assign(div.style, {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'rgba(0,0,0,0.6)',
      border: '1px solid #333',
      padding: '16px 20px',
      color: '#fff',
      fontSize: '20px',
      borderRadius: '8px',
      zIndex: '10'
    } as CSSStyleDeclaration)
    document.body.appendChild(div)
  }
}
