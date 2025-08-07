import type { LevelConfig, WaveConfig } from '../types'

const waves1: WaveConfig[] = [
  { spawns: [
    { delay: 0.5, kind: 'grunt', count: 5, interval: 0.6 },
  ]},
  { spawns: [
    { delay: 0.5, kind: 'grunt', count: 8, interval: 0.5 },
  ]},
  { spawns: [
    { delay: 0.3, kind: 'grunt', count: 10, interval: 0.4 },
  ]},
  { spawns: [
    { delay: 0.0, kind: 'fast', count: 6, interval: 0.5 },
    { delay: 2.5, kind: 'grunt', count: 6, interval: 0.4 },
  ]},
  { spawns: [
    { delay: 0.0, kind: 'tank', count: 2, interval: 1.0 },
    { delay: 2.0, kind: 'fast', count: 6, interval: 0.5 },
  ]},
]

export const level1: LevelConfig = {
  level: 1,
  waves: waves1,
  skillsUnlocked: [],
  scaling: {
    hp: 1,
    speed: 1
  }
}

const waves2: WaveConfig[] = [
  { spawns: [
    { delay: 0.5, kind: 'grunt', count: 8, interval: 0.5 },
    { delay: 2.0, kind: 'fast', count: 6, interval: 0.45 },
  ]},
  { spawns: [
    { delay: 0.0, kind: 'tank', count: 3, interval: 1.2 },
    { delay: 2.0, kind: 'fast', count: 8, interval: 0.45 },
  ]},
  { spawns: [
    { delay: 0.0, kind: 'grunt', count: 10, interval: 0.35 },
    { delay: 4.0, kind: 'boss', count: 1, interval: 999 },
  ]},
]

export const level2: LevelConfig = {
  level: 2,
  waves: waves2,
  skillsUnlocked: ['auto-attack'],
  scaling: {
    hp: 1.25,
    speed: 1.05
  }
}
