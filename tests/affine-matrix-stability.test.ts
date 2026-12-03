import { expect, test } from "bun:test"
import { type Point2, affineMatrix, inv3, mul3 } from "../lib/affine"

test("inv3 and affineMatrix handle collinear, overflowing, and non-finite inputs without NaN or blowup", () => {
  // 1. Collinear points with IEEE-754 rounding residual (y = 2x + 0.1)
  // are singular and must not explode to ~1e17 transforms.
  const collinearSrc: [Point2, Point2, Point2] = [
    { x: 0.1, y: 0.3 },
    { x: 0.2, y: 0.5 },
    { x: 0.3, y: 0.7 },
  ]
  const rightTriDst: [Point2, Point2, Point2] = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 0, y: 80 },
  ]
  expect(
    inv3([
      [0.1, 0.2, 0.3],
      [0.3, 0.5, 0.7],
      [1, 1, 1],
    ]),
  ).toEqual([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ])
  expect(
    inv3([
      [0, 0, 1],
      [0.1, 0.2, 0.3],
      [0.2, 0.4, 0.6],
    ]),
  ).toEqual([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ])
  expect(affineMatrix(collinearSrc, rightTriDst)).toBe("matrix(0 0 0 0 0 0)")

  // 2. Large finite coordinates whose determinant overflows IEEE-754 range
  // must return a clean zero matrix instead of Infinity * 0 = NaN.
  const hugeInverted = inv3([
    [0, 1e160, 0],
    [0, 0, 1e160],
    [1, 1, 1],
  ])
  expect(hugeInverted).toEqual([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ])
  expect(
    affineMatrix(
      [
        { x: 0, y: 0 },
        { x: 1e160, y: 0 },
        { x: 0, y: 1e160 },
      ],
      rightTriDst,
    ),
  ).toBe("matrix(0 0 0 0 0 0)")

  // 3. Non-finite or null/missing projected points return a clean zero matrix
  // instead of NaN SVG transforms or TypeError crashes.
  expect(
    affineMatrix(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 },
      ],
      [
        { x: Number.NaN, y: 0 },
        { x: 10, y: 0 },
        { x: 0, y: 10 },
      ],
    ),
  ).toBe("matrix(0 0 0 0 0 0)")

  const nullDst: [Point2, Point2, Point2] = JSON.parse(
    JSON.stringify([null, { x: 10, y: 0 }, { x: 0, y: 10 }]),
  )
  expect(
    affineMatrix(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 },
      ],
      nullDst,
    ),
  ).toBe("matrix(0 0 0 0 0 0)")

  // 4. Tiny valid UV subdivision triangles (e.g. 1000x1000 grid) stay invertible
  // and map every source vertex accurately to its destination vertex.
  const tinySrc: [Point2, Point2, Point2] = [
    { x: 0.001, y: 0.002 },
    { x: 0.002, y: 0.002 },
    { x: 0.002, y: 0.003 },
  ]
  const matStr = affineMatrix(tinySrc, rightTriDst)
  expect(matStr).not.toBe("matrix(0 0 0 0 0 0)")
  const nums = matStr
    .replace(/^matrix\(|\)$/g, "")
    .split(" ")
    .map(Number)
  expect(nums).toHaveLength(6)
  expect(nums.every(Number.isFinite)).toBe(true)
  const ma = nums[0] ?? 0
  const mb = nums[1] ?? 0
  const mc = nums[2] ?? 0
  const md = nums[3] ?? 0
  const me = nums[4] ?? 0
  const mf = nums[5] ?? 0
  for (let idx = 0; idx < 3; idx++) {
    const s = tinySrc[idx]!
    const d = rightTriDst[idx]!
    expect(ma * s.x + mc * s.y + me).toBeCloseTo(d.x, 6)
    expect(mb * s.x + md * s.y + mf).toBeCloseTo(d.y, 6)
  }

  // 5. Non-singular 3x3 inverse satisfies M * inv3(M) = I.
  const m: [number, number, number][] = [
    [2, -1, 0],
    [1, 3, 4],
    [0, 2, 1],
  ]
  const prod = mul3(m, inv3(m))
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      expect(prod[r]![c]!).toBeCloseTo(r === c ? 1 : 0, 12)
    }
  }
})
