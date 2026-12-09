// WebGL layer of the home page: four glass slabs that follow DOM anchors as the page scrolls.
// Loaded with React.lazy so three.js never blocks first paint.
//
// The camera is set up so one world unit equals one CSS pixel at z = 0. Every frame each slab
// reads the bounding box of its anchor element and places itself on top of it, so the 3D layer
// cannot drift away from the HTML layout.

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import {
  BackSide,
  CanvasTexture,
  CustomBlending,
  Group,
  OneFactor,
  PerspectiveCamera,
  SRGBColorSpace,
  ZeroFactor
} from 'three'
import { type GradedCardItem } from '../data/gradedCardsData'
import { loadSlabFonts, loadSlabImage, paintSlabBack, paintSlabFront } from './slabTextures'

export type SlabKey = 'hero' | 'feat-left' | 'feat-center' | 'feat-right' | 'cta'

export interface SlabSceneProps {
  heroCard: GradedCardItem
  leftCard: GradedCardItem
  rightCard: GradedCardItem
  ctaCard: GradedCardItem
  hoverKey: SlabKey | null
  onReady: () => void
}

const FOV = 30
const SLAB_RATIO = 1.6 // height / width
const TAU: number = Math.PI * 2

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
const ease = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10)
const damp = (current: number, target: number, rate: number, dt: number): number =>
  current + (target - current) * (1 - Math.exp(-rate * dt))

// ---- textures -----------------------------------------------------------------------------

function useFrontTexture(card: GradedCardItem): CanvasTexture {
  const texture: CanvasTexture = useMemo((): CanvasTexture => {
    const canvas: HTMLCanvasElement = document.createElement('canvas')
    paintSlabFront(canvas, card, null)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    return tex
  }, [card])

  useEffect((): (() => void) => {
    let alive = true
    const canvas = texture.image as HTMLCanvasElement
    void Promise.all([loadSlabFonts(), loadSlabImage(card.imageSrc)]).then(([, image]): void => {
      if (!alive) return
      paintSlabFront(canvas, card, image)
      texture.needsUpdate = true
    })
    return (): void => {
      alive = false
      texture.dispose()
    }
  }, [card, texture])

  return texture
}

function useBackTexture(): CanvasTexture {
  const texture: CanvasTexture = useMemo((): CanvasTexture => {
    const canvas: HTMLCanvasElement = document.createElement('canvas')
    paintSlabBack(canvas)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    return tex
  }, [])
  useEffect((): (() => void) => {
    let alive = true
    void loadSlabFonts().then((): void => {
      if (!alive) return
      paintSlabBack(texture.image as HTMLCanvasElement)
      texture.needsUpdate = true
    })
    return (): void => {
      alive = false
      texture.dispose()
    }
  }, [texture])
  return texture
}

function useShadowTexture(): CanvasTexture {
  return useMemo((): CanvasTexture => {
    const c: HTMLCanvasElement = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d') as CanvasRenderingContext2D
    const g: CanvasGradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 64)
    g.addColorStop(0, 'rgba(0,0,0,0.3)')
    g.addColorStop(0.55, 'rgba(0,0,0,0.16)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new CanvasTexture(c)
  }, [])
}

// ---- one slab -----------------------------------------------------------------------------

interface SlabProps {
  holderRef: RefObject<Group>
  pivotRef: RefObject<Group>
  card: GradedCardItem
  back: CanvasTexture
  shadow: CanvasTexture
  children?: ReactNode
}

function Slab({ holderRef, pivotRef, card, back, shadow, children }: SlabProps): JSX.Element {
  const front: CanvasTexture = useFrontTexture(card)
  return (
    <group ref={holderRef} visible={false}>
      {children}
      {/* Soft drop shadow: stays flat behind the slab while the slab itself turns */}
      <mesh position={[0.06, -0.16, -0.3]} scale={[1.5, 2.05, 1]} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>

      <group ref={pivotRef}>
        {/* Printed insert: front and back faces. Their margins are frosted and see-through.
            They write depth, so the case's inner walls are never drawn over the artwork. */}
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.93, 1.488]} />
          <meshBasicMaterial map={front} transparent />
        </mesh>
        <mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.93, 1.488]} />
          <meshBasicMaterial map={back} transparent />
        </mesh>

        {/* Clear acrylic case, three passes over the same rounded box:
            inner walls (a light rim), a faint body tint, then reflections only. */}
        {/* Depth-only pass on the case's back walls: hides the drop shadow behind the slab,
            so the clear margins show the page backdrop instead of a grey frame. */}
        <RoundedBox args={[1, SLAB_RATIO, 0.09]} radius={0.04} smoothness={4}>
          <meshBasicMaterial colorWrite={false} side={BackSide} />
        </RoundedBox>
        <RoundedBox args={[1, SLAB_RATIO, 0.09]} radius={0.04} smoothness={4} renderOrder={1}>
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} side={BackSide} depthWrite={false} />
        </RoundedBox>
        <RoundedBox args={[1, SLAB_RATIO, 0.09]} radius={0.04} smoothness={4} renderOrder={2}>
          <meshBasicMaterial color="#ffffff" transparent opacity={0.04} depthWrite={false} />
        </RoundedBox>
        <RoundedBox args={[1.004, SLAB_RATIO + 0.004, 0.094]} radius={0.041} smoothness={4} renderOrder={3}>
          <meshPhysicalMaterial
            color="#000000"
            roughness={0.07}
            metalness={0}
            ior={2.2}
            envMapIntensity={0.8}
            transparent
            // Adds light to the colour only. Stock additive blending also raises the canvas
            // alpha to 1, which turned the clear case into an opaque grey frame over the page.
            blending={CustomBlending}
            blendSrc={OneFactor}
            blendDst={OneFactor}
            blendSrcAlpha={ZeroFactor}
            blendDstAlpha={OneFactor}
            depthWrite={false}
          />
        </RoundedBox>
      </group>
    </group>
  )
}

// ---- scroll director ----------------------------------------------------------------------

interface Slot {
  x: number
  y: number
  w: number
  top: number
  ok: boolean
}

interface DirectorProps extends Omit<SlabSceneProps, 'onReady'> {
  onReady: MutableRefObject<(() => void) | null>
}

function Director({ heroCard, leftCard, rightCard, ctaCard, hoverKey, onReady }: DirectorProps): JSX.Element {
  const back: CanvasTexture = useBackTexture()
  const shadow: CanvasTexture = useShadowTexture()
  const { camera, size } = useThree()

  const heroHolder = useRef<Group>(null)
  const heroPivot = useRef<Group>(null)
  const leftHolder = useRef<Group>(null)
  const leftPivot = useRef<Group>(null)
  const rightHolder = useRef<Group>(null)
  const rightPivot = useRef<Group>(null)
  const ctaHolder = useRef<Group>(null)
  const ctaPivot = useRef<Group>(null)

  const anchors = useRef<Partial<Record<SlabKey, HTMLElement>>>({})
  const state = useRef({ travel: 0, pointerX: 0, pointerY: 0, tiltX: 0, tiltY: 0, spin: 0, hover: [0, 0, 0, 0] })
  const hoverRef = useRef<SlabKey | null>(hoverKey)
  hoverRef.current = hoverKey

  // One world unit = one CSS pixel at z = 0.
  useLayoutEffect((): void => {
    const cam = camera as PerspectiveCamera
    const dist: number = size.height / 2 / Math.tan((FOV * Math.PI) / 360)
    cam.fov = FOV
    cam.position.set(0, 0, dist)
    cam.near = dist / 20
    cam.far = dist * 4
    cam.updateProjectionMatrix()
  }, [camera, size.height, size.width])

  useEffect((): (() => void) => {
    const onMove = (e: PointerEvent): void => {
      if (e.pointerType !== 'mouse') return
      state.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      state.current.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return (): void => window.removeEventListener('pointermove', onMove)
  }, [])

  // Choosing another card in the hero switcher gives the slab one full turn.
  const firstCard = useRef<string>(heroCard.id)
  useEffect((): void => {
    if (firstCard.current !== heroCard.id) {
      firstCard.current = heroCard.id
      state.current.spin = TAU
    }
  }, [heroCard.id])

  const slotOf = (key: SlabKey): Slot => {
    let el: HTMLElement | undefined = anchors.current[key]
    if (!el || !el.isConnected) {
      el = document.querySelector<HTMLElement>(`[data-slab-anchor="${key}"]`) ?? undefined
      anchors.current[key] = el
    }
    if (!el) return { x: 0, y: 0, w: 0, top: 0, ok: false }
    const r: DOMRect = el.getBoundingClientRect()
    return {
      x: r.left + r.width / 2 - size.width / 2,
      y: size.height / 2 - (r.top + r.height / 2),
      // Never wider than the screen allows, so the case and its shadow stay inside on phones
      w: Math.min(r.width, r.height / SLAB_RATIO, size.width * 0.78),
      top: r.top,
      ok: r.width > 0 && r.height > 0
    }
  }

  useFrame(({ clock }, delta: number): void => {
    const dt: number = Math.min(delta, 0.05)
    const time: number = clock.elapsedTime
    const s = state.current
    const H: number = size.height
    s.tiltX = damp(s.tiltX, s.pointerX, 5, dt)
    s.tiltY = damp(s.tiltY, s.pointerY, 5, dt)
    s.spin = damp(s.spin, 0, 3.2, dt)

    const hoverKeys: (SlabKey | null)[] = ['feat-center', 'feat-left', 'feat-right', 'cta']
    hoverKeys.forEach((k: SlabKey | null, i: number) => {
      const on: boolean = hoverRef.current === k || (i === 0 && hoverRef.current === 'hero')
      s.hover[i] = damp(s.hover[i], on ? 1 : 0, 8, dt)
    })

    const float = (phase: number): { y: number; rx: number; rz: number } => ({
      y: Math.sin(time * 0.8 + phase) * 7,
      rx: Math.cos(time * 0.7 + phase) * 0.03,
      rz: Math.sin(time * 0.6 + phase) * 0.014
    })

    // --- hero slab: starts on the hero anchor, travels to the centre of the featured trio
    const hero: Slot = slotOf('hero')
    const center: Slot = slotOf('feat-center')
    if (heroHolder.current && heroPivot.current && hero.ok) {
      const dest: Slot = center.ok ? center : hero
      // Scroll distance at which the featured centre anchor reaches the middle of the screen.
      const travelEnd: number = Math.max(1, window.scrollY - dest.y)
      const target: number = center.ok ? ease(clamp01(window.scrollY / travelEnd)) : 0
      s.travel = damp(s.travel, target, 10, dt)
      const t: number = s.travel
      const arc: number = Math.sin(t * Math.PI)
      const f = float(0)
      const w: number = lerp(hero.w, dest.w, t) * (1 + 0.14 * arc + 0.05 * t + 0.05 * s.hover[0])
      heroHolder.current.visible = true
      heroHolder.current.position.set(lerp(hero.x, dest.x, t), lerp(hero.y, dest.y, t) + f.y, 40 * t + 90 * arc)
      heroHolder.current.scale.setScalar(w)
      heroPivot.current.rotation.set(
        f.rx - arc * 0.28 + s.tiltY * 0.12,
        t * TAU + s.spin + s.tiltX * 0.2 - (1 - t) * 0.22,
        f.rz + arc * 0.1
      )
    }

    // --- flanking slabs: swing in from the sides, one after the other
    const stacked: boolean = Math.abs(slotOf('feat-left').x - center.x) < 24
    const flank = (
      key: SlabKey,
      holder: RefObject<Group>,
      pivot: RefObject<Group>,
      dir: number,
      delay: number,
      hoverIndex: number
    ): void => {
      const slot: Slot = slotOf(key)
      if (!holder.current || !pivot.current) return
      holder.current.visible = slot.ok
      if (!slot.ok) return
      const raw: number = clamp01((H * 0.98 - slot.top) / (H * 0.72))
      const e: number = ease(clamp01((raw - delay) / (1 - delay)))
      const out: number = 1 - e
      const f = float(dir * 2.1)
      const hov: number = s.hover[hoverIndex]
      holder.current.position.set(slot.x + dir * out * 360, slot.y + f.y - out * 90, -out * 700 + hov * 60)
      holder.current.scale.setScalar(slot.w * (0.94 + 0.06 * hov))
      const rest: number = stacked ? dir * 0.1 : -dir * 0.36
      pivot.current.rotation.set(
        f.rx + s.tiltY * 0.1 + out * 0.3,
        rest * (1 - hov * 0.7) + dir * out * 2.4 + s.tiltX * 0.16,
        f.rz - dir * out * 0.2
      )
    }
    flank('feat-left', leftHolder, leftPivot, -1, 0, 1)
    flank('feat-right', rightHolder, rightPivot, 1, 0.14, 2)

    // --- closing slab: drops in above the call to action and turns once
    const cta: Slot = slotOf('cta')
    if (ctaHolder.current && ctaPivot.current) {
      ctaHolder.current.visible = cta.ok
      if (cta.ok) {
        const e: number = ease(clamp01((H * 0.95 - cta.top) / (H * 0.6)))
        const out: number = 1 - e
        const f = float(4.2)
        ctaHolder.current.position.set(cta.x, cta.y + f.y + out * 140, -out * 500 + s.hover[3] * 50)
        ctaHolder.current.scale.setScalar(cta.w * (1 + 0.05 * s.hover[3]))
        ctaPivot.current.rotation.set(
          f.rx + s.tiltY * 0.12 - out * 0.3,
          -out * TAU + s.tiltX * 0.2 + Math.sin(time * 0.5) * 0.12,
          f.rz
        )
      }
    }

    if (onReady.current) {
      const done = onReady.current
      onReady.current = null
      done()
    }
  })

  return (
    <>
      <ambientLight intensity={1.2} />
      <Environment resolution={256} frames={1}>
        {/* Studio strips to the sides and above; the area behind the camera stays dark so a
            slab facing the viewer is not washed out, and highlights sweep across as it turns. */}
        <Lightformer form="rect" intensity={1.8} position={[-8, 1, 1]} rotation-y={Math.PI / 2} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[8, -1, 1]} rotation-y={-Math.PI / 2} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[0, 8, -2]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
      </Environment>

      <Slab holderRef={heroHolder} pivotRef={heroPivot} card={heroCard} back={back} shadow={shadow} />
      <Slab holderRef={leftHolder} pivotRef={leftPivot} card={leftCard} back={back} shadow={shadow} />
      <Slab holderRef={rightHolder} pivotRef={rightPivot} card={rightCard} back={back} shadow={shadow} />
      <Slab holderRef={ctaHolder} pivotRef={ctaPivot} card={ctaCard} back={back} shadow={shadow} />
    </>
  )
}

export default function SlabScene({ onReady, ...rest }: SlabSceneProps): JSX.Element {
  const readyRef = useRef<(() => void) | null>(onReady)
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 10, far: 10000, position: [0, 0, 1400] }}
      resize={{ scroll: false }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <Director {...rest} onReady={readyRef} />
    </Canvas>
  )
}
