import { expect, test } from 'vitest'
import { slideLeft, slideGrid, type Row, type Grid } from './game'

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