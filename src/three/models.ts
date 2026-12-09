import * as THREE from 'three';
import {
  AVATAR_SKINS,
  AvatarSkinId,
  CharacterId,
  POWER_UP_META,
  PowerUpType,
  SPECIAL_CHARACTERS,
} from '../types/game';

export interface RunnerRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  eyesNormalGroup: THREE.Group;
  eyesHappyGroup: THREE.Group;
  eyesShockedGroup: THREE.Group;
  scarfGroup: THREE.Group;
  hoverboardGroup: THREE.Group;
  hoverboardLogoMat: THREE.MeshBasicMaterial;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  flameLeft: THREE.Mesh;
  flameRight: THREE.Mesh;
  shieldBubble: THREE.Mesh;
  magnetRing: THREE.Mesh;
  turboHalo: THREE.Mesh;
  astroHalo: THREE.Mesh;
  hatAnchorGroup: THREE.Group;
  payotLeftGroup: THREE.Group;
  payotRightGroup: THREE.Group;
  tzitzitLeftGroup: THREE.Group;
  tzitzitRightGroup: THREE.Group;
  backpackGroup: THREE.Group;
  coatFlapLeft: THREE.Mesh;
  coatFlapRight: THREE.Mesh;
  characterScale: number;
  applySkin: (skinId: AvatarSkinId) => void;
  applyCharacter: (charId: CharacterId) => void;
}

export interface CharacterStridePose {
  bounce: number;
  lean: number;
  twist: number;
  roll: number;
  headTiltX: number;
  headTiltZ: number;
}

/**
 * Hero Stylized 3D Cyber-Athlete Avatar with:
 * - Expressive swappable eye states (Normal, Happy ^ ^, Shocked X X)
 * - Winged broadcast jetpack & flowing scarf
 * - Branded 3D Hoverboard with "ערוץ הלוח" emblem for Turbo Broadcast mode
 */
export function createRunnerRig(emblemTexture: THREE.Texture): RunnerRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const jacketMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const deepNavyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.62,
    metalness: 0.16,
  });
  const slateTrimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.65,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    roughness: 0.52,
    metalness: 0.02,
  });
  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5a36,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const amberGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.2,
    metalness: 0.72,
    clearcoat: 0.7,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0.06,
  });
  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.14,
    clearcoat: 0.75,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.3,
  });
  const brushedMetalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.88,
  });

  // 1. Sculpted Athletic Torso (LatheGeometry V-taper silhouette)
  const torsoProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.24, 0.04),
    new THREE.Vector2(0.27, 0.2),
    new THREE.Vector2(0.35, 0.44),
    new THREE.Vector2(0.36, 0.58),
    new THREE.Vector2(0.22, 0.68),
    new THREE.Vector2(0.01, 0.7),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 20), jacketMat);
  torso.position.set(0, 0.73, 0);
  torso.scale.set(1.06, 1.0, 0.76);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 10, 22), coralMat);
  collar.rotation.x = Math.PI / 2 - 0.15;
  collar.position.set(0, 1.38, 0.02);
  bodyPivot.add(collar);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.1, 20), deepNavyMat);
  belt.position.set(0, 0.76, 0);
  belt.scale.set(1.06, 1, 0.78);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.08), amberGoldMat);
  buckle.position.set(0, 0.76, -0.22);
  bodyPivot.add(buckle);

  // Flowing Kinetic Scarf trailing behind (+Z)
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 1.35, 0.18);
  bodyPivot.add(scarfGroup);

  const scarfCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, -0.06, 0.28),
    new THREE.Vector3(-0.04, -0.02, 0.58),
    new THREE.Vector3(0.05, 0.05, 0.85),
  ]);
  const scarfMesh = new THREE.Mesh(new THREE.TubeGeometry(scarfCurve, 16, 0.075, 8, false), coralMat);
  scarfMesh.scale.set(1.5, 0.45, 1);
  scarfMesh.castShadow = true;
  scarfGroup.add(scarfMesh);

  // 2. Sculpted Aero-Helmet & Expressive Face Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, -0.02);
  bodyPivot.add(headGroup);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.235, 20, 18), skinMat);
  jaw.scale.set(0.95, 1.0, 0.98);
  jaw.castShadow = true;
  headGroup.add(jaw);

  const helmetShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    helmetMat
  );
  helmetShell.position.y = 0.05;
  helmetShell.rotation.x = 0.16;
  helmetShell.castShadow = true;
  headGroup.add(helmetShell);

  const goggleFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.7 });
  const goggleLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.45,
    clearcoat: 1.0,
  });
  const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.14), goggleFrameMat);
  goggleFrame.position.set(0, 0.15, -0.17);
  goggleFrame.rotation.x = -0.25;
  headGroup.add(goggleFrame);

  const goggleLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.15), goggleLensMat);
  goggleLens.position.set(0, 0.15, -0.175);
  goggleLens.rotation.x = -0.25;
  headGroup.add(goggleLens);

  // Expressive Eye Groups (Normal, Happy ^ ^, Shocked X X)
  const eyesNormalGroup = new THREE.Group();
  const eyesHappyGroup = new THREE.Group();
  const eyesShockedGroup = new THREE.Group();
  eyesHappyGroup.visible = false;
  eyesShockedGroup.visible = false;
  headGroup.add(eyesNormalGroup, eyesHappyGroup, eyesShockedGroup);

  const irisMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.7 });

  for (const side of [-1, 1]) {
    // Normal glossy eyes
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), whiteMat);
    eyeWhite.scale.set(0.9, 1.15, 0.55);
    eyeWhite.position.set(side * 0.085, 0.02, -0.215);
    eyesNormalGroup.add(eyeWhite);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), irisMat);
    iris.scale.set(0.9, 1.1, 0.5);
    iris.position.set(side * 0.085, 0.02, -0.232);
    eyesNormalGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), pupilMat);
    pupil.scale.set(1, 1, 0.5);
    pupil.position.set(side * 0.085, 0.02, -0.242);
    eyesNormalGroup.add(pupil);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), whiteMat);
    catchlight.position.set(side * 0.085 + 0.014, 0.034, -0.248);
    eyesNormalGroup.add(catchlight);

    // Happy curved "^ ^" eyes
    const happyArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.013, 8, 14, Math.PI * 0.85),
      deepNavyMat
    );
    happyArc.position.set(side * 0.085, 0.012, -0.228);
    happyArc.rotation.z = Math.PI * 0.08;
    eyesHappyGroup.add(happyArc);

    // Funny shocked "X X" eyes
    const xBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.02, 0.022), coralMat);
    xBar1.position.set(side * 0.085, 0.022, -0.232);
    xBar1.rotation.z = Math.PI / 4;
    eyesShockedGroup.add(xBar1);

    const xBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.02, 0.022), coralMat);
    xBar2.position.set(side * 0.085, 0.022, -0.232);
    xBar2.rotation.z = -Math.PI / 4;
    eyesShockedGroup.add(xBar2);

    // Eyebrows & Rosy Cheeks
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.02), deepNavyMat);
    brow.position.set(side * 0.088, 0.082, -0.22);
    brow.rotation.z = side * -0.14;
    headGroup.add(brow);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), cheekMat);
    cheek.scale.set(1.15, 0.75, 0.45);
    cheek.position.set(side * 0.13, -0.045, -0.205);
    headGroup.add(cheek);
  }

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.014, 8, 16, Math.PI * 0.8),
    deepNavyMat
  );
  smile.position.set(0, -0.048, -0.222);
  smile.rotation.z = Math.PI * 1.1;
  headGroup.add(smile);

  // Swept Aerodynamic Mohawk Crest Fin
  const crestShape = new THREE.Shape();
  crestShape.moveTo(-0.22, 0);
  crestShape.quadraticCurveTo(0.0, 0.22, 0.28, 0.14);
  crestShape.lineTo(0.34, 0.02);
  crestShape.lineTo(-0.18, -0.04);
  crestShape.closePath();
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  crestGeo.center();
  crestGeo.rotateY(Math.PI / 2);
  const crest = new THREE.Mesh(crestGeo, coralMat);
  crest.position.set(0, 0.27, 0.06);
  crest.castShadow = true;
  headGroup.add(crest);

  const earPods: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), slateTrimMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 0.25, 0.02, 0.02);
    headGroup.add(pod);
    earPods.push(pod);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 16), cyanGlowMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(side * 0.288, 0.02, 0.02);
    headGroup.add(ring);
    earPods.push(ring);
  }

  // 3. Winged Twin-Pod Broadcast Jetpack
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 1.12, 0.25);
  bodyPivot.add(packGroup);

  const packChassis = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), slateTrimMat);
  packChassis.castShadow = true;
  packGroup.add(packChassis);

  const coreRing = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 18), coralMat);
  coreRing.rotation.x = Math.PI / 2;
  coreRing.position.set(0, 0.03, 0.09);
  packGroup.add(coreRing);

  const playShape = new THREE.Shape();
  playShape.moveTo(-0.045, -0.055);
  playShape.lineTo(0.065, 0);
  playShape.lineTo(-0.045, 0.055);
  playShape.closePath();
  const backPlay = new THREE.Mesh(
    new THREE.ExtrudeGeometry(playShape, { depth: 0.03, bevelEnabled: false }),
    whiteMat
  );
  backPlay.position.set(0, 0.03, 0.11);
  packGroup.add(backPlay);

  const podGeo = new THREE.CapsuleGeometry(0.085, 0.28, 6, 12);
  const nozzleGeo = new THREE.CylinderGeometry(0.065, 0.095, 0.12, 12);
  for (const side of [-1, 1]) {
    const fuelPod = new THREE.Mesh(podGeo, brushedMetalMat);
    fuelPod.position.set(side * 0.17, 0.0, 0.04);
    fuelPod.castShadow = true;
    packGroup.add(fuelPod);

    const nozzle = new THREE.Mesh(nozzleGeo, deepNavyMat);
    nozzle.position.set(side * 0.17, -0.25, 0.04);
    packGroup.add(nozzle);

    const nozzleRim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.015, 8, 16), cyanGlowMat);
    nozzleRim.rotation.x = Math.PI / 2;
    nozzleRim.position.set(side * 0.17, -0.31, 0.04);
    packGroup.add(nozzleRim);
  }

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.14);
  wingShape.lineTo(0.46, 0.26);
  wingShape.lineTo(0.36, -0.04);
  wingShape.lineTo(0, -0.1);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });

  const rightWing = new THREE.Mesh(wingGeo, coralMat);
  rightWing.position.set(0.18, 0.06, 0.02);
  rightWing.rotation.y = -0.25;
  packGroup.add(rightWing);

  const leftWing = new THREE.Mesh(wingGeo, coralMat);
  leftWing.scale.x = -1;
  leftWing.position.set(-0.18, 0.06, 0.02);
  leftWing.rotation.y = 0.25;
  packGroup.add(leftWing);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff5a36 });
  const flameGeo = new THREE.ConeGeometry(0.08, 0.5, 10);
  flameGeo.rotateX(Math.PI);
  const flameLeft = new THREE.Mesh(flameGeo, flameMat);
  flameLeft.position.set(-0.17, -0.55, 0.04);
  flameLeft.visible = false;
  packGroup.add(flameLeft);

  const flameRight = new THREE.Mesh(flameGeo, flameMat);
  flameRight.position.set(0.17, -0.55, 0.04);
  flameRight.visible = false;
  packGroup.add(flameRight);

  // 4. Articulated Sporty Arms
  const armGauntlets: THREE.Mesh[] = [];
  const armCuffGlows: THREE.Mesh[] = [];
  const armGloves: THREE.Mesh[] = [];
  const armShoulders: THREE.Mesh[] = [];

  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.41, 1.28, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), coralMat);
    shoulder.castShadow = true;
    armPivot.add(shoulder);
    armShoulders.push(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.24, 6, 12), jacketMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.075, 0.14, 12), deepNavyMat);
    gauntlet.position.y = -0.34;
    armPivot.add(gauntlet);
    armGauntlets.push(gauntlet);

    const cuffGlow = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.015, 8, 16), cyanGlowMat);
    cuffGlow.rotation.x = Math.PI / 2;
    cuffGlow.position.y = -0.29;
    armPivot.add(cuffGlow);
    armCuffGlows.push(cuffGlow);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), whiteMat);
    glove.position.y = -0.44;
    armPivot.add(glove);
    armGloves.push(glove);

    bodyPivot.add(armPivot);
    return armPivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // 5. Articulated Legs + Sneakers / Dress Shoes + White Socks
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5a36,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.75,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.06,
  });
  const whiteSocksMeshes: THREE.Mesh[] = [];
  const legKneePads: THREE.Mesh[] = [];
  const legTongues: THREE.Mesh[] = [];
  const legHeelGlows: THREE.Mesh[] = [];

  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.72, 0);

    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 12), deepNavyMat);
    legMesh.position.y = -0.25;
    legMesh.castShadow = true;
    legPivot.add(legMesh);

    const whiteSock = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.086, 0.22, 14), whiteMat);
    whiteSock.position.set(0, -0.37, 0);
    whiteSock.visible = false;
    legPivot.add(whiteSock);
    whiteSocksMeshes.push(whiteSock);

    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.14), slateTrimMat);
    kneePad.position.set(0, -0.28, -0.07);
    legPivot.add(kneePad);
    legKneePads.push(kneePad);

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.34), shoeMat);
    shoeUpper.position.set(0, -0.53, -0.05);
    shoeUpper.castShadow = true;
    legPivot.add(shoeUpper);

    const shoeTongue = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.16), whiteMat);
    shoeTongue.position.set(0, -0.46, -0.1);
    legPivot.add(shoeTongue);
    legTongues.push(shoeTongue);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.38), soleMat);
    shoeSole.position.set(0, -0.64, -0.06);
    shoeSole.castShadow = true;
    legPivot.add(shoeSole);

    const heelGlow = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.04, 0.14), cyanGlowMat);
    heelGlow.position.set(0, -0.64, 0.07);
    legPivot.add(heelGlow);
    legHeelGlows.push(heelGlow);

    bodyPivot.add(legPivot);
    return legPivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // 6. Branded 3D Hoverboard under feet for Turbo Broadcast mode
  const hoverboardGroup = new THREE.Group();
  hoverboardGroup.position.set(0, -0.16, 0);
  hoverboardGroup.visible = false;
  root.add(hoverboardGroup);

  const boardShape = new THREE.Shape();
  boardShape.moveTo(-0.36, -0.82);
  boardShape.quadraticCurveTo(0, -1.06, 0.36, -0.82);
  boardShape.lineTo(0.4, 0.82);
  boardShape.quadraticCurveTo(0, 1.06, -0.4, 0.82);
  boardShape.closePath();

  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  boardGeo.rotateX(Math.PI / 2);

  const boardDeck = new THREE.Mesh(boardGeo, deepNavyMat);
  boardDeck.castShadow = true;
  hoverboardGroup.add(boardDeck);

  // Glowing coral rail trim around hoverboard
  const railTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 1.48), coralMat);
  railTrim.position.y = -0.045;
  hoverboardGroup.add(railTrim);

  // Branded "ערוץ הלוח" decal emblem on the hoverboard nose/tail
  const hoverboardLogoMat = new THREE.MeshBasicMaterial({ map: emblemTexture });
  const logoDisc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 22), hoverboardLogoMat);
  logoDisc.rotation.x = -Math.PI / 2;
  logoDisc.position.set(0, 0.035, 0.52);
  hoverboardGroup.add(logoDisc);

  // Twin cyan repulsor rings underneath
  for (const zOff of [-0.52, 0.52]) {
    const repulsor = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 20), cyanGlowMat);
    repulsor.rotation.x = Math.PI / 2;
    repulsor.position.set(0, -0.11, zOff);
    hoverboardGroup.add(repulsor);
  }

  // 7. Power-Up 3D Auras
  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.24, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  shieldBubble.position.y = 0.98;
  shieldBubble.renderOrder = 5;
  shieldBubble.visible = false;
  root.add(shieldBubble);

  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.055, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.6,
    })
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.y = 0.92;
  magnetRing.visible = false;
  root.add(magnetRing);

  const turboHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.05, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0xff5a36,
      emissive: 0xff5a36,
      emissiveIntensity: 1.0,
      roughness: 0.2,
      metalness: 0.6,
    })
  );
  turboHalo.position.set(0, 0.98, 0.22);
  turboHalo.visible = false;
  root.add(turboHalo);

  // 8. Special Character 3D Accessory Rigs
  // 8a. Shadow Ninja: crossed energy katanas on back + crimson headband & face mask
  const ninjaBackGroup = new THREE.Group();
  ninjaBackGroup.position.set(0, 1.08, 0.24);
  ninjaBackGroup.visible = false;
  bodyPivot.add(ninjaBackGroup);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xfef2f2,
    emissive: 0xef4444,
    emissiveIntensity: 0.9,
    metalness: 0.85,
    roughness: 0.15,
  });
  for (const side of [-1, 1]) {
    const scabbard = new THREE.Group();
    scabbard.rotation.z = side * 0.56;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 0.035), bladeMat);
    blade.position.y = 0.08;
    scabbard.add(blade);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 8), deepNavyMat);
    hilt.position.y = 0.68;
    scabbard.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.08), amberGoldMat);
    guard.position.y = 0.57;
    scabbard.add(guard);
    ninjaBackGroup.add(scabbard);
  }

  const ninjaHeadGroup = new THREE.Group();
  ninjaHeadGroup.visible = false;
  headGroup.add(ninjaHeadGroup);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.036, 8, 22), coralMat);
  headband.rotation.x = Math.PI / 2;
  headband.position.y = 0.1;
  ninjaHeadGroup.add(headband);

  for (const side of [-1, 1]) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.025, 0.44), coralMat);
    tail.position.set(side * 0.09, 0.06, 0.41);
    tail.rotation.y = side * 0.28;
    tail.rotation.x = -0.25;
    ninjaHeadGroup.add(tail);
  }
  const ninjaMask = new THREE.Mesh(
    new THREE.CylinderGeometry(0.242, 0.23, 0.15, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    deepNavyMat
  );
  ninjaMask.position.set(0, -0.08, -0.01);
  ninjaMask.rotation.y = Math.PI;
  ninjaHeadGroup.add(ninjaMask);

  // 8b. Cyber Bot X-9: glowing LED visor, twin antennae, chest reactor core & armor pauldrons
  const robotBodyGroup = new THREE.Group();
  robotBodyGroup.visible = false;
  bodyPivot.add(robotBodyGroup);

  const chestReactor = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.026, 8, 18), cyanGlowMat);
  chestReactor.position.set(0, 1.12, -0.245);
  robotBodyGroup.add(chestReactor);

  const chestCoreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), cyanGlowMat);
  chestCoreOrb.position.set(0, 1.12, -0.24);
  robotBodyGroup.add(chestCoreOrb);

  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.28), brushedMetalMat);
    pauldron.position.set(side * 0.42, 1.38, 0);
    pauldron.rotation.z = side * -0.22;
    robotBodyGroup.add(pauldron);
  }

  const robotHeadGroup = new THREE.Group();
  robotHeadGroup.visible = false;
  headGroup.add(robotHeadGroup);

  const ledVisor = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.09, 0.12), cyanGlowMat);
  ledVisor.position.set(0, 0.025, -0.205);
  robotHeadGroup.add(ledVisor);

  for (const side of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.24, 8), brushedMetalMat);
    stalk.position.set(side * 0.16, 0.34, 0.02);
    stalk.rotation.z = side * -0.18;
    robotHeadGroup.add(stalk);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), cyanGlowMat);
    tip.position.set(side * 0.185, 0.45, 0.02);
    robotHeadGroup.add(tip);
  }

  // 8c. Astro Hover: rotating cosmic halo ring behind shoulders + cosmic star crest + hover rings
  const astroBodyGroup = new THREE.Group();
  astroBodyGroup.visible = false;
  bodyPivot.add(astroBodyGroup);

  const astroHalo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.038, 10, 32), cyanGlowMat);
  astroHalo.position.set(0, 1.18, 0.24);
  astroBodyGroup.add(astroHalo);

  const astroInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.022, 8, 28), amberGoldMat);
  astroInnerRing.position.set(0, 1.18, 0.24);
  astroBodyGroup.add(astroInnerRing);

  const astroFootRings: THREE.Mesh[] = [];
  for (const leg of [leftLeg, rightLeg]) {
    const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 18), cyanGlowMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.set(0, -0.69, -0.05);
    hoverRing.visible = false;
    leg.add(hoverRing);
    astroFootRings.push(hoverRing);
  }

  // 8d. Acrobat Hopper: golden spring coils on legs + twin helmet speed wings
  const acrobatSpringCoils: THREE.Mesh[] = [];
  for (const leg of [leftLeg, rightLeg]) {
    const spring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 18), amberGoldMat);
    spring.rotation.x = Math.PI / 2;
    spring.position.set(0, -0.44, 0);
    spring.visible = false;
    leg.add(spring);
    acrobatSpringCoils.push(spring);
  }

  const acrobatHeadGroup = new THREE.Group();
  acrobatHeadGroup.visible = false;
  headGroup.add(acrobatHeadGroup);

  for (const side of [-1, 1]) {
    const earWing = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.26), amberGoldMat);
    earWing.position.set(side * 0.28, 0.14, 0.08);
    earWing.rotation.z = side * -0.45;
    earWing.rotation.x = 0.25;
    acrobatHeadGroup.add(earWing);
  }

  // 8e. Realistic Haredi Character Modules (Clothing, Headgear, Facial Hair, Payot, Tzitzit & Props)
  const harediClothMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.86,
    metalness: 0.03,
  });
  const chasidicSilkMat = new THREE.MeshPhysicalMaterial({
    color: 0x09090b,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.25,
    clearcoatRoughness: 0.5,
  });
  const feltHatMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f14,
    roughness: 0.92,
    metalness: 0.02,
  });
  const satinBandMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 0.24,
    metalness: 0.18,
  });
  const crispShirtMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.58,
    metalness: 0.02,
  });
  const tzitzitIvoryMat = new THREE.MeshStandardMaterial({
    color: 0xfef9ec,
    roughness: 0.72,
    metalness: 0.01,
  });
  const darkHairMat = new THREE.MeshStandardMaterial({
    color: 0x1e1510,
    roughness: 0.88,
    metalness: 0.02,
  });
  const saltPepperHairMat = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.85,
    metalness: 0.04,
  });
  const glassesFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.22,
    metalness: 0.82,
  });
  const glassesLensMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.05,
    metalness: 0.05,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
  });
  const brassPushkaMat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    roughness: 0.2,
    metalness: 0.88,
    clearcoat: 0.65,
  });
  const maroonBookMat = new THREE.MeshStandardMaterial({
    color: 0x6b1d28,
    roughness: 0.52,
    metalness: 0.08,
  });
  const creamPageMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.75,
  });
  const furDarkMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.96 });
  const furMidMat = new THREE.MeshStandardMaterial({ color: 0x6d4222, roughness: 0.94 });
  const furWarmMat = new THREE.MeshStandardMaterial({ color: 0x8a562d, roughness: 0.92 });

  // Torso Haredi Tailored Layer: crisp white shirt V-front, buttons, coat lapels, open coat tails & gartel
  const harediTorsoGroup = new THREE.Group();
  harediTorsoGroup.visible = false;
  bodyPivot.add(harediTorsoGroup);

  const shirtFront = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.105, 0.54, 12), crispShirtMat);
  shirtFront.scale.set(1.1, 1.0, 0.72);
  shirtFront.position.set(0, 1.11, -0.225);
  harediTorsoGroup.add(shirtFront);

  const shirtCollar = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.036, 8, 20), crispShirtMat);
  shirtCollar.rotation.x = Math.PI / 2 - 0.14;
  shirtCollar.position.set(0, 1.38, -0.01);
  harediTorsoGroup.add(shirtCollar);

  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.48, 0.06), harediClothMat);
    lapel.position.set(side * 0.13, 1.14, -0.275);
    lapel.rotation.z = side * -0.2;
    lapel.rotation.y = side * 0.18;
    harediTorsoGroup.add(lapel);
  }
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), satinBandMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, 0.87 + b * 0.11, -0.295);
    harediTorsoGroup.add(btn);
  }

  // Coat Skirts (Back + Swinging Left/Right Flaps)
  const harediCoatSkirtGroup = new THREE.Group();
  harediCoatSkirtGroup.visible = false;
  harediTorsoGroup.add(harediCoatSkirtGroup);

  const coatBackPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.37, 0.42, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    harediClothMat
  );
  coatBackPanel.position.set(0, 0.56, 0.02);
  coatBackPanel.scale.set(1.04, 1, 0.85);
  coatBackPanel.castShadow = true;
  harediCoatSkirtGroup.add(coatBackPanel);

  const coatFlapLeft = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.4, 0.25), harediClothMat);
  coatFlapLeft.position.set(-0.22, 0.56, -0.04);
  coatFlapLeft.castShadow = true;
  harediCoatSkirtGroup.add(coatFlapLeft);

  const coatFlapRight = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.4, 0.25), harediClothMat);
  coatFlapRight.position.set(0.22, 0.56, -0.04);
  coatFlapRight.castShadow = true;
  harediCoatSkirtGroup.add(coatFlapRight);

  // Chasidic Silk Bekishe Glossy Belt (Gartel) + Hanging Tassels
  const chasidicGartelGroup = new THREE.Group();
  chasidicGartelGroup.visible = false;
  harediTorsoGroup.add(chasidicGartelGroup);

  const gartelBand = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.042, 10, 26), chasidicSilkMat);
  gartelBand.rotation.x = Math.PI / 2;
  gartelBand.scale.set(1.08, 0.86, 1.35);
  gartelBand.position.set(0, 0.77, 0);
  chasidicGartelGroup.add(gartelBand);

  const gartelKnot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), chasidicSilkMat);
  gartelKnot.position.set(0.13, 0.76, -0.25);
  chasidicGartelGroup.add(gartelKnot);

  for (const offset of [-0.025, 0.025]) {
    const gartelTail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.26, 8), chasidicSilkMat);
    gartelTail.position.set(0.13 + offset, 0.61, -0.25);
    gartelTail.rotation.z = offset * 1.4;
    chasidicGartelGroup.add(gartelTail);
  }

  // Cheder Boy Outfit: Knit Sweater Vest + White Shirt Arms + Classic Suspenders (Shleikes) + Oversized Backpack
  const boyVestGroup = new THREE.Group();
  boyVestGroup.visible = false;
  bodyPivot.add(boyVestGroup);

  const vestShell = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.295, 0.5, 20), harediClothMat);
  vestShell.scale.set(1.07, 1.0, 0.8);
  vestShell.position.set(0, 1.02, 0);
  boyVestGroup.add(vestShell);

  const vestWhiteV = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 4), crispShirtMat);
  vestWhiteV.rotation.x = Math.PI;
  vestWhiteV.rotation.y = Math.PI / 4;
  vestWhiteV.scale.set(1.0, 1.0, 0.5);
  vestWhiteV.position.set(0, 1.24, -0.27);
  boyVestGroup.add(vestWhiteV);

  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.57), deepNavyMat);
    strap.position.set(side * 0.14, 1.06, 0);
    boyVestGroup.add(strap);

    const buckleClip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.055), brassPushkaMat);
    buckleClip.position.set(side * 0.14, 0.84, -0.27);
    boyVestGroup.add(buckleClip);
  }

  const backpackGroup = new THREE.Group();
  backpackGroup.position.set(0, 1.07, 0.29);
  backpackGroup.visible = false;
  bodyPivot.add(backpackGroup);

  const packBodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });
  const packFlapMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
  const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.26), packBodyMat);
  packMain.castShadow = true;
  backpackGroup.add(packMain);

  const packTopFlap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.28), packFlapMat);
  packTopFlap.position.set(0, 0.2, -0.01);
  backpackGroup.add(packTopFlap);

  const packFrontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), packFlapMat);
  packFrontPocket.position.set(0, -0.08, 0.15);
  backpackGroup.add(packFrontPocket);

  const packReflector = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.02), crispShirtMat);
  packReflector.position.set(0, 0.12, 0.14);
  backpackGroup.add(packReflector);

  // Dynamic Swinging Tzitzit Strings (Left & Right Hips)
  const makeTzitzitCluster = (side: -1 | 1) => {
    const cluster = new THREE.Group();
    cluster.position.set(side * 0.25, 0.78, -0.09);
    cluster.visible = false;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), tzitzitIvoryMat);
    cluster.add(knot);
    for (let s = 0; s < 4; s++) {
      const stringMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0085, 0.0065, 0.3, 6),
        tzitzitIvoryMat
      );
      const angle = (s / 4) * Math.PI * 2;
      stringMesh.position.set(Math.cos(angle) * 0.016, -0.15, Math.sin(angle) * 0.016);
      stringMesh.rotation.z = side * (0.04 + s * 0.025);
      cluster.add(stringMesh);
    }
    bodyPivot.add(cluster);
    return cluster;
  };
  const tzitzitLeftGroup = makeTzitzitCluster(-1);
  const tzitzitRightGroup = makeTzitzitCluster(1);

  // Realistic Head Details for Haredi Characters (Ears, Nose, Hair Cap, Hat Anchor, Payot, Beards, Glasses)
  const harediFaceDetailsGroup = new THREE.Group();
  harediFaceDetailsGroup.visible = false;
  headGroup.add(harediFaceDetailsGroup);

  const noseMesh = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 10), skinMat);
  noseMesh.rotation.x = -Math.PI * 0.42;
  noseMesh.position.set(0, -0.01, -0.245);
  harediFaceDetailsGroup.add(noseMesh);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
    ear.scale.set(0.45, 0.95, 0.65);
    ear.position.set(side * 0.228, -0.005, 0.01);
    harediFaceDetailsGroup.add(ear);
  }

  const hairCapMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.246, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    darkHairMat
  );
  hairCapMesh.position.set(0, 0.02, 0.025);
  hairCapMesh.rotation.x = -0.32;
  harediFaceDetailsGroup.add(hairCapMesh);

  // Hat Anchor Group (supports comedic hat-clutching & wind wobble!)
  const hatAnchorGroup = new THREE.Group();
  hatAnchorGroup.position.set(0, 0, 0);
  headGroup.add(hatAnchorGroup);

  // 1) Litvish Black Fedora / Borsalino Hat
  const litvishHatGroup = new THREE.Group();
  litvishHatGroup.visible = false;
  hatAnchorGroup.add(litvishHatGroup);

  const litvishBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.455, 0.024, 28), feltHatMat);
  litvishBrim.scale.set(1.0, 1.0, 1.12);
  litvishBrim.position.set(0, 0.165, 0.01);
  litvishBrim.rotation.x = 0.05;
  litvishBrim.castShadow = true;
  litvishHatGroup.add(litvishBrim);

  const litvishCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.252, 0.22, 24), feltHatMat);
  litvishCrown.scale.set(1.0, 1.0, 1.08);
  litvishCrown.position.set(0, 0.275, 0.015);
  litvishCrown.rotation.x = 0.05;
  litvishCrown.castShadow = true;
  litvishHatGroup.add(litvishCrown);

  const litvishRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.254, 0.258, 0.048, 24), satinBandMat);
  litvishRibbon.scale.set(1.0, 1.0, 1.08);
  litvishRibbon.position.set(0, 0.195, 0.015);
  litvishRibbon.rotation.x = 0.05;
  litvishHatGroup.add(litvishRibbon);

  const litvishPinch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.34), feltHatMat);
  litvishPinch.position.set(0, 0.38, 0.01);
  litvishHatGroup.add(litvishPinch);

  // 2) Chasidic Volumetric Sable Fur Shtreimel
  const shtreimelGroup = new THREE.Group();
  shtreimelGroup.visible = false;
  hatAnchorGroup.add(shtreimelGroup);

  const shtreimelCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.245, 0.2, 22), chasidicSilkMat);
  shtreimelCrown.position.set(0, 0.275, 0.02);
  shtreimelCrown.castShadow = true;
  shtreimelGroup.add(shtreimelCrown);

  const furMats = [furDarkMat, furMidMat, furWarmMat];
  for (let i = 0; i < 18; i++) {
    const theta = (i / 18) * Math.PI * 2;
    const mat = furMats[i % furMats.length];
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), mat);
    tuft.scale.set(0.95, 1.25, 1.08);
    tuft.position.set(Math.cos(theta) * 0.295, 0.225 + (i % 2) * 0.012, Math.sin(theta) * 0.305 + 0.02);
    tuft.castShadow = true;
    shtreimelGroup.add(tuft);
  }
  const shtreimelBaseRim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.068, 10, 26), furDarkMat);
  shtreimelBaseRim.rotation.x = Math.PI / 2;
  shtreimelBaseRim.position.set(0, 0.19, 0.02);
  shtreimelGroup.add(shtreimelBaseRim);

  // 3) Gabai Curled Homburg / Up-Hat
  const gabaiHatGroup = new THREE.Group();
  gabaiHatGroup.visible = false;
  hatAnchorGroup.add(gabaiHatGroup);

  const homburgBrim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 10, 28), feltHatMat);
  homburgBrim.rotation.x = Math.PI / 2;
  homburgBrim.scale.set(1.0, 1.12, 1.0);
  homburgBrim.position.set(0, 0.175, 0.02);
  gabaiHatGroup.add(homburgBrim);

  const homburgSaucer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.025, 24), feltHatMat);
  homburgSaucer.scale.set(1.0, 1.0, 1.12);
  homburgSaucer.position.set(0, 0.168, 0.02);
  gabaiHatGroup.add(homburgSaucer);

  const homburgCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.248, 0.21, 24), feltHatMat);
  homburgCrown.position.set(0, 0.275, 0.02);
  homburgCrown.castShadow = true;
  gabaiHatGroup.add(homburgCrown);

  const homburgRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.251, 0.254, 0.044, 24), satinBandMat);
  homburgRibbon.position.set(0, 0.198, 0.02);
  gabaiHatGroup.add(homburgRibbon);

  // 4) Cheder Boy Velvet Kippah
  const kippahGroup = new THREE.Group();
  kippahGroup.visible = false;
  hatAnchorGroup.add(kippahGroup);

  const kippahDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    chasidicSilkMat
  );
  kippahDome.position.set(0, 0.16, 0.07);
  kippahDome.rotation.x = -0.45;
  kippahDome.castShadow = true;
  kippahGroup.add(kippahDome);

  const kippahTrim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.011, 6, 20), glassesFrameMat);
  kippahTrim.rotation.x = Math.PI / 2 - 0.45;
  kippahTrim.position.set(0, 0.175, 0.055);
  kippahGroup.add(kippahTrim);

  // Intellectual / Reading Glasses Groups
  const makeGlassesSet = (yPos: number, zPos: number, radius: number, mat: THREE.Material) => {
    const gGroup = new THREE.Group();
    gGroup.visible = false;
    headGroup.add(gGroup);
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.009, 8, 18), mat);
      rim.position.set(side * 0.085, yPos, zPos);
      gGroup.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.005, 16), glassesLensMat);
      lens.position.set(side * 0.085, yPos, zPos - 0.002);
      gGroup.add(lens);
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.22), mat);
      temple.position.set(side * (0.085 + radius), yPos, zPos + 0.11);
      gGroup.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.011, 0.012), mat);
    bridge.position.set(0, yPos + 0.008, zPos);
    gGroup.add(bridge);
    return gGroup;
  };
  const litvishGlasses = makeGlassesSet(0.02, -0.258, 0.058, glassesFrameMat);
  const gabaiGlasses = makeGlassesSet(-0.01, -0.264, 0.052, brassPushkaMat);

  // Beards (Neatly Trimmed Litvish, Full Majestic Chasidic, Salt-and-Pepper Gabai)
  const makeBeard = (length: number, width: number, mat: THREE.Material) => {
    const bGroup = new THREE.Group();
    bGroup.visible = false;
    headGroup.add(bGroup);

    const chinBeard = new THREE.Mesh(new THREE.ConeGeometry(width, length, 14), mat);
    chinBeard.rotation.x = Math.PI;
    chinBeard.scale.set(1.05, 1.0, 0.65);
    chinBeard.position.set(0, -0.1 - length * 0.42, -0.17);
    chinBeard.castShadow = true;
    bGroup.add(chinBeard);

    const jawWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, width * 0.92, 0.14, 16, 1, false, -Math.PI * 0.46, Math.PI * 0.92),
      mat
    );
    jawWrap.rotation.y = Math.PI;
    jawWrap.position.set(0, -0.11, -0.02);
    bGroup.add(jawWrap);

    const mustache = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.019, 8, 12, Math.PI * 0.85), mat);
    mustache.position.set(0, -0.072, -0.228);
    mustache.rotation.z = Math.PI * 0.08;
    bGroup.add(mustache);

    return bGroup;
  };
  const litvishBeard = makeBeard(0.18, 0.135, darkHairMat);
  const chasidicBeard = makeBeard(0.32, 0.185, darkHairMat);
  const gabaiBeard = makeBeard(0.24, 0.155, saltPepperHairMat);

  // Helical Curly & Long Corkscrew Payot Groups
  const payotLeftGroup = new THREE.Group();
  const payotRightGroup = new THREE.Group();
  payotLeftGroup.position.set(-0.22, 0.01, -0.06);
  payotRightGroup.position.set(0.22, 0.01, -0.06);
  payotLeftGroup.visible = false;
  payotRightGroup.visible = false;
  headGroup.add(payotLeftGroup, payotRightGroup);

  const buildHelixPayot = (side: -1 | 1, turns: number, length: number, radius: number, thickness: number) => {
    const pts: THREE.Vector3[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2 * side;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * radius * (0.65 + t * 0.5) + side * t * 0.02,
          -t * length,
          Math.sin(a) * radius * (0.65 + t * 0.5) - t * 0.025
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 22, thickness, 7, false), darkHairMat);
  };

  const payotShortL = buildHelixPayot(-1, 1.5, 0.17, 0.026, 0.016);
  const payotShortR = buildHelixPayot(1, 1.5, 0.17, 0.026, 0.016);
  const payotLongL = buildHelixPayot(-1, 3.2, 0.34, 0.032, 0.018);
  const payotLongR = buildHelixPayot(1, 3.2, 0.34, 0.032, 0.018);
  payotLeftGroup.add(payotShortL, payotLongL);
  payotRightGroup.add(payotShortR, payotLongR);

  // Handheld Props: Thick Maroon Gemara Book (leftArm) & Gleaming Brass Pushka (rightArm)
  const gemaraGroup = new THREE.Group();
  gemaraGroup.position.set(0.05, -0.34, -0.15);
  gemaraGroup.rotation.set(0.2, 0.25, -0.15);
  gemaraGroup.visible = false;
  leftArm.add(gemaraGroup);

  const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.24), maroonBookMat);
  bookCover.castShadow = true;
  gemaraGroup.add(bookCover);
  const bookPages = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.295, 0.225), creamPageMat);
  bookPages.position.set(0.015, 0, -0.008);
  gemaraGroup.add(bookPages);
  for (const bandY of [-0.09, 0.09]) {
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.025, 0.04), brassPushkaMat);
    goldBand.position.set(0, bandY, 0.11);
    gemaraGroup.add(goldBand);
  }

  const pushkaGroup = new THREE.Group();
  pushkaGroup.position.set(0, -0.49, -0.08);
  pushkaGroup.visible = false;
  rightArm.add(pushkaGroup);

  const pushkaCan = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.24, 16), brassPushkaMat);
  pushkaCan.castShadow = true;
  pushkaGroup.add(pushkaCan);
  const pushkaLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.091, 0.092, 0.11, 16), maroonBookMat);
  pushkaGroup.add(pushkaLabel);
  const pushkaSlot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.02), satinBandMat);
  pushkaSlot.position.set(0, 0.125, 0);
  pushkaGroup.add(pushkaSlot);
  const pushkaHandle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 16), brassPushkaMat);
  pushkaHandle.position.set(0, 0.15, 0);
  pushkaGroup.add(pushkaHandle);

  let activeSkinId: AvatarSkinId = 'classic';
  let activeCharacterId: CharacterId = 'classic_runner';

  const applyPalette = (
    primaryHex: string,
    accentHex: string,
    trimHex: string,
    helmetHex: string,
    glowHex: string
  ) => {
    jacketMat.color.set(primaryHex);
    coralMat.color.set(accentHex);
    deepNavyMat.color.set(trimHex);
    helmetMat.color.set(helmetHex);
    cyanGlowMat.color.set(glowHex);
    cyanGlowMat.emissive.set(glowHex);
  };

  const applySkin = (skinId: AvatarSkinId) => {
    activeSkinId = skinId;
    if (activeCharacterId === 'classic_runner') {
      const skin = AVATAR_SKINS.find((s) => s.id === skinId) || AVATAR_SKINS[0];
      applyPalette(skin.primaryHex, skin.accentHex, skin.trimHex, skin.helmetHex, skin.glowHex);
    }
  };

  const applyCharacter = (charId: CharacterId) => {
    activeCharacterId = charId;
    const isClassic = charId === 'classic_runner';
    const isLitvish = charId === 'litvish_scholar';
    const isChasidic = charId === 'chasidic_rebbe';
    const isBoy = charId === 'cheder_boy';
    const isGabai = charId === 'haredi_gabai';
    const isHaredi = isLitvish || isChasidic || isBoy || isGabai;

    const isNinja = charId === 'shadow_ninja';
    const isRobot = charId === 'cyber_bot';
    const isAstro = charId === 'astro_hover';
    const isAcrobat = charId === 'acrobat_hopper';

    // Proportions: child-height boy with slightly larger adorable head
    rigRef.characterScale = isBoy ? 0.79 : 1.0;
    bodyPivot.scale.setScalar(rigRef.characterScale);
    headGroup.scale.setScalar(isBoy ? 1.15 : 1.0);

    // Skin tone realism for Haredi characters vs stylized arcade yellow
    skinMat.color.setHex(isHaredi ? 0xf5cfa7 : 0xfde68a);

    // Toggle Sci-Fi Helmet / Goggles / Jetpack / Scarf / Crest
    packGroup.visible = !isNinja && !isAstro && !isHaredi;
    helmetShell.visible = !isHaredi;
    goggleFrame.visible = !isHaredi;
    goggleLens.visible = !isHaredi;
    crest.visible = !isNinja && !isRobot && !isHaredi;
    scarfGroup.visible = isClassic || isAcrobat;
    collar.visible = !isHaredi;
    belt.visible = !isHaredi;
    buckle.visible = !isHaredi;
    for (const pod of earPods) pod.visible = !isHaredi;

    // Hands & Shoes: Authentic bare hands + black leather dress shoes for Haredi
    for (const g of armGloves) g.material = isHaredi ? skinMat : whiteMat;
    for (const g of armGauntlets) g.material = isHaredi ? crispShirtMat : deepNavyMat;
    for (const s of armShoulders) s.material = isHaredi ? (isBoy ? crispShirtMat : jacketMat) : coralMat;
    for (const c of armCuffGlows) c.visible = !isHaredi;
    for (const kp of legKneePads) kp.visible = !isHaredi;
    for (const t of legTongues) t.visible = !isHaredi;
    for (const hg of legHeelGlows) hg.visible = !isHaredi;
    for (const ws of whiteSocksMeshes) ws.visible = isChasidic || isBoy;

    shoeMat.color.setHex(isHaredi ? 0x111111 : 0xff5a36);
    shoeMat.roughness = isHaredi ? 0.24 : 0.24;
    soleMat.color.setHex(isHaredi ? 0x18181b : 0xffffff);

    // Special Non-Haredi Accessories
    ninjaBackGroup.visible = isNinja;
    ninjaHeadGroup.visible = isNinja;
    robotBodyGroup.visible = isRobot;
    robotHeadGroup.visible = isRobot;
    astroBodyGroup.visible = isAstro;
    acrobatHeadGroup.visible = isAcrobat;
    for (const r of astroFootRings) r.visible = isAstro;
    for (const s of acrobatSpringCoils) s.visible = isAcrobat;

    // Haredi Modules
    harediFaceDetailsGroup.visible = isHaredi;
    hairCapMesh.material = isGabai ? saltPepperHairMat : darkHairMat;
    harediTorsoGroup.visible = isLitvish || isChasidic || isGabai;
    harediCoatSkirtGroup.visible = isLitvish || isChasidic || isGabai;
    chasidicGartelGroup.visible = isChasidic;
    boyVestGroup.visible = isBoy;
    backpackGroup.visible = isBoy;
    tzitzitLeftGroup.visible = isHaredi;
    tzitzitRightGroup.visible = isHaredi;

    litvishHatGroup.visible = isLitvish;
    shtreimelGroup.visible = isChasidic;
    gabaiHatGroup.visible = isGabai;
    kippahGroup.visible = isBoy;

    litvishGlasses.visible = isLitvish;
    gabaiGlasses.visible = isGabai;
    litvishBeard.visible = isLitvish;
    chasidicBeard.visible = isChasidic;
    gabaiBeard.visible = isGabai;

    payotLeftGroup.visible = isHaredi;
    payotRightGroup.visible = isHaredi;
    payotShortL.visible = isLitvish || isBoy;
    payotShortR.visible = isLitvish || isBoy;
    payotLongL.visible = isChasidic || isGabai;
    payotLongR.visible = isChasidic || isGabai;

    gemaraGroup.visible = isLitvish;
    pushkaGroup.visible = isGabai;

    // Coat material gloss for Chasidic silk Bekishe vs matte wool Frock coat
    const coatMat = isChasidic ? chasidicSilkMat : harediClothMat;
    coatBackPanel.material = coatMat;
    coatFlapLeft.material = coatMat;
    coatFlapRight.material = coatMat;

    if (isClassic) {
      applySkin(activeSkinId);
    } else {
      const meta = SPECIAL_CHARACTERS.find((c) => c.id === charId) || SPECIAL_CHARACTERS[0];
      applyPalette(meta.primaryHex, meta.accentHex, meta.trimHex, meta.helmetHex, meta.glowHex);
      if (isHaredi && !isChasidic) {
        coralMat.color.set(meta.accentHex);
      }
    }
  };

  const rigRef: RunnerRig = {
    root,
    bodyPivot,
    headGroup,
    eyesNormalGroup,
    eyesHappyGroup,
    eyesShockedGroup,
    scarfGroup,
    hoverboardGroup,
    hoverboardLogoMat,
    leftWing,
    rightWing,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    flameLeft,
    flameRight,
    shieldBubble,
    magnetRing,
    turboHalo,
    astroHalo,
    hatAnchorGroup,
    payotLeftGroup,
    payotRightGroup,
    tzitzitLeftGroup,
    tzitzitRightGroup,
    backpackGroup,
    coatFlapLeft,
    coatFlapRight,
    characterScale: 1.0,
    applySkin,
    applyCharacter,
  };

  return rigRef;
}

/**
 * Computes humorous / characteristic per-character running limb pose and secondary body bounce/lean.
 * Used identically in both GameCanvas and the 3D shop turntable preview.
 */
export function applyCharacterStridePose(
  rig: RunnerRig,
  charId: CharacterId,
  runPhase: number,
  elapsed: number,
  applyLimbs = true
): CharacterStridePose {
  let bounce = Math.abs(Math.sin(runPhase)) * 0.08;
  let lean = -0.12;
  let twist = 0;
  let roll = 0;
  let headTiltX = 0;
  let headTiltZ = 0;

  if (charId === 'cheder_boy') {
    const phase = runPhase * 1.48;
    const stride = Math.sin(phase);
    lean = -0.18;
    bounce = Math.abs(stride) * 0.13;
    twist = stride * 0.14;
    roll = stride * 0.08;
    headTiltX = Math.sin(phase * 2) * 0.08;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(stride * 1.1, 0, 0);
      rig.rightLeg.rotation.set(-stride * 1.1, 0, 0);
      // Hilarious excited airplane/windmill arm flapping
      rig.leftArm.rotation.set(-stride * 1.25 - 0.15, 0, -0.52 - Math.abs(stride) * 0.25);
      rig.rightArm.rotation.set(stride * 1.25 - 0.15, 0, 0.52 + Math.abs(stride) * 0.25);
    }
  } else if (charId === 'litvish_scholar') {
    const phase = runPhase * 1.05;
    const stride = Math.sin(phase);
    // Funny scholarly 'shuckling' head bob while clutching thick Gemara under left arm
    lean = -0.16;
    bounce = Math.abs(stride) * 0.085;
    twist = stride * 0.08;
    headTiltX = -0.06 + Math.sin(elapsed * 9.5) * 0.14;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(stride * 0.88, 0, 0);
      rig.rightLeg.rotation.set(-stride * 0.88, 0, 0);
      // Left arm hugs the Gemara against chest; right arm frantically gestures/pilpuls!
      rig.leftArm.rotation.set(-0.88 + Math.sin(phase) * 0.08, 0.28, 0.22);
      rig.rightArm.rotation.set(-0.95 + Math.sin(elapsed * 11) * 0.55, 0, 0.24 + Math.cos(elapsed * 8) * 0.12);
    }
  } else if (charId === 'chasidic_rebbe') {
    const phase = runPhase * 0.96;
    const beat = Math.sin(phase);
    // Joyful Chasidic Rikud side-to-side dancing sprint!
    lean = -0.08;
    bounce = Math.pow(Math.abs(beat), 0.72) * 0.19;
    roll = beat * 0.14;
    twist = beat * 0.2;
    headTiltZ = -beat * 0.11;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(beat * 0.92 - 0.1, 0, -0.08);
      rig.rightLeg.rotation.set(-beat * 0.92 - 0.1, 0, 0.08);
      // Both arms raised cheerfully in Rikud palms-up bounce
      rig.leftArm.rotation.set(-1.35 + Math.sin(phase * 2) * 0.22, 0.25, -0.68 - Math.abs(beat) * 0.22);
      rig.rightArm.rotation.set(-1.35 - Math.sin(phase * 2) * 0.22, -0.25, 0.68 + Math.abs(beat) * 0.22);
    }
  } else if (charId === 'haredi_gabai') {
    const phase = runPhase * 1.24;
    const stride = Math.sin(phase);
    // Panicked-funny "עוד דקה שבת!" scramble: left hand clutches hat, right hand shakes brass Pushka!
    lean = -0.06;
    bounce = Math.abs(stride) * 0.11;
    twist = stride * 0.12;
    headTiltX = -0.08;
    headTiltZ = Math.sin(elapsed * 7) * 0.07;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(stride * 0.98, 0, 0);
      rig.rightLeg.rotation.set(-stride * 0.98, 0, 0);
      // Left arm reaches right up to hold Homburg hat on head!
      rig.leftArm.rotation.set(-2.55 + Math.sin(phase) * 0.06, 0.2, 0.42);
      // Right arm shakes the gleaming Tzedakah Pushka forward & up!
      rig.rightArm.rotation.set(-1.05 + Math.sin(elapsed * 16) * 0.42, 0, 0.2);
    }
  } else if (charId === 'shadow_ninja') {
    const phase = runPhase * 1.35;
    lean = -0.42;
    bounce = -0.05 + Math.abs(Math.sin(phase)) * 0.05;
    if (applyLimbs) {
      const swing = Math.sin(phase) * 1.02;
      rig.leftLeg.rotation.set(swing, 0, 0);
      rig.rightLeg.rotation.set(-swing, 0, 0);
      rig.leftArm.rotation.set(1.22 + Math.sin(phase) * 0.12, 0, -0.28);
      rig.rightArm.rotation.set(1.22 - Math.sin(phase) * 0.12, 0, 0.28);
    }
  } else if (charId === 'cyber_bot') {
    const mechWave = Math.tanh(Math.sin(runPhase * 0.92) * 3.5);
    lean = -0.04;
    bounce = Math.abs(mechWave) * 0.055;
    twist = mechWave * 0.14;
    headTiltZ = mechWave * 0.09;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(mechWave * 0.78, 0, 0);
      rig.rightLeg.rotation.set(-mechWave * 0.78, 0, 0);
      rig.leftArm.rotation.set(-mechWave * 0.95, 0, -0.18);
      rig.rightArm.rotation.set(mechWave * 0.95, 0, 0.18);
    }
  } else if (charId === 'astro_hover') {
    const hoverSway = Math.sin(runPhase * 0.52);
    lean = -0.19;
    bounce = 0.23 + Math.sin(elapsed * 4.5) * 0.085;
    twist = hoverSway * 0.15;
    roll = hoverSway * 0.11;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(-0.38 + hoverSway * 0.3, 0, -0.09);
      rig.rightLeg.rotation.set(0.55 - hoverSway * 0.3, 0, 0.09);
      rig.leftArm.rotation.set(-0.2 + Math.sin(elapsed * 3.8) * 0.16, 0, -0.82);
      rig.rightArm.rotation.set(-0.2 - Math.sin(elapsed * 3.8) * 0.16, 0, 0.82);
    }
  } else if (charId === 'acrobat_hopper') {
    const phase = runPhase * 1.12;
    lean = -0.18;
    bounce = Math.pow(Math.abs(Math.sin(phase)), 0.7) * 0.23;
    twist = Math.sin(phase) * 0.12;
    if (applyLimbs) {
      rig.leftLeg.rotation.set(Math.sin(phase) * 1.1 - 0.14, 0, 0);
      rig.rightLeg.rotation.set(-Math.sin(phase) * 1.1 - 0.14, 0, 0);
      rig.leftArm.rotation.set(-Math.sin(phase) * 1.25 - 0.25, 0, -0.18);
      rig.rightArm.rotation.set(Math.sin(phase) * 1.25 - 0.25, 0, 0.18);
    }
  } else if (applyLimbs) {
    const swing = Math.sin(runPhase) * 0.85;
    rig.leftLeg.rotation.set(swing, 0, 0);
    rig.rightLeg.rotation.set(-swing, 0, 0);
    rig.leftArm.rotation.set(-swing * 0.8, 0, -0.08);
    rig.rightArm.rotation.set(swing * 0.8, 0, 0.08);
  }

  return { bounce, lean, twist, roll, headTiltX, headTiltZ };
}

/**
 * Secondary physics-like bounce for Haredi payot, tzitzit, coat flaps, hat wobble & Cheder backpack.
 */
export function updateSecondaryCharacterProps(
  rig: RunnerRig,
  charId: CharacterId,
  runPhase: number,
  elapsed: number,
  dt: number,
  bankAngle = 0
): void {
  rig.scarfGroup.rotation.x = Math.sin(elapsed * 14) * 0.16 + 0.05;
  rig.scarfGroup.rotation.y = -bankAngle * 0.9 + Math.cos(elapsed * 10) * 0.08;
  rig.astroHalo.rotation.z += dt * 2.6;
  rig.leftWing.rotation.y = 0.34 + Math.sin(elapsed * 7) * 0.05;
  rig.rightWing.rotation.y = -0.34 - Math.sin(elapsed * 7) * 0.05;

  // Payot springiness (swinging back in wind + outward bounce)
  const payotSway = Math.sin(runPhase * 1.05);
  rig.payotLeftGroup.rotation.set(0.18 + Math.abs(payotSway) * 0.2, 0, -0.14 - payotSway * 0.16);
  rig.payotRightGroup.rotation.set(0.18 + Math.abs(payotSway) * 0.2, 0, 0.14 - payotSway * 0.16);

  // Tzitzit trailing backward and flapping dynamically
  const tzWave = Math.sin(runPhase * 1.3);
  rig.tzitzitLeftGroup.rotation.set(0.28 + Math.abs(tzWave) * 0.22, 0, -0.12 - tzWave * 0.22);
  rig.tzitzitRightGroup.rotation.set(0.28 + Math.abs(tzWave) * 0.22, 0, 0.12 + tzWave * 0.22);

  // Coat skirt flaps flaring cleanly with running leg stride
  const legFlap = Math.sin(runPhase) * 0.22;
  rig.coatFlapLeft.rotation.x = legFlap;
  rig.coatFlapRight.rotation.x = -legFlap;

  // Oversized Cheder backpack bouncing happily
  rig.backpackGroup.position.y = 1.07 + Math.abs(Math.sin(runPhase * 1.48)) * 0.06;
  rig.backpackGroup.rotation.z = Math.sin(runPhase * 1.48) * 0.07;

  // Gabai hat almost flying off in the breeze, rescued by his hand!
  if (charId === 'haredi_gabai') {
    rig.hatAnchorGroup.rotation.set(
      -0.06 + Math.sin(elapsed * 13) * 0.04,
      0,
      Math.cos(elapsed * 9) * 0.04
    );
  } else {
    rig.hatAnchorGroup.rotation.set(0, 0, 0);
  }
}

export function createBarrierModel(): THREE.Group {
  const group = new THREE.Group();

  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });
  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5a36,
    roughness: 0.28,
    metalness: 0.1,
    clearcoat: 0.7,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.05 });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });

  const legGeo = new THREE.BoxGeometry(0.14, 0.9, 0.36);
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-0.78, 0.45, 0);
  legL.castShadow = true;
  group.add(legL);

  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(0.78, 0.45, 0);
  legR.castShadow = true;
  group.add(legR);

  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 0.26), coralMat);
  bar.position.set(0, 0.66, 0);
  bar.castShadow = true;
  group.add(bar);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.28), whiteMat);
  stripe.position.set(0, 0.66, 0);
  group.add(stripe);

  const beaconGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.14, 12);
  const bL = new THREE.Mesh(beaconGeo, amberMat);
  bL.position.set(-0.78, 0.97, 0);
  group.add(bL);

  const bR = new THREE.Mesh(beaconGeo, amberMat);
  bR.position.set(0.78, 0.97, 0);
  group.add(bR);

  return group;
}

export function createCrateModel(): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.15 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xff5a36,
    emissive: 0xff5a36,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  const core = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.05, 1.45), bodyMat);
  core.position.y = 1.025;
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 1.56), frameMat);
  topCap.position.y = 2.02;
  topCap.castShadow = true;
  group.add(topCap);

  const bottomCap = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 1.56), frameMat);
  bottomCap.position.y = 0.09;
  group.add(bottomCap);

  const band = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.5), accentMat);
  band.position.y = 1.08;
  group.add(band);

  return group;
}

export function createDroneGateModel(): { group: THREE.Group; rotors: THREE.Mesh[] } {
  const group = new THREE.Group();
  const rotors: THREE.Mesh[] = [];

  const pylonMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.75 });
  const beamMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.6 });

  const pylonGeo = new THREE.CylinderGeometry(0.1, 0.14, 2.2, 12);
  const pL = new THREE.Mesh(pylonGeo, pylonMat);
  pL.position.set(-0.92, 1.1, 0);
  pL.castShadow = true;
  group.add(pL);

  const pR = new THREE.Mesh(pylonGeo, pylonMat);
  pR.position.set(0.92, 1.1, 0);
  pR.castShadow = true;
  group.add(pR);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.42), beamMat);
  beam.position.set(0, 1.72, 0);
  beam.castShadow = true;
  group.add(beam);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.18, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  stripe.position.set(0, 1.72, 0);
  group.add(stripe);

  const rotorGeo = new THREE.BoxGeometry(0.55, 0.04, 0.09);
  for (const xPos of [-0.62, 0.62]) {
    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    rotor.position.set(xPos, 2.18, 0);
    group.add(rotor);
    rotors.push(rotor);
  }

  return { group, rotors };
}

export function createRampAndBridgeModel(): THREE.Group {
  const group = new THREE.Group();

  const deckMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.15,
    clearcoat: 0.8,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.5,
    roughness: 0.25,
    metalness: 0.5,
  });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.7 });

  const rampShape = new THREE.Shape();
  rampShape.moveTo(0, 0);
  rampShape.lineTo(3.4, 0);
  rampShape.lineTo(3.4, 1.35);
  rampShape.closePath();

  const rampGeo = new THREE.ExtrudeGeometry(rampShape, {
    depth: 1.9,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  rampGeo.rotateY(Math.PI / 2);
  rampGeo.translate(-0.95, 0, 5.9);

  const rampMesh = new THREE.Mesh(rampGeo, deckMat);
  rampMesh.castShadow = true;
  rampMesh.receiveShadow = true;
  group.add(rampMesh);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 8.0), deckMat);
  bridge.position.set(0, 1.24, -1.5);
  bridge.castShadow = true;
  bridge.receiveShadow = true;
  group.add(bridge);

  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 8.0), railMat);
  railL.position.set(-0.94, 1.38, -1.5);
  group.add(railL);

  const railR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 8.0), railMat);
  railR.position.set(0.94, 1.38, -1.5);
  group.add(railR);

  for (const zPos of [1.6, -4.6]) {
    for (const xPos of [-0.75, 0.75]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.15, 10), pillarMat);
      p.position.set(xPos, 0.575, zPos);
      group.add(p);
    }
  }

  return group;
}

export function createCoinModel(): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.18,
    metalness: 0.88,
    clearcoat: 0.6,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    roughness: 0.22,
    metalness: 0.75,
  });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 20), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  group.add(rim);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.11, 20), innerMat);
  core.rotation.x = Math.PI / 2;
  group.add(core);

  return group;
}

export function createVideoGemModel(): THREE.Group {
  const group = new THREE.Group();

  const boardShape = new THREE.Shape();
  const w = 0.42;
  const h = 0.3;
  const r = 0.1;
  boardShape.moveTo(-w + r, -h);
  boardShape.lineTo(w - r, -h);
  boardShape.quadraticCurveTo(w, -h, w, -h + r);
  boardShape.lineTo(w, h - r);
  boardShape.quadraticCurveTo(w, h, w - r, h);
  boardShape.lineTo(-w + r, h);
  boardShape.quadraticCurveTo(-w, h, -w, h - r);
  boardShape.lineTo(-w, -h + r);
  boardShape.quadraticCurveTo(-w, -h, -w + r, -h);

  const frameGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  frameGeo.center();

  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5a36,
    roughness: 0.2,
    metalness: 0.15,
    clearcoat: 0.9,
  });
  const frame = new THREE.Mesh(frameGeo, coralMat);
  frame.castShadow = true;
  group.add(frame);

  const triShape = new THREE.Shape();
  triShape.moveTo(-0.1, -0.13);
  triShape.lineTo(0.14, 0);
  triShape.lineTo(-0.1, 0.13);
  triShape.closePath();

  const triGeo = new THREE.ExtrudeGeometry(triShape, {
    depth: 0.2,
    bevelEnabled: false,
  });
  triGeo.center();
  const tri = new THREE.Mesh(
    triGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.25 })
  );
  group.add(tri);

  return group;
}

export function createStarModel(): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  const spikes = 5;
  const outer = 0.44;
  const inner = 0.2;
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const ang = (i * Math.PI) / spikes + Math.PI / 2;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    roughness: 0.18,
    metalness: 0.35,
    clearcoat: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

export function createPowerUpOrbModel(
  type: PowerUpType,
  emblemTexture: THREE.Texture
): { group: THREE.Group; ringA: THREE.Mesh; ringB: THREE.Mesh; medallion: THREE.Group } {
  const meta = POWER_UP_META[type];
  const colorHex = new THREE.Color(meta.color);
  const group = new THREE.Group();

  const medallion = new THREE.Group();
  group.add(medallion);

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.18,
    metalness: 0.72,
    clearcoat: 0.9,
  });
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.18, 28), bezelMat);
  bezel.rotation.x = Math.PI / 2;
  bezel.castShadow = true;
  medallion.add(bezel);

  const faceGeo = new THREE.CircleGeometry(0.47, 28);
  const faceMat = new THREE.MeshBasicMaterial({ map: emblemTexture });
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.095;
  medallion.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.z = -0.095;
  backFace.rotation.y = Math.PI;
  medallion.add(backFace);

  const ringMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.8,
  });

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.045, 10, 32), ringMat);
  group.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.035, 10, 32), ringMat);
  ringB.rotation.x = Math.PI / 3;
  group.add(ringB);

  return { group, ringA, ringB, medallion };
}

export function createBillboardModel(screenTexture: THREE.Texture): {
  group: THREE.Group;
  screenMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 });

  const postGeo = new THREE.CylinderGeometry(0.15, 0.2, 4.4, 10);
  const pL = new THREE.Mesh(postGeo, postMat);
  pL.position.set(-1.6, 2.2, 0);
  pL.castShadow = true;
  group.add(pL);

  const pR = new THREE.Mesh(postGeo, postMat);
  pR.position.set(1.6, 2.2, 0);
  pR.castShadow = true;
  group.add(pR);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.9, 0.32), frameMat);
  frame.position.set(0, 5.2, 0);
  frame.castShadow = true;
  group.add(frame);

  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), screenMat);
  screen.position.set(0, 5.2, 0.17);
  group.add(screen);

  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.12, 0.4),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
    })
  );
  topBar.position.set(0, 6.72, 0.06);
  group.add(topBar);

  return { group, screenMat };
}

export function createCityTowerModel(
  w: number,
  h: number,
  d: number,
  accentHex: number,
  facadeTexture: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7, metalness: 0.2 });
  const towerMat = new THREE.MeshStandardMaterial({
    map: facadeTexture,
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.28,
    metalness: 0.5,
  });

  const podiumH = Math.min(2.2, h * 0.22);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(w * 1.12, podiumH, d * 1.12), baseMat);
  podium.position.y = podiumH / 2;
  group.add(podium);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
  shaft.position.y = h / 2 + podiumH * 0.5;
  group.add(shaft);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.9, d * 0.78), accentMat);
  crown.position.y = h + podiumH * 0.5 + 0.45;
  group.add(crown);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.2, 8), baseMat);
  spire.position.y = h + podiumH * 0.5 + 2.0;
  group.add(spire);

  return group;
}

export function createCloudModel(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.0,
  });
  const puffs = [
    { x: 0, y: 0.2, z: 0, r: 1.15 },
    { x: -1.1, y: -0.05, z: 0.1, r: 0.85 },
    { x: 1.15, y: -0.08, z: -0.05, r: 0.9 },
    { x: 0.4, y: 0.5, z: 0.2, r: 0.78 },
  ];
  for (const p of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 14, 12), mat);
    m.position.set(p.x, p.y, p.z);
    group.add(m);
  }
  return group;
}

export interface ChaserDroneRig {
  group: THREE.Group;
  rotors: THREE.Mesh[];
  beaconMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  laserBeam: THREE.Group;
  laserBeamMat: THREE.MeshBasicMaterial;
}

/**
 * 3D Security Interceptor Chaser Drone + Track Laser Lock-On Strip
 * Hovers behind/above the runner during Chase Events and targets lanes with a telegraphed laser beam.
 */
export function createChaserDroneRig(): ChaserDroneRig {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(1.55);

  const hullMat = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    roughness: 0.28,
    metalness: 0.65,
    clearcoat: 0.75,
  });
  const crimsonArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.2,
    clearcoat: 0.9,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff2e43,
    emissive: 0xff2e43,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xff5a36,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
  });

  // Main armored chassis
  const core = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.18), hullMat);
  core.castShadow = true;
  group.add(core);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.26, 0.9), crimsonArmorMat);
  hood.position.set(0, 0.32, 0.04);
  group.add(hood);

  // Underbelly glowing cyan reactor core for crisp silhouette contrast
  const underCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.14, 14), coreGlowMat);
  underCore.position.set(0, -0.26, -0.1);
  group.add(underCore);

  // Forward scanner visor & bold cyclops eye (-Z faces the runner when rotated PI)
  const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 0.16), metalMat);
  visorFrame.position.set(0, 0.02, -0.59);
  group.add(visorFrame);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), eyeMat);
  eye.scale.set(1.55, 0.85, 0.65);
  eye.position.set(0, 0.02, -0.66);
  group.add(eye);

  // Top siren beacon
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 12), beaconMat);
  beacon.position.set(0, 0.54, 0.05);
  group.add(beacon);

  // Side outrigger arms, thruster pods & twin spinning turbo rotors
  const rotors: THREE.Mesh[] = [];
  const rotorGeo = new THREE.BoxGeometry(1.05, 0.05, 0.14);
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0xff5a36,
    emissive: 0xff5a36,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.24), metalMat);
    arm.position.set(side * 0.84, 0.08, 0.02);
    arm.rotation.z = side * 0.16;
    group.add(arm);

    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 8, 22), shroudMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(side * 1.12, 0.16, 0.02);
    group.add(shroud);

    const rotor = new THREE.Mesh(rotorGeo, metalMat);
    rotor.position.set(side * 1.12, 0.16, 0.02);
    group.add(rotor);
    rotors.push(rotor);

    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.26, 10), crimsonArmorMat);
    pod.position.set(side * 0.58, -0.22, -0.18);
    group.add(pod);
  }

  // Forward crimson searchlight cone (-Z)
  const coneGeo = new THREE.ConeGeometry(1.25, 4.4, 18, 1, true);
  coneGeo.rotateX(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const searchCone = new THREE.Mesh(coneGeo, coneMat);
  searchCone.position.set(0, -0.38, -2.65);
  searchCone.rotation.x = -0.22;
  group.add(searchCone);

  // Ground-projected Laser Lock-On Track Strip (mounted directly in scene at ground level)
  const laserBeam = new THREE.Group();
  laserBeam.visible = false;
  const laserBeamMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const laserStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 28), laserBeamMat);
  laserStrip.rotation.x = -Math.PI / 2;
  laserStrip.position.set(0, 0.055, -11);
  laserBeam.add(laserStrip);

  const railMat = new THREE.MeshBasicMaterial({
    color: 0xfca5a5,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  for (const side of [-0.9, 0.9]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 28), railMat);
    rail.position.set(side, 0.06, -11);
    laserBeam.add(rail);
  }

  return { group, rotors, beaconMat, eyeMat, laserBeam, laserBeamMat };
}

/**
 * Glowing Neon Escape Boost Pad on the road.
 * Running over it triggers a high-speed dash burst and pushes back any active chaser.
 */
export function createBoostPadModel(): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.7,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
  });
  const cyanMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 2.25), frameMat);
  base.position.y = 0.03;
  group.add(base);

  for (const side of [-0.84, 0.84]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.25), glowMat);
    rail.position.set(side, 0.06, 0);
    group.add(rail);
  }

  // Forward-pointing glowing chevrons (-Z direction)
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.56, -0.35);
  chevronShape.lineTo(0, 0.22);
  chevronShape.lineTo(0.56, -0.35);
  chevronShape.lineTo(0.42, -0.49);
  chevronShape.lineTo(0, -0.06);
  chevronShape.lineTo(-0.42, -0.49);
  chevronShape.closePath();

  const chevGeo = new THREE.ExtrudeGeometry(chevronShape, {
    depth: 0.04,
    bevelEnabled: false,
  });
  chevGeo.rotateX(-Math.PI / 2);

  const chevFront = new THREE.Mesh(chevGeo, glowMat);
  chevFront.position.set(0, 0.065, -0.45);
  group.add(chevFront);

  const chevBack = new THREE.Mesh(chevGeo, cyanMat);
  chevBack.position.set(0, 0.065, 0.42);
  group.add(chevBack);

  return group;
}
