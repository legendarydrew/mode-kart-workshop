import { useEffect, useRef, useState } from "react";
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
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { LDrawLoader } from "three/addons/loaders/LDrawLoader.js";
import { LDrawConditionalLineMaterial } from "three/addons/materials/LDrawConditionalLineMaterial.js";
import { getGroupColorHex, PROPOSED_GROUPS } from "./config";

const viewTransitionDuration = 750;

function getViewPosition(camera, controls, viewAngle) {
  const offset = camera.position.clone().sub(controls.target);
  const distance = offset.length();
  offset.setFromSphericalCoords(
    distance,
    ((90 - viewAngle.elevation) * Math.PI) / 180,
    (viewAngle.azimuth * Math.PI) / 180,
  );
  return controls.target.clone().add(offset);
}

function rotateToView(camera, controls, viewAngle, transitionRef) {
  const destination = getViewPosition(camera, controls, viewAngle);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    transitionRef.current = null;
    camera.position.copy(destination);
    controls.update();
    return;
  }

  transitionRef.current = {
    from: camera.position.clone(),
    to: destination,
    startTime: performance.now(),
  };
}

function updateViewTransition(camera, transitionRef, now) {
  const transition = transitionRef.current;
  if (!transition) {
    return;
  }

  const progress = Math.min((now - transition.startTime) / viewTransitionDuration, 1);
  const easedProgress = progress * progress * (3 - 2 * progress);
  camera.position.lerpVectors(transition.from, transition.to, easedProgress);

  if (progress === 1) {
    transitionRef.current = null;
  }
}

function getCurrentViewAngle(camera, controls) {
  const x = camera.position.x - controls.target.x;
  const y = camera.position.y - controls.target.y;
  const z = camera.position.z - controls.target.z;

  return {
    azimuth: Math.round((Math.atan2(x, z) * 180) / Math.PI),
    elevation: Math.round(
      (Math.atan2(y, Math.hypot(x, z)) * 180) / Math.PI,
    ),
  };
}

const ldrawLibraryBase =
  "https://raw.githubusercontent.com/gkjohnson/ldraw-parts-library/master/complete/ldraw/";

function groupForMesh(mesh) {
  let current = mesh;
  while (current) {
    // We use step numbers to group parts.
    const stepNumber = current.userData.buildingStep;
    
    if (stepNumber >= 0) {
      return PROPOSED_GROUPS[stepNumber].id;
    }
    current = current.parent;
  }
  return "body";
}

function createColorApplier(model) {
  const meshesByGroup = new Map(PROPOSED_GROUPS.map((group) => [group.id, []]));
  const originalColors = new Map();

  model.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    const groupId = groupForMesh(object);
    meshesByGroup.get(groupId).push(object);

    const originalMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    const instanceMaterials = originalMaterials.map((material) =>
      material.clone(),
    );
    for (const material of instanceMaterials) {
      if (material instanceof MeshStandardMaterial) {
        originalColors.set(material, material.color.clone());
      }
    }
    object.material = Array.isArray(object.material)
      ? instanceMaterials
      : instanceMaterials[0];
  });

  return (selections) => {
    for (const group of PROPOSED_GROUPS) {
      const color = getGroupColorHex(group.id, selections);
      for (const mesh of meshesByGroup.get(group.id)) {
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const material of materials) {
          if (material instanceof MeshStandardMaterial) {
            if (color === null) {
              material.color.copy(originalColors.get(material));
            } else {
              material.color.set(color);
            }
            material.needsUpdate = true;
          }
        }
      }
    }
  };
}

function disposeModel(model) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }
    object.geometry.dispose();
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      material.dispose();
    }
  });
}

function KartViewer({ selections, viewAngle, onViewAngleChange }) {
  const hostRef = useRef(null);
  const colorApplierRef = useRef(null);
  const selectionsRef = useRef(selections);
  const viewAngleRef = useRef(viewAngle);
  const onViewAngleChangeRef = useRef(onViewAngleChange);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const viewTransitionRef = useRef(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadState, setLoadState] = useState({
    status: "loading",
    message: "Loading kart model and LDraw parts…",
  });

  useEffect(() => {
    selectionsRef.current = selections;
  }, [selections]);

  useEffect(() => {
    viewAngleRef.current = viewAngle;
    if (viewAngle && cameraRef.current && controlsRef.current) {
      rotateToView(
        cameraRef.current,
        controlsRef.current,
        viewAngle,
        viewTransitionRef,
      );
    }
  }, [viewAngle]);

  useEffect(() => {
    onViewAngleChangeRef.current = onViewAngleChange;
  }, [onViewAngleChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return undefined;
    }

    let active = true;
    let viewerReady = false;
    let model = null;
    let renderer;
    let controls;
    let resizeObserver;
    const scene = new Scene();
    scene.background = new Color("#111820");

    const camera = new PerspectiveCamera(38, 1, 0.1, 4000);
    cameraRef.current = camera;
    const ambientLight = new AmbientLight("#ffffff", 2.1);
    const keyLight = new DirectionalLight("#ffffff", 3.2);
    keyLight.position.set(170, 230, 160);
    const fillLight = new DirectionalLight("#83a4cb", 1.5);
    fillLight.position.set(-180, 90, -140);
    scene.add(ambientLight, keyLight, fillLight);

    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      const details =
        error instanceof Error ? error.message : "WebGL is unavailable.";
      setLoadState({
        status: "error",
        message: `Could not start the 3D viewer: ${details}`,
      });
      return undefined;
    }

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.className = "kart-canvas";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D MODE Kart");
    host.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 70;
    controls.maxDistance = 620;
    controls.enablePan = false;
    const stopViewTransition = () => {
      viewTransitionRef.current = null;
    };
    controls.addEventListener("start", stopViewTransition);

    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight, false);
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();
    let lastReportedViewAngle = null;
    renderer.setAnimationLoop(() => {
      const now = performance.now();
      updateViewTransition(camera, viewTransitionRef, now);
      controls.update();
      if (viewerReady) {
        const currentViewAngle = getCurrentViewAngle(camera, controls);
        if (
          !lastReportedViewAngle ||
          currentViewAngle.azimuth !== lastReportedViewAngle.azimuth ||
          currentViewAngle.elevation !== lastReportedViewAngle.elevation
        ) {
          lastReportedViewAngle = currentViewAngle;
          onViewAngleChangeRef.current(currentViewAngle);
        }
      }
      renderer.render(scene, camera);
    });

    const loadModel = async () => {
      try {
        const loader = new LDrawLoader();
        loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
        loader.setPath(ldrawLibraryBase);
        await loader.preloadMaterials("LDConfig.ldr");
        loader.setPath("");
        loader.setPartsLibraryPath(ldrawLibraryBase);
        const loadedModel = await loader.loadAsync(
          `${import.meta.env.BASE_URL}kart.ldr`,
        );
        if (!active) {
          disposeModel(loadedModel);
          return;
        }

        model = loadedModel;
        model.rotation.x = Math.PI;
        const bounds = new Box3().setFromObject(model);
        const center = bounds.getCenter(new Vector3());
        const size = bounds.getSize(new Vector3());
        const largestDimension = Math.max(size.x, size.y, size.z);
        model.position.sub(center);
        scene.add(model);

        camera.position.set(
          largestDimension * 1.2,
          largestDimension * 0.82,
          largestDimension * 1.55,
        );
        camera.far = largestDimension * 24;
        camera.updateProjectionMatrix();
        controls.target.set(0, 0, 0);
        controls.minDistance = largestDimension * 0.48;
        controls.maxDistance = largestDimension * 4.5;
        controls.update();
        if (viewAngleRef.current) {
          rotateToView(
            camera,
            controls,
            viewAngleRef.current,
            viewTransitionRef,
          );
        }
        viewerReady = true;

        colorApplierRef.current = createColorApplier(model);
        colorApplierRef.current(selectionsRef.current);
        setLoadState({ status: "ready", message: "Model loaded" });
      } catch (error) {
        if (!active) return;
        const details =
          error instanceof Error ? error.message : "Unknown loading error.";
        setLoadState({
          status: "error",
          message: `Could not load the kart or its LDraw parts: ${details}`,
        });
      }
    };

    void loadModel();

    return () => {
      active = false;
      colorApplierRef.current = null;
      viewTransitionRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
      resizeObserver.disconnect();
      controls.dispose();
      renderer.setAnimationLoop(null);
      if (model) {
        scene.remove(model);
        disposeModel(model);
      }
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [loadAttempt]);

    useEffect(() => {
      colorApplierRef.current?.(selections);
    }, [selections]);

  return (
    <div className="viewer-surface">
      <div className="viewer-host" ref={hostRef} />
      {loadState.status !== "ready" && (
        <div
          className={`viewer-message viewer-message--${loadState.status}`}
          role={loadState.status === "error" ? "alert" : "status"}
        >
          <span className="viewer-message-mark" aria-hidden="true">
            {loadState.status === "error" ? "!" : ""}
          </span>
          <p>{loadState.message}</p>
          {loadState.status === "error" && (
            <button
              type="button"
              onClick={() => {
                setLoadState({
                  status: "loading",
                  message: "Loading kart model and LDraw parts…",
                });
                setLoadAttempt((value) => value + 1);
              }}
            >
              Retry loading model
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default KartViewer;
