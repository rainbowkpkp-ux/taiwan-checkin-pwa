import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Rarity = 'common' | 'rare' | 'epic'

type TownPath = {
  id: string
  countyCode: string
  countyName: string
  countyNameEn: string
  townId: string
  townCode: string
  townName: string
  townNameEn: string
  path: string
}

type CountyPath = {
  id: string
  countyCode: string
  countyName: string
  countyNameEn: string
  path: string
}

type TaiwanMapData = {
  source: {
    name: string
    url: string
    upstream: string
  }
  viewBox: string
  totalTowns: number
  nationPath: string
  counties: CountyPath[]
  towns: TownPath[]
}

const sampleVisited = ['63000030', '66000060', '64000030']
const storageKey = 'taiwan-checkin.visitedTownCodes'
const defaultSelectedTownCode = '10008130'

const achievements = [
  { title: '北部啟程', detail: '解鎖第一個北部行政區', minimum: 1 },
  { title: '出差獵人', detail: '跨 3 個縣市完成打卡', minimum: 3 },
  { title: '山海巡禮', detail: '解鎖任一山區或東部行政區', minimum: 5 },
  { title: '台灣制霸起手式', detail: '完成 10 個鄉鎮市區', minimum: 10 },
]

const ingredientUnits = ['g', 'ml', '顆', '大匙', '小匙', '份']

function readVisitedTownCodes() {
  try {
    const value = localStorage.getItem(storageKey)
    if (!value) return new Set(sampleVisited)
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed)) return new Set(sampleVisited)
    return new Set(parsed.filter((item): item is string => typeof item === 'string'))
  } catch {
    return new Set(sampleVisited)
  }
}

function getTownScore(town: TownPath) {
  if (getTownRarity(town) === 'epic') return 100
  if (getTownRarity(town) === 'rare') return 65
  return 30
}

function getTownRarity(town: TownPath): Rarity {
  if (['蘭嶼鄉', '綠島鄉', '琉球鄉', '烏坵鄉'].includes(town.townName)) return 'epic'
  if (['花蓮縣', '台東縣', '南投縣', '連江縣', '金門縣', '澎湖縣'].includes(town.countyName)) return 'rare'
  return 'common'
}

function toPositiveNumber(value: string) {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('zh-TW', {
    maximumFractionDigits: value >= 10 ? 1 : 2,
  }).format(value)
}

function BakingPanCalculator() {
  const [recipeDiameter, setRecipeDiameter] = useState('6')
  const [recipeHeight, setRecipeHeight] = useState('5')
  const [targetDiameter, setTargetDiameter] = useState('8')
  const [targetHeight, setTargetHeight] = useState('5')
  const [originalAmount, setOriginalAmount] = useState('100')
  const [unit, setUnit] = useState('g')

  const recipeD = toPositiveNumber(recipeDiameter)
  const recipeH = toPositiveNumber(recipeHeight)
  const targetD = toPositiveNumber(targetDiameter)
  const targetH = toPositiveNumber(targetHeight)
  const amount = toPositiveNumber(originalAmount)
  const multiplier = recipeD && recipeH && targetD && targetH ? (targetD ** 2 * targetH) / (recipeD ** 2 * recipeH) : null
  const convertedAmount = multiplier && amount ? multiplier * amount : null

  return (
    <section className="baking-tool" aria-label="烤模配方換算工具">
      <div className="tool-heading">
        <div>
          <p className="eyebrow">Baking helper</p>
          <h2>烤模配方換算</h2>
        </div>
        <p>同單位輸入直徑與高度，系統會用直徑平方乘高度換算。</p>
      </div>

      <div className="calculator-grid">
        <div className="calculator-card">
          <h3>食譜烤模</h3>
          <label>
            <span>直徑</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={recipeDiameter}
              onChange={(event) => setRecipeDiameter(event.target.value)}
            />
          </label>
          <label>
            <span>高度</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={recipeHeight}
              onChange={(event) => setRecipeHeight(event.target.value)}
            />
          </label>
        </div>

        <div className="calculator-card">
          <h3>你的烤模</h3>
          <label>
            <span>直徑</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={targetDiameter}
              onChange={(event) => setTargetDiameter(event.target.value)}
            />
          </label>
          <label>
            <span>高度</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={targetHeight}
              onChange={(event) => setTargetHeight(event.target.value)}
            />
          </label>
        </div>

        <div className="calculator-card">
          <h3>單項材料</h3>
          <label>
            <span>原配方份量</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={originalAmount}
              onChange={(event) => setOriginalAmount(event.target.value)}
            />
          </label>
          <label>
            <span>單位</span>
            <select value={unit} onChange={(event) => setUnit(event.target.value)}>
              {ingredientUnits.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="calculator-result">
          <p>配方倍率</p>
          <strong>{multiplier ? `${formatNumber(multiplier)} 倍` : '請輸入有效數值'}</strong>
          <span>
            {convertedAmount
              ? `原本 ${formatNumber(amount ?? 0)}${unit}，改用你的烤模約 ${formatNumber(convertedAmount)}${unit}`
              : '填入原配方材料份量後，會同步換算。'}
          </span>
        </div>
      </div>

      <p className="formula-note">
        A = 你的烤模直徑² x 高度 ÷ 食譜烤模直徑² x 高度。若兩個烤模高度相同，高度會互相抵消。
      </p>
    </section>
  )
}

function App() {
  const [mapData, setMapData] = useState<TaiwanMapData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [visited, setVisited] = useState<Set<string>>(readVisitedTownCodes)
  const [selectedId, setSelectedId] = useState(defaultSelectedTownCode)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/taiwan-towns-paths.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Map data failed: ${response.status}`)
        return response.json() as Promise<TaiwanMapData>
      })
      .then((data) => {
        setMapData(data)
      })
      .catch((error: unknown) => {
        setLoadError(error instanceof Error ? error.message : '地圖資料載入失敗')
      })
  }, [])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...visited]))
  }, [visited])

  const towns = useMemo(() => mapData?.towns ?? [], [mapData])
  const selected = towns.find((town) => town.townCode === selectedId) ?? towns[0]
  const visitedTowns = towns.filter((town) => visited.has(town.townCode))
  const visitedCounties = new Set(visitedTowns.map((town) => town.countyName))
  const totalPoints = visitedTowns.reduce((sum, town) => sum + getTownScore(town), 0)
  const completion = mapData ? Math.round((visited.size / mapData.totalTowns) * 100) : 0

  const countyProgress = useMemo(() => {
    return towns.reduce<Record<string, { total: number; visited: number }>>((acc, town) => {
      acc[town.countyName] ??= { total: 0, visited: 0 }
      acc[town.countyName].total += 1
      if (visited.has(town.townCode)) acc[town.countyName].visited += 1
      return acc
    }, {})
  }, [towns, visited])

  function checkIn(townCode: string) {
    setVisited((current) => new Set(current).add(townCode))
  }

  function resetDemoProgress() {
    setVisited(new Set(sampleVisited))
  }

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Taiwan Check-in Quest</p>
          <h1>點亮台灣</h1>
        </div>
        <button className="install-button" type="button">
          安裝 PWA
        </button>
      </header>

      <section className="dashboard" aria-label="打卡總覽">
        <article className="metric">
          <span>{visitedTowns.length}</span>
          <p>已解鎖鄉鎮市區</p>
        </article>
        <article className="metric">
          <span>{completion}%</span>
          <p>全台完成率</p>
        </article>
        <article className="metric">
          <span>{visitedCounties.size}</span>
          <p>跨縣市</p>
        </article>
        <article className="metric">
          <span>{totalPoints}</span>
          <p>探索分數</p>
        </article>
      </section>

      <section className="workspace">
        <aside className="progress-panel" aria-label="縣市進度">
          <div className="panel-heading">
            <h2>縣市進度</h2>
            <span>{Object.keys(countyProgress).length || 22} 縣市</span>
          </div>
          <div className="progress-list">
            {Object.entries(countyProgress).map(([county, progress]) => {
              const percent = Math.round((progress.visited / progress.total) * 100)
              return (
                <div className="progress-row" key={county}>
                  <div>
                    <strong>{county}</strong>
                    <span>
                      {progress.visited}/{progress.total}
                    </span>
                  </div>
                  <meter min="0" max="100" value={percent}>
                    {percent}%
                  </meter>
                </div>
              )
            })}
          </div>
        </aside>

        <section className="map-panel" aria-label="台灣鄉鎮市區地圖">
          <div className="map-header">
            <div>
              <h2>真實 368 鄉鎮市區</h2>
              <p>使用內政部鄉鎮市區界線衍生的 TopoJSON，已轉成前端 SVG path。</p>
            </div>
            <span className="legend">已打卡 / 未解鎖 / 目前選取</span>
          </div>

          <div className="map-wrap">
            {loadError && <p className="map-state">{loadError}</p>}
            {!mapData && !loadError && <p className="map-state">地圖資料載入中...</p>}
            {mapData && (
              <svg className="taiwan-map" viewBox={mapData.viewBox} role="img" aria-label="台灣鄉鎮市區打卡地圖">
                <path className="island-base" d={mapData.nationPath} />
                {mapData.towns.map((town) => {
                  const isVisited = visited.has(town.townCode)
                  const isSelected = selected?.townCode === town.townCode
                  return (
                    <path
                      key={town.townCode}
                      className={[
                        'district',
                        isVisited ? 'visited' : 'locked',
                        isSelected ? 'selected' : '',
                        getTownRarity(town),
                      ].join(' ')}
                      d={town.path}
                      onClick={() => setSelectedId(town.townCode)}
                      tabIndex={0}
                      role="button"
                      aria-label={`${town.countyName}${town.townName}${isVisited ? '已打卡' : '未打卡'}`}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') setSelectedId(town.townCode)
                      }}
                    />
                  )
                })}
                {mapData.counties.map((county) => (
                  <path className="county-boundary" d={county.path} key={county.countyCode} />
                ))}
              </svg>
            )}
          </div>
        </section>

        <aside className="checkin-panel" aria-label="打卡操作">
          {selected ? (
            <div className="district-card">
              <p className={`rarity ${getTownRarity(selected)}`}>{getTownRarity(selected)}</p>
              <h2>
                {selected.countyName}
                {selected.townName}
              </h2>
              <p className="district-note">
                {visited.has(selected.townCode)
                  ? '已收集。之後可接照片、備註與旅程時間軸。'
                  : '尚未解鎖。MVP 會用 GPS 判定目前所在行政區。'}
              </p>
              <div className="reward">
                <span>+{getTownScore(selected)}</span>
                <p>探索分數</p>
              </div>
              <button
                className="primary-action"
                type="button"
                disabled={visited.has(selected.townCode)}
                onClick={() => checkIn(selected.townCode)}
              >
                {visited.has(selected.townCode) ? '已完成打卡' : '現在打卡'}
              </button>
              <button className="secondary-action" type="button">
                手動補登
              </button>
            </div>
          ) : (
            <p className="district-note">請先選擇地圖上的行政區。</p>
          )}

          <div className="badges">
            <div className="badges-heading">
              <h2>徽章</h2>
              <button className="text-action" type="button" onClick={resetDemoProgress}>
                重置 demo
              </button>
            </div>
            {achievements.map((achievement) => {
              const unlocked = visitedTowns.length >= achievement.minimum
              return (
                <div className={unlocked ? 'badge unlocked' : 'badge'} key={achievement.title}>
                  <strong>{achievement.title}</strong>
                  <span>{achievement.detail}</span>
                </div>
              )
            })}
          </div>
        </aside>
      </section>

      <BakingPanCalculator />
    </main>
  )
}

export default App
