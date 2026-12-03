import { useEffect, useRef, useState } from 'react'
import {
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js'
import { LDrawConditionalLineMaterial } from 'three/addons/materials/LDrawConditionalLineMaterial.js'
import { COLOR_GROUPS, getGroupColorHex } from './config'

const ldrawLibraryBase =
  'https://raw.githubusercontent.com/gkjohnson/ldraw-parts-library/master/complete/ldraw/'

function makePartGroupLookup() {
  const lookup = new Map()
  for (const group of COLOR_GROUPS) {
    for (const fileName of group.partFiles) {
      lookup.set(fileName.toLowerCase(), group.id)
    }
  }
  return lookup
}

function getPartFileName(name) {
  return name.replaceAll('\\', '/').split('/').at(-1).toLowerCase()
}

function groupForMesh(mesh, partGroupLookup) {
  let current = mesh
  while (current) {
    const groupId = partGroupLookup.get(getPartFileName(current.name))
    if (groupId) return groupId
    current = current.parent
  }
  return 'frame'
}

function createColorApplier(model) {
  const partGroupLookup = makePartGroupLookup()
  const meshesByGroup = new Map(COLOR_GROUPS.map((group) => [group.id, []]))

  model.traverse((object) => {
    if (!(object instanceof Mesh)) return

    const groupId = groupForMesh(object, partGroupLookup)
    meshesByGroup.get(groupId).push(object)

    const originalMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    const instanceMaterials = originalMaterials.map((material) =>
      material.clone(),
    )
    object.material = Array.isArray(object.material)
      ? instanceMaterials
      : instanceMaterials[0]
  })

  return (selections) => {
    for (const group of COLOR_GROUPS) {
      const color = getGroupColorHex(group.id, selections)
      for (const mesh of meshesByGroup.get(group.id)) {
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material]
        for (const material of materials) {
          if (material instanceof MeshStandardMaterial) {
            material.color.set(color)
            material.needsUpdate = true
          }
        }
      }
    }
  }
}

function disposeModel(model) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    for (const material of materials) material.dispose()
  })
}

function KartViewer({ selections }) {
  const hostRef = useRef(null)
  const colorApplierRef = useRef(null)
  const selectionsRef = useRef(selections)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [loadState, setLoadState] = useState({
    status: 'loading',
    message: 'Loading kart model and LDraw parts…',
  })

  useEffect(() => {
    selectionsRef.current = selections
  }, [selections])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    let active = true
    let model = null
    let renderer
    let controls
    let resizeObserver
    const scene = new Scene()
    scene.background = new Color('#111820')

    const camera = new PerspectiveCamera(38, 1, 0.1, 4000)
    const ambientLight = new AmbientLight('#ffffff', 2.1)
    const keyLight = new DirectionalLight('#ffffff', 3.2)
    keyLight.position.set(170, 230, 160)
    const fillLight = new DirectionalLight('#83a4cb', 1.5)
    fillLight.position.set(-180, 90, -140)
    scene.add(ambientLight, keyLight, fillLight)

    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: false })
    } catch (error) {
      const details =
        error instanceof Error ? error.message : 'WebGL is unavailable.'
      setLoadState({
        status: 'error',
        message: `Could not start the 3D viewer: ${details}`,
      })
      return undefined
    }

    renderer.outputColorSpace = SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.className = 'kart-canvas'
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D MODE Kart')
    host.appendChild(renderer.domElement)

    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.minDistance = 70
    controls.maxDistance = 620
    controls.enablePan = false

    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight, false)
    }
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()
    renderer.setAnimationLoop(() => {
      controls.update()
      renderer.render(scene, camera)
    })

    const loadModel = async () => {
      try {
        const loader = new LDrawLoader()
        loader.setConditionalLineMaterial(LDrawConditionalLineMaterial)
        loader.setPath(ldrawLibraryBase)
        await loader.preloadMaterials('LDConfig.ldr')
        loader.setPath('')
        loader.setPartsLibraryPath(ldrawLibraryBase)
        const loadedModel = await loader.loadAsync(
          `${import.meta.env.BASE_URL}kart.ldr`,
        )
        if (!active) {
          disposeModel(loadedModel)
          return
        }

        model = loadedModel
        model.rotation.x = Math.PI
        const bounds = new Box3().setFromObject(model)
        const center = bounds.getCenter(new Vector3())
        const size = bounds.getSize(new Vector3())
        const largestDimension = Math.max(size.x, size.y, size.z)
        model.position.sub(center)
        scene.add(model)

        camera.position.set(
          largestDimension * 1.2,
          largestDimension * 0.82,
          largestDimension * 1.55,
        )
        camera.far = largestDimension * 24
        camera.updateProjectionMatrix()
        controls.target.set(0, 0, 0)
        controls.minDistance = largestDimension * 0.48
        controls.maxDistance = largestDimension * 4.5
        controls.update()

        colorApplierRef.current = createColorApplier(model)
        colorApplierRef.current(selectionsRef.current)
        setLoadState({ status: 'ready', message: 'Model loaded' })
      } catch (error) {
        if (!active) return
        const details =
          error instanceof Error ? error.message : 'Unknown loading error.'
        setLoadState({
          status: 'error',
          message: `Could not load the kart or its LDraw parts: ${details}`,
        })
      }
    }

    void loadModel()

    return () => {
      active = false
      colorApplierRef.current = null
      resizeObserver.disconnect()
      controls.dispose()
      renderer.setAnimationLoop(null)
      if (model) {
        scene.remove(model)
        disposeModel(model)
      }
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [loadAttempt])

  useEffect(() => {
    colorApplierRef.current?.(selections)
  }, [selections])

  return (
    <div className="viewer-surface">
      <div className="viewer-host" ref={hostRef} />
      {loadState.status !== 'ready' && (
        <div
          className={`viewer-message viewer-message--${loadState.status}`}
          role={loadState.status === 'error' ? 'alert' : 'status'}
        >
          <span className="viewer-message-mark" aria-hidden="true">
            {loadState.status === 'error' ? '!' : ''}
          </span>
          <p>{loadState.message}</p>
          {loadState.status === 'error' && (
            <button
              type="button"
              onClick={() => {
                setLoadState({
                  status: 'loading',
                  message: 'Loading kart model and LDraw parts…',
                })
                setLoadAttempt((value) => value + 1)
              }}
            >
              Retry loading model
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default KartViewer
