import { useEffect, useRef, useState } from 'react'
import './App.css'

const FIELD_W = 800
const FIELD_H = 500
const GOAL_HEIGHT = 140
const GOAL_TOP = (FIELD_H - GOAL_HEIGHT) / 2
const GOAL_BOTTOM = GOAL_TOP + GOAL_HEIGHT
const PLAYER_RADIUS = 18
const BALL_RADIUS = 10
const PLAYER_SPEED = 4.2
const KICK_POWER = 5.5
const WIN_SCORE = 5
const GOAL_PAUSE_MS = 1200

const START = {
  player1: { x: 150, y: FIELD_H / 2, vx: 0, vy: 0 },
  player2: { x: FIELD_W - 150, y: FIELD_H / 2, vx: 0, vy: 0 },
  ball: { x: FIELD_W / 2, y: FIELD_H / 2, vx: 0, vy: 0 },
}

function freshState() {
  return {
    player1: { ...START.player1 },
    player2: { ...START.player2 },
    ball: { ...START.ball },
  }
}

const KEYS = {
  player1: { up: 'w', down: 's', left: 'a', right: 'd' },
  player2: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function keyDirection(keysDown, keyMap) {
  let dx = 0
  let dy = 0
  if (keysDown.has(keyMap.up)) dy -= 1
  if (keysDown.has(keyMap.down)) dy += 1
  if (keysDown.has(keyMap.left)) dx -= 1
  if (keysDown.has(keyMap.right)) dx += 1
  return { dx, dy }
}

// dx/dy can come from a keyboard (-1/0/1 each) or a joystick (any value in
// [-1, 1]) — clamping the combined vector's length handles both the same way.
function movePlayer(player, dx, dy) {
  const len = Math.hypot(dx, dy)
  if (len > 1) {
    dx /= len
    dy /= len
  }

  player.vx = dx * PLAYER_SPEED
  player.vy = dy * PLAYER_SPEED
  player.x = clamp(player.x + player.vx, PLAYER_RADIUS, FIELD_W - PLAYER_RADIUS)
  player.y = clamp(player.y + player.vy, PLAYER_RADIUS, FIELD_H - PLAYER_RADIUS)
}

// Keeps Red and Blue from passing through each other — without this, one
// player can just barrel through the other while dribbling the ball.
function separatePlayers(p1, p2) {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const dist = Math.hypot(dx, dy) || 0.01
  const minDist = PLAYER_RADIUS * 2
  if (dist >= minDist) return

  const nx = dx / dist
  const ny = dy / dist
  const push = (minDist - dist) / 2
  p1.x = clamp(p1.x - nx * push, PLAYER_RADIUS, FIELD_W - PLAYER_RADIUS)
  p1.y = clamp(p1.y - ny * push, PLAYER_RADIUS, FIELD_H - PLAYER_RADIUS)
  p2.x = clamp(p2.x + nx * push, PLAYER_RADIUS, FIELD_W - PLAYER_RADIUS)
  p2.y = clamp(p2.y + ny * push, PLAYER_RADIUS, FIELD_H - PLAYER_RADIUS)
}

// Doesn't touch the ball directly — returns the contact's effect, or null if
// the player isn't touching it, so the caller can combine both players'
// contacts fairly (see applyKicks) instead of one silently overwriting the
// other whenever both are touching the ball at once.
function computeKick(player, ball) {
  const dx = ball.x - player.x
  const dy = ball.y - player.y
  const dist = Math.hypot(dx, dy) || 0.01
  const minDist = PLAYER_RADIUS + BALL_RADIUS
  if (dist >= minDist) return null

  const nx = dx / dist
  const ny = dy / dist
  const overlap = minDist - dist
  return {
    pushX: nx * overlap,
    pushY: ny * overlap,
    vx: nx * KICK_POWER + player.vx * 0.5,
    vy: ny * KICK_POWER + player.vy * 0.5,
  }
}

function applyKicks(ball, kick1, kick2) {
  if (kick1 && kick2) {
    // 50/50 ball: average both contacts instead of letting whichever kick
    // runs second win outright.
    ball.x += (kick1.pushX + kick2.pushX) / 2
    ball.y += (kick1.pushY + kick2.pushY) / 2
    ball.vx = (kick1.vx + kick2.vx) / 2
    ball.vy = (kick1.vy + kick2.vy) / 2
  } else if (kick1 || kick2) {
    const kick = kick1 || kick2
    ball.x += kick.pushX
    ball.y += kick.pushY
    ball.vx = kick.vx
    ball.vy = kick.vy
  }
}

// Returns 'player1' | 'player2' | null (which side scored)
function updateBall(ball) {
  ball.x += ball.vx
  ball.y += ball.vy
  ball.vx *= 0.985
  ball.vy *= 0.985

  if (ball.y - BALL_RADIUS < 0) {
    ball.y = BALL_RADIUS
    ball.vy *= -0.8
  } else if (ball.y + BALL_RADIUS > FIELD_H) {
    ball.y = FIELD_H - BALL_RADIUS
    ball.vy *= -0.8
  }

  const inGoalMouth = ball.y > GOAL_TOP && ball.y < GOAL_BOTTOM

  if (ball.x - BALL_RADIUS < 0) {
    if (inGoalMouth) return 'player2'
    ball.x = BALL_RADIUS
    ball.vx *= -0.8
  } else if (ball.x + BALL_RADIUS > FIELD_W) {
    if (inGoalMouth) return 'player1'
    ball.x = FIELD_W - BALL_RADIUS
    ball.vx *= -0.8
  }
  return null
}

function drawField(ctx) {
  ctx.fillStyle = '#2e8b3d'
  ctx.fillRect(0, 0, FIELD_W, FIELD_H)

  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 3
  ctx.strokeRect(4, 4, FIELD_W - 8, FIELD_H - 8)

  ctx.beginPath()
  ctx.moveTo(FIELD_W / 2, 4)
  ctx.lineTo(FIELD_W / 2, FIELD_H - 4)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(FIELD_W / 2, FIELD_H / 2, 60, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeRect(0, GOAL_TOP, 40, GOAL_HEIGHT)
  ctx.strokeRect(FIELD_W - 40, GOAL_TOP, 40, GOAL_HEIGHT)

  ctx.fillStyle = 'rgba(255,255,255,0.25)'
  ctx.fillRect(0, GOAL_TOP, 8, GOAL_HEIGHT)
  ctx.fillRect(FIELD_W - 8, GOAL_TOP, 8, GOAL_HEIGHT)
}

function drawPlayer(ctx, player, color) {
  ctx.beginPath()
  ctx.arc(player.x, player.y, PLAYER_RADIUS, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.stroke()
}

function drawBall(ctx, ball) {
  ctx.beginPath()
  ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#222'
  ctx.stroke()
}

const JOYSTICK_RADIUS = 40

// A drag pad for touch (or mouse) movement — writes into dirRef each frame so
// the game loop can read it the same way it reads keysDown, no state needed.
function Joystick({ label, color, dirRef }) {
  const baseRef = useRef(null)
  const pointerIdRef = useRef(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  function updateFromPoint(clientX, clientY) {
    const rect = baseRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > JOYSTICK_RADIUS) {
      dx = (dx / dist) * JOYSTICK_RADIUS
      dy = (dy / dist) * JOYSTICK_RADIUS
    }
    setKnob({ x: dx, y: dy })
    dirRef.current = { x: dx / JOYSTICK_RADIUS, y: dy / JOYSTICK_RADIUS }
  }

  function release() {
    pointerIdRef.current = null
    setKnob({ x: 0, y: 0 })
    dirRef.current = { x: 0, y: 0 }
  }

  return (
    <div className="joystick-wrap">
      <span className="joystick-label" style={{ color }}>
        {label}
      </span>
      <div
        ref={baseRef}
        className="joystick"
        style={{ borderColor: color }}
        onPointerDown={(e) => {
          e.preventDefault()
          pointerIdRef.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromPoint(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return
          updateFromPoint(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current !== e.pointerId) return
          release()
        }}
        onPointerCancel={(e) => {
          if (pointerIdRef.current !== e.pointerId) return
          release()
        }}
      >
        <div
          className="joystick-knob"
          style={{ background: color, transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>
    </div>
  )
}

export default function App() {
  const canvasRef = useRef(null)
  const stateRef = useRef(freshState())
  const keysDown = useRef(new Set())
  const touchDir1 = useRef({ x: 0, y: 0 })
  const touchDir2 = useRef({ x: 0, y: 0 })
  const pauseUntilRef = useRef(0)
  const [score, setScore] = useState({ player1: 0, player2: 0 })
  const [winner, setWinner] = useState(null)
  const [flash, setFlash] = useState(null)

  const scoreRef = useRef(score)
  const winnerRef = useRef(winner)
  scoreRef.current = score
  winnerRef.current = winner

  function resetPositions() {
    stateRef.current = freshState()
  }

  function handleNewMatch() {
    resetPositions()
    setScore({ player1: 0, player2: 0 })
    setWinner(null)
    setFlash(null)
    pauseUntilRef.current = 0
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }
      keysDown.current.add(e.key)
    }
    function onKeyUp(e) {
      keysDown.current.delete(e.key)
    }
    // If focus leaves the window while a key is held (clicking elsewhere,
    // switching tabs/apps), the browser never sends its keyup — without this
    // that direction would stay "pressed" forever.
    function clearKeys() {
      keysDown.current.clear()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    document.addEventListener('visibilitychange', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      document.removeEventListener('visibilitychange', clearKeys)
    }
  }, [])

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    let frameId

    function loop(now) {
      const s = stateRef.current
      const paused = winnerRef.current || now < pauseUntilRef.current

      if (!paused) {
        const key1 = keyDirection(keysDown.current, KEYS.player1)
        const key2 = keyDirection(keysDown.current, KEYS.player2)
        movePlayer(s.player1, key1.dx + touchDir1.current.x, key1.dy + touchDir1.current.y)
        movePlayer(s.player2, key2.dx + touchDir2.current.x, key2.dy + touchDir2.current.y)
        separatePlayers(s.player1, s.player2)
        applyKicks(s.ball, computeKick(s.player1, s.ball), computeKick(s.player2, s.ball))
        const scorer = updateBall(s.ball)

        if (scorer) {
          const nextScore = {
            ...scoreRef.current,
            [scorer]: scoreRef.current[scorer] + 1,
          }
          setScore(nextScore)
          setFlash(scorer === 'player1' ? 'Red scores!' : 'Blue scores!')
          resetPositions()
          if (nextScore[scorer] >= WIN_SCORE) {
            setWinner(scorer)
          } else {
            pauseUntilRef.current = now + GOAL_PAUSE_MS
            setTimeout(() => setFlash(null), GOAL_PAUSE_MS)
          }
        }
      }

      drawField(ctx)
      drawPlayer(ctx, s.player1, '#e63946')
      drawPlayer(ctx, s.player2, '#3b6fd6')
      drawBall(ctx, s.ball)

      frameId = requestAnimationFrame(loop)
    }

    frameId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frameId)
  }, [])

  return (
    <div className="app">
      <h1>⚽ Kickoff</h1>
      <div className="scoreboard">
        <span className="score red">Red {score.player1}</span>
        <span className="dash">–</span>
        <span className="score blue">{score.player2} Blue</span>
      </div>

      <div className="field-wrap">
        <canvas ref={canvasRef} width={FIELD_W} height={FIELD_H} />
        {flash && !winner && <div className="flash">{flash}</div>}
        {winner && (
          <div className="overlay">
            <p className="winner-text">
              {winner === 'player1' ? '🔴 Red' : '🔵 Blue'} wins!
            </p>
            <button className="reset" onClick={handleNewMatch}>
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="controls">
        <div>
          <strong className="red">Red:</strong> W A S D
        </div>
        <div>
          <strong className="blue">Blue:</strong> Arrow Keys
        </div>
      </div>

      <div className="joysticks">
        <Joystick label="Red" color="#e63946" dirRef={touchDir1} />
        <Joystick label="Blue" color="#3b6fd6" dirRef={touchDir2} />
      </div>
      <p className="hint">First to {WIN_SCORE} goals wins. Run into the ball to kick it!</p>
      <button className="reset" onClick={handleNewMatch}>
        New Match
      </button>
    </div>
  )
}
