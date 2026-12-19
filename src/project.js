import { Vector3, Euler } from 'three'
/** @param {number[]} view */
export function projection(view) {
  const [yaw, pitch, scale, dx, dy] = view
  const angles = new Euler(pitch, yaw, 0)
  /** @param {number[]} point */
  return (point) => {
    const v = new Vector3(...point).applyEuler(angles)
    const k = (scale * 1000) / (1000 - v.z)
    return [300 + dx + v.x * k, 160 + dy + v.y * k, k]
  }
}
