import { useState } from 'react'
import './App.css'

const SKIN = '#f0c49a'

const VIBES = [
  { key: 'glam', label: 'Glam Night', emoji: '✨' },
  { key: 'sporty', label: 'Sporty Chic', emoji: '🏅' },
  { key: 'boho', label: 'Boho Breeze', emoji: '🌾' },
  { key: 'edgy', label: 'Edgy Street', emoji: '⚡' },
  { key: 'cozy', label: 'Cozy Cabin', emoji: '🧸' },
  { key: 'beachy', label: 'Beach Day', emoji: '🏖️' },
]

const PALETTE_BY_VIBE = {
  glam: 'bold',
  edgy: 'bold',
  sporty: 'cool',
  beachy: 'cool',
  boho: 'warm',
  cozy: 'warm',
}

const CATEGORIES = [
  { key: 'hair', label: 'Hair', icon: '💇' },
  { key: 'top', label: 'Top', icon: '👚' },
  { key: 'bottom', label: 'Bottom', icon: '👖' },
  { key: 'shoes', label: 'Shoes', icon: '👟' },
  { key: 'accessory', label: 'Accessory', icon: '✨' },
]

const ITEMS = {
  hair: [
    { id: 'hair-glam', name: 'Sunset Waves', color: '#ff6f61', vibe: 'glam' },
    { id: 'hair-sporty', name: 'Ice Blue Pixie', color: '#9fd8e8', vibe: 'sporty' },
    { id: 'hair-boho', name: 'Golden Braid', color: '#e8c15a', vibe: 'boho' },
    { id: 'hair-edgy', name: 'Raven Bob', color: '#232323', vibe: 'edgy' },
    { id: 'hair-cozy', name: 'Ash Brown Waves', color: '#8a6d5b', vibe: 'cozy' },
    { id: 'hair-beachy', name: 'Cotton Candy', color: '#f7a8d8', vibe: 'beachy' },
  ],
  top: [
    { id: 'top-glam', name: 'Sequin Halter', color: '#d4af37', vibe: 'glam' },
    { id: 'top-sporty', name: 'Graphic Tee', color: '#4fb0c6', vibe: 'sporty' },
    { id: 'top-boho', name: 'Fringe Kimono', color: '#c96a3d', vibe: 'boho' },
    { id: 'top-edgy', name: 'Leather Jacket', color: '#1a1a1a', vibe: 'edgy' },
    { id: 'top-cozy', name: 'Chunky Sweater', color: '#6b4f3b', vibe: 'cozy' },
    { id: 'top-beachy', name: 'Linen Sun Top', color: '#f9e3b0', vibe: 'beachy' },
  ],
  bottom: [
    { id: 'bottom-glam', name: 'Sequin Mini Skirt', color: '#d4af37', vibe: 'glam' },
    { id: 'bottom-sporty', name: 'Track Shorts', color: '#274a78', vibe: 'sporty' },
    { id: 'bottom-boho', name: 'Palazzo Pants', color: '#b5652f', vibe: 'boho' },
    { id: 'bottom-edgy', name: 'Ripped Denim', color: '#2b2b33', vibe: 'edgy' },
    { id: 'bottom-cozy', name: 'Fleece Joggers', color: '#7a7268', vibe: 'cozy' },
    { id: 'bottom-beachy', name: 'Board Shorts', color: '#2fb6a8', vibe: 'beachy' },
  ],
  shoes: [
    { id: 'shoes-glam', name: 'Strappy Heels', color: '#d4af37', vibe: 'glam' },
    { id: 'shoes-sporty', name: 'Running Sneakers', color: '#39d98a', vibe: 'sporty' },
    { id: 'shoes-boho', name: 'Suede Ankle Boots', color: '#a9744f', vibe: 'boho' },
    { id: 'shoes-edgy', name: 'Combat Boots', color: '#1a1a1a', vibe: 'edgy' },
    { id: 'shoes-cozy', name: 'Fuzzy Slippers', color: '#e7c9a9', vibe: 'cozy' },
    { id: 'shoes-beachy', name: 'Flip Flops', color: '#ff8a65', vibe: 'beachy' },
  ],
  accessory: [
    { id: 'acc-glam', name: 'Diamond Earrings', emoji: '💎', vibe: 'glam' },
    { id: 'acc-sporty', name: 'Sport Cap', emoji: '🧢', vibe: 'sporty' },
    { id: 'acc-boho', name: 'Beaded Necklace', emoji: '📿', vibe: 'boho' },
    { id: 'acc-edgy', name: 'Spike Choker', emoji: '⛓️', vibe: 'edgy' },
    { id: 'acc-cozy', name: 'Cozy Scarf', emoji: '🧣', vibe: 'cozy' },
    { id: 'acc-beachy', name: 'Sun Hat', emoji: '👒', vibe: 'beachy' },
  ],
}

const BOTS = [
  { id: 'tara', name: 'Trendy Tara', emoji: '💁‍♀️', style: 'trend' },
  { id: 'cleo', name: 'Classy Cleo', emoji: '🎀', style: 'harmony' },
  { id: 'wendy', name: 'Wild Wendy', emoji: '🤪', style: 'chaos' },
]

const ROUND_COUNT = 3

const ROUND_FLAVOR = {
  player: [
    'You absolutely owned the runway!',
    "The judges are obsessed with your look!",
    "Certified showstopper — that's a win!",
  ],
  tara: ["Tara nailed the theme perfectly.", 'Tara out-trended everyone this round.'],
  cleo: ["Cleo's color coordination stole the show.", 'Cleo served effortless elegance.'],
  wendy: ["Wendy's chaos somehow worked!", 'Nobody expected that from Wendy, but here we are.'],
}

const GAME_FLAVOR = {
  player: ['You are the Style Showdown champion! 👑', 'A flawless season on the runway — you win it all!'],
  tara: ['Trendy Tara takes the crown this season.', 'Tara rode the trends all the way to victory.'],
  cleo: ['Classy Cleo wins with pure elegance.', "Cleo's coordinated looks clinched the title."],
  wendy: ['Wild Wendy somehow wins it all!', "Chaos reigns — Wendy is your champion."],
}

function shuffled(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function getItem(category, id) {
  return ITEMS[category].find((item) => item.id === id)
}

function randomOutfit() {
  const outfit = {}
  for (const cat of CATEGORIES) {
    outfit[cat.key] = pick(ITEMS[cat.key]).id
  }
  return outfit
}

function generateBotOutfit(bot, theme) {
  const outfit = {}
  const targetPalette = bot.style === 'harmony' ? pick(['bold', 'cool', 'warm']) : null

  for (const cat of CATEGORIES) {
    const items = ITEMS[cat.key]
    let choice

    if (bot.style === 'trend') {
      const onTheme = items.filter((i) => i.vibe === theme)
      choice = Math.random() < 0.75 && onTheme.length ? pick(onTheme) : pick(items)
    } else if (bot.style === 'harmony') {
      const matching = items.filter((i) => PALETTE_BY_VIBE[i.vibe] === targetPalette)
      choice = Math.random() < 0.8 && matching.length ? pick(matching) : pick(items)
    } else {
      const onTheme = items.filter((i) => i.vibe === theme)
      choice = Math.random() < 0.15 && onTheme.length ? pick(onTheme) : pick(items)
    }
    outfit[cat.key] = choice.id
  }
  return outfit
}

function resolveOutfit(outfit) {
  const resolved = {}
  for (const cat of CATEGORIES) {
    resolved[cat.key] = getItem(cat.key, outfit[cat.key])
  }
  return resolved
}

function scoreOutfit(outfit, theme) {
  const resolved = resolveOutfit(outfit)
  const items = Object.values(resolved)
  const base = items.length * 10
  const matchedCount = items.filter((i) => i.vibe === theme).length
  const themeBonus = matchedCount * 15

  const paletteCounts = {}
  for (const item of items) {
    const p = PALETTE_BY_VIBE[item.vibe]
    paletteCounts[p] = (paletteCounts[p] || 0) + 1
  }
  const maxFreq = Math.max(...Object.values(paletteCounts))
  const harmony = maxFreq >= 5 ? 25 : maxFreq === 4 ? 18 : maxFreq === 3 ? 10 : 0

  const flair = Math.floor(Math.random() * 7)
  const total = base + themeBonus + harmony + flair

  return { base, themeBonus, harmony, flair, total, matchedCount, maxFreq }
}

function initGame() {
  return {
    gameThemes: shuffled(VIBES.map((v) => v.key)).slice(0, ROUND_COUNT),
    round: 1,
    phase: 'picking',
    playerOutfit: randomOutfit(),
    activeCategory: 'hair',
    roundData: null,
    roundWins: { player: 0, tara: 0, cleo: 0, wendy: 0 },
    scoreSums: { player: 0, tara: 0, cleo: 0, wendy: 0 },
  }
}

function AvatarDoll({ outfit, size = 140 }) {
  const { hair, top, bottom, shoes, accessory } = outfit

  return (
    <svg viewBox="0 0 140 260" width={size} height={(size * 260) / 140}>
      <ellipse cx="70" cy="230" rx="34" ry="8" fill="rgba(0,0,0,0.12)" />

      {/* legs */}
      <rect x="52" y="165" width="14" height="55" rx="6" fill={SKIN} />
      <rect x="74" y="165" width="14" height="55" rx="6" fill={SKIN} />

      {/* shoes */}
      <rect x="46" y="212" width="22" height="15" rx="7" fill={shoes.color} stroke="rgba(0,0,0,0.25)" />
      <rect x="72" y="212" width="22" height="15" rx="7" fill={shoes.color} stroke="rgba(0,0,0,0.25)" />

      {/* bottom garment */}
      <rect x="46" y="138" width="48" height="46" rx="10" fill={bottom.color} stroke="rgba(0,0,0,0.15)" />

      {/* arms */}
      <ellipse cx="34" cy="118" rx="9" ry="24" fill={top.color} />
      <ellipse cx="106" cy="118" rx="9" ry="24" fill={top.color} />
      <circle cx="34" cy="142" r="7" fill={SKIN} />
      <circle cx="106" cy="142" r="7" fill={SKIN} />

      {/* torso */}
      <rect x="40" y="92" width="60" height="58" rx="18" fill={top.color} stroke="rgba(0,0,0,0.15)" />

      {/* neck */}
      <rect x="62" y="82" width="16" height="16" fill={SKIN} />

      {/* hair back */}
      <ellipse cx="70" cy="52" rx="35" ry="33" fill={hair.color} />

      {/* head */}
      <circle cx="70" cy="56" r="29" fill={SKIN} stroke="rgba(0,0,0,0.1)" />

      {/* hair bangs */}
      <path d="M39,48 Q70,14 101,48 L101,36 Q70,8 39,36 Z" fill={hair.color} />

      {/* face */}
      <circle cx="60" cy="56" r="3" fill="#2b2b2b" />
      <circle cx="80" cy="56" r="3" fill="#2b2b2b" />
      <path d="M59,67 Q70,75 81,67" stroke="#b5654a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="52" cy="63" r="4" fill="rgba(255,120,120,0.25)" />
      <circle cx="88" cy="63" r="4" fill="rgba(255,120,120,0.25)" />

      {/* accessory badge */}
      <circle cx="98" cy="30" r="15" fill="white" opacity="0.9" stroke="rgba(0,0,0,0.1)" />
      <text x="98" y="36" fontSize="18" textAnchor="middle">
        {accessory.emoji}
      </text>
    </svg>
  )
}

export default function App() {
  const [game, setGame] = useState(initGame)
  const {
    gameThemes,
    round,
    phase,
    playerOutfit,
    activeCategory,
    roundData,
    roundWins,
    scoreSums,
  } = game

  const theme = gameThemes[round - 1]
  const themeInfo = VIBES.find((v) => v.key === theme)
  const resolvedPlayerOutfit = resolveOutfit(playerOutfit)

  const liveItems = Object.values(resolvedPlayerOutfit)
  const liveMatchCount = liveItems.filter((i) => i.vibe === theme).length
  const livePaletteCounts = {}
  for (const item of liveItems) {
    const p = PALETTE_BY_VIBE[item.vibe]
    livePaletteCounts[p] = (livePaletteCounts[p] || 0) + 1
  }
  const liveMaxPalette = Math.max(...Object.values(livePaletteCounts))

  function selectItem(category, id) {
    setGame((g) => ({ ...g, playerOutfit: { ...g.playerOutfit, [category]: id } }))
  }

  function randomizeLook() {
    setGame((g) => ({ ...g, playerOutfit: randomOutfit() }))
  }

  function submitLook() {
    const contestants = [
      { id: 'player', name: 'You', emoji: '🙋', outfit: playerOutfit },
      ...BOTS.map((b) => ({ id: b.id, name: b.name, emoji: b.emoji, outfit: generateBotOutfit(b, theme) })),
    ]
    const scored = contestants
      .map((c) => ({ ...c, score: scoreOutfit(c.outfit, theme) }))
      .sort((a, b) => b.score.total - a.score.total)

    const winner = scored[0]

    setGame((g) => ({
      ...g,
      phase: 'result',
      roundData: { theme, scored, winnerId: winner.id },
      roundWins: { ...g.roundWins, [winner.id]: g.roundWins[winner.id] + 1 },
      scoreSums: scored.reduce(
        (sums, c) => ({ ...sums, [c.id]: sums[c.id] + c.score.total }),
        g.scoreSums,
      ),
    }))
  }

  function nextRound() {
    setGame((g) => {
      if (g.round >= ROUND_COUNT) {
        return { ...g, phase: 'gameOver' }
      }
      return {
        ...g,
        round: g.round + 1,
        phase: 'picking',
        playerOutfit: randomOutfit(),
        activeCategory: 'hair',
        roundData: null,
      }
    })
  }

  function newGame() {
    setGame(initGame())
  }

  const winnerFlavor = roundData ? pick(ROUND_FLAVOR[roundData.winnerId]) : null

  let gameWinnerId = null
  if (phase === 'gameOver') {
    const maxWins = Math.max(...Object.values(roundWins))
    const tied = Object.keys(roundWins).filter((id) => roundWins[id] === maxWins)
    gameWinnerId =
      tied.length === 1 ? tied[0] : tied.reduce((a, b) => (scoreSums[b] > scoreSums[a] ? b : a))
  }
  const nameById = { player: 'You', ...Object.fromEntries(BOTS.map((b) => [b.id, b.name])) }

  return (
    <div className="app">
      <h1>👗 Style Showdown</h1>
      <div className="round-banner">
        Round {round} / {ROUND_COUNT} · Theme: {themeInfo.emoji} {themeInfo.label}
      </div>

      {phase === 'picking' && (
        <div className="stage">
          <div className="avatar-panel">
            <AvatarDoll outfit={resolvedPlayerOutfit} size={150} />
            <p className="doll-name">You</p>
            <p className="live-hint">
              ✨ {liveMatchCount}/5 match {themeInfo.label}
              {liveMaxPalette >= 3 && ' · 🎨 Coordinated look!'}
            </p>
          </div>

          <div className="picker-panel">
            <div className="category-tabs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  className={`tab${activeCategory === cat.key ? ' active' : ''}`}
                  onClick={() => setGame((g) => ({ ...g, activeCategory: cat.key }))}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>

            <div className="swatch-grid">
              {ITEMS[activeCategory].map((item) => {
                const selected = playerOutfit[activeCategory] === item.id
                const onTheme = item.vibe === theme
                return (
                  <button
                    key={item.id}
                    className={`swatch${selected ? ' selected' : ''}`}
                    onClick={() => selectItem(activeCategory, item.id)}
                  >
                    {onTheme && <span className="theme-badge">✨</span>}
                    {item.emoji ? (
                      <span className="swatch-emoji">{item.emoji}</span>
                    ) : (
                      <span className="swatch-color" style={{ background: item.color }} />
                    )}
                    <span className="swatch-name">{item.name}</span>
                  </button>
                )
              })}
            </div>

            <div className="picker-actions">
              <button className="secondary" onClick={randomizeLook}>
                🎲 Randomize
              </button>
              <button className="primary" onClick={submitLook}>
                Strike a Pose 💃
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'result' && roundData && (
        <div className="results">
          <div className="contestants-row">
            {roundData.scored.map((c, i) => (
              <div key={c.id} className={`contestant-card${c.id === roundData.winnerId ? ' winner' : ''}`}>
                <AvatarDoll outfit={resolveOutfit(c.outfit)} size={100} />
                <p className="name">
                  {c.emoji} {c.name}
                  {c.id === roundData.winnerId && ' 👑'}
                </p>
                <div className="score-breakdown">
                  <span>Base {c.score.base}</span>
                  <span>Theme +{c.score.themeBonus}</span>
                  <span>Coord +{c.score.harmony}</span>
                  <span>Flair +{c.score.flair}</span>
                  <strong>Total {c.score.total}</strong>
                </div>
                <span className="rank">#{i + 1}</span>
              </div>
            ))}
          </div>

          <p className="judge-line">{winnerFlavor}</p>
          <div className="wins-tally">
            Round wins — You {roundWins.player} · Tara {roundWins.tara} · Cleo {roundWins.cleo} · Wendy{' '}
            {roundWins.wendy}
          </div>
          <button className="primary" onClick={nextRound}>
            {round < ROUND_COUNT ? 'Next Round →' : 'See Final Results 🏆'}
          </button>
        </div>
      )}

      {phase === 'gameOver' && (
        <div className="game-over">
          <p className="winner-text">{pick(GAME_FLAVOR[gameWinnerId])}</p>
          <div className="final-tally">
            {Object.keys(roundWins)
              .sort((a, b) => roundWins[b] - roundWins[a] || scoreSums[b] - scoreSums[a])
              .map((id) => (
                <div key={id} className="final-row">
                  <span>{nameById[id]}</span>
                  <span>
                    {roundWins[id]} round{roundWins[id] === 1 ? '' : 's'} · {scoreSums[id]} pts
                  </span>
                </div>
              ))}
          </div>
          <button className="primary" onClick={newGame}>
            Play Again
          </button>
        </div>
      )}

      <p className="hint">
        Pick an outfit that fits the theme and keeps its colors coordinated — beat 3 rival bots over{' '}
        {ROUND_COUNT} rounds!
      </p>
    </div>
  )
}
