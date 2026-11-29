import { expect, test } from "bun:test"
import { renderScene } from "../lib"

test("scaleObjToBox renders planar mesh in zero-thickness box without NaN coordinates", async () => {
  const planarObj = `data:text/plain;base64,${btoa("v -1 -1 0\nv 1 -1 0\nv 1 1 0\nv -1 1 0\nf 1 2 3 4\n")}`
  const svg = await renderScene({
    boxes: [
      {
        center: { x: 0, y: 0, z: 0 },
        size: { x: 4, y: 4, z: 0 },
        color: "green",
        objUrl: planarObj,
        scaleObjToBox: true,
      },
    ],
    camera: { position: { x: 0, y: 0, z: 10 }, lookAt: { x: 0, y: 0, z: 0 } },
  })

  expect(svg).not.toContain("NaN")
  expect(svg).toContain("<polygon")
})
