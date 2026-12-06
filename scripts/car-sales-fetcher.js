// 懂车帝销量抓取（供本地开发服务器调用）
// - 近半年汽车销量榜 TOP50：month=500（懂车帝滚动近半年），并记录点击时刻对应的半年时间窗
// - 中国汽车销量 TOP10：month=1000（近一年）按车型年度总销量取前 10
// - 价格区间销量 TOP10：近一年榜单按指导价中位数分桶，各区间取前 10
// - 全球 TOP10：懂车帝无全球数据，沿用 src/data/car/sales.json 内置数据
// 每次抓取都会在 src/data/car 下写入一个独立的 sales-YYYYMMDD-HHmmss.json，
// 并同步 latest.json 供页面在运行时读取“最新一版”。

const fs = require('fs')
const path = require('path')

const API_URL = 'https://www.dongchedi.com/motor/pc/car/rank_data'
const SOURCE_HALF_YEAR = 'https://www.dongchedi.com/sales/sale-x-500-x-x-x-x'
const SOURCE_YEAR = 'https://www.dongchedi.com/sales/sale-x-1000-x-x-x-x'

const DATA_DIR = path.resolve(__dirname, '../src/data/car')
const LATEST_PATH = path.join(DATA_DIR, 'latest.json')
const BUILTIN_SALES_PATH = path.resolve(__dirname, '../src/data/car/sales.json')

const PAGE_SIZE = 100
const YEAR_SCAN_LIMIT = 300
const HALF_YEAR_LIMIT = 50

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  Accept: 'application/json'
}

// 价格区间与页面图表 tab 文案保持一致
const PRICE_SEGMENTS = [
  { key: '10万以下', match: m => m < 10 },
  { key: '10-15万', match: m => m >= 10 && m < 15 },
  { key: '15-20万', match: m => m >= 15 && m < 20 },
  { key: '20-30万', match: m => m >= 20 && m < 30 },
  { key: '30万以上', match: m => m >= 30 }
]

function pad2 (n) {
  return n < 10 ? `0${n}` : String(n)
}

function formatDate (date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

function formatStamp (date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}-${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
}

// 以点击按钮的时刻为基准，向前推 6 个月得到“近半年”时间窗
function halfYearWindow (now) {
  const start = new Date(now.getTime())
  start.setMonth(start.getMonth() - 6)
  return { start: formatDate(start), end: formatDate(now) }
}

async function requestPage (month, offset) {
  const url = `${API_URL}?aid=1839&app_name=auto_web_pc&count=${PAGE_SIZE}&offset=${offset}&rank_data_type=11&month=${month}`
  const res = await fetch(url, { headers: HEADERS })
  if (!res.ok) throw new Error(`懂车帝接口 HTTP ${res.status}`)
  const json = await res.json()
  if (json.status !== 0 || !json.data || !Array.isArray(json.data.list)) {
    throw new Error(`懂车帝接口返回异常: ${json.message || 'unknown'}`)
  }
  return json.data.list
}

async function fetchRankList (month, limit) {
  const list = []
  while (list.length < limit) {
    const page = await requestPage(month, list.length)
    if (!page.length) break
    list.push(...page)
    if (page.length < PAGE_SIZE) break
  }
  return list.slice(0, limit)
}

// 价格区间榜使用“最近一个月”的月度数据：从当前月份开始向前回退，取第一个有数据的月份
async function fetchLatestMonthRows (now, limit = 200) {
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = `${d.getFullYear()}${pad2(d.getMonth() + 1)}`
    const rows = await fetchRankList(month, limit)
    if (rows.length) return { month, rows }
  }
  return { month: '', rows: [] }
}

// 取指导价区间中位数；区间缺失时退回最低价
function priceMid (item) {
  const min = Number(item.min_price)
  const max = Number(item.max_price)
  if (Number.isFinite(min) && min > 0 && Number.isFinite(max) && max >= min) {
    return (min + max) / 2
  }
  if (Number.isFinite(min) && min > 0) return min
  return null
}

function buildPriceSegments (yearRows) {
  const segments = {}
  PRICE_SEGMENTS.forEach(seg => {
    segments[seg.key] = []
  })

  yearRows.forEach(item => {
    const mid = priceMid(item)
    if (mid == null) return
    const seg = PRICE_SEGMENTS.find(s => s.match(mid))
    if (!seg) return
    const bucket = segments[seg.key]
    if (bucket.length >= 10) return
    bucket.push({
      rank: bucket.length + 1,
      model: item.series_name,
      sales: Number(item.count) || 0
    })
  })

  return segments
}

function buildSnapshot (yearRows, halfRows, latestMonth, now) {
  const builtin = require(BUILTIN_SALES_PATH)
  const sortedYear = [...yearRows].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0))
  const sortedHalf = [...halfRows].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0)).slice(0, HALF_YEAR_LIMIT)
  const sortedMonth = [...latestMonth.rows].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0))

  const halfYearItems = sortedHalf.map((item, index) => ({
    rank: index + 1,
    seriesName: item.series_name,
    sales: Number(item.count) || 0,
    brand: item.brand_name,
    manufacturer: item.sub_brand_name,
    priceRange: item.price,
    lastRank: item.last_rank > 0 ? item.last_rank : null,
    seriesId: item.series_id
  }))

  const chinaTop10 = sortedYear.slice(0, 10).map((item, index) => ({
    rank: index + 1,
    model: item.series_name,
    sales: Number(item.count) || 0,
    price_range: item.price,
    brand: item.brand_name
  }))

  const updatedAt = formatDate(now)
  return {
    version: 1,
    updatedAt,
    fetchedAt: now.toISOString(),
    halfYear: {
      title: '近半年汽车销量榜 TOP50',
      source: SOURCE_HALF_YEAR,
      window: halfYearWindow(now),
      updatedAt,
      items: halfYearItems
    },
    year: {
      title: '近一年汽车销量榜',
      source: SOURCE_YEAR,
      updatedAt
    },
    globalTop10: Array.isArray(builtin.global_top10) ? builtin.global_top10 : [],
    chinaTop10,
    // 价格区间榜取“最近一个月”的月度数据（无月度数据时退回近一年榜单）
    priceSegmentsMonth: sortedMonth.length ? latestMonth.month : '近一年',
    priceSegments: buildPriceSegments(sortedMonth.length ? sortedMonth : sortedYear)
  }
}

function saveSnapshot (snapshot) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const body = JSON.stringify(snapshot, null, 2) + '\n'
  const file = path.join(DATA_DIR, `sales-${formatStamp(new Date(snapshot.fetchedAt))}.json`)
  fs.writeFileSync(file, body)
  fs.writeFileSync(LATEST_PATH, body)
  return { file, latest: LATEST_PATH }
}

async function fetchAndSave (options = {}) {
  const now = options.now instanceof Date ? options.now : new Date()
  const [yearRows, halfRows, latestMonth] = await Promise.all([
    fetchRankList(1000, YEAR_SCAN_LIMIT),
    fetchRankList(500, HALF_YEAR_LIMIT),
    fetchLatestMonthRows(now)
  ])
  const snapshot = buildSnapshot(yearRows, halfRows, latestMonth, now)
  const files = saveSnapshot(snapshot)
  return { snapshot, files }
}

if (require.main === module) {
  fetchAndSave()
    .then(({ snapshot, files }) => {
      console.log(`已保存 ${snapshot.halfYear.items.length} 条近半年数据、${snapshot.chinaTop10.length} 条年度 TOP10 -> ${path.relative(process.cwd(), files.file)}`)
    })
    .catch(err => {
      console.error('抓取失败:', err.message)
      process.exit(1)
    })
}

module.exports = { fetchAndSave, latestPath: LATEST_PATH, dataDir: DATA_DIR }
