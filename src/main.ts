import './style.css'
import play from './screens/play.html?raw'
import pause from './screens/pause.html?raw'
import gameOver from './screens/gameOver.html?raw'
import start from './screens/start.html?raw'
import { createGame, move, undo, createTile, type Cell, type Direction, type GameState, GRID_SIZE } from './game'

document.querySelector('#app')!.innerHTML = play
document.querySelector('#board-shell')!.insertAdjacentHTML('beforeend', pause + gameOver + start)


// DOM
const gridEl = document.querySelector<HTMLDivElement>('#grid-container')!
gridEl.style.gridTemplate = `repeat(${GRID_SIZE}, minmax(0, 1fr)) / repeat(${GRID_SIZE}, minmax(0, 1fr))`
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
const scoreDeltaEl = document.querySelector<HTMLSpanElement>('#score-delta-anchor')!
const soundBtn = document.querySelector<HTMLButtonElement>('#btn-sound')!
const soundIcon = document.querySelector<HTMLSpanElement>('#icon-sound')!
const timeEl = document.querySelector<HTMLParagraphElement>('#time-value')!
const finalTimeEl = document.querySelector<HTMLElement>('#final-time')!

//Constant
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

const SWIPE_MIN = 30
const BEST_KEY = 'number-merge-best'
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')


//debug
const debugColors = import.meta.env.DEV && new URLSearchParams(window.location.search).get('debug') === 'colors'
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

function newState(): GameState {
  return debugColors ? createColorDebugGame() : createGame()
}


// trạng thái
let state = newState()
let best = loadBestScore()
let muted = false
let lastScore = 0
let lastTiles = new Map<number, { index: number; value: number }>() //id ô  -> vi tri ô cuối cùng
let swipeStart: { x: number; y:number} | null = null
let seconds = 0


// Kỷ lục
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


// Sounds
const sounds = {
  move: new Audio(`${import.meta.env.BASE_URL}sounds/move.mp3`),
  merge: new Audio(`${import.meta.env.BASE_URL}sounds/merge.mp3`),
  over: new Audio(`${import.meta.env.BASE_URL}sounds/over.mp3`),
}

const music = new Audio(`${import.meta.env.BASE_URL}sounds/theme.mp3`)
music.loop = true
music.volume = 0.2

function syncMusic() {
  if (!muted && isPlaying()) music.play().catch(() => {})
  else music.pause()
}

function playSound(name: keyof typeof sounds){
  if(muted) return
  const sound = sounds[name]
  sound.currentTime = 0 // phát lại từ đầu khi đi nhanh
  sound.play().catch(() => {}) // bị chặn hoặc thiếu file: game vẫn chạy
}

//time

function isPlaying(): boolean{
  return !document.hidden && startOverlay.hidden && pauseOverlay.hidden && !state.isOver
}


// vẽ 
function animateTile(cells: Cell[]) {
  const slots = [...gridEl.children] as HTMLElement[]
  const nextTiles = new Map<number, { index: number; value: number }>()

  cells.forEach((cell, i) => {
    if (!cell) return
    nextTiles.set(cell.id, { index: i, value: cell.value })
    if (reduceMotion.matches) return

    const el = slots[i].firstElementChild!
    const old = lastTiles.get(cell.id)

    // Ô mới: phóng to
    if (!old) {
      el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 150, easing: 'ease-out' })
      return
    }

    // Đổi vị trí: trượt
    if (old.index !== i) {
      const dx = slots[old.index].offsetLeft - slots[i].offsetLeft
      const dy = slots[old.index].offsetTop - slots[i].offsetTop
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 100, easing: 'ease-out' })
    }

    // Giá trị tăng: vừa gộp, nảy sau khi trượt xong
    if (cell.value > old.value) {
      el.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
        { delay: 100, duration: 150, easing: 'ease-out' },
      )
    }
  })

  lastTiles = nextTiles
}

function showScoreDelta() {
  const delta = state.score - lastScore
  lastScore = state.score
  if (delta <= 0 || reduceMotion.matches) return

  const el = document.createElement('span')
  el.className = 'absolute right-0 bottom-0 font-mono text-title-lg text-dark-primary whitespace-nowrap pointer-events-none'
  el.ariaHidden = 'true'
  el.textContent = `+${delta}`
  scoreDeltaEl.replaceChildren(el)
  el.animate(
    [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-24px)', opacity: 0 }],
    { duration: 600, easing: 'ease-out' },
  ).onfinish = () => el.remove()
}

function renderTime(){
  const mitutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const second = String(seconds % 60).padStart(2, '0')
  const text = `${mitutes}:${second}`
  timeEl.textContent = text
  finalTimeEl.textContent = text
}

function render() {
  const cells = state.grid.flat()
  gridEl.replaceChildren(
    ...cells.map((cell) => {
      const slot = document.createElement('div')
      slot.className = 'grid rounded-md bg-tile-empty'
      if (cell) {
        const el = document.createElement('div')
        el.className = `rounded-md flex items-center justify-center tile ${TILE_CLASS[cell.value] ?? TILE_CLASS[2048]}${cell.value >= 4096 ? ' tile-legendary' : ''} font-headline text-headline-md lg:text-headline-lg tabular-nums cursor-default select-none`
        el.dataset.value = String(cell.value)
        el.textContent = String(cell.value)
        slot.append(el)
      }
      return slot
    }),
  )
  
  undoBtn.disabled = state.previous === null || !pauseOverlay.hidden
  scoreEl.textContent = String(state.score) 
  showScoreDelta()
  updateBestScore()
  bestScoreEl.textContent = String(best)
  finalScoreEl.textContent = String(state.score)
  gameOverOverlay.hidden = !state.isOver
  animateTile(cells)
  syncMusic()
}



//function
function startNewGame() {
    state = debugColors ? createColorDebugGame() : createGame()
    startOverlay.hidden = true
    pauseOverlay.hidden = true
    seconds = 0
    renderTime()
    render()
    ;(document.activeElement as HTMLElement)?.blur()
}

function setPause(paused: boolean) {
  if(!startOverlay.hidden || state.isOver) return
  pauseOverlay.hidden = !paused
  render()
  if(paused) resumeBtn.focus()
}

function step(direction: Direction){
  const next = move(state, direction)
  if (next === state) return
  playSound(next.isOver ? 'over' : next.score > state.score ? 'merge' : 'move')
  state = next
  render()
}

function undoMove() {
  state = undo(state)
  render()
}

(setInterval(() => {
  if(!isPlaying()) return
  seconds ++
  renderTime()
}, 1000))

// nút bấm
startBtn.addEventListener('click', startNewGame)
restartBtn.addEventListener('click', startNewGame)
pauseRestartBtn.addEventListener('click', startNewGame)
pauseBtn.addEventListener('click', () => setPause(!!pauseOverlay.hidden))
resumeBtn.addEventListener('click', () => setPause(false))
gameOverRestartBtn.addEventListener('click', startNewGame)
undoBtn.addEventListener('click', undoMove)
soundBtn.addEventListener('click', () => {
  muted = !muted
  soundIcon.textContent = muted ? 'volume_off' : 'volume_up'
  soundBtn.ariaLabel = muted ? 'Bật âm thanh' : 'Tắt âm thanh'
  syncMusic()
})


// keyboard
window.addEventListener('keydown', (e) => {
  if(!startOverlay.hidden) return
  if(e.code === 'Escape' || e.code === 'KeyP') {
    if(!e.repeat) setPause(!!pauseOverlay.hidden)
    return
  }
  if(!pauseOverlay.hidden) return
  if(e.code === 'KeyZ') {
    undoMove()
    return
  }
  const direction = KEY[e.code]
  if (!direction) return 
  e.preventDefault()
  step(direction)
})


//thao tác vuốt mobile
gridEl.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return // bỏ qua ngón thứ hai
  swipeStart = { x: e.clientX, y: e.clientY }
  gridEl.setPointerCapture(e.pointerId)
})

gridEl.addEventListener('pointerup', (e) => {
  if (!e.isPrimary || !swipeStart) return
  const dx = e.clientX - swipeStart.x
  const dy = e.clientY - swipeStart.y
  swipeStart = null
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return
  if (Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 'right' : 'left')
  else step(dy > 0 ? 'down' : 'up')
})

gridEl.addEventListener('pointercancel', () => {
  swipeStart = null
})


//chuyển tab tự pause game
document.addEventListener('visibilitychange', () => {
  if(document.hidden) setPause(true)
 syncMusic()
})

render()
renderTime()