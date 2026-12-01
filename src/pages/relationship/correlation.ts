export function pearsonCorrelation(pairs: Array<[number, number]>) {
  const count = pairs.length
  if (count < 2) return Number.NaN
  const meanX = pairs.reduce((sum, [x]) => sum + x, 0) / count
  const meanY = pairs.reduce((sum, [, y]) => sum + y, 0) / count
  const covariance = pairs.reduce((sum, [x, y]) => sum + (x - meanX) * (y - meanY), 0)
  const varianceX = pairs.reduce((sum, [x]) => sum + (x - meanX) ** 2, 0)
  const varianceY = pairs.reduce((sum, [, y]) => sum + (y - meanY) ** 2, 0)
  return covariance / Math.sqrt(varianceX * varianceY)
}
