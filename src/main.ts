import './style.css'
import play from './screens/play.html?raw'
import pause from './screens/pause.html?raw'
import gameOver from './screens/gameOver.html?raw'
import start from './screens/start.html?raw'
import { createGame, move , createTile , type Direction, type GameState } from './game'

document.querySelector('#app')!.innerHTML = play
document.querySelector('#board-shell')!.insertAdjacentHTML('beforeend', pause + gameOver + start)

const gridEl = document.querySelector<HTMLDivElement>('#grid-container')!
const scoreEl = document.querySelector<HTMLDivElement>('#score-value')!
const startOverlay = document.querySelector<HTMLDivElement>('#overlay-start')!

const params = new URLSearchParams(window.location.search)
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
            row.map(value => createTile(value))
        ),
    }
}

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
  scoreEl.textContent = String(state.score)
}

//nút start
document.querySelector('#btn-start')!.addEventListener('click', () => {
  state = debugColors ? createColorDebugGame() : createGame()
  startOverlay.hidden = true
  render()
})

render()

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

window.addEventListener('keydown', (e) => {
  const direction = KEY[e.code]
  if (!direction || !startOverlay.hidden) return
  e.preventDefault()
  state = move(state, direction)
  render()
})
