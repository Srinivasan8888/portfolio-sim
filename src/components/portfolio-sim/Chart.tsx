'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { SizeResult } from '@/lib/portfolio-sim/types'
import { TOK } from '@/lib/portfolio-sim/tokens'
import Card from './Card'

interface Props {
  results: SizeResult[]
  optimalSize: number
}

const W = 760
const H = 320
const PAD = { top: 24, right: 20, bottom: 44, left: 56 }

export default function Chart({ results, optimalSize }: Props) {
  // hover: transient pointer hover. pinned: keyboard focus or tap-to-pin.
  const [hover, setHover] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  // Dismiss pinned tooltip when pointer-down lands outside the SVG.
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

    const xTicks = xs.filter((_, i) => i % 2 === 0).map((x) => ({
      x: sx(x),
      v: x,
    }))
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
  const meanPath = meanPoints
    .map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `L${p.x} ${p.y}`))
    .join(' ')

  const optimalX = scaleX(optimalSize)
  const hoverPoint = active !== null ? points[active] : null

  function togglePin(i: number) {
    setPinned((p) => (p === i ? null : i))
  }

  return (
    <Card
      title="Sensitivity Chart"
      counter="── median   ┄┄ mean"
      headingId="chart-heading"
      bodyTone="paper"
      bodyPadding="16px"
    >
      <div className="ps-chart-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Median fund return vs portfolio size. Optimum at ${optimalSize} investments. Use Tab to step through data points; press Enter to pin a value.`}
        >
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
            />
          ))}

          {/* Axes */}
          <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} stroke={TOK.ink} strokeWidth={1} />
          <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={H - PAD.bottom} stroke={TOK.ink} strokeWidth={1} />

          {/* Y tick labels */}
          {yTicks.map((t, i) => (
            <text
              key={`yl-${i}`}
              x={PAD.left - 8}
              y={t.y + 3}
              textAnchor="end"
              fontFamily="JetBrains Mono, monospace"
              fontSize={10}
              letterSpacing="0.08em"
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
              y={H - PAD.bottom + 16}
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize={10}
              letterSpacing="0.08em"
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
            fontFamily="JetBrains Mono, monospace"
            fontSize={10}
            letterSpacing="0.18em"
            fill={TOK.inkMuted}
          >
            PORTFOLIO SIZE (INVESTMENTS)
          </text>
          <text
            transform={`rotate(-90) translate(${-(H / 2)} 16)`}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize={10}
            letterSpacing="0.18em"
            fill={TOK.inkMuted}
          >
            MEDIAN FUND RETURN
          </text>

          {/* Optimal reference line */}
          <line
            x1={optimalX}
            x2={optimalX}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke={TOK.red}
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />
          <text
            x={optimalX}
            y={PAD.top - 6}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize={10}
            letterSpacing="0.18em"
            fill={TOK.red}
          >
            OPT · {optimalSize}
          </text>

          {/* Mean series */}
          <path d={meanPath} fill="none" stroke={TOK.ruleDark} strokeWidth={1} strokeDasharray="3 3" />

          {/* Median series */}
          <path d={medianPath} fill="none" stroke={TOK.red} strokeWidth={2} />

          {/* Median dots */}
          {points.map((p, i) => {
            const isActive = active === i
            return (
              <circle
                key={`d-${i}`}
                cx={p.x}
                cy={p.y}
                r={isActive ? 4 : 2.5}
                fill={TOK.red}
                stroke={TOK.ink}
                strokeWidth={isActive ? 1 : 0.5}
                pointerEvents="none"
              />
            )
          })}

          {/* Focusable hit zones — keyboard + mouse + touch */}
          {points.map((p, i) => {
            const r = p.raw
            const tooltipText = `Portfolio of ${r.portfolioSize} investments. Median return ${r.median.toFixed(2)}x, mean ${r.mean.toFixed(2)}x.`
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
                stroke={TOK.red}
                strokeWidth={1}
                strokeDasharray="2 2"
              />
              <rect
                x={Math.min(hoverPoint.x + 8, W - PAD.right - 132)}
                y={Math.max(hoverPoint.y - 36, PAD.top)}
                width={132}
                height={42}
                fill={TOK.paper}
                stroke={TOK.ink}
                strokeWidth={1}
              />
              <text
                x={Math.min(hoverPoint.x + 8, W - PAD.right - 132) + 8}
                y={Math.max(hoverPoint.y - 36, PAD.top) + 16}
                fontFamily="JetBrains Mono, monospace"
                fontSize={10}
                letterSpacing="0.12em"
                fill={TOK.ink}
                fontWeight={600}
              >
                N={hoverPoint.raw.portfolioSize}
                {pinned !== null ? '  ✓ pinned' : ''}
              </text>
              <text
                x={Math.min(hoverPoint.x + 8, W - PAD.right - 132) + 8}
                y={Math.max(hoverPoint.y - 36, PAD.top) + 30}
                fontFamily="JetBrains Mono, monospace"
                fontSize={10}
                letterSpacing="0.08em"
                fill={TOK.inkMuted}
              >
                MED {hoverPoint.raw.median.toFixed(2)}x · MEAN{' '}
                {hoverPoint.raw.mean.toFixed(2)}x
              </text>
            </g>
          )}
        </svg>

        <p className="ps-chart-help">
          Tab to step through points; Enter pins a value, Escape unpins. On touch, tap to pin.
        </p>
      </div>

      <style jsx>{`
        .ps-chart-wrap {
          width: 100%;
          aspect-ratio: 760 / 320;
          max-height: 420px;
          position: relative;
        }
        @media (max-width: 720px) {
          .ps-chart-wrap { aspect-ratio: 16 / 11; }
        }
        .ps-chart-help {
          margin-top: 10px;
          font-family: var(--mono);
          font-size: var(--fs-tiny);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--ink-muted);
          text-align: right;
        }
        :global(.ps-chart-wrap svg rect[role='button']:focus-visible) {
          outline: 2px solid var(--red);
          outline-offset: 0;
        }
      `}</style>
    </Card>
  )
}
