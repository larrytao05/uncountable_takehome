/** Compute Pearson r for finite (x, y) pairs, returning NaN when spread is zero. */
export function pearsonCorrelation(pairs: Array<[number, number]>) {
  const count = pairs.length
  if (count < 2) return Number.NaN
  const [firstX, firstY] = pairs[0]
  if (pairs.every(([x]) => x === firstX) || pairs.every(([, y]) => y === firstY)) {
    return Number.NaN
  }
  let sumX = 0
  let sumY = 0
  for (const [x, y] of pairs) {
    sumX += x
    sumY += y
  }
  const meanX = sumX / count
  const meanY = sumY / count
  let covariance = 0
  let varianceX = 0
  let varianceY = 0
  for (const [x, y] of pairs) {
    const dx = x - meanX
    const dy = y - meanY
    covariance += dx * dy
    varianceX += dx * dx
    varianceY += dy * dy
  }
  if (varianceX === 0 || varianceY === 0) return Number.NaN
  return Math.max(-1, Math.min(1, covariance / Math.sqrt(varianceX * varianceY)))
}
