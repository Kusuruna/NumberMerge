import { expect, test } from 'vitest'
import { slideLeft, slideGrid, spawnTile, canMove , move , undo , createGame ,type Row, type GameState } from './game'

const emptyRow = [0, 0, 0, 0]

function toRow(values: number[]): Row {
  return values.map((value, index) => (value === 0 ? null : { id: index, value }))
}

// mảng ghế -> mảng tên
function toValues(row: Row): number[] {
  return row.map((cell) => (cell ? cell.value : 0))
}

test('merge số sang trái 1', () => {
  const result = slideLeft(toRow([2, 2, 4, 0]))   // gọi hàm

  expect(toValues(result.row)).toEqual([4, 4, 0, 0])   // so mảng
  expect(result.gained).toBe(4)                                // so số
})

test('merge số sang trái 2', () => {
  const result = slideLeft(toRow( [2, 2, 2, 0]))   

  expect(toValues(result.row)).toEqual( [4, 2, 0, 0])   
  expect(result.gained).toBe(4)                             
})

test('merge số sang trái 3', () => {
  const result = slideLeft(toRow( [2, 2, 2, 2]))   

  expect(toValues(result.row)).toEqual([4, 4, 0, 0])   
  expect(result.gained).toBe(8)                               
})

test('merge số sang trái 4', () => {
  const result = slideLeft(toRow( [2, 0, 0, 2]))

  expect(toValues(result.row)).toEqual([4, 0, 0, 0]) 
  expect(result.gained).toBe(4)                             
})
test('merge số sang trái 5', () => {
  const result = slideLeft(toRow([2, 4, 0, 0]))  

  expect(toValues(result.row)).toEqual([2, 4, 0, 0])   
  expect(result.gained).toBe(0)                               
})

test('slide mảng sang trái', () => {
  const result = slideGrid([[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]].map(toRow), 'left') 
  expect(result.grid.map(toValues)).toEqual([[4, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]])   
  expect(result.gained).toBe(4)                               
})

test('slide mảng sang phải', () => {
  const result = slideGrid([[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]].map(toRow), 'right') 
  expect(result.grid.map(toValues)).toEqual([[0, 0, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 2]])   
  expect(result.gained).toBe(4)                               
})

test('slide mảng lên trên', () => {
  const result = slideGrid([[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]].map(toRow), 'up') 
  expect(result.grid.map(toValues)).toEqual([[4, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])   
  expect(result.gained).toBe(4)                               
})

test('slide mảng xuống dưới', () => {
  const result = slideGrid([[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]].map(toRow), 'down') 
  expect(result.grid.map(toValues)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [4, 0, 0, 2]])   
  expect(result.gained).toBe(4)                               
})

test('spawnTile tạo tile mới', () => {
  const emptyGrid = [[null, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]]
  const first = spawnTile(emptyGrid, () => 0.5)
  const second = spawnTile(first, () => 0.5)
  const ids = second.flat().filter((cell) => cell !== null).map((cell) => cell!.id)
  expect(ids[0]).not.toBe(ids[1])                              
})

test('spawnTile tạo tile mới', () => {
  const emptyGrid = [[null, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]]
  const first = spawnTile(emptyGrid, () => 0.5)
  const second = spawnTile(first, () => 0.5)
  const ids = second.flat().filter((cell) => cell !== null).map((cell) => cell!.id)  
   expect(ids).toHaveLength(2)                            
})


test('canMove kiểm tra xem có thể di chuyển không: còn ô trống', () => {
  const grid = [[2,4,2,4], [4,2,4,2], [2,4,2,4], [4,2,4,0]].map(toRow)
  expect(canMove(grid)).toBe(true)
})

test('canMove kiểm tra xem có thể di chuyển không: đầy, còn cặp dọc', () => {
  const grid = [[2,4,8,16], [2,8,16,32], [4,16,32,64], [8,32,64,128]].map(toRow)
  expect(canMove(grid)).toBe(true)
})

test('canMove kiểm tra xem có thể di chuyển không: đầy, hết nước đi', () => {
  const grid = [[2,4,2,4], [4,2,4,2], [2,4,2,4], [4,2,4,2]].map(toRow)
  expect(canMove(grid)).toBe(false)
})

function toState(values: number[][]): GameState {
  return { grid: values.map(toRow), score: 0, isOver: false, previous: null }
}

test('move gộp ô, cộng điểm và sinh ô mới', () => {
  const state = toState([[2, 2, 0, 0], emptyRow, emptyRow, emptyRow])
  const result = move(state, 'left', () => 0.5)

  expect(result.grid.map(toValues)).toEqual([[4, 0, 0, 0], emptyRow, [2, 0, 0, 0], emptyRow])
  expect(result.score).toBe(4)
  expect(result.previous).toEqual({ grid: state.grid, score: 0 })
})

test('move không đổi lưới thì giữ nguyên', () => {
  const state = toState([[2, 4, 0, 0], emptyRow, emptyRow, emptyRow])

  expect(move(state, 'left')).toBe(state)
})

test('move hết nước đi thì thua', () => {
  const state = toState([[0, 4, 8, 16], [8, 16, 32, 64], [16, 32, 64, 128], [32, 64, 128, 256]])

  expect(move(state, 'left', () => 0.5).isOver).toBe(true)
})

test('undo trả lại lưới và điểm', () => {
  const state = toState([[2, 2, 0, 0], emptyRow, emptyRow, emptyRow])
  const result = undo(move(state, 'left', () => 0.5))

  expect(result.grid).toEqual(state.grid)
  expect(result.score).toBe(0)
})

test('undo lần 2 không làm gì', () => {
  const state = toState([[2, 2, 0, 0], emptyRow, emptyRow, emptyRow])
  const once = undo(move(state, 'left', () => 0.5))

  expect(undo(once)).toBe(once)
})

test('ván mới', () => {
  const game = createGame()

  expect(game.grid.flat().filter((cell) => cell !== null)).toHaveLength(2)
  expect(game.score).toBe(0)
  expect(game.previous).toBeNull()
})