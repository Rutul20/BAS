// The travelling slab as a real 3D object (three.js): a clear two-part case with stepped, bevelled
// edges that reflect a studio room, holding the card and its label. It draws on a see-through canvas that
// covers the screen. Sizes are in slab widths, so the whole slab is 1 wide and 1.65 tall.
// The CSS slab (components/Slab.tsx) stays as the fallback and for the slabs that do not travel.
import {
  AddEquation,
  CanvasTexture,
  CustomBlending,
  DoubleSide,
  EquirectangularReflectionMapping,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  OneFactor,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
  ZeroFactor,
  type Material
} from 'three'
import { ART, ENGRAVING, LABEL, paintCardBack, paintEngraving, paintLabel, paintLabelBack, paintStrip, slabFonts, SLAB_H, SLAB_W, STRIP, WELL } from '../components/slabFaces'
import { type ShowcaseCard } from '../data/cards'

export interface SlabView {
  x: number // center on screen, in pixels
  y: number
  w: number // width in pixels
  turn: number // degrees, same directions as the CSS slab's rotateY, rotateX and rotateZ
  tip: number
  roll: number
  open: number // 0 closed, 1 layers apart
  stand: number // 1 when standing on its bottom edge
  persp: number // viewing distance in pixels
}

export interface Slab3d {
  setCard: (card: ShowcaseCard) => void
  draw: (view: SlabView) => void
  resize: () => void
  dispose: () => void
}

const H: number = SLAB_H / SLAB_W
const THICK = 0.092
const RAD: number = Math.PI / 180

function roundedRect(w: number, h: number, r: number): Shape {
  const s = new Shape()
  const x: number = -w / 2
  const y: number = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

// A flat rounded rectangle whose picture fills it exactly
function panel(w: number, h: number, r: number): ShapeGeometry {
  const g = new ShapeGeometry(roundedRect(w, h, r), 8)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
  return g
}

// Light that adds to whatever is behind it, including the page under the canvas.
// Ordinary see-through materials would fade their reflections along with their color.
function shine(options: ConstructorParameters<typeof MeshPhysicalMaterial>[0]): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: 0x000000,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
    ...options
  })
}

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  const c: HTMLCanvasElement = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  return ctx ? [c, ctx] : null
}

// A part of the front, given in slab units (see slabFaces.ts), as a size and height in slab widths
const place = (part: { x: number; y: number; w: number; h: number }): { w: number; h: number; y: number } => ({
  w: part.w / SLAB_W,
  h: part.h / SLAB_W,
  y: H / 2 - (part.y + part.h / 2) / SLAB_W
})
const PRINT = 1.8 // texture pixels per slab unit

// What the glass reflects: a dark studio with a few tall soft lights, painted as a full-circle
// panorama. Dark between the lights, so reflections are streaks that slide, not an even haze.
function paintStudio(ctx: CanvasRenderingContext2D): void {
  const w: number = ctx.canvas.width
  const h: number = ctx.canvas.height
  ctx.fillStyle = '#060708'
  ctx.fillRect(0, 0, w, h)
  // [center, width] as shares of the circle, then brightness
  const lights: [number, number, number][] = [
    [0.06, 0.035, 1],
    [0.2, 0.06, 0.45],
    [0.33, 0.022, 1],
    [0.47, 0.05, 0.55],
    [0.6, 0.03, 1],
    [0.74, 0.06, 0.4],
    [0.88, 0.025, 1]
  ]
  for (const [at, wide, bright] of lights) {
    const x0: number = (at - wide) * w
    const x1: number = (at + wide) * w
    const g: CanvasGradient = ctx.createLinearGradient(x0, 0, x1, 0)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.42, `rgba(255,255,255,${bright})`)
    g.addColorStop(0.58, `rgba(255,255,255,${bright})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    // Leaning, so the streaks cross the slab at an angle
    ctx.save()
    ctx.transform(1, 0, -0.12, 1, 0.06 * w, 0)
    ctx.fillRect(x0, h * 0.14, x1 - x0, h * 0.72)
    ctx.restore()
  }
  // A soft ceiling light, for the top bevels
  const top: CanvasGradient = ctx.createLinearGradient(0, 0, 0, h * 0.2)
  top.addColorStop(0, 'rgba(255,255,255,0.8)')
  top.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, w, h * 0.2)
}

// Returns null when this browser cannot draw it well; the CSS slab then carries on.
export function createSlab3d(canvas: HTMLCanvasElement, onChange: () => void): Slab3d | null {
  // Asked first on a spare canvas, so a browser without fast 3D drawing falls back quietly.
  // Slow software drawing is refused too: it would stutter on a full-screen canvas.
  if (!document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })) return null
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: true })
  } catch {
    return null
  }
  const studioArt = canvasOf(1024, 512)
  if (!studioArt) return null
  const labelArt: HTMLCanvasElement = document.createElement('canvas')
  const stripArt: HTMLCanvasElement = document.createElement('canvas')
  const cardBackArt: HTMLCanvasElement = document.createElement('canvas')
  const engravingArt: HTMLCanvasElement = document.createElement('canvas')
  const labelBackArt: HTMLCanvasElement = document.createElement('canvas')

  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const room = new PMREMGenerator(renderer)
  paintStudio(studioArt[1])
  const studio = new CanvasTexture(studioArt[0])
  studio.mapping = EquirectangularReflectionMapping
  studio.colorSpace = SRGBColorSpace
  const reflections: Texture = room.fromEquirectangular(studio).texture
  studio.dispose()
  // Set on each material, not on the scene: three.js ignores envMapIntensity for a scene's environment
  const glossy = (options: ConstructorParameters<typeof MeshPhysicalMaterial>[0]): MeshPhysicalMaterial => {
    const m: MeshPhysicalMaterial = shine({ envMap: reflections, ...options })
    m.envMapRotation.y = 4.55 // keeps the light strips off the slab in its resting pose, so they only cross it as it turns
    return m
  }

  // The case: two halves that meet in a seam, like a real welded slab. Each half is a clear plate
  // with bevelled frames stacked on it, which make the ridges along the sides and the steps on the face.
  const HALF: number = THICK / 2
  // A bevelled block from z0 to z1. With a hole it is a frame.
  const block = (outline: Shape, z0: number, z1: number, bevel: number): ExtrudeGeometry => {
    const g = new ExtrudeGeometry(outline, {
      depth: z1 - z0 - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel, // keeps the outline at its given size
      bevelSegments: 3,
      curveSegments: 10
    })
    g.translate(0, 0, z0 + bevel)
    return g
  }
  // A frame around the slab, between two distances from its outer edge
  const rim = (outer: number, inner: number, z0: number, z1: number, bevel: number): ExtrudeGeometry => {
    const shape: Shape = roundedRect(1 - outer * 2, H - outer * 2, 0.05 - outer * 0.6)
    shape.holes.push(roundedRect(1 - inner * 2, H - inner * 2, 0.05 - inner * 0.6))
    return block(shape, z0, z1, bevel)
  }
  // A thin raised frame around a window
  const windowFrame = (part: { x: number; y: number; w: number; h: number }): ExtrudeGeometry => {
    const at = place(part)
    const shape: Shape = roundedRect(at.w + 0.024, at.h + 0.024, 0.016)
    shape.holes.push(roundedRect(at.w + 0.008, at.h + 0.008, 0.01))
    const g: ExtrudeGeometry = block(shape, HALF - 0.004, HALF + 0.004, 0.0025)
    g.translate(0, at.y, 0)
    return g
  }
  const labelWindow = { x: LABEL.x, y: LABEL.y, w: LABEL.w, h: STRIP.y + STRIP.h - LABEL.y }
  const plateShape: ExtrudeGeometry = block(roundedRect(0.988, H - 0.012, 0.046), 0, HALF, 0.003)
  const frames: ExtrudeGeometry[] = [
    rim(0, 0.024, 0.001, 0.014, 0.0035),
    rim(0, 0.024, 0.017, 0.03, 0.0035),
    rim(0, 0.024, 0.033, HALF + 0.009, 0.005),
    rim(0.03, 0.042, HALF - 0.004, HALF + 0.005, 0.003),
    windowFrame(labelWindow),
    windowFrame(WELL)
  ]
  const clearFace = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false })
  const clearEdge = new MeshBasicMaterial({ color: 0xc3cad3, transparent: true, opacity: 0.55, depthWrite: false })
  const frameFace = new MeshBasicMaterial({ color: 0xe6ebf3, transparent: true, opacity: 0.2, depthWrite: false })
  const frameEdge = new MeshBasicMaterial({ color: 0x4a5468, transparent: true, opacity: 0.5, depthWrite: false })
  // The flat faces reflect faintly so the card stays readable; the bevelled edges catch the lights fully
  const faceShine: MeshPhysicalMaterial = glossy({ roughness: 0.05, envMapIntensity: 0.15 })
  const edgeShine: MeshPhysicalMaterial = glossy({ roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 })
  edgeShine.envMapRotation.y = 5.1 // unlike the faces, the edges catch a light at rest
  const engravingTex = new CanvasTexture(engravingArt)
  engravingTex.colorSpace = SRGBColorSpace
  const engravingMat = new MeshBasicMaterial({ map: engravingTex, transparent: true, depthWrite: false })
  const engravingAt = place(ENGRAVING)
  const engravingShape: ShapeGeometry = panel(engravingAt.w, engravingAt.h, 0.001)

  // Both halves are the same part; the back one is turned around
  const shell = (): Group => {
    const g = new Group()
    const add = (shape: ExtrudeGeometry, face: Material, edge: Material): void => {
      g.add(new Mesh(shape, [face, edge]), new Mesh(shape, [faceShine, edgeShine]))
    }
    add(plateShape, clearFace, clearEdge)
    for (const f of frames) add(f, frameFace, frameEdge)
    const engraving = new Mesh(engravingShape, engravingMat)
    engraving.position.set(0, engravingAt.y, HALF + 0.002)
    g.add(engraving)
    return g
  }
  // The half nearest the viewer is drawn last, over the card
  const order = (g: Group, first: number): void => g.children.forEach((c, i): void => void (c.renderOrder = first + i / 100))
  const front: Group = shell()
  const back: Group = shell()
  back.rotation.y = Math.PI

  // Inside the case, back to front
  const frost = (w: number, h: number, r: number, color: number, opacity: number): Mesh =>
    new Mesh(panel(w, h, r), new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }))
  const printed = (art: HTMLCanvasElement, w: number, h: number, r: number): [Mesh, CanvasTexture] => {
    const tex = new CanvasTexture(art)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
    return [new Mesh(panel(w, h, r), new MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5 })), tex]
  }

  const plate: Mesh = frost(0.985, H - 0.015, 0.044, 0x626c7e, 0.34) // the smoky grey body of the case
  plate.renderOrder = 2
  ;(plate.material as MeshBasicMaterial).side = DoubleSide // the back of the case is clear, so the smoke shows from behind too
  const wellAt = place(WELL)
  const well: Mesh = frost(wellAt.w, wellAt.h, 0.01, 0x12151c, 0.5) // the shaded recess the card sits in
  well.renderOrder = 3
  well.position.y = wellAt.y


  const artAt = place(ART)
  const artShape: ShapeGeometry = panel(artAt.w, artAt.h, 0.019)
  const artMat = new MeshBasicMaterial({ color: 0xffffff })
  const art = new Mesh(artShape, artMat)
  art.renderOrder = 4
  // Foil: a thin film over the artwork that reflects the room in shifting colors
  const foil = new Mesh(
    artShape,
    glossy({ roughness: 0.22, ior: 2.1, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 620, envMapIntensity: 0.3 })
  )
  foil.renderOrder = 5
  art.position.y = foil.position.y = artAt.y

  const labelAt = place(LABEL)
  const [label, labelTex] = printed(labelArt, labelAt.w, labelAt.h, 0.008)
  label.renderOrder = 6
  label.position.y = labelAt.y

  const stripAt = place(STRIP)
  const [strip, stripTex] = printed(stripArt, stripAt.w, stripAt.h, 0.004)
  strip.renderOrder = 6
  strip.position.y = stripAt.y // moves with the label: both are the printed layer
  // The seal's own film, stronger than the card's, so its colors run as the slab turns
  const holo = new Mesh(
    strip.geometry,
    glossy({ roughness: 0.3, ior: 2.3, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 700, envMapIntensity: 0.55 })
  )
  holo.renderOrder = 6.5
  holo.position.y = stripAt.y

  // Seen from behind through the clear back: the reverse of the card, the label and the strip.
  // They face backwards, so the front never shows them, and sit just behind the smoky plate.
  const reverse = (art: HTMLCanvasElement, at: { w: number; h: number; y: number }, r: number): [Mesh, CanvasTexture] => {
    const [mesh, tex] = printed(art, at.w, at.h, r)
    mesh.rotation.y = Math.PI
    mesh.position.y = at.y
    mesh.renderOrder = 7
    return [mesh, tex]
  }
  const [cardBack, cardBackTex] = reverse(cardBackArt, artAt, 0.019)
  const [labelBack, labelBackTex] = reverse(labelBackArt, labelAt, 0.008)
  const [stripBack] = reverse(stripArt, stripAt, 0.004)
  ;(stripBack.material as MeshBasicMaterial).map = stripTex

  const body = new Group() // lifted so the slab can turn about its bottom edge
  body.add(back, plate, well, art, foil, label, strip, holo, cardBack, labelBack, stripBack, front)
  const slab = new Group()
  slab.rotation.order = 'YXZ'
  slab.add(body)
  scene.add(slab)

  const pictures = new Map<string, Texture>()
  const loader = new TextureLoader()
  let current: ShowcaseCard | null = null

  const paint = (): void => {
    if (!current) return
    paintLabel(labelArt, current, PRINT)
    paintStrip(stripArt, current, PRINT)
    paintCardBack(cardBackArt, current, PRINT)
    paintLabelBack(labelBackArt, current, PRINT)
    paintEngraving(engravingArt, current, PRINT)
    engravingTex.needsUpdate = labelTex.needsUpdate = stripTex.needsUpdate = cardBackTex.needsUpdate = labelBackTex.needsUpdate = true
    onChange()
  }
  // The label uses the site's fonts, which may arrive after the first paint
  void slabFonts().then(paint)

  const resize = (): void => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
  }
  resize()

  return {
    resize,
    setCard(card: ShowcaseCard): void {
      current = card
      paint()
      const show = (t: Texture): void => {
        if (current !== card) return
        artMat.map = t
        artMat.needsUpdate = true
        onChange()
      }
      const known: Texture | undefined = pictures.get(card.id)
      if (known) show(known)
      else
        loader.load(card.image, (t: Texture): void => {
          t.colorSpace = SRGBColorSpace
          t.anisotropy = renderer.capabilities.getMaxAnisotropy()
          pictures.set(card.id, t)
          show(t)
        })
    },
    draw(v: SlabView): void {
      const vw: number = window.innerWidth
      const vh: number = window.innerHeight
      // One unit is one pixel at the slab's distance, seen from v.persp away, like CSS perspective.
      // The view is shifted instead of the slab, so the slab is always seen straight on wherever it is.
      camera.fov = (2 * Math.atan(vh / 2 / v.persp)) / RAD
      camera.aspect = vw / vh
      camera.near = v.persp / 20
      camera.far = v.persp * 4
      camera.position.z = v.persp
      const lift: number = (H / 2) * v.stand
      camera.setViewOffset(vw, vh, vw / 2 - v.x, vh / 2 - lift * v.w - v.y, vw, vh)

      slab.scale.setScalar(v.w)
      slab.rotation.set(-v.tip * RAD, v.turn * RAD, -v.roll * RAD)
      body.position.y = lift
      // The four layers, pulled apart by the same distances as the CSS slab
      front.position.z = 0.62 * v.open
      label.position.z = strip.position.z = 0.008 + 0.23 * v.open
      art.position.z = 0.002 - 0.21 * v.open
      foil.position.z = art.position.z + 0.001
      well.position.z = -0.008 - 0.62 * v.open
      plate.position.z = -0.014 - 0.62 * v.open
      cardBack.position.z = art.position.z - 0.022
      labelBack.position.z = stripBack.position.z = label.position.z - 0.028
      holo.position.z = strip.position.z + 0.001
      back.position.z = -0.62 * v.open
      const facing: boolean = Math.cos(v.turn * RAD) * Math.cos(v.tip * RAD) > 0
      order(front, facing ? 8 : 0)
      order(back, facing ? 0 : 8)
      renderer.render(scene, camera)
    },
    dispose(): void {
      scene.traverse((o): void => {
        if (!(o instanceof Mesh)) return
        o.geometry.dispose()
        for (const m of ([] as Material[]).concat(o.material)) m.dispose()
      })
      for (const t of pictures.values()) t.dispose()
      labelTex.dispose()
      stripTex.dispose()
      engravingTex.dispose()
      cardBackTex.dispose()
      labelBackTex.dispose()
      reflections.dispose()
      room.dispose()
      renderer.dispose()
    }
  }
}
