import { getExperimentValue, type Experiment } from '../../data/experiments'
import { pearsonCorrelation } from './correlation'

export const CHART_WIDTH = 680
export const CHART_HEIGHT = 370
export const PLOT_BOUNDS = { left: 56, right: 650, top: 45, bottom: 295 }
export const OVERLAP_RADIUS = 10
export const HIT_RADIUS = 13
export const MIN_HIT_RADIUS_PX = 12

export type PlotPoint = {
  experiment: Experiment
  x: number
  y: number
  cx: number
  cy: number
}

/** Generate rounded axis tick values covering the numeric range of values. */
export function getTicks(values: number[]) {
  if (values.length === 0) return []
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  if (min === max) {
    const padding = Math.abs(min) * 0.05 || 1
    min -= padding
    max += padding
  }
  const roughStep = (max - min) / 4
  const magnitude = 10 ** Math.floor(Math.log10(roughStep || 1))
  const normalized = roughStep / magnitude
  const step = (normalized <= 1.5 ? 1 : normalized <= 3 ? 2 : normalized <= 7 ? 5 : 10) * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  return Array.from({ length: Math.round((end - start) / step) + 1 }, (_, index) => start + index * step)
}

/** Format an axis tick using step-aware precision without floating-point "-0" or ".0" noise. */
export function formatTick(value: number, step?: number) {
  const clean = Math.abs(value) < 1e-12 ? 0 : value
  if (Math.abs(clean - Math.round(clean)) < 1e-9) {
    return String(Math.round(clean))
  }
  const decimals = step && step > 0 ? Math.min(4, Math.max(1, -Math.floor(Math.log10(step) + 1e-9))) : 1
  return clean.toFixed(decimals)
}

/** Build scaled plot points, axis ticks, arrow-key navigation order, and Pearson r. */
export function buildPlotModel(experiments: Experiment[], xAxis: string, yAxis: string) {
  const rawPoints = experiments.map((experiment) => ({
    experiment,
    x: getExperimentValue(experiment, xAxis) ?? 0,
    y: getExperimentValue(experiment, yAxis) ?? 0,
  }))
  const xTicks = getTicks(rawPoints.map(({ x }) => x))
  const yTicks = getTicks(rawPoints.map(({ y }) => y))
  const xMin = xTicks[0] ?? 0
  const xMax = xTicks[xTicks.length - 1] ?? 1
  const yMin = yTicks[0] ?? 0
  const yMax = yTicks[yTicks.length - 1] ?? 1
  const xSpan = xMax - xMin
  const ySpan = yMax - yMin
  const xPosition = (value: number) =>
    xSpan === 0 ? (PLOT_BOUNDS.left + PLOT_BOUNDS.right) / 2 : PLOT_BOUNDS.left + ((value - xMin) / xSpan) * (PLOT_BOUNDS.right - PLOT_BOUNDS.left)
  const yPosition = (value: number) =>
    ySpan === 0 ? (PLOT_BOUNDS.top + PLOT_BOUNDS.bottom) / 2 : PLOT_BOUNDS.bottom - ((value - yMin) / ySpan) * (PLOT_BOUNDS.bottom - PLOT_BOUNDS.top)
  const points: PlotPoint[] = rawPoints.map((point) => ({ ...point, cx: xPosition(point.x), cy: yPosition(point.y) }))
  const orderedIds = [...points]
    .sort((a, b) => a.cx - b.cx || a.cy - b.cy || a.experiment.id.localeCompare(b.experiment.id))
    .map(({ experiment }) => experiment.id)
  const correlation = pearsonCorrelation(points.map(({ x, y }): [number, number] => [x, y]))

  return { points, xTicks, yTicks, xPosition, yPosition, orderedIds, correlation }
}

function rankIdsWithinRadius(
  points: PlotPoint[],
  targetX: number,
  targetY: number,
  scaleX: number,
  scaleY: number,
  maxDistance: number,
  inclusive: boolean,
) {
  return points
    .map((point) => ({
      id: point.experiment.id,
      distance: Math.hypot(point.cx * scaleX - targetX, point.cy * scaleY - targetY),
    }))
    .filter(({ distance }) => (inclusive ? distance <= maxDistance : distance < maxDistance))
    .sort((a, b) => a.distance - b.distance)
    .map(({ id }) => id)
}

/** Count plotted points visually overlapping the given coordinate in SVG space. */
export function countOverlappingPoints(points: PlotPoint[], target: PlotPoint) {
  return rankIdsWithinRadius(points, target.cx, target.cy, 1, 1, OVERLAP_RADIUS, false).length
}

/** Find point IDs within the pointer hit area (or SVG overlap radius in non-layout environments). */
export function findNearbyPointIds(
  points: PlotPoint[],
  svgElement: SVGSVGElement | null,
  clientX: number,
  clientY: number,
  fallbackPoint?: { cx: number; cy: number },
) {
  const rect = svgElement?.getBoundingClientRect()
  if (rect && rect.width > 0 && rect.height > 0 && (clientX !== 0 || clientY !== 0)) {
    const ctm = typeof svgElement?.getScreenCTM === 'function' ? svgElement.getScreenCTM() : null
    if (ctm && ctm.a > 0 && ctm.d > 0) {
      const pointerSvgX = (clientX - ctm.e) / ctm.a
      const pointerSvgY = (clientY - ctm.f) / ctm.d
      const hitRadiusSvg = Math.max(HIT_RADIUS, MIN_HIT_RADIUS_PX / Math.min(ctm.a, ctm.d))
      return rankIdsWithinRadius(points, pointerSvgX, pointerSvgY, 1, 1, hitRadiusSvg, true)
    }
    const scaleX = rect.width / CHART_WIDTH
    const scaleY = rect.height / CHART_HEIGHT
    const hitRadiusCss = Math.max(HIT_RADIUS * Math.min(scaleX, scaleY), MIN_HIT_RADIUS_PX)
    return rankIdsWithinRadius(points, clientX - rect.left, clientY - rect.top, scaleX, scaleY, hitRadiusCss, true)
  }
  if (!fallbackPoint) return []
  return rankIdsWithinRadius(points, fallbackPoint.cx, fallbackPoint.cy, 1, 1, OVERLAP_RADIUS, false)
}
