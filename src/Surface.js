import { useEffect, useRef } from 'react'
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  PlaneGeometry,
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  Color,
  Float32BufferAttribute,
} from 'three'
import { jsx } from 'react/jsx-runtime'

// Match the SVG camera at z=1000. SVG's y axis points down.
export default function Surface({ view }) {
  const canvas = useRef(null)
  const render = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const context = el.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) return
    const renderer = new WebGLRenderer({
      canvas: el,
      context,
      alpha: true,
      antialias: true,
    })
    renderer.setSize(1200, 640, false)
    const world = new Scene(),
      camera = new PerspectiveCamera(
        (2 * Math.atan(0.16) * 180) / Math.PI,
        600 / 320,
        1,
        3000,
      )
    camera.position.z = 1000
    const geo = new PlaneGeometry(6, 6, 64, 64),
      pos = geo.attributes.position,
      colors = []
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = pos.getY(i),
        l = u * u + 2 * v * v
      pos.setXYZ(i, 64 * u, 8 * l - 90, 55 * v)
      colors.push(...new Color().setHSL(0.52 + l / 85, 0.7, 0.21).toArray())
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const material = new MeshBasicMaterial({
      side: DoubleSide,
      vertexColors: true,
      transparent: true,
      opacity: 0.46,
    })
    const surface = new Mesh(geo, material)
    world.add(surface)
    render.current = ([yaw, pitch, scale, x, y]) => {
      surface.rotation.set(-pitch, yaw, 0)
      camera.zoom = scale
      camera.setViewOffset(600, 320, -x, -y, 600, 320)
      camera.updateProjectionMatrix()
      renderer.render(world, camera)
    }
    return () => {
      geo.dispose()
      material.dispose()
      renderer.dispose()
      render.current = null
    }
  }, [])
  useEffect(() => render.current?.(view), [view])
  return jsx('canvas', {
    ref: canvas,
    'aria-hidden': true,
    className: 'surface',
  })
}
