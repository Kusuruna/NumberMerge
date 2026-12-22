import './style.css'
import play from './screens/play.html?raw'
import pause from './screens/pause.html?raw'
import gameOver from './screens/gameOver.html?raw'
import start from './screens/start.html?raw'

document.querySelector('#app')!.innerHTML = play
document.querySelector('#board-shell')!.insertAdjacentHTML('beforeend', pause + gameOver + start)