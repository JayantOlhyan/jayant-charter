import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// Lightweight Node FileReader polyfill for Three.js GLTFExporter binary export
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (typeof this.onloadend === "function") {
          this.onloadend({ target: this });
        }
      });
    }
  };
}

const OUT_DIR = path.join(process.cwd(), "public", "models", "v1", "detailed");
fs.mkdirSync(OUT_DIR, { recursive: true });

function createPalette() {
  return {
    ivoryHull: new THREE.MeshStandardMaterial({
      name: "ivory_hull",
      color: 0xf4f1ea,
      roughness: 0.3,
      metalness: 0.14,
    }),
    ivoryCrown: new THREE.MeshStandardMaterial({
      name: "ivory_crown",
      color: 0xfbf8f1,
      roughness: 0.26,
      metalness: 0.12,
    }),
    navyAccent: new THREE.MeshStandardMaterial({
      name: "navy_accent",
      color: 0x101c2c,
      roughness: 0.36,
      metalness: 0.32,
    }),
    champagne: new THREE.MeshStandardMaterial({
      name: "champagne_trim",
      color: 0xb29564,
      roughness: 0.28,
      metalness: 0.72,
    }),
    aluminum: new THREE.MeshStandardMaterial({
      name: "satin_aluminum",
      color: 0xc9cfd6,
      roughness: 0.25,
      metalness: 0.82,
    }),
    glass: new THREE.MeshStandardMaterial({
      name: "smoked_glass",
      color: 0x162434,
      roughness: 0.12,
      metalness: 0.35,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      name: "dark_exhaust",
      color: 0x1f252e,
      roughness: 0.45,
      metalness: 0.65,
    }),
  };
}

/**
 * Create a smooth LatheGeometry fuselage aligned along +Z (nose) to -Z (tail).
 * profilePoints: array of [zCoord, radius] ordered from nose (+Z) to tail (-Z).
 */
function createFuselageLathe(profilePoints, radialSegments = 32) {
  // LatheGeometry revolves around +Y; we map y_lathe = zCoord, x_lathe = radius, then rotateX(Math.PI/2)
  const pts = profilePoints.map(([z, r]) => new THREE.Vector2(Math.max(0, r), z));
  const geom = new THREE.LatheGeometry(pts, radialSegments);
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Build a swept tapered wing half extending along +X (side = 1) or -X (side = -1).
 */
function createSweptWingHalf({
  side,
  rootChord,
  tipChord,
  span,
  sweepBack,
  thicknessRoot,
  thicknessTip,
  dihedral = 0,
  material,
  leadingEdgeMat,
}) {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  // 2D planform in (x = spanwise, y = -z chordwise): +y is forward (+Z), -y is aft (-Z)
  shape.moveTo(0, rootChord * 0.5);
  shape.lineTo(span, rootChord * 0.5 - sweepBack);
  shape.lineTo(span, rootChord * 0.5 - sweepBack - tipChord);
  shape.lineTo(0, -rootChord * 0.5);
  shape.closePath();

  const avgThick = (thicknessRoot + thicknessTip) * 0.5;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: avgThick,
    bevelEnabled: true,
    bevelThickness: avgThick * 0.45,
    bevelSize: avgThick * 0.55,
    bevelSegments: 3,
    curveSegments: 8,
  });
  // Extrude is in XY with depth along +Z. RotateX(-PI/2) maps X->X (span), Y->Z (forward), Z->Y (up).
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, -avgThick * 0.5, 0);

  // Subtle taper thickness from root to tip
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = Math.min(1, Math.max(0, x / span));
    const scaleY = (thicknessRoot * (1 - t) + thicknessTip * t) / avgThick;
    pos.setY(i, pos.getY(i) * scaleY);
  }
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  if (side < 0) {
    mesh.scale.x = -1;
  }
  group.add(mesh);

  // Satin aluminum leading edge strip
  if (leadingEdgeMat) {
    const leLen = Math.hypot(span, sweepBack);
    const leGeom = new THREE.CylinderGeometry(
      thicknessRoot * 0.28,
      thicknessTip * 0.24,
      leLen,
      10
    );
    const leMesh = new THREE.Mesh(leGeom, leadingEdgeMat);
    leMesh.position.set(
      side * span * 0.5,
      0,
      rootChord * 0.5 - sweepBack * 0.5
    );
    leMesh.rotation.z = side * (Math.PI / 2);
    const sweepAngle = Math.atan2(sweepBack, span);
    leMesh.rotation.y = side * sweepAngle;
    group.add(leMesh);
  }

  group.rotation.z = side * dihedral;
  return group;
}

/**
 * Build a swept vertical tail fin in the YZ plane extending upward (+Y) and aft (-Z).
 */
function createVerticalFin({
  rootChord,
  tipChord,
  height,
  sweepBack,
  thickness,
  material,
}) {
  const shape = new THREE.Shape();
  shape.moveTo(rootChord * 0.5, 0);
  shape.lineTo(rootChord * 0.5 - sweepBack, height);
  shape.lineTo(rootChord * 0.5 - sweepBack - tipChord, height);
  shape.lineTo(-rootChord * 0.5, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.4,
    bevelSize: thickness * 0.5,
    bevelSegments: 3,
  });
  // RotateY(-PI/2) maps X->Z (chord, +forward), Y->Y (height), Z->-X (thickness)
  geom.rotateY(-Math.PI / 2);
  geom.translate(thickness * 0.5, 0, 0);
  geom.computeVertexNormals();
  return new THREE.Mesh(geom, material);
}

/**
 * Add paired port/starboard cabin windows along the fuselage.
 */
function addCabinWindows({
  parent,
  zPositions,
  y,
  halfWidth,
  winWidth,
  winHeight,
  glassMat,
  trimMat,
}) {
  const winGeom = new THREE.BoxGeometry(0.06, winHeight, winWidth);
  const frameGeom = new THREE.BoxGeometry(0.04, winHeight * 1.18, winWidth * 1.16);
  for (const z of zPositions) {
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(frameGeom, trimMat);
      frame.position.set(side * (halfWidth - 0.01), y, z);
      parent.add(frame);

      const glass = new THREE.Mesh(winGeom, glassMat);
      glass.position.set(side * halfWidth, y, z);
      parent.add(glass);
    }
  }
}

/**
 * Build a contoured turbofan engine nacelle aligned along Z (+Z intake, -Z exhaust).
 */
function createJetNacelle({
  radius,
  length,
  mats,
  name,
}) {
  const group = new THREE.Group();
  group.name = name;

  const cowlProfile = [
    [length * 0.5, radius * 0.84],
    [length * 0.42, radius * 0.98],
    [length * 0.15, radius * 1.03],
    [-length * 0.25, radius * 0.96],
    [-length * 0.46, radius * 0.78],
    [-length * 0.5, radius * 0.72],
  ];
  const cowlGeom = createFuselageLathe(cowlProfile, 24);
  const cowl = new THREE.Mesh(cowlGeom, mats.ivoryCrown);
  group.add(cowl);

  // Metallic intake lip ring
  const lipGeom = new THREE.TorusGeometry(radius * 0.87, radius * 0.09, 12, 28);
  const lip = new THREE.Mesh(lipGeom, mats.aluminum);
  lip.position.z = length * 0.48;
  group.add(lip);

  // Dark fan disc + spinner cone
  const fanGeom = new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.08, 20);
  fanGeom.rotateX(Math.PI / 2);
  const fan = new THREE.Mesh(fanGeom, mats.darkMetal);
  fan.position.z = length * 0.34;
  group.add(fan);

  const spinnerGeom = new THREE.ConeGeometry(radius * 0.24, radius * 0.36, 16);
  spinnerGeom.rotateX(Math.PI / 2);
  const spinner = new THREE.Mesh(spinnerGeom, mats.champagne);
  spinner.position.z = length * 0.44;
  group.add(spinner);

  // Rear exhaust nozzle
  const nozzleGeom = new THREE.CylinderGeometry(
    radius * 0.66,
    radius * 0.52,
    length * 0.24,
    20
  );
  nozzleGeom.rotateX(Math.PI / 2);
  const nozzle = new THREE.Mesh(nozzleGeom, mats.darkMetal);
  nozzle.position.z = -length * 0.52;
  group.add(nozzle);

  return group;
}

// ============================================================================
// 1. HAWKER 850XP (15.60m L x 16.56m span, winglets, cruciform tail, rear engines)
// ============================================================================
function buildHawker850XP() {
  const mats = createPalette();
  const root = new THREE.Group();
  root.name = "hawker_850xp_root";

  // Contoured midsize fuselage (nose +7.8, tail -7.8)
  const fuseProfile = [
    [7.8, 0.0],
    [7.45, 0.34],
    [6.85, 0.68],
    [6.0, 0.88],
    [4.8, 0.96],
    [2.5, 0.98],
    [-2.5, 0.97],
    [-4.6, 0.84],
    [-6.3, 0.54],
    [-7.55, 0.22],
    [-7.85, 0.04],
  ];
  const fuse = new THREE.Mesh(createFuselageLathe(fuseProfile, 32), mats.ivoryHull);
  fuse.name = "fuselage";
  root.add(fuse);

  // Underbelly wing-box fairing & aft dorsal spine
  const belly = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.42, 4.6),
    mats.ivoryCrown
  );
  belly.position.set(0, -0.78, -0.35);
  root.add(belly);

  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 5.2),
    mats.ivoryCrown
  );
  spine.position.set(0, 0.92, -3.2);
  root.add(spine);

  // Champagne livery cheatlines
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.075, 10.6),
      mats.champagne
    );
    stripe.position.set(side * 0.975, -0.05, 0.1);
    root.add(stripe);
  }

  // Wraparound Hawker cockpit windshield
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 20, 14),
    mats.glass
  );
  cockpit.scale.set(0.98, 0.62, 1.35);
  cockpit.position.set(0, 0.36, 5.62);
  cockpit.name = "cockpit_windshield";
  root.add(cockpit);

  // 6 cabin windows per side
  addCabinWindows({
    parent: root,
    zPositions: [3.2, 2.25, 1.3, 0.35, -0.6, -1.55],
    y: 0.2,
    halfWidth: 0.96,
    winWidth: 0.42,
    winHeight: 0.28,
    glassMat: mats.glass,
    trimMat: mats.navyAccent,
  });

  // Low swept wings + tall blended winglets
  for (const side of [-1, 1]) {
    const wing = createSweptWingHalf({
      side,
      rootChord: 3.1,
      tipChord: 1.05,
      span: 7.45,
      sweepBack: 2.65,
      thicknessRoot: 0.28,
      thicknessTip: 0.12,
      dihedral: 0.045,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    wing.name = side < 0 ? "wing_left" : "wing_right";
    wing.position.set(side * 0.72, -0.58, -0.2);
    root.add(wing);

    // Distinctive Hawker 850XP tall blended winglets
    const winglet = createVerticalFin({
      rootChord: 1.0,
      tipChord: 0.42,
      height: 1.15,
      sweepBack: 0.55,
      thickness: 0.07,
      material: mats.navyAccent,
    });
    winglet.name = side < 0 ? "winglet_left" : "winglet_right";
    winglet.position.set(side * 8.12, -0.25, -2.18);
    winglet.rotation.z = side * -0.22;
    root.add(winglet);
  }

  // Distinctive Cruciform Tail (vertical fin + mid-height horizontal stabilizer)
  const vFin = createVerticalFin({
    rootChord: 2.8,
    tipChord: 1.35,
    height: 3.05,
    sweepBack: 1.55,
    thickness: 0.14,
    material: mats.navyAccent,
  });
  vFin.name = "vtail_fin";
  vFin.position.set(0, 0.65, -5.95);
  root.add(vFin);

  // Cruciform horizontal stabilizer (~42% up vertical fin, NOT T-tail)
  const hStabGroup = new THREE.Group();
  hStabGroup.name = "cruciform_hstab";
  hStabGroup.position.set(0, 1.92, -6.52);
  for (const side of [-1, 1]) {
    const hHalf = createSweptWingHalf({
      side,
      rootChord: 1.35,
      tipChord: 0.62,
      span: 2.95,
      sweepBack: 0.95,
      thicknessRoot: 0.11,
      thicknessTip: 0.06,
      dihedral: 0.02,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    hStabGroup.add(hHalf);
  }
  const bullet = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.95, 8, 14),
    mats.champagne
  );
  bullet.rotation.x = Math.PI / 2;
  bullet.position.set(0, 0, -0.1);
  hStabGroup.add(bullet);
  root.add(hStabGroup);

  // Twin rear fuselage TFE731 nacelles
  for (const side of [-1, 1]) {
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.14, 1.45),
      mats.ivoryHull
    );
    pylon.position.set(side * 1.08, 0.25, -3.75);
    root.add(pylon);

    const engine = createJetNacelle({
      radius: 0.44,
      length: 2.95,
      mats,
      name: side < 0 ? "engine_left" : "engine_right",
    });
    engine.position.set(side * 1.45, 0.28, -3.75);
    root.add(engine);
  }

  return root;
}

// ============================================================================
// 2. ATR 72-600 (27.17m L x 27.05m span, high wing, twin 6-blade props, T-tail, gear sponsons)
// ============================================================================
function buildAtr72600() {
  const mats = createPalette();
  const root = new THREE.Group();
  root.name = "atr_72_600_root";

  // Regional fuselage (nose +13.58, tail -13.58)
  const fuseProfile = [
    [13.58, 0.0],
    [13.15, 0.48],
    [12.3, 0.92],
    [11.0, 1.24],
    [9.4, 1.35],
    [-6.8, 1.35],
    [-9.4, 1.12],
    [-11.8, 0.65],
    [-13.55, 0.14],
  ];
  const fuse = new THREE.Mesh(createFuselageLathe(fuseProfile, 32), mats.ivoryHull);
  fuse.name = "fuselage";
  root.add(fuse);

  // Distinctive ATR lower-fuselage bulging main landing gear sponsons
  for (const side of [-1, 1]) {
    const sponson = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.46, 3.6, 10, 18),
      mats.ivoryCrown
    );
    sponson.rotation.x = Math.PI / 2;
    sponson.scale.set(0.85, 0.78, 1);
    sponson.position.set(side * 1.22, -0.92, -0.45);
    sponson.name = side < 0 ? "gear_sponson_left" : "gear_sponson_right";
    root.add(sponson);

    const wheelPod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16),
      mats.darkMetal
    );
    wheelPod.rotation.z = Math.PI / 2;
    wheelPod.position.set(side * 1.42, -1.16, -0.45);
    root.add(wheelPod);
  }

  // Champagne cheatlines
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.09, 18.8),
      mats.champagne
    );
    stripe.position.set(side * 1.345, 0.02, 0.3);
    root.add(stripe);
  }

  // Stepped regional 6-pane cockpit windshield
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 20, 14),
    mats.glass
  );
  cockpit.scale.set(1.02, 0.58, 1.25);
  cockpit.position.set(0, 0.56, 10.72);
  cockpit.name = "cockpit_windshield";
  root.add(cockpit);

  // 18 rectangular-oval passenger windows per side
  const atrWindows = [];
  for (let i = 0; i < 18; i++) {
    atrWindows.push(7.6 - i * 0.88);
  }
  addCabinWindows({
    parent: root,
    zPositions: atrWindows,
    y: 0.28,
    halfWidth: 1.34,
    winWidth: 0.34,
    winHeight: 0.36,
    glassMat: mats.glass,
    trimMat: mats.navyAccent,
  });

  // High-mounted high-aspect-ratio straight wing + dorsal wing-root fairing
  const highWingGroup = new THREE.Group();
  highWingGroup.name = "high_wing";
  highWingGroup.position.set(0, 1.3, 0.35);

  const centerBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.44, 3.1),
    mats.ivoryCrown
  );
  centerBox.position.set(0, 0.08, 0);
  highWingGroup.add(centerBox);

  for (const side of [-1, 1]) {
    const wing = createSweptWingHalf({
      side,
      rootChord: 2.7,
      tipChord: 1.25,
      span: 12.6,
      sweepBack: 0.72,
      thicknessRoot: 0.34,
      thicknessTip: 0.14,
      dihedral: -0.02,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    wing.position.set(side * 0.9, 0.05, 0);
    highWingGroup.add(wing);
  }
  root.add(highWingGroup);

  // Twin under-wing PW127M turboprop nacelles + 6-blade scimitar propellers
  for (const side of [-1, 1]) {
    const xEng = side * 4.05;
    const yEng = 1.05;
    const zEng = 1.65;

    const nacelle = new THREE.Mesh(
      createFuselageLathe(
        [
          [2.05, 0.08],
          [1.85, 0.32],
          [1.25, 0.5],
          [0.0, 0.54],
          [-1.55, 0.44],
          [-2.25, 0.22],
        ],
        20
      ),
      mats.ivoryCrown
    );
    nacelle.name = side < 0 ? "engine_left" : "engine_right";
    nacelle.position.set(xEng, yEng, zEng);
    root.add(nacelle);

    // Chin air intake
    const chinIntake = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.65),
      mats.darkMetal
    );
    chinIntake.position.set(xEng, yEng - 0.38, zEng + 1.18);
    root.add(chinIntake);

    // 6-blade propeller group (named prop_left / prop_right for AircraftThreeStage spin)
    const propGroup = new THREE.Group();
    propGroup.name = side < 0 ? "prop_left" : "prop_right";
    propGroup.position.set(xEng, yEng, zEng + 2.02);

    const spinner = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.65, 18),
      mats.champagne
    );
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 0.22;
    propGroup.add(spinner);

    const bladeCount = 6;
    const bladeLen = 1.96;
    for (let b = 0; b < bladeCount; b++) {
      const pivot = new THREE.Group();
      pivot.rotation.z = (b / bladeCount) * Math.PI * 2;

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, bladeLen, 0.035),
        mats.navyAccent
      );
      blade.position.y = bladeLen * 0.5 + 0.12;
      blade.rotation.y = 0.34;
      pivot.add(blade);

      const tipBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.185, 0.18, 0.04),
        mats.champagne
      );
      tipBand.position.y = bladeLen + 0.03;
      tipBand.rotation.y = 0.34;
      pivot.add(tipBand);

      propGroup.add(pivot);
    }
    root.add(propGroup);
  }

  // Tall swept vertical fin + dorsal strake + Full High T-Tail
  const strake = createVerticalFin({
    rootChord: 3.4,
    tipChord: 0.6,
    height: 1.15,
    sweepBack: 2.4,
    thickness: 0.14,
    material: mats.ivoryHull,
  });
  strake.position.set(0, 1.1, -8.8);
  root.add(strake);

  const vFin = createVerticalFin({
    rootChord: 3.4,
    tipChord: 1.85,
    height: 4.55,
    sweepBack: 1.85,
    thickness: 0.18,
    material: mats.navyAccent,
  });
  vFin.name = "vtail_fin";
  vFin.position.set(0, 1.12, -10.8);
  root.add(vFin);

  const tTail = new THREE.Group();
  tTail.name = "t_tail_hstab";
  tTail.position.set(0, 5.58, -12.35);
  for (const side of [-1, 1]) {
    const hHalf = createSweptWingHalf({
      side,
      rootChord: 1.75,
      tipChord: 0.92,
      span: 4.15,
      sweepBack: 0.55,
      thicknessRoot: 0.14,
      thicknessTip: 0.07,
      dihedral: 0,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    tTail.add(hHalf);
  }
  root.add(tTail);

  return root;
}

// ============================================================================
// 3. AIRBUS A320 (37.57m L x 35.80m span, low swept wings, Sharklets, underwing turbofans, low tail)
// ============================================================================
function buildAirbusA320() {
  const mats = createPalette();
  const root = new THREE.Group();
  root.name = "airbus_a320_root";

  // Wide narrowbody fuselage (nose +18.78, tail -18.78)
  const fuseProfile = [
    [18.78, 0.0],
    [18.35, 0.72],
    [17.45, 1.32],
    [16.1, 1.78],
    [14.2, 1.98],
    [-9.5, 1.98],
    [-13.5, 1.56],
    [-16.8, 0.85],
    [-18.85, 0.24],
  ];
  const fuse = new THREE.Mesh(createFuselageLathe(fuseProfile, 36), mats.ivoryHull);
  fuse.name = "fuselage";
  root.add(fuse);

  // Prominent Airbus wing-to-body belly fairing
  const bellyFairing = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.72, 7.6, 10, 20),
    mats.ivoryCrown
  );
  bellyFairing.rotation.x = Math.PI / 2;
  bellyFairing.scale.set(1.06, 0.42, 1);
  bellyFairing.position.set(0, -1.62, 0.4);
  root.add(bellyFairing);

  // APU exhaust cone
  const apuCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.12, 0.55, 14),
    mats.darkMetal
  );
  apuCone.rotation.x = Math.PI / 2;
  apuCone.position.set(0, 0.08, -19.05);
  root.add(apuCone);

  // Champagne cheatline
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.12, 26.8),
      mats.champagne
    );
    stripe.position.set(side * 1.97, 0.0, 0.4);
    root.add(stripe);
  }

  // Signature 6-pane Airbus cockpit windshield
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(1.52, 22, 14),
    mats.glass
  );
  cockpit.scale.set(1.02, 0.58, 1.12);
  cockpit.position.set(0, 0.78, 15.18);
  cockpit.name = "cockpit_windshield";
  root.add(cockpit);

  // 28 passenger windows per side with overwing gap
  const a320Windows = [];
  for (let i = 0; i < 30; i++) {
    if (i === 13 || i === 15) continue; // overwing exit spacing
    a320Windows.push(11.6 - i * 0.78);
  }
  addCabinWindows({
    parent: root,
    zPositions: a320Windows,
    y: 0.44,
    halfWidth: 1.96,
    winWidth: 0.3,
    winHeight: 0.36,
    glassMat: mats.glass,
    trimMat: mats.navyAccent,
  });

  // Low swept commercial wings + flap track canoes + tall curved Sharklets
  for (const side of [-1, 1]) {
    const wing = createSweptWingHalf({
      side,
      rootChord: 5.8,
      tipChord: 1.55,
      span: 16.05,
      sweepBack: 6.75,
      thicknessRoot: 0.58,
      thicknessTip: 0.2,
      dihedral: 0.085,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    wing.name = side < 0 ? "wing_left" : "wing_right";
    wing.position.set(side * 1.65, -1.24, 0.75);
    root.add(wing);

    // 3 aerodynamic flap track canoes under each wing
    for (const frac of [0.28, 0.52, 0.74]) {
      const canoe = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, 1.45, 6, 10),
        mats.ivoryHull
      );
      canoe.rotation.x = Math.PI / 2;
      canoe.position.set(
        side * (1.65 + 16.05 * frac),
        -1.45 + frac * 1.25,
        -1.35 - 6.75 * frac * 0.72
      );
      root.add(canoe);
    }

    // Tall curved Airbus Sharklet
    const sharklet = createVerticalFin({
      rootChord: 1.48,
      tipChord: 0.5,
      height: 2.35,
      sweepBack: 1.1,
      thickness: 0.1,
      material: mats.navyAccent,
    });
    sharklet.name = side < 0 ? "sharklet_left" : "sharklet_right";
    sharklet.position.set(side * 17.62, 0.12, -3.72);
    sharklet.rotation.z = side * -0.18;
    root.add(sharklet);

    // Large high-bypass under-wing turbofan engine (CFM56 / LEAP proportions)
    const xEng = side * 6.4;
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.95, 2.55),
      mats.ivoryHull
    );
    pylon.position.set(xEng, -1.25, 1.75);
    root.add(pylon);

    const engine = createJetNacelle({
      radius: 1.04,
      length: 4.15,
      mats,
      name: side < 0 ? "underwing_engine_left" : "underwing_engine_right",
    });
    engine.position.set(xEng, -1.96, 2.35);
    root.add(engine);
  }

  // Broad swept Airbus vertical tail fin + low-mounted horizontal stabilizers
  const vFin = createVerticalFin({
    rootChord: 5.75,
    tipChord: 2.15,
    height: 6.35,
    sweepBack: 3.65,
    thickness: 0.24,
    material: mats.navyAccent,
  });
  vFin.name = "vtail_fin";
  vFin.position.set(0, 1.32, -14.75);
  root.add(vFin);

  const lowHStab = new THREE.Group();
  lowHStab.name = "low_hstab";
  lowHStab.position.set(0, 0.35, -16.15);
  for (const side of [-1, 1]) {
    const hHalf = createSweptWingHalf({
      side,
      rootChord: 2.75,
      tipChord: 1.05,
      span: 5.95,
      sweepBack: 2.05,
      thicknessRoot: 0.2,
      thicknessTip: 0.09,
      dihedral: 0.08,
      material: mats.ivoryCrown,
      leadingEdgeMat: mats.aluminum,
    });
    lowHStab.add(hHalf);
  }
  root.add(lowHStab);

  return root;
}

async function exportGlb(modelGroup, fileName) {
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  scene.add(modelGroup);

  const arrayBuffer = await exporter.parseAsync(scene, { binary: true });
  const outPath = path.join(OUT_DIR, fileName);
  fs.writeFileSync(outPath, Buffer.from(arrayBuffer));

  const box = new THREE.Box3().setFromObject(modelGroup);
  const size = new THREE.Vector3();
  box.getSize(size);
  console.log(
    `Wrote ${path.relative(process.cwd(), outPath)} (${(arrayBuffer.byteLength / 1024).toFixed(1)} KB) | bounds: [${size.x.toFixed(2)}m span x ${size.y.toFixed(2)}m H x ${size.z.toFixed(2)}m L]`
  );
}

async function main() {
  await exportGlb(buildHawker850XP(), "hawker-850xp.glb");
  await exportGlb(buildAtr72600(), "atr-72-600.glb");
  await exportGlb(buildAirbusA320(), "airbus-a320-charter.glb");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
