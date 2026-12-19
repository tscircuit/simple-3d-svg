import { describe, expect, test } from "bun:test"
import { renderScene, type Scene } from "../lib"

describe("projection edge cases", () => {
  test("showOrigin does not throw when origin is behind camera", async () => {
    const scene: Scene = {
      boxes: [
        {
          center: { x: 0, y: 0, z: 10 },
          size: { x: 1, y: 1, z: 1 },
          color: "blue",
        },
      ],
      camera: {
        position: { x: 0, y: 0, z: 5 },
        lookAt: { x: 0, y: 0, z: 10 },
      },
    }

    const svg = await renderScene(scene, { showOrigin: true })
    expect(svg).toContain("<svg")
    expect(svg).not.toContain("NaN")
    expect(svg).not.toContain("Infinity")
  })

  test("showOrigin does not throw when an axis endpoint is behind camera", async () => {
    const scene: Scene = {
      boxes: [
        {
          center: { x: 0, y: 0, z: 0 },
          size: { x: 0.2, y: 0.2, z: 0.2 },
          color: "gray",
        },
      ],
      camera: {
        position: { x: 0.3, y: 0.3, z: 0.5 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    }

    const svg = await renderScene(scene, { showOrigin: true })
    expect(svg).toContain("<svg")
    expect(svg).toContain("axis-grad-0")
    expect(svg).toContain("axis-grad-1")
    expect(svg).toContain("axis-grad-2")
    expect(svg).not.toContain("NaN")
    expect(svg).not.toContain("Infinity")
  })

  test("showOrigin does not emit NaN when camera looks directly down an axis", async () => {
    const frontScene: Scene = {
      boxes: [
        {
          center: { x: 0, y: 0, z: 0 },
          size: { x: 1, y: 1, z: 1 },
          color: "red",
        },
      ],
      camera: {
        position: { x: 0, y: 0, z: 10 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    }

    const frontSvg = await renderScene(frontScene, { showOrigin: true })
    expect(frontSvg).toContain("<svg")
    expect(frontSvg).toContain("axis-grad-0")
    expect(frontSvg).toContain("axis-grad-1")
    expect(frontSvg).not.toContain("NaN")
    expect(frontSvg).not.toContain("Infinity")

    const topDownScene: Scene = {
      boxes: frontScene.boxes,
      camera: {
        position: { x: 0, y: 10, z: 0 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    }

    const topDownSvg = await renderScene(topDownScene, { showOrigin: true })
    expect(topDownSvg).toContain("<svg")
    expect(topDownSvg).not.toContain("NaN")
    expect(topDownSvg).not.toContain("Infinity")
  })

  test("faceImages.top skips sub-quads behind camera without throwing", async () => {
    const tinyPng =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    const scene: Scene = {
      boxes: [
        {
          center: { x: 0, y: 0, z: 4 },
          size: { x: 10, y: 1, z: 10 },
          color: "gray",
          faceImages: { top: tinyPng },
          projectionSubdivision: 2,
        },
      ],
      camera: {
        position: { x: 0, y: 3, z: 2 },
        lookAt: { x: 0, y: 0, z: 8 },
      },
    }

    const svg = await renderScene(scene)
    expect(svg).toContain("<svg")
    expect(svg).toContain("<image")
    expect(svg).not.toContain("NaN")
  })
})
