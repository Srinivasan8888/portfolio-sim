'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { SizeResult } from '@/lib/portfolio-sim/types'
import { TOK } from '@/lib/portfolio-sim/tokens'

interface Props {
  results: SizeResult[]
  optimalSize: number
}

const W = 780
const H = 340
const PAD = { top: 28, right: 24, bottom: 48, left: 56 }

export default function Chart({ results, optimalSize }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (pinned === null) return
    function onDown(e: PointerEvent) {
      if (!svgRef.current) return
      if (!svgRef.current.contains(e.target as Node)) setPinned(null)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [pinned])

  const active = pinned ?? hover

  const { points, meanPoints, xTicks, yTicks, scaleX, yMax } = useMemo(() => {
    const xs = results.map((r) => r.portfolioSize)
    const ys = results.map((r) => r.median)
    const means = results.map((r) => r.mean)
    const allY = [...ys, ...means]
    const yMin = 0
    const yMax = Math.max(...allY) * 1.1 || 1
    const xMin = Math.min(...xs)
    const xMax = Math.max(...xs)

    const sx = (x: number) =>
      PAD.left + ((x - xMin) / (xMax - xMin)) * (W - PAD.left - PAD.right)
    const sy = (y: number) =>
      H - PAD.bottom - ((y - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom)

    const points = results.map((r) => ({
      x: sx(r.portfolioSize),
      y: sy(r.median),
      raw: r,
    }))
    const meanPoints = results.map((r) => ({
      x: sx(r.portfolioSize),
      y: sy(r.mean),
    }))

    const xTicks = xs
      .filter((_, i) => i % 2 === 0)
      .map((x) => ({ x: sx(x), v: x }))
    const yTicks: { y: number; v: number }[] = []
    for (let i = 0; i <= 4; i++) {
      const v = yMin + ((yMax - yMin) / 4) * i
      yTicks.push({ y: sy(v), v })
    }

    return { points, meanPoints, xTicks, yTicks, scaleX: sx, yMax }
  }, [results])

  const medianPath = points
    .map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `L${p.x} ${p.y}`))
    .join(' ')
  const areaPath =
    points.length > 0
      ? medianPath +
        ` L${points[points.length - 1].x} ${H - PAD.bottom} L${points[0].x} ${H - PAD.bottom} Z`
      : ''
  const meanPath = meanPoints
    .map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `L${p.x} ${p.y}`))
    .join(' ')

  const optimalX = scaleX(optimalSize)
  const hoverPoint = active !== null ? points[active] : null

  function togglePin(i: number) {
    setPinned((p) => (p === i ? null : i))
  }

  return (
    <section aria-labelledby="chart-heading" className="ps-chart">
      <header className="ps-chart-head">
        <div>
          <h2 id="chart-heading" className="ps-chart-title">
            Expected performance across portfolio sizes
          </h2>
          <p className="ps-chart-sub">
            Median return per portfolio size under the selected strategy.
          </p>
        </div>
        <div className="ps-chart-legend">
          <span>
            <i className="dot solid" /> Median
          </span>
          <span>
            <i className="dot dashed" /> Mean
          </span>
        </div>
      </header>

      <div className="ps-chart-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Median fund return vs portfolio size. Optimum at ${optimalSize} investments. Use Tab to step through data points; press Enter to pin.`}
        >
          <defs>
            <linearGradient id="ps-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={TOK.blue} stopOpacity="0.18" />
              <stop offset="100%" stopColor={TOK.blue} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Y grid */}
          {yTicks.map((t, i) => (
            <line
              key={`y-${i}`}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={t.y}
              y2={t.y}
              stroke={TOK.rule}
              strokeWidth={1}
              strokeDasharray={i === 0 ? '0' : '0'}
            />
          ))}

          {/* Y tick labels */}
          {yTicks.map((t, i) => (
            <text
              key={`yl-${i}`}
              x={PAD.left - 10}
              y={t.y + 4}
              textAnchor="end"
              fontFamily="var(--font-mono)"
              fontSize={11}
              fill={TOK.inkMuted}
            >
              {t.v.toFixed(yMax > 5 ? 1 : 2)}x
            </text>
          ))}

          {/* X tick labels */}
          {xTicks.map((t, i) => (
            <text
              key={`xl-${i}`}
              x={t.x}
              y={H - PAD.bottom + 18}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={11}
              fill={TOK.inkMuted}
            >
              {t.v}
            </text>
          ))}

          {/* Axis labels */}
          <text
            x={(W - PAD.left - PAD.right) / 2 + PAD.left}
            y={H - 8}
            textAnchor="middle"
            fontFamily="var(--font-body)"
            fontSize={11}
            fill={TOK.inkMuted}
          >
            Portfolio size (investments)
          </text>
          <text
            transform={`rotate(-90) translate(${-(H / 2)} 14)`}
            textAnchor="middle"
            fontFamily="var(--font-body)"
            fontSize={11}
            fill={TOK.inkMuted}
          >
            Median fund return
          </text>

          {/* Area under median */}
          <path d={areaPath} fill="url(#ps-area)" />

          {/* Mean line */}
          <path
            d={meanPath}
            fill="none"
            stroke={TOK.inkMuted}
            strokeWidth={1.25}
            strokeDasharray="4 4"
          />

          {/* Median line */}
          <path d={medianPath} fill="none" stroke={TOK.blue} strokeWidth={2.5} />

          {/* Median dots */}
          {points.map((p, i) => {
            const isActive = active === i
            return (
              <circle
                key={`d-${i}`}
                cx={p.x}
                cy={p.y}
                r={isActive ? 5.5 : 3}
                fill={TOK.blue}
                stroke={isActive ? '#fff' : TOK.surface}
                strokeWidth={isActive ? 2 : 1.5}
                pointerEvents="none"
              />
            )
          })}

          {/* Optimal reference line */}
          <line
            x1={optimalX}
            x2={optimalX}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke={TOK.blueDark}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <g transform={`translate(${optimalX}, ${PAD.top - 6})`}>
            <rect
              x="-32"
              y="-16"
              width="64"
              height="16"
              rx="8"
              fill={TOK.blueDark}
            />
            <text
              x="0"
              y="-4"
              textAnchor="middle"
              fontFamily="var(--font-body)"
              fontSize={10}
              fontWeight="600"
              fill="#fff"
            >
              Optimum · {optimalSize}
            </text>
          </g>

          {/* Hit zones */}
          {points.map((p, i) => {
            const r = p.raw
            const tooltipText = `Portfolio of ${r.portfolioSize} investments. Median ${r.median.toFixed(2)}x, mean ${r.mean.toFixed(2)}x.`
            return (
              <g key={`h-${i}`}>
                <title>{tooltipText}</title>
                <rect
                  x={p.x - 18}
                  y={PAD.top}
                  width={36}
                  height={H - PAD.top - PAD.bottom}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={tooltipText}
                  aria-pressed={pinned === i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onPointerDown={(e) => {
                    if (e.pointerType !== 'mouse' || e.button === 0) {
                      e.stopPropagation()
                      togglePin(i)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      togglePin(i)
                    } else if (e.key === 'Escape') {
                      setPinned(null)
                    }
                  }}
                  style={{ cursor: 'pointer', outline: 'none' }}
                />
              </g>
            )
          })}

          {/* Tooltip */}
          {hoverPoint && (
            <g pointerEvents="none">
              <line
                x1={hoverPoint.x}
                x2={hoverPoint.x}
                y1={PAD.top}
                y2={H - PAD.bottom}
                stroke={TOK.blue}
                strokeWidth={1}
                strokeDasharray="2 3"
              />
              {(() => {
                const boxW = 152
                const boxH = 48
                const x = Math.min(
                  Math.max(hoverPoint.x + 12, PAD.left),
                  W - PAD.right - boxW,
                )
                const y = Math.max(hoverPoint.y - boxH - 6, PAD.top)
                return (
                  <g transform={`translate(${x}, ${y})`}>
                    <rect
                      x={0}
                      y={0}
                      width={boxW}
                      height={boxH}
                      rx={10}
                      fill={TOK.surface}
                      stroke={TOK.ruleStrong}
                      strokeWidth={1}
                    />
                    <text
                      x={12}
                      y={18}
                      fontFamily="var(--font-display)"
                      fontSize={11}
                      fontWeight={700}
                      fill={TOK.ink}
                    >
                      N = {hoverPoint.raw.portfolioSize}
                      {pinned !== null ? '  · pinned' : ''}
                    </text>
                    <text
                      x={12}
                      y={36}
                      fontFamily="var(--font-mono)"
                      fontSize={10.5}
                      fill={TOK.inkSoft}
                    >
                      med {hoverPoint.raw.median.toFixed(2)}x · mean{' '}
                      {hoverPoint.raw.mean.toFixed(2)}x
                    </text>
                  </g>
                )
              })()}
            </g>
          )}
        </svg>
      </div>

      <p className="ps-chart-help">
        Tab through points · Enter pins · Esc unpins · tap to pin on touch
      </p>

      <style jsx>{`
        .ps-chart-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .ps-chart-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
          color: var(--ink);
          letter-spacing: -0.01em;
        }
        .ps-chart-sub {
          font-family: var(--font-body);
          font-size: 0.88rem;
          color: var(--ink-muted);
          margin-top: 6px;
        }
        .ps-chart-legend {
          display: inline-flex;
          gap: 16px;
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: var(--ink-soft);
        }
        .ps-chart-legend span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .dot {
          width: 18px;
          height: 0;
          border-top: 2px solid var(--blue);
          display: inline-block;
        }
        .dot.dashed {
          border-top: 2px dashed var(--ink-muted);
        }
        .ps-chart-wrap {
          width: 100%;
          aspect-ratio: 780 / 340;
          max-height: 420px;
        }
        @media (max-width: 720px) {
          .ps-chart-wrap {
            aspect-ratio: 16 / 11;
          }
        }
        .ps-chart-help {
          margin-top: 14px;
          font-family: var(--font-body);
          font-size: 0.78rem;
          color: var(--ink-muted);
          text-align: right;
        }
        :global(.ps-chart svg rect[role='button']:focus-visible) {
          outline: 2px solid var(--blue);
          outline-offset: 0;
          rx: 4;
        }
      `}</style>
    </section>
  )
}
