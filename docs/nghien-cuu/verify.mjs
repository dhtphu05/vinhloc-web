// Chạy với Node và thư viện @oai/artifact-tool có sẵn trong Codex.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const use = createRequire(process.env.ARTIFACT_MODULES
  ? process.env.ARTIFACT_MODULES + '/test.js'
  : import.meta.url)
const { FileBlob, SpreadsheetFile } = await import(use.resolve('@oai/artifact-tool'))
const file = fileURLToPath(new URL('./phieu-vinh-loc.xlsx', import.meta.url))
const book = await SpreadsheetFile.importXlsx(await FileBlob.load(file))
const results = book.worksheets.getItem('Kết quả')
const notes = book.worksheets.getItem('Quan sát')
const visits = book.worksheets.getItem('Đi tuyến')
const field = book.worksheets.getItem('Khảo sát')
const read = address => results.getRange(address).values[0]
const catalog = JSON.parse(await readFile(new URL('../../data/demo/catalog.json', import.meta.url)))
const expectedPlaces = catalog.routes.flatMap(route => route.placeIds.map(id => [
  id, catalog.places.find(place => place.id === id).name, route.id
]))
assert.deepEqual(field.getRange('B8:D30').values, expectedPlaces)
book.recalculate()
assert.deepEqual(read('D8:H8'), [0, 0, 0, 0, 'n.a.'])
assert.equal(read('B5')[0], 'Chưa có dữ liệu')

function record(n, task, arm, seconds, outcome) {
  notes.getRange('B' + n + ':K' + n).values = [[
    'N' + n, 46000, 'Sáng', task, arm, 'VI', 'P01', seconds, outcome, 'Ổn định'
  ]]
}
record(8, 'Tìm hộ', 'B', 180, 'Tự làm đúng')
record(9, 'Tìm hộ', 'B', 181, 'Tự làm đúng')
record(10, 'Tìm hộ', 'B', null, 'Thiếu quan sát')
record(11, 'Tìm hộ', 'B', null, 'Bỏ cuộc')
record(12, 'Tìm hộ', 'C', 0, 'Có trợ giúp')
record(13, 'Mở bài', 'A', 120, 'Tự làm đúng')
record(14, 'Mở bài', 'A', null, 'Thiếu quan sát')
record(15, 'Mở bài', 'B', 121, 'Tự làm đúng')
record(16, 'Tìm hộ', 'A', 12, 'Tự làm đúng')
record(57, 'Tìm hộ', 'B', 14, 'Tự làm đúng')
notes.getRange('B57').values = [['N16']]
record(107, 'Tìm hộ', 'C', null, 'Tự làm đúng')
notes.getRange('M8:P8').values = [['Có','Không','Có','Có']]
notes.getRange('K11').values = [['Mất mạng']]
visits.getRange('B8:I8').values = [['D1',46000,'R05','EN','Có','Có','Có','Không']]
book.recalculate()
assert.deepEqual(read('D8:I8'), [4, 1, 4, 1, 0.25, 1])
assert.deepEqual(read('D9:H9'), [2, 1, 2, 0, 0])
assert.deepEqual(read('D10:H10'), [2, 1, 1, 1, 1])
assert.deepEqual(read('D11:H11'), [1, 0, 1, 0, 0])
assert.deepEqual(read('D17:G17'), [1, 0, 0, 0])
assert.deepEqual(read('C26:G26'), [1, 1, 1, 1, 0])
assert.equal(notes.getRange('W57').values[0][0], 'Trùng mã')
assert.equal(read('B5')[0], 'Rà lại phiếu')
notes.getRange('B57').values = [['N57']]
notes.getRange('Q8').values = [['ĐC1']]
notes.getRange('I107').values = [[0]]
book.recalculate()
assert.equal(notes.getRange('W16').values[0][0], 'Sai cặp')
assert.deepEqual(read('D8:H8'), [5, 1, 5, 2, 0.4])
assert.deepEqual(read('D9:H9'), [2, 0, 2, 1, 0.5])
assert.deepEqual(read('D17:G17'), [1, 0, 1, 1])
assert.deepEqual(read('D10:H10'), [2, 1, 1, 1, 1])
notes.getRange('B16:V16').clear({ applyTo: 'contents' })
notes.getRange('Q8').clear({ applyTo: 'contents' })
book.recalculate()
assert.equal(read('B5')[0], 'Đã nhập phiếu')
assert.deepEqual(read('D17:G17'), [1, 0, 0, 0])
console.log('Đã kiểm tra phiếu trống, ngưỡng 120/180 giây, phân nhóm, đối chứng và đi tuyến.')

