"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";

export type StudioSceneId =
  | "exterior"
  | "profile"
  | "cutaway"
  | "flight"
  | "reassembly";

export type CutawayFocus = "seating" | "baggage" | "amenities";

interface AircraftThreeStageProps {
  aircraft: PublicCatalogueAircraft;
  activeScene: StudioSceneId;
  progress: number;
  selectedSeatId: string | null;
  cutawayFocus: CutawayFocus;
  reducedMotion: boolean;
  onSelectSeat: (seatId: string) => void;
  onSelectBaggage: () => void;
  onReady?: () => void;
  onFallbackRequired: () => void;
}

const SCENE_CAMERAS: Record<
  StudioSceneId,
  { pos: [number, number, number]; target: [number, number, number]; roll: number; pitch: number }
> = {
  exterior: { pos: [3.9, 1.35, 4.1], target: [0, 0.12, 0], roll: 0, pitch: 0 },
  profile: { pos: [5.2, 0.45, 0.15], target: [0, 0.1, 0], roll: 0, pitch: 0 },
  cutaway: { pos: [2.85, 2.35, 2.45], target: [0, 0.08, 0], roll: 0, pitch: 0 },
  flight: { pos: [4.1, 1.15, 3.3], target: [0, 0.25, 0], roll: -0.14, pitch: -0.06 },
  reassembly: { pos: [3.75, 1.25, 3.85], target: [0, 0.1, 0], roll: 0, pitch: 0 },
};

function canCreateWebGL(canvas: HTMLCanvasElement): boolean {
  try {
    const ctx =
      canvas.getContext("webgl2", { antialias: true, alpha: true }) ||
      canvas.getContext("webgl", { antialias: true, alpha: true });
    return Boolean(ctx);
  } catch {
    return false;
  }
}

export function AircraftThreeStage({
  aircraft,
  activeScene,
  progress,
  selectedSeatId,
  cutawayFocus,
  reducedMotion,
  onSelectSeat,
  onSelectBaggage,
  onReady,
  onFallbackRequired,
}: AircraftThreeStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    activeScene,
    progress,
    selectedSeatId,
    cutawayFocus,
    reducedMotion,
  });
  stateRef.current = {
    activeScene,
    progress,
    selectedSeatId,
    cutawayFocus,
    reducedMotion,
  };

  const callbacksRef = useRef({
    onSelectSeat,
    onSelectBaggage,
    onReady,
    onFallbackRequired,
  });
  callbacksRef.current = {
    onSelectSeat,
    onSelectBaggage,
    onReady,
    onFallbackRequired,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    if (!canCreateWebGL(canvas)) {
      callbacksRef.current.onFallbackRequired();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      callbacksRef.current.onFallbackRequired();
      return;
    }

    container.appendChild(canvas);

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(260, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(...SCENE_CAMERAS.exterior.pos);

    // Ivory Studio Lighting
    const hemi = new THREE.HemisphereLight("#fffcf7", "#d8cfc2", 1.25);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#fff8ed", 1.85);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#e8d9c0", 0.75);
    rimLight.position.set(-4.2, 2.8, -3.5);
    scene.add(rimLight);

    // Soft feathered studio floor contact shadow via radial CanvasTexture
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
      grad.addColorStop(0, "rgba(16, 28, 44, 0.24)");
      grad.addColorStop(0.45, "rgba(16, 28, 44, 0.09)");
      grad.addColorStop(1, "rgba(16, 28, 44, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -0.52, 0);
    shadowDisc.scale.set(0.9, 1.35, 1);
    scene.add(shadowDisc);

    // Root aircraft pivot
    const aircraftRoot = new THREE.Group();
    scene.add(aircraftRoot);

    const upperShellGroup = new THREE.Group();
    const lowerCoreGroup = new THREE.Group();
    const cutawayDeckGroup = new THREE.Group();
    const rotorGroup = new THREE.Group();
    const tailRotorGroup = new THREE.Group();
    const glbGroup = new THREE.Group();

    aircraftRoot.add(lowerCoreGroup);
    aircraftRoot.add(upperShellGroup);
    aircraftRoot.add(cutawayDeckGroup);
    aircraftRoot.add(glbGroup);

    // Materials (Ivory pearl airframe, midnight navy accents, champagne trim)
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: "#f7f3ea",
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    });
    const crownMat = new THREE.MeshPhysicalMaterial({
      color: "#fbf8f1",
      roughness: 0.25,
      metalness: 0.12,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 1,
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: "#101c2c",
      roughness: 0.38,
      metalness: 0.35,
    });
    const champagneMat = new THREE.MeshStandardMaterial({
      color: "#b29564",
      roughness: 0.3,
      metalness: 0.75,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#182738",
      roughness: 0.12,
      metalness: 0.2,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.85,
    });
    const floorDeckMat = new THREE.MeshStandardMaterial({
      color: "#dfd5c6",
      roughness: 0.85,
      metalness: 0.05,
    });
    const baggageMat = new THREE.MeshStandardMaterial({
      color: "#8f7348",
      roughness: 0.45,
      metalness: 0.2,
    });

    const interactiveMeshes: THREE.Mesh[] = [];
    const seatMaterialById = new Map<string, THREE.MeshStandardMaterial>();
    const glbMaterials: THREE.Material[] = [];
    const propGroups: THREE.Object3D[] = [];

    // Build illustrative interior seats + baggage deck (shared across all aircraft)
    const deckLen = aircraft.isHelicopter ? 1.5 : 2.35;
    const deckWidth = aircraft.isHelicopter ? 0.84 : 0.76;
    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(deckWidth, 0.04, deckLen),
      floorDeckMat
    );
    floorMesh.position.set(0, -0.05, 0);
    cutawayDeckGroup.add(floorMesh);

    const baggageMesh = new THREE.Mesh(
      new THREE.BoxGeometry(deckWidth * 0.72, 0.24, 0.42),
      baggageMat
    );
    baggageMesh.position.set(0, 0.09, deckLen * 0.45);
    baggageMesh.userData = { kind: "baggage" };
    cutawayDeckGroup.add(baggageMesh);
    interactiveMeshes.push(baggageMesh);

    for (const seat of aircraft.seats) {
      const sMat = new THREE.MeshStandardMaterial({
        color: "#ebe2d2",
        roughness: 0.55,
        metalness: 0.08,
      });
      seatMaterialById.set(seat.id, sMat);
      const seatMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.2, 0.19),
        sMat
      );
      seatMesh.position.set(seat.position[0], seat.position[1], seat.position[2]);
      seatMesh.userData = { kind: "seat", seatId: seat.id };
      cutawayDeckGroup.add(seatMesh);
      interactiveMeshes.push(seatMesh);
    }

    const buildProceduralAirframe = () => {
      const arch = aircraft.assets3d.airframeArchetype;
      if (aircraft.isHelicopter) {
        const isHeavy = arch === "heli-heavy";
        const isWheeled = arch === "heli-wheeled" || isHeavy;
        const bodyScale = isHeavy ? 1.15 : 1.0;

        // Lower fuselage tub
        const lowerTub = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.46 * bodyScale, 1.35 * bodyScale, 10, 20),
          hullMat
        );
        lowerTub.rotation.x = Math.PI / 2;
        lowerTub.scale.set(1.02, 1, 0.72);
        lowerTub.position.set(0, -0.04, 0);
        lowerCoreGroup.add(lowerTub);

        // Separable upper crown & cabin roof
        const upperCrown = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.45 * bodyScale, 1.2 * bodyScale, 10, 20),
          crownMat
        );
        upperCrown.rotation.x = Math.PI / 2;
        upperCrown.scale.set(1.0, 1, 0.52);
        upperCrown.position.set(0, 0.16 * bodyScale, -0.04);
        upperShellGroup.add(upperCrown);

        // Panoramic cockpit nose canopy
        const canopy = new THREE.Mesh(
          new THREE.SphereGeometry(0.43 * bodyScale, 20, 14),
          glassMat
        );
        canopy.scale.set(0.95, 0.72, 1.15);
        canopy.position.set(0, 0.06 * bodyScale, -0.78 * bodyScale);
        upperShellGroup.add(canopy);

        // Champagne pinstripe
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.94 * bodyScale, 0.035, 1.55 * bodyScale),
          champagneMat
        );
        stripe.position.set(0, -0.02, -0.02);
        lowerCoreGroup.add(stripe);

        // Twin or single turbine housing
        const cowling = new THREE.Mesh(
          new THREE.BoxGeometry(0.52 * bodyScale, 0.24 * bodyScale, 0.95 * bodyScale),
          navyMat
        );
        cowling.position.set(0, 0.4 * bodyScale, 0.15 * bodyScale);
        upperShellGroup.add(cowling);

        // Tail boom
        const boom = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08 * bodyScale, 0.16 * bodyScale, 1.95 * bodyScale, 14),
          hullMat
        );
        boom.rotation.x = Math.PI / 2;
        boom.position.set(0, 0.14 * bodyScale, 1.55 * bodyScale);
        lowerCoreGroup.add(boom);

        // Vertical fin
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.56 * bodyScale, 0.34 * bodyScale),
          navyMat
        );
        fin.position.set(0, 0.36 * bodyScale, 2.42 * bodyScale);
        fin.rotation.x = -0.25;
        lowerCoreGroup.add(fin);

        // Horizontal stabilizer
        const hStab = new THREE.Mesh(
          new THREE.BoxGeometry(0.86 * bodyScale, 0.035, 0.22),
          champagneMat
        );
        hStab.position.set(0, 0.16 * bodyScale, 2.15 * bodyScale);
        lowerCoreGroup.add(hStab);

        // Main rotor hub + blades
        rotorGroup.position.set(0, 0.58 * bodyScale, -0.05);
        const mast = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.06, 0.18, 12),
          champagneMat
        );
        rotorGroup.add(mast);

        const bladeCount = isHeavy ? 5 : 4;
        for (let b = 0; b < bladeCount; b += 1) {
          const bladePivot = new THREE.Group();
          bladePivot.rotation.y = (b / bladeCount) * Math.PI * 2;
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.015, 2.25 * bodyScale),
            navyMat
          );
          blade.position.set(0, 0.04, 1.12 * bodyScale);
          bladePivot.add(blade);
          rotorGroup.add(bladePivot);
        }
        upperShellGroup.add(rotorGroup);

        // Tail rotor
        tailRotorGroup.position.set(0.09, 0.45 * bodyScale, 2.45 * bodyScale);
        for (let t = 0; t < 2; t += 1) {
          const tb = new THREE.Mesh(
            new THREE.BoxGeometry(0.015, 0.42 * bodyScale, 0.06),
            champagneMat
          );
          tb.rotation.x = (t * Math.PI) / 2;
          tailRotorGroup.add(tb);
        }
        lowerCoreGroup.add(tailRotorGroup);

        // Landing gear: wheeled sponsons or skids
        if (isWheeled) {
          for (const side of [-1, 1]) {
            const sponson = new THREE.Mesh(
              new THREE.BoxGeometry(0.24, 0.18, 0.68),
              hullMat
            );
            sponson.position.set(side * 0.48 * bodyScale, -0.25, 0.15);
            lowerCoreGroup.add(sponson);
            const wheel = new THREE.Mesh(
              new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14),
              navyMat
            );
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(side * 0.48 * bodyScale, -0.39, 0.18);
            lowerCoreGroup.add(wheel);
          }
          const noseWheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14),
            navyMat
          );
          noseWheel.rotation.z = Math.PI / 2;
          noseWheel.position.set(0, -0.39, -0.78 * bodyScale);
          lowerCoreGroup.add(noseWheel);
        } else {
          for (const side of [-1, 1]) {
            const skid = new THREE.Mesh(
              new THREE.CylinderGeometry(0.028, 0.028, 1.85, 10),
              navyMat
            );
            skid.rotation.x = Math.PI / 2;
            skid.position.set(side * 0.44, -0.44, -0.05);
            lowerCoreGroup.add(skid);
            for (const zStrut of [-0.45, 0.35]) {
              const strut = new THREE.Mesh(
                new THREE.CylinderGeometry(0.022, 0.022, 0.36, 8),
                champagneMat
              );
              strut.position.set(side * 0.38, -0.27, zStrut);
              strut.rotation.z = side * 0.32;
              lowerCoreGroup.add(strut);
            }
          }
        }
      } else {
        // Fixed-wing jet / turboprop / airliner
        const isLong = arch === "jet-long" || arch === "airliner";
        const isTurboprop = arch === "turboprop";
        const fuseLen = isLong ? 2.9 : 2.35;
        const fuseRad = arch === "airliner" ? 0.46 : 0.37;

        // Lower fuselage shell
        const lowerFuse = new THREE.Mesh(
          new THREE.CylinderGeometry(fuseRad, fuseRad, fuseLen, 22, 1, false, 0, Math.PI),
          hullMat
        );
        lowerFuse.rotation.x = Math.PI / 2;
        lowerFuse.rotation.z = Math.PI / 2;
        lowerCoreGroup.add(lowerFuse);

        // Separable upper fuselage crown
        const upperFuse = new THREE.Mesh(
          new THREE.CylinderGeometry(fuseRad, fuseRad, fuseLen, 22, 1, false, 0, Math.PI),
          crownMat
        );
        upperFuse.rotation.x = Math.PI / 2;
        upperFuse.rotation.z = -Math.PI / 2;
        upperShellGroup.add(upperFuse);

        // Nose cone + cockpit windshield
        const nose = new THREE.Mesh(
          new THREE.ConeGeometry(fuseRad, 0.72, 22),
          hullMat
        );
        nose.rotation.x = -Math.PI / 2;
        nose.position.set(0, -0.02, -fuseLen / 2 - 0.34);
        lowerCoreGroup.add(nose);

        const windshield = new THREE.Mesh(
          new THREE.SphereGeometry(fuseRad * 0.84, 16, 12),
          glassMat
        );
        windshield.scale.set(0.96, 0.55, 0.72);
        windshield.position.set(0, 0.13, -fuseLen / 2 - 0.08);
        upperShellGroup.add(windshield);

        // Tail cone
        const tailCone = new THREE.Mesh(
          new THREE.ConeGeometry(fuseRad, 0.78, 22),
          hullMat
        );
        tailCone.rotation.x = Math.PI / 2;
        tailCone.position.set(0, 0.02, fuseLen / 2 + 0.38);
        lowerCoreGroup.add(tailCone);

        // Champagne livery cheatline
        for (const side of [-1, 1]) {
          const cheatline = new THREE.Mesh(
            new THREE.BoxGeometry(0.015, 0.032, fuseLen * 0.92),
            champagneMat
          );
          cheatline.position.set(side * fuseRad * 0.98, 0.02, 0);
          lowerCoreGroup.add(cheatline);
        }

        // Swept or straight wings
        const wingSpan = isLong ? 2.45 : 1.95;
        const sweep = isTurboprop ? 0.08 : 0.42;
        for (const side of [-1, 1]) {
          const wing = new THREE.Mesh(
            new THREE.BoxGeometry(wingSpan, 0.055, 0.58),
            hullMat
          );
          wing.position.set(side * (wingSpan / 2 + fuseRad * 0.65), -0.14, 0.12);
          wing.rotation.y = side * -sweep;
          wing.rotation.z = side * 0.04;
          lowerCoreGroup.add(wing);

          if (!isTurboprop) {
            const winglet = new THREE.Mesh(
              new THREE.BoxGeometry(0.035, 0.28, 0.2),
              navyMat
            );
            winglet.position.set(
              side * (wingSpan + fuseRad * 0.55),
              0.04,
              0.12 + sweep * (wingSpan * 0.55)
            );
            winglet.rotation.z = side * -0.2;
            lowerCoreGroup.add(winglet);
          }
        }

        // Vertical tail + T-tail horizontal stabilizer
        const vTail = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.72, 0.52),
          navyMat
        );
        vTail.position.set(0, 0.46, fuseLen / 2 + 0.34);
        vTail.rotation.x = -0.35;
        lowerCoreGroup.add(vTail);

        const hTail = new THREE.Mesh(
          new THREE.BoxGeometry(1.25, 0.04, 0.28),
          hullMat
        );
        hTail.position.set(0, arch === "jet-swept" ? 0.34 : 0.78, fuseLen / 2 + 0.48);
        lowerCoreGroup.add(hTail);

        // Engines (rear nacelles for business jets, underwing for airliners/turboprops)
        if (arch === "airliner" || isTurboprop) {
          for (const side of [-1, 1]) {
            const nacelle = new THREE.Mesh(
              new THREE.CylinderGeometry(0.14, 0.12, 0.68, 16),
              navyMat
            );
            nacelle.rotation.x = Math.PI / 2;
            nacelle.position.set(side * 0.85, -0.22, -0.05);
            lowerCoreGroup.add(nacelle);
            const ring = new THREE.Mesh(
              new THREE.RingGeometry(0.11, 0.145, 20),
              champagneMat
            );
            ring.position.set(side * 0.85, -0.22, -0.4);
            ring.rotation.y = Math.PI;
            lowerCoreGroup.add(ring);
          }
        } else {
          for (const side of [-1, 1]) {
            const nacelle = new THREE.Mesh(
              new THREE.CylinderGeometry(0.14, 0.11, 0.72, 16),
              hullMat
            );
            nacelle.rotation.x = Math.PI / 2;
            nacelle.position.set(side * 0.52, 0.1, fuseLen / 2 - 0.1);
            lowerCoreGroup.add(nacelle);
            const ring = new THREE.Mesh(
              new THREE.RingGeometry(0.11, 0.145, 20),
              champagneMat
            );
            ring.position.set(side * 0.52, 0.1, fuseLen / 2 - 0.47);
            ring.rotation.y = Math.PI;
            lowerCoreGroup.add(ring);
          }
        }
      }
    };

    const hasRealGlb =
      aircraft.assets3d.mode === "real-glb-with-cutaway" &&
      Boolean(aircraft.assets3d.desktopGlbUrl);

    let disposed = false;

    if (hasRealGlb && aircraft.assets3d.desktopGlbUrl) {
      const isMobile = window.innerWidth < 768;
      const glbUrl =
        isMobile && aircraft.assets3d.mobileGlbUrl
          ? aircraft.assets3d.mobileGlbUrl
          : aircraft.assets3d.desktopGlbUrl;

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      loader.load(
        glbUrl,
        (gltf) => {
          if (disposed) return;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const normScale = 3.4 / maxDim;
          model.scale.set(normScale, normScale, normScale);
          model.position.set(
            -center.x * normScale,
            -center.y * normScale,
            -center.z * normScale
          );
          model.traverse((obj) => {
            if (obj.name.startsWith("prop_")) {
              propGroups.push(obj);
            }
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh && mesh.material) {
              const mats = Array.isArray(mesh.material)
                ? mesh.material
                : [mesh.material];
              for (const m of mats) {
                m.transparent = true;
                glbMaterials.push(m);
              }
            }
          });
          glbGroup.add(model);
          callbacksRef.current.onReady?.();
        },
        undefined,
        () => {
          if (disposed) return;
          // Graceful fallback to procedural geometry if GLB fails to load
          buildProceduralAirframe();
          callbacksRef.current.onReady?.();
        }
      );
    } else {
      buildProceduralAirframe();
      callbacksRef.current.onReady?.();
    }

    // Raycaster for seat & baggage picking in cutaway mode
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      if (stateRef.current.activeScene !== "cutaway") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const first = hits[0];
      if (!first) return;
      const kind = first.object.userData.kind;
      if (kind === "seat" && typeof first.object.userData.seatId === "string") {
        callbacksRef.current.onSelectSeat(first.object.userData.seatId);
      } else if (kind === "baggage") {
        callbacksRef.current.onSelectBaggage();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      callbacksRef.current.onFallbackRequired();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("webglcontextlost", onContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(280, entry.contentRect.width);
      const h = Math.max(240, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const currentCamPos = new THREE.Vector3(...SCENE_CAMERAS.exterior.pos);
    const targetCamPos = new THREE.Vector3(...SCENE_CAMERAS.exterior.pos);
    const currentLook = new THREE.Vector3(...SCENE_CAMERAS.exterior.target);
    const targetLook = new THREE.Vector3(...SCENE_CAMERAS.exterior.target);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const {
        activeScene: sc,
        selectedSeatId: selSeat,
        cutawayFocus: focus,
        reducedMotion: rm,
      } = stateRef.current;
      const preset = SCENE_CAMERAS[sc];
      targetCamPos.set(...preset.pos);
      targetLook.set(...preset.target);

      const lerpAlpha = rm ? 1 : Math.min(1, dt * 6.5);
      currentCamPos.lerp(targetCamPos, lerpAlpha);
      currentLook.lerp(targetLook, lerpAlpha);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLook);

      // Aircraft attitude
      aircraftRoot.rotation.z += (preset.roll - aircraftRoot.rotation.z) * lerpAlpha;
      aircraftRoot.rotation.x += (preset.pitch - aircraftRoot.rotation.x) * lerpAlpha;
      const targetElevation = sc === "flight" ? 0.22 : 0;
      aircraftRoot.position.y +=
        (targetElevation - aircraftRoot.position.y) * lerpAlpha;

      // Cutaway shell reveal / reassembly
      const isCutaway = sc === "cutaway";
      const targetCrownLift = isCutaway ? 0.88 : 0;
      const targetCrownOpacity = isCutaway ? 0.14 : 1;
      upperShellGroup.position.y +=
        (targetCrownLift - upperShellGroup.position.y) * lerpAlpha;
      crownMat.opacity += (targetCrownOpacity - crownMat.opacity) * lerpAlpha;

      // For GLB models, gently ghost exterior in cutaway so interior deck is inspectable
      if (glbMaterials.length > 0) {
        const targetGlbOpacity = isCutaway ? 0.22 : 1;
        for (const m of glbMaterials) {
          m.opacity += (targetGlbOpacity - m.opacity) * lerpAlpha;
        }
        cutawayDeckGroup.visible = isCutaway;
      } else {
        cutawayDeckGroup.visible = true;
      }

      // Highlight selected seat / baggage
      for (const [id, mat] of seatMaterialById.entries()) {
        const isSelected = id === selSeat && focus === "seating";
        mat.color.set(isSelected ? "#b29564" : "#ebe2d2");
        mat.emissive.set(isSelected ? "#b29564" : "#000000");
        mat.emissiveIntensity = isSelected ? 0.32 : 0;
      }
      baggageMat.color.set(focus === "baggage" ? "#b29564" : "#7e6542");
      baggageMat.emissive.set(focus === "baggage" ? "#b29564" : "#000000");
      baggageMat.emissiveIntensity = focus === "baggage" ? 0.35 : 0;

      // Rotor / propeller spin in flight mode when motion is enabled
      if (aircraft.isHelicopter && sc === "flight" && !rm) {
        rotorGroup.rotation.y += dt * 11;
        tailRotorGroup.rotation.x += dt * 18;
      }
      if (propGroups.length > 0 && sc === "flight" && !rm) {
        for (const prop of propGroups) {
          prop.rotation.z += dt * 16;
        }
      }

      // Contact shadow softens in flight
      shadowMat.opacity = sc === "flight" ? 0.35 : 0.92;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          for (const m of mats) m?.dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [aircraft]);

  return (
    <div
      ref={containerRef}
      data-testid="aircraft-three-stage"
      aria-label={`Interactive 3D studio stage for ${aircraft.displayTitle}`}
      className="relative h-full w-full select-none"
    />
  );
}
