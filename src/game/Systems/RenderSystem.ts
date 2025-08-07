import { World } from '../World'

export class RenderSystem {
  constructor(private ctx: CanvasRenderingContext2D, private world: World) {}

  update(_dt: number) {
    const { ctx } = this
    const { width, height } = ctx.canvas

    // clear
    ctx.clearRect(0, 0, width, height)

    // background grid (subtle)
    this.drawBackground()

    // base
    this.drawBase()

    // enemies
    for (const e of this.world.enemies) {
      if (!e.alive) continue
      ctx.beginPath()
      ctx.fillStyle = this.enemyColor(e.kind)
      ctx.arc(e.pos.x, e.pos.y, e.radius, 0, Math.PI * 2)
      ctx.fill()

      // hover highlight
      if (this.world.hoveredEnemyId === e.id) {
        ctx.beginPath()
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'
        ctx.lineWidth = 2
        ctx.arc(e.pos.x, e.pos.y, e.radius + 3, 0, Math.PI * 2)
        ctx.stroke()
      }

      // hp bar
      const barW = e.radius * 2
      const barH = 4
      const x = e.pos.x - e.radius
      const y = e.pos.y - e.radius - 8
      ctx.fillStyle = '#3a3f4a'
      ctx.fillRect(x, y, barW, barH)
      ctx.fillStyle = '#70d26b'
      const w = Math.max(0, (e.hp / e.maxHp) * barW)
      ctx.fillRect(x, y, w, barH)
    }

    // projectiles (different visuals per type)
    for (const p of this.world.projectiles) {
      if (p.kind === 'normal') {
        ctx.fillStyle = '#ffd36f'
        ctx.beginPath()
        ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
        // small trail
        ctx.globalAlpha = 0.3
        ctx.beginPath()
        ctx.arc(p.pos.x - p.vel.x * 0.03, p.pos.y - p.vel.y * 0.03, Math.max(1, p.radius - 1), 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      } else if (p.kind === 'pierce') {
        // bolt with longer trail
        ctx.fillStyle = '#7ee8fa'
        ctx.beginPath()
        ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(126,232,250,0.7)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(p.pos.x, p.pos.y)
        ctx.lineTo(p.pos.x - p.vel.x * 0.06, p.pos.y - p.vel.y * 0.06)
        ctx.stroke()
      } else if (p.kind === 'splash') {
        // glowing orb
        const grd = ctx.createRadialGradient(p.pos.x, p.pos.y, 0, p.pos.x, p.pos.y, p.radius * 2)
        grd.addColorStop(0, 'rgba(255,120,120,0.9)')
        grd.addColorStop(1, 'rgba(255,120,120,0.0)')
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(p.pos.x, p.pos.y, p.radius * 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ff7878'
        ctx.beginPath()
        ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // hit effects
    for (const h of this.world.hits) {
      const t = h.life / h.max
      const alpha = t
      ctx.beginPath()
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`
      ctx.lineWidth = 2
      ctx.arc(h.x, h.y, (1 - t) * 14 + 6, 0, Math.PI * 2)
      ctx.stroke()
    }

    // items
    this.drawItems()

    // floating damage texts
    ctx.font = '12px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const ft of this.world.floatTexts) {
      const a = Math.max(0, ft.life / ft.max)
      ctx.fillStyle = `rgba(255,220,120,${a})`
      ctx.fillText(ft.text, ft.x, ft.y)
    }
  }

  private drawBackground() {
    const { ctx } = this
    const { width, height } = ctx.canvas
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    const grid = 50
    for (let x = 0; x <= width; x += grid) {
      ctx.beginPath()
      ctx.moveTo(x + 0.5, 0)
      ctx.lineTo(x + 0.5, height)
      ctx.stroke()
    }
    for (let y = 0; y <= height; y += grid) {
      ctx.beginPath()
      ctx.moveTo(0, y + 0.5)
      ctx.lineTo(width, y + 0.5)
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawBase() {
    const { ctx } = this
    const b = this.world.base
    // aura
    ctx.beginPath()
    ctx.fillStyle = 'rgba(90, 160, 255, 0.06)'
    ctx.arc(b.pos.x, b.pos.y, b.radius + 24, 0, Math.PI * 2)
    ctx.fill()

    // body
    ctx.beginPath()
    const hitA = Math.min(1, this.world.baseHitFlash)
    const mix = (a: string, b: string, t: number) => {
      // simplified: choose color by t
      return t > 0 ? '#ff6b6b' : '#5a9bff'
    }
    ctx.fillStyle = mix('#5a9bff', '#ff6b6b', hitA)
    ctx.arc(b.pos.x, b.pos.y, b.radius, 0, Math.PI * 2)
    ctx.fill()

    // inner core
    ctx.beginPath()
    ctx.fillStyle = '#2f4f8e'
    ctx.arc(b.pos.x, b.pos.y, b.radius * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawItems() {
    const { ctx } = this
    for (const it of this.world.items) {
      if (it.kind === 'heal') {
        // green cross
        ctx.save()
        ctx.translate(it.pos.x, it.pos.y)
        ctx.fillStyle = '#62e47a'
        const r = it.radius
        ctx.fillRect(-r * 0.3, -r, r * 0.6, r * 2)
        ctx.fillRect(-r, -r * 0.3, r * 2, r * 0.6)
        ctx.restore()
      } else if (it.kind === 'dmg-buff') {
        // orange sword icon
        ctx.save()
        ctx.translate(it.pos.x, it.pos.y)
        ctx.fillStyle = '#ffb054'
        const r = it.radius
        ctx.beginPath()
        ctx.moveTo(0, -r)
        ctx.lineTo(r * 0.6, r)
        ctx.lineTo(0, r * 0.5)
        ctx.lineTo(-r * 0.6, r)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      } else if (it.kind === 'gold') {
        // coin
        const grd = ctx.createRadialGradient(it.pos.x, it.pos.y, 0, it.pos.x, it.pos.y, it.radius * 1.5)
        grd.addColorStop(0, '#ffe97a')
        grd.addColorStop(1, '#e2b84c')
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(it.pos.x, it.pos.y, it.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#a77b22'
        ctx.font = '10px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('G', it.pos.x, it.pos.y)
      }
    }
  }

  private enemyColor(kind: string) {
    switch (kind) {
      case 'fast': return '#f2a6ff'
      case 'tank': return '#cfa86b'
      case 'boss': return '#ff6b6b'
      default: return '#8bd1ff'
    }
  }
}
