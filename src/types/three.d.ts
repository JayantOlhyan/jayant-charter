declare module "three" {
  export const SRGBColorSpace: string;
  export const ACESFilmicToneMapping: number;
  export const PCFSoftShadowMap: number;
  export const DoubleSide: number;

  export class Color {
    constructor(color?: string | number);
    set(color: string | number): this;
  }

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): this;
  }

  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    copy(v: Vector3): this;
    sub(v: Vector3): this;
    clone(): Vector3;
    lerp(v: Vector3, alpha: number): this;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
  }

  export class Box3 {
    min: Vector3;
    max: Vector3;
    setFromObject(object: Object3D): this;
    getCenter(target: Vector3): Vector3;
    getSize(target: Vector3): Vector3;
  }

  export class Object3D {
    name: string;
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    visible: boolean;
    castShadow: boolean;
    receiveShadow: boolean;
    userData: Record<string, unknown>;
    children: Object3D[];
    add(...object: Object3D[]): this;
    remove(...object: Object3D[]): this;
    traverse(callback: (object: Object3D) => void): void;
  }

  export class Group extends Object3D {
    constructor();
  }

  export class Scene extends Object3D {
    background: Color | null;
    constructor();
  }

  export class Camera extends Object3D {
    lookAt(x: number | Vector3, y?: number, z?: number): void;
  }

  export class PerspectiveCamera extends Camera {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    depthWrite: boolean;
    side: number;
    color?: Color;
    emissive?: Color;
    emissiveIntensity?: number;
    dispose(): void;
  }

  export interface MeshStandardMaterialParameters {
    color?: string | number;
    metalness?: number;
    roughness?: number;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    side?: number;
    emissive?: string | number;
    emissiveIntensity?: number;
    map?: Texture | null;
  }

  export class MeshStandardMaterial extends Material {
    metalness: number;
    roughness: number;
    declare color: Color;
    declare emissive: Color;
    declare emissiveIntensity: number;
    constructor(parameters?: MeshStandardMaterialParameters);
  }

  export interface MeshPhysicalMaterialParameters extends MeshStandardMaterialParameters {
    clearcoat?: number;
    clearcoatRoughness?: number;
  }

  export class MeshPhysicalMaterial extends MeshStandardMaterial {
    clearcoat: number;
    clearcoatRoughness: number;
    constructor(parameters?: MeshPhysicalMaterialParameters);
  }

  export interface MeshBasicMaterialParameters {
    color?: string | number;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    side?: number;
    map?: Texture | null;
  }

  export class MeshBasicMaterial extends Material {
    declare color: Color;
    constructor(parameters?: MeshBasicMaterialParameters);
  }

  export class BufferGeometry {
    rotateX(angle: number): this;
    rotateY(angle: number): this;
    rotateZ(angle: number): this;
    translate(x: number, y: number, z: number): this;
    scale(x: number, y: number, z: number): this;
    dispose(): void;
  }

  export class BoxGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, depth?: number);
  }

  export class CylinderGeometry extends BufferGeometry {
    constructor(
      radiusTop?: number,
      radiusBottom?: number,
      height?: number,
      radialSegments?: number,
      heightSegments?: number,
      openEnded?: boolean,
      thetaStart?: number,
      thetaLength?: number
    );
  }

  export class SphereGeometry extends BufferGeometry {
    constructor(
      radius?: number,
      widthSegments?: number,
      heightSegments?: number,
      phiStart?: number,
      phiLength?: number,
      thetaStart?: number,
      thetaLength?: number
    );
  }

  export class CapsuleGeometry extends BufferGeometry {
    constructor(
      radius?: number,
      length?: number,
      capSegments?: number,
      radialSegments?: number
    );
  }

  export class ConeGeometry extends BufferGeometry {
    constructor(radius?: number, height?: number, radialSegments?: number);
  }

  export class PlaneGeometry extends BufferGeometry {
    constructor(width?: number, height?: number);
  }

  export class RingGeometry extends BufferGeometry {
    constructor(innerRadius?: number, outerRadius?: number, thetaSegments?: number);
  }

  export class Shape {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): this;
    closePath(): this;
  }

  export class ExtrudeGeometry extends BufferGeometry {
    constructor(
      shapes: Shape | Shape[],
      options?: {
        depth?: number;
        bevelEnabled?: boolean;
        bevelThickness?: number;
        bevelSize?: number;
        bevelSegments?: number;
      }
    );
  }

  export class Mesh extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
    isMesh?: boolean;
    constructor(geometry?: BufferGeometry, material?: Material | Material[]);
  }

  export class Texture {
    dispose(): void;
  }

  export class CanvasTexture extends Texture {
    constructor(canvas: HTMLCanvasElement);
  }

  export class AmbientLight extends Object3D {
    constructor(color?: string | number, intensity?: number);
  }

  export class HemisphereLight extends Object3D {
    constructor(
      skyColor?: string | number,
      groundColor?: string | number,
      intensity?: number
    );
  }

  export class DirectionalLight extends Object3D {
    shadow: {
      mapSize: { width: number; height: number };
      camera: {
        near: number;
        far: number;
        left: number;
        right: number;
        top: number;
        bottom: number;
      };
      bias: number;
    };
    constructor(color?: string | number, intensity?: number);
  }

  export interface Intersection {
    distance: number;
    point: Vector3;
    object: Object3D;
  }

  export class Raycaster {
    setFromCamera(coords: Vector2, camera: Camera): void;
    intersectObjects(objects: Object3D[], recursive?: boolean): Intersection[];
  }

  export class WebGLRenderer {
    domElement: HTMLCanvasElement;
    outputColorSpace: string;
    toneMapping: number;
    toneMappingExposure: number;
    shadowMap: {
      enabled: boolean;
      type: number;
    };
    constructor(parameters?: {
      canvas?: HTMLCanvasElement;
      antialias?: boolean;
      alpha?: boolean;
      powerPreference?: string;
    });
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: Camera): void;
    dispose(): void;
  }
}

declare module "three/examples/jsm/loaders/GLTFLoader.js" {
  import type { Group } from "three";

  export interface GLTFResult {
    scene: Group;
  }

  export class GLTFLoader {
    setMeshoptDecoder(decoder: unknown): this;
    load(
      url: string,
      onLoad: (gltf: GLTFResult) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (error: unknown) => void
    ): void;
  }
}

declare module "three/examples/jsm/libs/meshopt_decoder.module.js" {
  export const MeshoptDecoder: unknown;
}
