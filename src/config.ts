export const GRID_SIZE = 4
export const FOUR_CHANCE = 0.01

export const SWIPE_MIN = 30
export const BEST_KEY = 'number-merge-best'

export const music = new Audio(`${import.meta.env.BASE_URL}sounds/theme.mp3`)
music.loop = true
music.volume = 0.2

export const sounds = {
  move: new Audio(`${import.meta.env.BASE_URL}sounds/move.mp3`),
  merge: new Audio(`${import.meta.env.BASE_URL}sounds/merge.mp3`),
  over: new Audio(`${import.meta.env.BASE_URL}sounds/over.mp3`),
}
