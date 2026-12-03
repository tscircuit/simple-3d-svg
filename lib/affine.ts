export interface Point2 {
  x: number
  y: number
}

/**
 * Invert a 3x3 matrix
 */
export function inv3(
  m: [number, number, number][],
): [number, number, number][] {
  if (
    !m?.[0] ||
    !m[1] ||
    !m[2] ||
    !m[0].every(Number.isFinite) ||
    !m[1].every(Number.isFinite) ||
    !m[2].every(Number.isFinite)
  ) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
  }
  const a = m[0][0]
  const d = m[0][1]
  const g = m[0][2]
  const b = m[1][0]
  const e = m[1][1]
  const h = m[1][2]
  const c = m[2][0]
  const f = m[2][1]
  const i = m[2][2]
  const A = e * i - f * h
  const B = -(d * i - f * g)
  const C = d * h - e * g
  const D = -(b * i - c * h)
  const E = a * i - c * g
  const F = -(a * h - b * g)
  const G = b * f - c * e
  const H = -(a * f - c * d)
  const I = a * e - b * d
  const det = a * A + d * D + g * G
  const leibnizScale =
    Math.abs(a * e * i) +
    Math.abs(a * f * h) +
    Math.abs(d * b * i) +
    Math.abs(d * c * h) +
    Math.abs(g * b * f) +
    Math.abs(g * c * e)
  if (
    !Number.isFinite(det) ||
    !Number.isFinite(leibnizScale) ||
    leibnizScale === 0 ||
    Math.abs(det) <= leibnizScale * 1e-12
  ) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
  }
  const invDet = 1 / det
  if (!Number.isFinite(invDet)) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
  }
  const r00 = A * invDet || 0
  const r01 = B * invDet || 0
  const r02 = C * invDet || 0
  const r10 = D * invDet || 0
  const r11 = E * invDet || 0
  const r12 = F * invDet || 0
  const r20 = G * invDet || 0
  const r21 = H * invDet || 0
  const r22 = I * invDet || 0
  if (![r00, r01, r02, r10, r11, r12, r20, r21, r22].every(Number.isFinite)) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
  }
  return [
    [r00, r01, r02],
    [r10, r11, r12],
    [r20, r21, r22],
  ]
}

/**
 * Multiply two 3x3 matrices
 */
export function mul3(
  a: [number, number, number][],
  b: [number, number, number][],
): [number, number, number][] {
  const r: [number, number, number][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      r[i]![j] =
        a[i]![0]! * b[0]![j]! + a[i]![1]! * b[1]![j]! + a[i]![2]! * b[2]![j]! ||
        0
    }
  }
  return r
}

/* Public helper ------------------------------------------------*/
export function affineMatrix(
  src: [Point2, Point2, Point2],
  dst: [Point2, Point2, Point2],
): string {
  if (
    !src?.[0] ||
    !src[1] ||
    !src[2] ||
    !dst?.[0] ||
    !dst[1] ||
    !dst[2] ||
    ![
      src[0].x,
      src[0].y,
      src[1].x,
      src[1].y,
      src[2].x,
      src[2].y,
      dst[0].x,
      dst[0].y,
      dst[1].x,
      dst[1].y,
      dst[2].x,
      dst[2].y,
    ].every(Number.isFinite)
  ) {
    return "matrix(0 0 0 0 0 0)"
  }
  const S: [number, number, number][] = [
    [src[0].x, src[1].x, src[2].x],
    [src[0].y, src[1].y, src[2].y],
    [1, 1, 1],
  ]
  const D: [number, number, number][] = [
    [dst[0].x, dst[1].x, dst[2].x],
    [dst[0].y, dst[1].y, dst[2].y],
    [1, 1, 1],
  ]
  const M = mul3(D, inv3(S))
  const svgCoeffs = [
    M[0]![0]! || 0,
    M[1]![0]! || 0,
    M[0]![1]! || 0,
    M[1]![1]! || 0,
    M[0]![2]! || 0,
    M[1]![2]! || 0,
  ]
  if (!svgCoeffs.every(Number.isFinite)) {
    return "matrix(0 0 0 0 0 0)"
  }
  return `matrix(${svgCoeffs[0]} ${svgCoeffs[1]} ${svgCoeffs[2]} ${svgCoeffs[3]} ${svgCoeffs[4]} ${svgCoeffs[5]})`
}
