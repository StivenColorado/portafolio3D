import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Fusiona la geometría estática por material. La habitación se construye con
 * cientos de primitivas pequeñas; sin esto son cientos de draw calls por frame.
 * Se excluye lo que se mueve, lo transparente y lo marcado como `userData.dynamic`.
 */
export function mergeStatic(root: THREE.Object3D) {
  root.updateMatrixWorld(true)

  const buckets = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; shadow: boolean }>()
  const victims: THREE.Mesh[] = []

  root.traverse((obj) => {
    const m = obj as THREE.Mesh
    if (!m.isMesh || Array.isArray(m.material)) return
    const mat = m.material as THREE.Material
    if (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) return
    if (mat.transparent) return

    let node: THREE.Object3D | null = obj
    while (node) {
      if (node.userData.dynamic) return
      node = node.parent
    }

    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    geo.applyMatrix4(m.matrixWorld)
    for (const name of Object.keys(geo.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name)
    }
    if (!geo.attributes.uv) return

    const bucket = buckets.get(mat) ?? { geos: [], shadow: false }
    bucket.geos.push(geo)
    bucket.shadow = bucket.shadow || m.castShadow
    buckets.set(mat, bucket)
    victims.push(m)
  })

  for (const m of victims) m.removeFromParent()

  let merged = 0
  for (const [material, bucket] of buckets) {
    const geo = mergeGeometries(bucket.geos, false)
    if (!geo) continue
    for (const g of bucket.geos) g.dispose()
    geo.computeBoundingSphere()
    const mesh = new THREE.Mesh(geo, material)
    mesh.castShadow = bucket.shadow
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    root.add(mesh)
    merged++
  }
  return { collapsed: victims.length, into: merged }
}
