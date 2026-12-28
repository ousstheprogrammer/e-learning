import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Hélice d'ADN 3D animée + anneaux d'« atome » + cellules flottantes. Réagit à la souris.
export default function Scene3D() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch { return }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100); camera.position.set(0, 0, 17)

    scene.add(new THREE.AmbientLight(0x8899ff, 0.9))
    const l1 = new THREE.PointLight(0x5aa7ff, 90, 40); l1.position.set(6, 5, 8); scene.add(l1)
    const l2 = new THREE.PointLight(0x9a82ff, 90, 40); l2.position.set(-7, -4, 6); scene.add(l2)

    const world = new THREE.Group(); scene.add(world)
    // --- Double hélice ---
    const helix = new THREE.Group(); world.add(helix)
    const N = 44, R = 2.1, H = 15, turns = 3.2
    const sph = new THREE.SphereGeometry(0.27, 24, 24)
    const mA = new THREE.MeshStandardMaterial({ color: 0x5aa7ff, emissive: 0x2a6fe0, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.2 })
    const mB = new THREE.MeshStandardMaterial({ color: 0xa48cff, emissive: 0x6a45f0, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.2 })
    const iA = new THREE.InstancedMesh(sph, mA, N), iB = new THREE.InstancedMesh(sph, mB, N)
    const rung = new THREE.CylinderGeometry(0.06, 0.06, 1, 8)
    const mR = new THREE.MeshStandardMaterial({ color: 0xdfe8ff, emissive: 0x6f86d8, emissiveIntensity: 0.5, transparent: true, opacity: 0.75, roughness: 0.4 })
    const iR = new THREE.InstancedMesh(rung, mR, N)
    const d = new THREE.Object3D(); d.rotation.order = 'YXZ'
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), y = (u - 0.5) * H, a = u * Math.PI * 2 * turns, s = 0.8 + 0.35 * Math.sin(u * Math.PI)
      d.rotation.set(0, 0, 0); d.scale.setScalar(s)
      d.position.set(Math.cos(a) * R, y, Math.sin(a) * R); d.updateMatrix(); iA.setMatrixAt(i, d.matrix)
      d.position.set(-Math.cos(a) * R, y, -Math.sin(a) * R); d.updateMatrix(); iB.setMatrixAt(i, d.matrix)
      d.position.set(0, y, 0); d.rotation.set(0, -a, Math.PI / 2); d.scale.set(1, 2 * R, 1); d.updateMatrix(); iR.setMatrixAt(i, d.matrix)
    }
    helix.add(iA, iB, iR)
    // --- Anneaux orbitaux ---
    const rings: THREE.Mesh[] = []
    ;[[4.6, 0.4, 0.2, 0x5aa7ff], [5.6, -0.7, 0.9, 0x9a82ff], [6.6, 1.1, -0.5, 0x8cc3ff]].forEach(([r, rx, rz, c]) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r as number, 0.025, 12, 160), new THREE.MeshBasicMaterial({ color: c as number, transparent: true, opacity: 0.55 }))
      m.rotation.set(rx as number, 0, rz as number); world.add(m); rings.push(m)
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); dot.userData.r = r; m.add(dot)
    })
    // --- Cellules flottantes ---
    const cells: THREE.Mesh[] = []
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + Math.random() * 0.45, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x7c5cff : 0x3b8bff, emissive: i % 2 ? 0x3a22b0 : 0x1747a8, emissiveIntensity: 0.8, transparent: true, opacity: 0.55, roughness: 0.2, flatShading: true }))
      const ang = Math.random() * Math.PI * 2, rad = 4.2 + Math.random() * 3
      m.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 11, Math.sin(ang) * rad - 1); m.userData = { p: Math.random() * 6, s: 0.4 + Math.random() * 0.6 }; world.add(m); cells.push(m)
    }
    // --- Particules ---
    const P = 260, pos = new Float32Array(P * 3)
    for (let i = 0; i < P; i++) { pos[i * 3] = (Math.random() - 0.5) * 26; pos[i * 3 + 1] = (Math.random() - 0.5) * 20; pos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3 }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xbcd4ff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(pts)

    const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); world.scale.setScalar(Math.min(1, w / 640, h / 560) * 1.0) }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const move = (e: PointerEvent) => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2 }
    addEventListener('pointermove', move)
    const clock = new THREE.Clock(); let raf = 0, run = true
    const frame = () => {
      if (!run) return; raf = requestAnimationFrame(frame)
      const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, k = reduce ? 0.15 : 1
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05
      helix.rotation.y += dt * 0.55 * k
      world.rotation.z = 0.32 + Math.sin(t * 0.35 * k) * 0.04; world.rotation.x = mouse.y * 0.18; world.rotation.y = mouse.x * 0.35
      world.position.y = Math.sin(t * 0.8 * k) * 0.25
      rings.forEach((r, i) => { r.rotation.y += dt * (0.25 + i * 0.12) * k; const dot = r.children[0]; const a = t * (0.9 - i * 0.2) * k; dot.position.set(Math.cos(a) * (dot.userData.r as number), Math.sin(a) * (dot.userData.r as number), 0) })
      cells.forEach(c => { c.position.y += Math.sin(t * c.userData.s + c.userData.p) * 0.004 * k; c.rotation.x += dt * 0.4 * k; c.rotation.y += dt * 0.3 * k })
      pts.rotation.y += dt * 0.02 * k
      l1.position.x = 6 + Math.sin(t * 0.6) * 3; l2.position.y = -4 + Math.cos(t * 0.5) * 3
      renderer.render(scene, camera)
    }
    frame()
    const vis = () => { if (document.hidden) { run = false; cancelAnimationFrame(raf) } else if (!run) { run = true; clock.getDelta(); frame() } }
    document.addEventListener('visibilitychange', vis)
    return () => {
      run = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis)
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; if (mat) (Array.isArray(mat) ? mat : [mat]).forEach(x => x.dispose()) })
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])
  return <div ref={box} className="absolute inset-0" aria-hidden="true" />
}
