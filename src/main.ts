import './style.css'
import play from './screens/play.html?raw'
import pause from './screens/pause.html?raw'
import gameOver from './screens/gameOver.html?raw'
import start from './screens/start.html?raw'
import { createGame, move , createTile , type Direction, type GameState, undo } from './game'

document.querySelector('#app')!.innerHTML = play
document.querySelector('#board-shell')!.insertAdjacentHTML('beforeend', pause + gameOver + start)

const gridEl = document.querySelector<HTMLDivElement>('#grid-container')!
const scoreEl = document.querySelector<HTMLParagraphElement>('#score-value')!
const bestScoreEl = document.querySelector<HTMLParagraphElement>('#best-value')!
const startOverlay = document.querySelector<HTMLDivElement>('#overlay-start')!
const pauseOverlay = document.querySelector<HTMLDivElement>('#overlay-pause')!
const gameOverOverlay = document.querySelector<HTMLDivElement>('#overlay-gameover')!
const pauseBtn = document.querySelector<HTMLButtonElement>('#btn-pause')!
const undoBtn = document.querySelector<HTMLButtonElement>('#btn-undo')!
const resumeBtn = document.querySelector<HTMLButtonElement>('#btn-resume')!
const pauseRestartBtn = document.querySelector<HTMLButtonElement>('#btn-pause-restart')!
const restartBtn = document.querySelector<HTMLButtonElement>('#btn-restart')!
const startBtn = document.querySelector<HTMLButtonElement>('#btn-start')!
const finalScoreEl = document.querySelector<HTMLDivElement>('#final-score')!
const gameOverRestartBtn = document.querySelector<HTMLButtonElement>('#btn-gameover-restart')!

const TILE_CLASS: Record<number, string> = {
  2: 'bg-tile-2 text-on-tile-2',
  4: 'bg-tile-4 text-on-tile-4',
  8: 'bg-tile-8 text-on-tile-8',
  16: 'bg-tile-16 text-on-tile-16',
  32: 'bg-tile-32 text-on-tile-32',
  64: 'bg-tile-64 text-on-tile-64',
  128: 'bg-tile-128 text-on-tile-128',
  256: 'bg-tile-256 text-on-tile-256',
  512: 'bg-tile-512 text-on-tile-512',
  1024: 'bg-tile-1024 text-on-tile-1024',
  2048: 'bg-tile-2048 text-on-tile-2048',
  4096: 'bg-tile-4096 text-on-tile-4096',
  8192: 'bg-tile-8192 text-on-tile-8192',
  16384: 'bg-tile-16384 text-on-tile-16384',
  32768: 'bg-tile-32768 text-on-tile-32768',
  65536: 'bg-tile-65536 text-on-tile-65536',
}

const KEY: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
}

const BEST_KEY = 'number-merge-best'
let best = loadBestScore()

function loadBestScore(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) || '0')
  } catch {
    return 0
  }
}

function updateBestScore() {
  if (debugColors || state.score <= best) return
  best = state.score
  try {
    localStorage.setItem(BEST_KEY, String(best))
  } catch {
    // Ignore localStorage errors
  }
}

const params = new URLSearchParams(window.location.search)

//debug colors
const debugColors = params.get('debug') === 'colors'
let state = debugColors ? createColorDebugGame() : createGame()
function createColorDebugGame(): GameState {
    const values = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536],
    ]

    const game = createGame()

    return {
        ...game,
        grid: values.map(row =>
            row.map(value => value ? createTile(value) : null)
        ),
    }
}



function render() {
  gridEl.replaceChildren(
    ...state.grid.flat().map((cell) => {
      const el = document.createElement('div')
      const color = cell ? `tile ${TILE_CLASS[cell.value] ?? TILE_CLASS[2048]}${cell.value >= 4096 ? ' tile-legendary' : ''}`: 'bg-tile-empty'
      el.className = `rounded-md flex items-center justify-center ${color} font-headline text-headline-md lg:text-headline-lg tabular-nums cursor-default select-none`
      if (cell) {
        el.dataset.value = String(cell.value)
      }
      el.textContent = cell ? String(cell.value) : ''
      return el
    }),
  )
  undoBtn.disabled = state.previous === null || !pauseOverlay.hidden
  scoreEl.textContent = String(state.score) 
  updateBestScore()
  bestScoreEl.textContent = String(best)
  finalScoreEl.textContent = String(state.score)
  gameOverOverlay.hidden = !state.isOver
}

//nút undo
document.querySelector('#btn-undo')!.addEventListener('click', () => {
  state = undo(state)
  render()
})


render()

function setPause(paused: boolean) {
  if(!startOverlay.hidden || state.isOver) return
  pauseOverlay.hidden = !paused
  render()
  if(paused) resumeBtn.focus()
}

function startNewGame() {
    state = debugColors ? createColorDebugGame() : createGame()
    startOverlay.hidden = true
    pauseOverlay.hidden = true
    render()
    ;(document.activeElement as HTMLElement)?.blur()
}

startBtn.addEventListener('click', startNewGame)
restartBtn.addEventListener('click', startNewGame)
pauseRestartBtn.addEventListener('click', startNewGame)
pauseBtn.addEventListener('click', () => setPause(!!pauseOverlay.hidden))
resumeBtn.addEventListener('click', () => setPause(false))
gameOverRestartBtn.addEventListener('click', startNewGame)

window.addEventListener('keydown', (e) => {
  if(!startOverlay.hidden) return
  if(e.code === 'Escape' || e.code === 'KeyP') {
    if(!e.repeat) setPause(!!pauseOverlay.hidden)
    return
  }
  if(!pauseOverlay.hidden) return
  if(e.code === 'KeyZ') {
    state = undo(state)
    render()
    return
  }
  const direction = KEY[e.code]
  if (!direction) return 
  e.preventDefault()
  state = move(state, direction)
  render()
})

//chuyển tab tự pause game
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'hidden') {
    setPause(true)
 }
})

