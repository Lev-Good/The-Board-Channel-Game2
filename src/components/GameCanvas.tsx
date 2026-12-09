import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createBarrierModel,
  createBillboardModel,
  createBoostPadModel,
  createChaserDroneRig,
  createCityTowerModel,
  createCloudModel,
  createCoinModel,
  createCrateModel,
  createDroneGateModel,
  createPowerUpOrbModel,
  createRampAndBridgeModel,
  createRunnerRig,
  createStarModel,
  createVideoGemModel,
} from '../three/models';
import {
  createBillboardTexture,
  createBuildingFacadeTexture,
  createChannelEmblemTexture,
  createContactShadowTexture,
  createTrackTexture,
} from '../three/textures';
import {
  ActivePowerUp,
  AvatarSkinId,
  AvatarUpgrades,
  ChannelConfig,
  CharacterId,
  ChaseStatus,
  FloatingPopupEvent,
  GAME_STAGES,
  GameState,
  MAX_LIVES,
  POWER_UP_META,
  PowerUpBannerEvent,
  PowerUpType,
  RunStats,
} from '../types/game';
import { arcadeAudio } from '../utils/audio';

export interface GameControllerRef {
  moveLeft: () => void;
  moveRight: () => void;
  jump: () => void;
  slideStart: () => void;
  slideEnd: () => void;
}

interface GameCanvasProps {
  gameState: GameState;
  runId: number;
  bestScore: number;
  selectedSkin: AvatarSkinId;
  selectedCharacter: CharacterId;
  upgrades: AvatarUpgrades;
  startingStage: number;
  channelConfig: ChannelConfig;
  controllerRef: React.MutableRefObject<GameControllerRef | null>;
  onStatsUpdate: (stats: RunStats) => void;
  onPowerUpBanner: (event: PowerUpBannerEvent) => void;
  onFloatingPopup?: (popup: FloatingPopupEvent) => void;
  onControlAction?: () => void;
  onStageUnlocked: (stage: number) => void;
  onEndingStart: (finalStats: RunStats) => void;
  onGameOver: (finalStats: RunStats) => void;
  onTogglePause: () => void;
}

interface ObstacleEntity {
  kind: 'barrier' | 'crate' | 'drone_gate' | 'ramp_bridge';
  lane: number;
  x: number;
  z: number;
  mesh: THREE.Group;
  rotors?: THREE.Mesh[];
  passed: boolean;
}

interface CollectibleEntity {
  kind: 'coin' | 'video' | 'star' | 'powerup' | 'boost_pad';
  powerUpType?: PowerUpType;
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  ringA?: THREE.Mesh;
  ringB?: THREE.Mesh;
  medallion?: THREE.Group;
  bobOffset: number;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  life: number;
  maxLife: number;
  active: boolean;
}

interface Debris3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  gravity: number;
  life: number;
  maxLife: number;
  baseScale: number;
  active: boolean;
}

interface Shockwave3D {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
  active: boolean;
}

interface SpeedLine3D {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  speedScale: number;
}

const LANE_X = [-2.5, 0, 2.5];
const POWERUP_ROTATION: PowerUpType[] = ['turbo', 'magnet', 'shield', 'multiplier'];

// Pre-allocated math helpers outside render loop (zero GC)
const _tmpColor = new THREE.Color();
const _targetSky = new THREE.Color();
const _targetSun = new THREE.Color();
const _targetHemi = new THREE.Color();
const _targetApron = new THREE.Color();
const _targetPylon = new THREE.Color();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecDir = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

export function GameCanvas({
  gameState,
  runId,
  bestScore,
  selectedSkin,
  selectedCharacter,
  upgrades,
  startingStage,
  channelConfig,
  controllerRef,
  onStatsUpdate,
  onPowerUpBanner,
  onFloatingPopup,
  onControlAction,
  onStageUnlocked,
  onEndingStart,
  onGameOver,
  onTogglePause,
}: GameCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const gameStateRef = useRef<GameState>(gameState);
  const bestScoreRef = useRef<number>(bestScore);
  const selectedSkinRef = useRef<AvatarSkinId>(selectedSkin);
  const selectedCharacterRef = useRef<CharacterId>(selectedCharacter);
  const upgradesRef = useRef<AvatarUpgrades>(upgrades);
  const startingStageRef = useRef<number>(startingStage);
  const channelConfigRef = useRef<ChannelConfig>(channelConfig);
  const customLogoImgRef = useRef<HTMLImageElement | null>(null);
  const refreshBrandingRef = useRef<(() => void) | null>(null);
  const applySkinRef = useRef<((skinId: AvatarSkinId) => void) | null>(null);
  const applyCharacterRef = useRef<((charId: CharacterId) => void) | null>(null);
  const resetRunRef = useRef<(() => void) | null>(null);

  const callbacksRef = useRef({
    onStatsUpdate,
    onPowerUpBanner,
    onFloatingPopup,
    onControlAction,
    onStageUnlocked,
    onEndingStart,
    onGameOver,
    onTogglePause,
  });

  useEffect(() => {
    callbacksRef.current = {
      onStatsUpdate,
      onPowerUpBanner,
      onFloatingPopup,
      onControlAction,
      onStageUnlocked,
      onEndingStart,
      onGameOver,
      onTogglePause,
    };
  }, [onStatsUpdate, onPowerUpBanner, onFloatingPopup, onControlAction, onStageUnlocked, onEndingStart, onGameOver, onTogglePause]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    selectedSkinRef.current = selectedSkin;
    applySkinRef.current?.(selectedSkin);
  }, [selectedSkin]);

  useEffect(() => {
    selectedCharacterRef.current = selectedCharacter;
    applyCharacterRef.current?.(selectedCharacter);
  }, [selectedCharacter]);

  useEffect(() => {
    upgradesRef.current = upgrades;
  }, [upgrades]);

  useEffect(() => {
    startingStageRef.current = startingStage;
  }, [startingStage]);

  useEffect(() => {
    channelConfigRef.current = channelConfig;
    if (channelConfig.customLogoDataUrl) {
      const img = new Image();
      img.onload = () => {
        customLogoImgRef.current = img;
        refreshBrandingRef.current?.();
      };
      img.onerror = () => {
        customLogoImgRef.current = null;
        refreshBrandingRef.current?.();
      };
      img.src = channelConfig.customLogoDataUrl;
    } else {
      customLogoImgRef.current = null;
      refreshBrandingRef.current?.();
    }
  }, [channelConfig]);

  useEffect(() => {
    resetRunRef.current?.();
  }, [runId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // 2. Scene, Camera, Horizon Fog & Studio Environment
    const scene = new THREE.Scene();
    const skyHorizon = new THREE.Color(0x7dd3fc);
    scene.background = skyHorizon;
    scene.fog = new THREE.Fog(0x7dd3fc, 48, 125);

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(400, container.clientHeight);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 160);
    camera.position.set(0, 4.4, 7.8);
    camera.lookAt(0, 1.4, -14);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3. 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.75);
    sunLight.position.set(16, 28, 14);
    sunLight.castShadow = !isSoftwareGl;
    if (sunLight.castShadow) {
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 75;
      sunLight.shadow.camera.left = -18;
      sunLight.shadow.camera.right = 18;
      sunLight.shadow.camera.top = 24;
      sunLight.shadow.camera.bottom = -16;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-14, 10, -24);
    scene.add(rimLight);

    // 4. Procedural Textures & Ground World
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const trackTex = createTrackTexture(maxAniso);
    const facadeTex = createBuildingFacadeTexture(maxAniso);
    const shadowTex = createContactShadowTexture();
    let emblemTex = createChannelEmblemTexture(customLogoImgRef.current, maxAniso);

    // Extended outdoor terrain ground plane (horizon-bound, no enclosed box!)
    const groundApronMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.92,
      metalness: 0.02,
    });
    const groundApron = new THREE.Mesh(new THREE.PlaneGeometry(340, 260), groundApronMat);
    groundApron.rotation.x = -Math.PI / 2;
    groundApron.position.set(0, -0.06, -65);
    groundApron.receiveShadow = true;
    scene.add(groundApron);

    // 3-Lane Main Boulevard Road (+0.04 above apron to avoid Z-fighting)
    const roadMat = new THREE.MeshStandardMaterial({
      map: trackTex,
      roughness: 0.72,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 170), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -68);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Raised Side Curbs
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 });
    const curbGeo = new THREE.BoxGeometry(0.45, 0.24, 170);
    const curbL = new THREE.Mesh(curbGeo, curbMat);
    curbL.position.set(-4.52, 0.1, -68);
    curbL.receiveShadow = true;
    scene.add(curbL);

    const curbR = new THREE.Mesh(curbGeo, curbMat);
    curbR.position.set(4.52, 0.1, -68);
    curbR.receiveShadow = true;
    scene.add(curbR);

    // 5. Scrolling Roadside Scenery: Light Pylons, City Towers, Clouds, and Branded Billboards
    const sidePylons: THREE.Group[] = [];
    const pylonPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.75 });
    const pylonGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
    });
    for (let i = 0; i < 12; i++) {
      const z = 4 - i * 11;
      for (const side of [-1, 1]) {
        const g = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), pylonPoleMat);
        post.position.y = 1.8;
        g.add(post);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.14), pylonPoleMat);
        arm.position.set(-side * 0.3, 3.55, 0);
        g.add(arm);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.18), pylonGlowMat);
        lamp.position.set(-side * 0.42, 3.47, 0);
        g.add(lamp);
        g.position.set(side * 4.85, 0, z);
        scene.add(g);
        sidePylons.push(g);
      }
    }

    // Cityscape Towers flanking the boulevard
    const cityTowers: THREE.Group[] = [];
    const accentPalette = [0x0ea5e9, 0xff5a36, 0xf59e0b, 0x10b981];
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -Math.floor(i / 2) * 14 - 4;
      const tw = 4.2 + (i % 3) * 1.4;
      const th = 7 + ((i * 5) % 11);
      const td = 4.5 + (i % 2) * 1.6;
      const tower = createCityTowerModel(tw, th, td, accentPalette[i % accentPalette.length], facadeTex);
      tower.position.set(side * (9.5 + (i % 3) * 3.8), -0.05, z);
      scene.add(tower);
      cityTowers.push(tower);
    }

    // Stylized 3D Clouds
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const c = createCloudModel();
      c.position.set((i % 2 === 0 ? -1 : 1) * (10 + (i % 4) * 7), 12 + (i % 3) * 3.5, -18 - i * 13);
      c.scale.setScalar(1.3 + (i % 3) * 0.45);
      scene.add(c);
      clouds.push(c);
    }

    // 3D "ערוץ הלוח" Digital Billboards
    const billboardEntries: { group: THREE.Group; screenMat: THREE.MeshBasicMaterial; phraseIdx: number }[] = [];
    const buildPhrases = () => {
      const cfg = channelConfigRef.current;
      return [
        'סרטונים מרתקים כל יום',
        cfg.tagline || 'תוכן מעניין שמפתיע בכל רגע',
        'שידורים, סיפורים ועדכונים',
      ];
    };

    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const phrases = buildPhrases();
      const bTex = createBillboardTexture(
        channelConfigRef.current.name,
        phrases[i % phrases.length],
        customLogoImgRef.current,
        maxAniso
      );
      const bb = createBillboardModel(bTex);
      bb.group.position.set(side * 7.6, 0, -24 - i * 28);
      bb.group.rotation.y = side === -1 ? 0.36 : -0.36;
      scene.add(bb.group);
      billboardEntries.push({ group: bb.group, screenMat: bb.screenMat, phraseIdx: i % 3 });
    }

    // 6. Hero 3D Runner, Contact Shadow & Chaser Security Drone
    const runner = createRunnerRig(emblemTex);
    runner.applySkin(selectedSkinRef.current);
    runner.applyCharacter(selectedCharacterRef.current);
    applySkinRef.current = runner.applySkin;
    applyCharacterRef.current = runner.applyCharacter;
    scene.add(runner.root);

    const chaser = createChaserDroneRig();
    scene.add(chaser.group);
    scene.add(chaser.laserBeam);

    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    scene.add(contactShadow);

    const landingReticleMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const landingReticle = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.58, 28),
      landingReticleMat
    );
    landingReticle.rotation.x = -Math.PI / 2;
    landingReticle.position.y = 0.032;
    landingReticle.visible = false;
    scene.add(landingReticle);

    // 7. Pre-allocated 3D FX Pools (Particles, Debris Shards, Shockwave Rings, Speed Lines, Magnet Beams)
    const particlePool: Particle3D[] = [];
    const particleGeo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < 220; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(particleGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      particlePool.push({ mesh, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, life: 0, maxLife: 0.5, active: false });
    }

    const debrisPool: Debris3D[] = [];
    const debrisBoxGeo = new THREE.BoxGeometry(0.28, 0.16, 0.22);
    const debrisShardGeo = new THREE.TetrahedronGeometry(0.21, 0);
    for (let i = 0; i < 54; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(i % 2 === 0 ? debrisBoxGeo : debrisShardGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      debrisPool.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        gravity: 24,
        life: 0,
        maxLife: 0.85,
        baseScale: 1,
        active: false,
      });
    }

    const DEBRIS_PALETTES: Record<ObstacleEntity['kind'], string[]> = {
      barrier: ['#FF5A36', '#FFFFFF', '#334155', '#FB923C'],
      crate: ['#F59E0B', '#FF5A36', '#1E293B', '#FCD34D'],
      drone_gate: ['#EF4444', '#E2E8F0', '#334155', '#FF5A36'],
      ramp_bridge: ['#38BDF8', '#FF5A36', '#FFFFFF'],
    };

    const spawnBurst = (x: number, y: number, z: number, hexColor: string, count = 14) => {
      _tmpColor.set(hexColor);
      let spawned = 0;
      for (const pt of particlePool) {
        if (!pt.active) {
          pt.active = true;
          pt.life = 0;
          pt.maxLife = 0.38 + Math.random() * 0.36;
          pt.vx = (Math.random() - 0.5) * 10;
          pt.vy = 2.8 + Math.random() * 7.2;
          pt.vz = (Math.random() - 0.5) * 10;
          pt.rx = (Math.random() - 0.5) * 14;
          pt.ry = (Math.random() - 0.5) * 14;
          pt.mesh.position.set(x, y, z);
          pt.mesh.scale.setScalar(0.7 + Math.random() * 0.85);
          (pt.mesh.material as THREE.MeshBasicMaterial).color.copy(_tmpColor);
          (pt.mesh.material as THREE.MeshBasicMaterial).opacity = 1;
          pt.mesh.visible = true;
          spawned++;
          if (spawned >= count) break;
        }
      }
    };

    const spawnObstacleDebris = (
      kind: ObstacleEntity['kind'],
      x: number,
      y: number,
      z: number,
      intensity = 1
    ) => {
      const palette = DEBRIS_PALETTES[kind];
      const targetCount = Math.round(14 * intensity);
      let spawned = 0;
      for (const db of debrisPool) {
        if (!db.active) {
          db.active = true;
          db.life = 0;
          db.maxLife = 0.65 + Math.random() * 0.45;
          const sideDir = spawned % 2 === 0 ? 1 : -1;
          db.vx = sideDir * (2.5 + Math.random() * 8.5 * intensity) + (Math.random() - 0.5) * 3;
          db.vy = 4.5 + Math.random() * 8.5 * intensity;
          // Some shards fly toward the camera (+Z), others scatter sideways/ahead
          db.vz = spawned % 3 === 0 ? 7 + Math.random() * 11 * intensity : (Math.random() - 0.35) * 14;
          db.rx = (Math.random() - 0.5) * 18;
          db.ry = (Math.random() - 0.5) * 18;
          db.rz = (Math.random() - 0.5) * 18;
          db.gravity = 23 + Math.random() * 5;
          db.baseScale = (0.75 + Math.random() * 0.7) * Math.min(1.35, 0.9 + intensity * 0.15);
          db.mesh.position.set(
            x + (Math.random() - 0.5) * 0.9,
            Math.max(0.2, y + (Math.random() - 0.5) * 0.7),
            z + (Math.random() - 0.5) * 0.5
          );
          db.mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
          db.mesh.scale.setScalar(db.baseScale);
          _tmpColor.set(palette[spawned % palette.length]);
          const mat = db.mesh.material as THREE.MeshBasicMaterial;
          mat.color.copy(_tmpColor);
          mat.opacity = 1;
          db.mesh.visible = true;
          spawned++;
          if (spawned >= targetCount) break;
        }
      }
      // Bright high-velocity core sparks on impact
      spawnBurst(x, y, z, '#FFFFFF', Math.round(7 * intensity));
      spawnBurst(x, y, z, '#FBBF24', Math.round(9 * intensity));
    };

    const spawnTrailSpark = (x: number, y: number, z: number, hexColor: string, scale = 0.55) => {
      _tmpColor.set(hexColor);
      for (const pt of particlePool) {
        if (!pt.active) {
          pt.active = true;
          pt.life = 0;
          pt.maxLife = 0.24 + Math.random() * 0.16;
          pt.vx = (Math.random() - 0.5) * 1.8;
          pt.vy = 0.6 + Math.random() * 1.4;
          pt.vz = 7 + Math.random() * 4;
          pt.rx = 6;
          pt.ry = 5;
          pt.mesh.position.set(x, y, z);
          pt.mesh.scale.setScalar(scale * (0.75 + Math.random() * 0.5));
          (pt.mesh.material as THREE.MeshBasicMaterial).color.copy(_tmpColor);
          (pt.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9;
          pt.mesh.visible = true;
          break;
        }
      }
    };

    // Shockwave Ring Pool
    const shockwaves: Shockwave3D[] = [];
    const shockGeo = new THREE.TorusGeometry(0.65, 0.055, 8, 28);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(shockGeo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.visible = false;
      scene.add(mesh);
      shockwaves.push({ mesh, life: 0, maxLife: 0.42, maxScale: 4, active: false });
    }

    const spawnShockwave = (x: number, y: number, z: number, hexColor: string, maxScale = 3.8) => {
      _tmpColor.set(hexColor);
      for (const sw of shockwaves) {
        if (!sw.active) {
          sw.active = true;
          sw.life = 0;
          sw.maxLife = 0.42;
          sw.maxScale = maxScale;
          sw.mesh.position.set(x, y, z);
          sw.mesh.scale.setScalar(0.35);
          (sw.mesh.material as THREE.MeshBasicMaterial).color.copy(_tmpColor);
          (sw.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95;
          sw.mesh.visible = true;
          break;
        }
      }
    };

    // 3D Speed Lines flanking the track
    const speedLines: SpeedLine3D[] = [];
    const speedLineGeo = new THREE.BoxGeometry(0.045, 0.045, 4.2);
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (4.9 + (i % 4) * 0.95);
      const baseY = 0.9 + ((i * 3) % 5) * 0.85;
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
      const mesh = new THREE.Mesh(speedLineGeo, mat);
      mesh.position.set(baseX, baseY, -i * 4);
      mesh.visible = false;
      scene.add(mesh);
      speedLines.push({ mesh, baseX, baseY, speedScale: 1.55 + (i % 3) * 0.3 });
    }

    // 3D Magnet Attraction Beams Pool
    const magnetBeams: THREE.Mesh[] = [];
    const beamGeo = new THREE.CylinderGeometry(0.025, 0.045, 1, 6);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      magnetBeams.push(mesh);
    }

    // 8. Dynamic Obstacles & Collectibles Lists
    const obstacles: ObstacleEntity[] = [];
    const collectibles: CollectibleEntity[] = [];

    const sim = {
      time: 0,
      speed: 22,
      distance: 0,
      stageDistance: 0,
      stage: 1,
      score: 0,
      tokensCollected: 0,
      powerUpsUsed: 0,
      combo: 0,
      maxCombo: 0,
      comboTimer: 0,
      lives: MAX_LIVES,
      spawnCooldown: 0.8,
      powerUpTimer: 4.5,
      nextPowerUpIdx: 0,
      bannerSeq: 1,
      popupSeq: 1,
      lastTokenPopupTime: 0,
      currentSurfaceY: 0,
      hudTimer: 0,
      shakeTime: 0,
      shakeMaxTime: 0.4,
      shakeStrength: 0,
      impactFovKick: 0,
      invulnTimer: 0,
      activePowerUps: new Map<PowerUpType, number>(),
      lane: 0,
      playerX: 0,
      playerY: 0,
      vy: 0,
      grounded: true,
      jumpsUsed: 0,
      usedDoubleJump: false,
      flipAngle: 0,
      slideTimer: 0,
      slideHeld: false,
      runPhase: 0,
      bankAngle: 0,
      squashY: 1,
      emoteKind: 'none' as 'none' | 'peek_wave' | 'backrun' | 'spin_joy' | 'wiggle',
      emoteTimer: 0,
      emoteDuration: 0,
      emoteCooldown: 4.5,
      bodyYaw: 0,
      headYaw: 0,
      happyFaceTimer: 0,
      shockedFaceTimer: 0,
      trailCooldown: 0,
      wasTurbo: false,
      dashBoostTimer: 0,
      runPlayTime: 0,
      stagePlayTime: 0,
      bossCooldown: 0,
      bossFoughtInStage: false,
      nextEventTimer: 11,
      eventToggle: 0,
      coinRushTimer: 0,
      smashModeTimer: 0,
      smashCount: 0,
      totalSmashesInRun: 0,
      bossesDefeatedInRun: 0,
      chaseActive: false,
      chaseGap: 35,
      chaseRemaining: 0,
      chaseDuration: 15,
      chaseTargetLane: null as number | null,
      chaseLockTimer: 0,
      chaseAttackCooldown: 2.6,
      chaseBoostSpawnTimer: 0.9,
      chaseLockedSoundPlayed: false,
      chaserX: 0,
      chaserY: 8.5,
      chaserZ: -48,
      nextDistanceMilestone: 100,
      beatRecordAnnounced: false,
      introTimer: 0,
      introLaunched: false,
      endingTimer: 0,
      endingDuration: 1.35,
      endingDone: false,
      pendingFinalStats: null as RunStats | null,
    };

    const getPowerUpDuration = (type: PowerUpType) => {
      const base = POWER_UP_META[type].duration;
      const upg = upgradesRef.current;
      switch (type) {
        case 'turbo':
          return base + upg.turbo * 1.5;
        case 'magnet':
          return base + upg.magnet * 2.0;
        case 'shield':
          return base + upg.shield * 2.5;
        case 'multiplier':
          return base + upg.coinBoost * 1.5;
      }
    };

    const computeCoinsEarned = () => {
      const mult = 1 + upgradesRef.current.coinBoost * 0.2;
      return Math.round(sim.tokensCollected * mult) + Math.floor(sim.distance / 50);
    };

    const triggerShake = (duration: number, strength: number, fovKick = 0) => {
      sim.shakeTime = Math.max(sim.shakeTime, duration);
      sim.shakeMaxTime = Math.max(sim.shakeMaxTime, duration);
      sim.shakeStrength = Math.max(sim.shakeStrength, strength);
      sim.impactFovKick = Math.max(sim.impactFovKick, fovKick);
    };

    const emitFloatingPopup = (
      wx: number,
      wy: number,
      wz: number,
      text: string,
      tone: FloatingPopupEvent['tone'],
      subtext?: string
    ) => {
      if (!callbacksRef.current.onFloatingPopup) return;
      _vecA.set(wx, wy, wz).project(camera);
      const xPct = THREE.MathUtils.clamp((_vecA.x * 0.5 + 0.5) * 100, 14, 86);
      const yPct = THREE.MathUtils.clamp((-_vecA.y * 0.5 + 0.5) * 100, 18, 72);
      callbacksRef.current.onFloatingPopup({
        id: sim.popupSeq++,
        text,
        subtext,
        xPct,
        yPct,
        tone,
      });
    };

    const clearDynamicEntities = () => {
      for (const obs of obstacles) scene.remove(obs.mesh);
      obstacles.length = 0;
      for (const col of collectibles) scene.remove(col.mesh);
      collectibles.length = 0;
      for (const pt of particlePool) {
        pt.active = false;
        pt.mesh.visible = false;
      }
      for (const db of debrisPool) {
        db.active = false;
        db.mesh.visible = false;
      }
      for (const sw of shockwaves) {
        sw.active = false;
        sw.mesh.visible = false;
      }
      for (const sl of speedLines) {
        sl.mesh.visible = false;
      }
      for (const mb of magnetBeams) {
        mb.visible = false;
      }
    };

    const resetRun = () => {
      clearDynamicEntities();
      const startStage = Math.min(GAME_STAGES.length, Math.max(1, startingStageRef.current));
      const stageMeta = GAME_STAGES[startStage - 1];
      sim.stage = startStage;
      sim.stageDistance = stageMeta.unlockDistance;
      sim.speed = stageMeta.baseSpeed;
      sim.distance = 0;
      sim.score = 0;
      sim.tokensCollected = 0;
      sim.powerUpsUsed = 0;
      sim.combo = 0;
      sim.maxCombo = 0;
      sim.comboTimer = 0;
      sim.lives = MAX_LIVES;
      sim.spawnCooldown = 1.75;
      sim.powerUpTimer = 4.2;
      sim.hudTimer = 0;
      sim.shakeTime = 0;
      sim.shakeMaxTime = 0.4;
      sim.shakeStrength = 0;
      sim.impactFovKick = 0;
      sim.invulnTimer = 0;
      sim.activePowerUps.clear();
      if (upgradesRef.current.startShield > 0) {
        sim.activePowerUps.set('shield', 8 + upgradesRef.current.startShield * 4);
      }
      sim.lane = 0;
      sim.playerX = 0;
      sim.playerY = 0;
      sim.vy = 0;
      sim.grounded = true;
      sim.jumpsUsed = 0;
      sim.usedDoubleJump = false;
      sim.flipAngle = 0;
      sim.slideTimer = 0;
      sim.slideHeld = false;
      sim.bankAngle = 0;
      sim.squashY = 1;
      sim.emoteKind = 'none';
      sim.emoteTimer = 0;
      sim.emoteDuration = 0;
      sim.emoteCooldown = 4.2;
      sim.bodyYaw = 0;
      sim.headYaw = 0;
      sim.happyFaceTimer = 0;
      sim.shockedFaceTimer = 0;
      sim.trailCooldown = 0;
      sim.wasTurbo = false;
      sim.dashBoostTimer = 0;
      sim.runPlayTime = 0;
      sim.stagePlayTime = 0;
      sim.bossCooldown = 0;
      sim.bossFoughtInStage = false;
      sim.nextEventTimer = 11;
      sim.eventToggle = 0;
      sim.coinRushTimer = 0;
      sim.smashModeTimer = 0;
      sim.smashCount = 0;
      sim.totalSmashesInRun = 0;
      sim.bossesDefeatedInRun = 0;
      sim.chaseActive = false;
      sim.chaseGap = 35;
      sim.chaseRemaining = 0;
      sim.chaseDuration = 15;
      sim.chaseTargetLane = null;
      sim.chaseLockTimer = 0;
      sim.chaseAttackCooldown = 2.6;
      sim.chaseBoostSpawnTimer = 0.9;
      sim.chaseLockedSoundPlayed = false;
      sim.chaserX = 0;
      sim.chaserY = 8.5;
      sim.chaserZ = -48;
      chaser.group.visible = false;
      chaser.laserBeam.visible = false;
      sim.nextDistanceMilestone = 100;
      sim.beatRecordAnnounced = false;
      sim.introTimer = 1.4;
      sim.introLaunched = false;
      sim.endingTimer = 0;
      sim.endingDone = false;
      sim.pendingFinalStats = null;
      runner.root.position.set(0, 0, 0);
      runner.bodyPivot.rotation.set(0, 0, 0);
      runner.headGroup.rotation.set(0, 0, 0);
      runner.bodyPivot.position.set(0, 0, 0);
      runner.leftArm.rotation.set(0, 0, 0);
      runner.rightArm.rotation.set(0, 0, 0);
      runner.eyesNormalGroup.visible = true;
      runner.eyesHappyGroup.visible = false;
      runner.eyesShockedGroup.visible = false;
      runner.hoverboardGroup.visible = false;
      runner.shieldBubble.visible = upgradesRef.current.startShield > 0;
      runner.magnetRing.visible = false;
      runner.turboHalo.visible = false;
      runner.flameLeft.visible = false;
      runner.flameRight.visible = false;

      const activeList: ActivePowerUp[] = [];
      sim.activePowerUps.forEach((remaining, type) => {
        activeList.push({ type, remaining, duration: Math.max(remaining, getPowerUpDuration(type)) });
      });

      callbacksRef.current.onStatsUpdate({
        score: 0,
        distance: 0,
        tokensCollected: 0,
        coinsEarned: 0,
        powerUpsUsed: 0,
        combo: 0,
        maxCombo: 0,
        lives: MAX_LIVES,
        maxLives: MAX_LIVES,
        stage: sim.stage,
        stageName: stageMeta.name,
        speedMultiplier: Number((stageMeta.baseSpeed / 22).toFixed(1)),
        activePowerUps: activeList,
      });
    };

    resetRunRef.current = resetRun;

    // Refresh procedural textures when user updates Channel Name / Tagline / Custom Logo
    refreshBrandingRef.current = () => {
      const oldEmblem = emblemTex;
      emblemTex = createChannelEmblemTexture(customLogoImgRef.current, maxAniso);
      runner.hoverboardLogoMat.map = emblemTex;
      runner.hoverboardLogoMat.needsUpdate = true;
      oldEmblem.dispose();

      const phrases = buildPhrases();
      billboardEntries.forEach((bb) => {
        const nextTex = createBillboardTexture(
          channelConfigRef.current.name,
          phrases[bb.phraseIdx % phrases.length],
          customLogoImgRef.current,
          maxAniso
        );
        const oldMap = bb.screenMat.map;
        bb.screenMat.map = nextTex;
        bb.screenMat.needsUpdate = true;
        oldMap?.dispose();
      });

      // Update any live power-up orbs in flight
      for (const col of collectibles) {
        if (col.kind === 'powerup' && col.medallion) {
          col.medallion.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const m = (child as THREE.Mesh).material;
              if (m instanceof THREE.MeshBasicMaterial && m.map) {
                m.map = emblemTex;
                m.needsUpdate = true;
              }
            }
          });
        }
      }
    };

    // 9. Controls
    const moveLeft = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      arcadeAudio.unlock();
      callbacksRef.current.onControlAction?.();
      if (sim.lane > -1) {
        sim.lane -= 1;
        arcadeAudio.playClick();
      }
    };

    const moveRight = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      arcadeAudio.unlock();
      callbacksRef.current.onControlAction?.();
      if (sim.lane < 1) {
        sim.lane += 1;
        arcadeAudio.playClick();
      }
    };

    const jump = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      arcadeAudio.unlock();
      callbacksRef.current.onControlAction?.();
      if (sim.grounded) {
        sim.slideTimer = 0;
        sim.slideHeld = false;
        sim.vy = 11.8;
        sim.grounded = false;
        sim.jumpsUsed = 1;
        sim.usedDoubleJump = false;
        sim.squashY = 1.18;
        arcadeAudio.playJump();
        spawnBurst(sim.playerX, 0.2, 0, '#E2E8F0', 6);
      } else if (sim.jumpsUsed < 2) {
        sim.slideTimer = 0;
        sim.vy = 10.8;
        sim.jumpsUsed = 2;
        sim.usedDoubleJump = true;
        sim.flipAngle = Math.PI * 2;
        sim.squashY = 1.15;
        arcadeAudio.playDoubleJump();
        spawnBurst(sim.playerX, sim.playerY + 0.5, 0, '#38BDF8', 12);
        spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#38BDF8', 2.6);
      }
    };

    const slideStart = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      arcadeAudio.unlock();
      callbacksRef.current.onControlAction?.();
      sim.slideHeld = true;
      if (!sim.grounded) {
        sim.vy = Math.min(sim.vy, -18);
        sim.slideTimer = 0.65;
      } else {
        if (sim.slideTimer <= 0.05) {
          arcadeAudio.playSlide();
          spawnBurst(sim.playerX, 0.2, 0.3, '#CBD5E1', 5);
        }
        sim.slideTimer = 0.72;
      }
    };

    const slideEnd = () => {
      sim.slideHeld = false;
    };

    controllerRef.current = { moveLeft, moveRight, jump, slideStart, slideEnd };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          callbacksRef.current.onTogglePause();
        }
        return;
      }

      if (gameStateRef.current !== 'PLAYING') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        if (!e.repeat) moveLeft();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        if (!e.repeat) moveRight();
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) jump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (!e.repeat) slideStart();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') slideEnd();
    };

    // Fluid Multi-Swipe Touch Engine on 3D Canvas (supports chaining swipes without lifting finger)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchAnySwipe = false;
    let lastSwipeTime = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (gameStateRef.current !== 'PLAYING' || e.touches.length === 0) return;
      arcadeAudio.unlock();
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchAnySwipe = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (gameStateRef.current !== 'PLAYING' || e.touches.length === 0) return;
      const now = performance.now();
      if (now - lastSwipeTime < 110) return;
      const curX = e.touches[0].clientX;
      const curY = e.touches[0].clientY;
      const dx = curX - touchStartX;
      const dy = curY - touchStartY;
      if (Math.abs(dx) > 22 || Math.abs(dy) > 22) {
        touchAnySwipe = true;
        lastSwipeTime = now;
        touchStartX = curX;
        touchStartY = curY;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) moveLeft();
          else moveRight();
        } else {
          if (dy < 0) jump();
          else slideStart();
        }
      }
    };

    const onTouchEnd = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      if (!touchAnySwipe) jump();
      slideEnd();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });
    renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: true });

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(400, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // 10. Pattern & Power-Up Spawners
    const spawnTokenLine = (lane: number, startZ: number, count: number, y = 0.72, arcHeight = 0) => {
      const x = LANE_X[lane + 1];
      for (let i = 0; i < count; i++) {
        const kind = i === count - 1 ? 'video' : i % 3 === 1 ? 'star' : 'coin';
        const mesh =
          kind === 'video' ? createVideoGemModel() : kind === 'star' ? createStarModel() : createCoinModel();
        const t = count > 1 ? i / (count - 1) : 0.5;
        const arc = arcHeight > 0 ? Math.sin(t * Math.PI) * arcHeight : 0;
        const py = y + arc;
        const pz = startZ - i * 2.5;
        mesh.position.set(x, py, pz);
        scene.add(mesh);
        collectibles.push({ kind, x, y: py, z: pz, mesh, bobOffset: i * 0.6 });
      }
    };

    const spawnPattern = () => {
      const spawnZ = -105;
      const lanes = [0, 1, 2]; // index into LANE_X
      const shuffled = [...lanes].sort(() => Math.random() - 0.5);

      if (sim.smashModeTimer > 0) {
        // Smash Blitz: pack 2-3 smashable barriers & crates per wave!
        const smashCount = Math.random() < 0.45 ? 3 : 2;
        for (let i = 0; i < smashCount; i++) {
          const sLane = shuffled[i];
          const useCrate = Math.random() < 0.42;
          const mesh = useCrate ? createCrateModel() : createBarrierModel();
          const zOff = spawnZ - i * 1.6;
          mesh.position.set(LANE_X[sLane], 0, zOff);
          scene.add(mesh);
          obstacles.push({
            kind: useCrate ? 'crate' : 'barrier',
            lane: sLane - 1,
            x: LANE_X[sLane],
            z: zOff,
            mesh,
            passed: false,
          });
        }
        sim.spawnCooldown = 0.56 + Math.random() * 0.14;
        return;
      }

      if (sim.chaseActive) {
        // During Stage Boss battle: spawn only 1 simple ground obstacle so 2 lanes stay wide open!
        const singleLane = shuffled[0];
        const useCrate = Math.random() < 0.35;
        const mesh = useCrate ? createCrateModel() : createBarrierModel();
        mesh.position.set(LANE_X[singleLane], 0, spawnZ);
        scene.add(mesh);
        obstacles.push({
          kind: useCrate ? 'crate' : 'barrier',
          lane: singleLane - 1,
          x: LANE_X[singleLane],
          z: spawnZ,
          mesh,
          passed: false,
        });
        spawnTokenLine(shuffled[1] - 1, spawnZ + 2, 3, 0.72, 0);
        sim.spawnCooldown = 1.45 + Math.random() * 0.4;
        return;
      }

      const roll = Math.random();

      const rampChance = sim.stage >= 3 ? 0.34 : 0.25;
      if (roll < rampChance && (sim.stage >= 2 || sim.distance > 20)) {
        // Ramp + Elevated Sky-Bridge in 1 lane + barrier in another
        const laneIdx = shuffled[0];
        const x = LANE_X[laneIdx];
        const mesh = createRampAndBridgeModel();
        mesh.position.set(x, 0, spawnZ);
        scene.add(mesh);
        obstacles.push({ kind: 'ramp_bridge', lane: laneIdx - 1, x, z: spawnZ, mesh, passed: false });

        // Sky tokens on top of bridge
        spawnTokenLine(laneIdx - 1, spawnZ + 1.5, 4, 2.05, 0);

        // Optional ground obstacle in another lane
        const otherLane = shuffled[1];
        const bar = createBarrierModel();
        bar.position.set(LANE_X[otherLane], 0, spawnZ - 2);
        scene.add(bar);
        obstacles.push({ kind: 'barrier', lane: otherLane - 1, x: LANE_X[otherLane], z: spawnZ - 2, mesh: bar, passed: false });
      } else if (roll < 0.55) {
        // Barrier + Crate across 2 lanes (leaves 1 open lane + barrier jumpable)
        const bLane = shuffled[0];
        const bar = createBarrierModel();
        bar.position.set(LANE_X[bLane], 0, spawnZ);
        scene.add(bar);
        obstacles.push({ kind: 'barrier', lane: bLane - 1, x: LANE_X[bLane], z: spawnZ, mesh: bar, passed: false });
        spawnTokenLine(bLane - 1, spawnZ + 2.2, 3, 0.9, 1.35);

        if (Math.random() < 0.72) {
          const cLane = shuffled[1];
          const crate = createCrateModel();
          crate.position.set(LANE_X[cLane], 0, spawnZ - 1.5);
          scene.add(crate);
          obstacles.push({ kind: 'crate', lane: cLane - 1, x: LANE_X[cLane], z: spawnZ - 1.5, mesh: crate, passed: false });
        }
        // Safe lane coin trail
        spawnTokenLine(shuffled[2] - 1, spawnZ + 2, 3, 0.72, 0);
      } else if (roll < 0.82) {
        // Overhead Drone Gate (slide underneath!) + optional crate in another lane
        const dLane = shuffled[0];
        const { group, rotors } = createDroneGateModel();
        group.position.set(LANE_X[dLane], 0, spawnZ);
        scene.add(group);
        obstacles.push({
          kind: 'drone_gate',
          lane: dLane - 1,
          x: LANE_X[dLane],
          z: spawnZ,
          mesh: group,
          rotors,
          passed: false,
        });
        spawnTokenLine(dLane - 1, spawnZ + 2, 3, 0.45, 0);

        const cLane = shuffled[1];
        const bar = createBarrierModel();
        bar.position.set(LANE_X[cLane], 0, spawnZ - 1);
        scene.add(bar);
        obstacles.push({ kind: 'barrier', lane: cLane - 1, x: LANE_X[cLane], z: spawnZ - 1, mesh: bar, passed: false });
      } else {
        // Twin tall crates forcing lane weave
        for (let i = 0; i < 2; i++) {
          const cLane = shuffled[i];
          const crate = createCrateModel();
          crate.position.set(LANE_X[cLane], 0, spawnZ);
          scene.add(crate);
          obstacles.push({ kind: 'crate', lane: cLane - 1, x: LANE_X[cLane], z: spawnZ, mesh: crate, passed: false });
        }
        spawnTokenLine(shuffled[2] - 1, spawnZ + 2.5, 4, 0.72, 0);
      }

      const speedFactor = Math.min(0.45, (sim.speed - 22) * 0.02);
      sim.spawnCooldown = Math.max(0.68, 1.08 - speedFactor + Math.random() * 0.34);
    };

    const spawnPowerUpOrb = () => {
      const type = POWERUP_ROTATION[sim.nextPowerUpIdx % POWERUP_ROTATION.length];
      sim.nextPowerUpIdx += 1;
      const laneIdx = Math.floor(Math.random() * 3);
      const x = LANE_X[laneIdx];
      const y = 1.05;
      const z = -108;
      const { group, ringA, ringB, medallion } = createPowerUpOrbModel(type, emblemTex);
      group.position.set(x, y, z);
      scene.add(group);
      collectibles.push({
        kind: 'powerup',
        powerUpType: type,
        x,
        y,
        z,
        mesh: group,
        ringA,
        ringB,
        medallion,
        bobOffset: 0,
      });
    };

    const spawnBoostPad = () => {
      const laneIdx = Math.floor(Math.random() * 3);
      const x = LANE_X[laneIdx];
      const z = -104;
      const pad = createBoostPadModel();
      pad.position.set(x, 0.02, z);
      scene.add(pad);
      collectibles.push({
        kind: 'boost_pad',
        x,
        y: 0.02,
        z,
        mesh: pad,
        bobOffset: 0,
      });
    };

    const getChaseStatus = (): ChaseStatus | null => {
      if (!sim.chaseActive) return null;
      return {
        active: true,
        title: 'בוס השלב · רחפן האבטחה',
        gap: Math.round(sim.chaseGap),
        remaining: Number(sim.chaseRemaining.toFixed(1)),
        duration: sim.chaseDuration,
        locked: sim.chaseTargetLane !== null,
      };
    };

    const emitSnapshot = () => {
      const stageMeta = GAME_STAGES[sim.stage - 1] || GAME_STAGES[0];
      const activeList: ActivePowerUp[] = [];
      sim.activePowerUps.forEach((remaining, type) => {
        activeList.push({
          type,
          remaining,
          duration: Math.max(remaining, getPowerUpDuration(type)),
        });
      });
      const isTurboNow = sim.activePowerUps.has('turbo');
      const hasDashNow = sim.dashBoostTimer > 0;
      const isSmashNow = sim.smashModeTimer > 0;
      const rushIntensity = isTurboNow
        ? 1
        : hasDashNow || isSmashNow
          ? 0.78
          : Math.min(0.65, Math.max(0, (sim.speed - 25) / 16));

      callbacksRef.current.onStatsUpdate({
        score: Math.floor(sim.score),
        distance: Math.floor(sim.distance),
        tokensCollected: sim.tokensCollected,
        coinsEarned: computeCoinsEarned(),
        powerUpsUsed: sim.powerUpsUsed,
        combo: sim.combo,
        maxCombo: sim.maxCombo,
        lives: sim.lives,
        maxLives: MAX_LIVES,
        stage: sim.stage,
        stageName: stageMeta.name,
        speedMultiplier: Number((sim.speed / 22).toFixed(1)),
        activePowerUps: activeList,
        chase: getChaseStatus(),
        coinRushRemaining: sim.coinRushTimer > 0 ? Number(sim.coinRushTimer.toFixed(1)) : 0,
        smashModeRemaining: sim.smashModeTimer > 0 ? Number(sim.smashModeTimer.toFixed(1)) : 0,
        smashCount: sim.smashCount,
        totalSmashesInRun: sim.totalSmashesInRun,
        bossesDefeatedInRun: sim.bossesDefeatedInRun,
        rushIntensity,
      });
    };

    // Pre-compile shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 11. Main 3D Game Loop with Software WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const state = gameStateRef.current;

      if (state === 'PLAYING' || state === 'TITLE_MENU' || state === 'ENDING' || state === 'GAME_OVER') {
        const isPlaying = state === 'PLAYING';
        const isEnding = state === 'ENDING' || state === 'GAME_OVER';
        const isTurbo = isPlaying && sim.activePowerUps.has('turbo');
        const isSmashMode = isPlaying && sim.smashModeTimer > 0;
        const hasMagnet = isPlaying && (sim.activePowerUps.has('magnet') || isTurbo);
        const hasShield = isPlaying && sim.activePowerUps.has('shield');
        const activeStageIdx =
          isPlaying || isEnding
            ? sim.stage
            : Math.min(GAME_STAGES.length, Math.max(1, startingStageRef.current));
        const stageMeta = GAME_STAGES[activeStageIdx - 1] || GAME_STAGES[0];
        const coinBoostMult = 1 + upgradesRef.current.coinBoost * 0.2;
        const mult =
          isPlaying && sim.activePowerUps.has('multiplier')
            ? 3 * stageMeta.scoreBonus * coinBoostMult
            : stageMeta.scoreBonus * coinBoostMult;

        if (state === 'TITLE_MENU') {
          sim.introTimer = 0;
          sim.speed = 13;
        } else if (state === 'ENDING') {
          sim.speed = THREE.MathUtils.damp(sim.speed, 0, 4.2, dt);
          sim.endingTimer = Math.max(0, sim.endingTimer - dt);
          if (sim.endingTimer <= 0 && !sim.endingDone && sim.pendingFinalStats) {
            sim.endingDone = true;
            callbacksRef.current.onGameOver(sim.pendingFinalStats);
          }
        } else if (state === 'GAME_OVER') {
          sim.speed = 0;
        } else {
          if (sim.introTimer > 0) {
            sim.introTimer = Math.max(0, sim.introTimer - dt);
            if (sim.introTimer <= 0.55 && !sim.introLaunched) {
              sim.introLaunched = true;
              arcadeAudio.playLaunch();
              spawnBurst(sim.playerX, 0.45, 0, '#38BDF8', 18);
              spawnShockwave(sim.playerX, 0.15, 0, '#FF5A36', 4.2);
            }
          }
          const baseSpeed = Math.min(43, stageMeta.baseSpeed + sim.distance * 0.022);
          const hasDash = sim.dashBoostTimer > 0;
          sim.speed = isTurbo
            ? baseSpeed * 1.52
            : hasDash
              ? baseSpeed * 1.38
              : isSmashMode
                ? baseSpeed * 1.18
                : baseSpeed;
        }

        const worldStep = sim.speed * dt;
        sim.time += dt;

        if (sim.shakeTime > 0) {
          sim.shakeTime = Math.max(0, sim.shakeTime - dt);
          if (sim.shakeTime <= 0) {
            sim.shakeStrength = 0;
          }
        }
        if (sim.impactFovKick > 0.01) {
          sim.impactFovKick = THREE.MathUtils.damp(sim.impactFovKick, 0, 10, dt);
        } else {
          sim.impactFovKick = 0;
        }

        // Smooth Stage Atmosphere Theme Transition (Day -> Neon Night -> Golden Peak -> Champions)
        _targetSky.set(stageMeta.skyHex);
        _targetSun.set(stageMeta.sunHex);
        _targetHemi.set(stageMeta.hemiHex);
        _targetApron.set(stageMeta.apronHex);
        _targetPylon.set(stageMeta.pylonHex);

        const themeBlend = Math.min(1, dt * 1.6);
        skyHorizon.lerp(_targetSky, themeBlend);
        sunLight.color.lerp(_targetSun, themeBlend);
        hemiLight.color.lerp(_targetHemi, themeBlend);
        groundApronMat.color.lerp(_targetApron, themeBlend);
        pylonGlowMat.color.lerp(_targetPylon, themeBlend);
        pylonGlowMat.emissive.lerp(_targetPylon, themeBlend);
        (scene.fog as THREE.Fog).color.copy(skyHorizon);
        sunLight.position.y = 22 + Math.sin(sim.time * 0.25) * 3;
        pylonGlowMat.emissiveIntensity = activeStageIdx === 2 || activeStageIdx === 4 ? 1.65 : 0.9;

        // Scroll track texture UV seamlessly
        trackTex.offset.y += (worldStep / 170) * 10;

        // Scroll roadside pylons, city towers, clouds, and branded billboards
        for (const p of sidePylons) {
          p.position.z += worldStep;
          if (p.position.z > 12) p.position.z -= 132;
        }
        for (const t of cityTowers) {
          t.position.z += worldStep;
          if (t.position.z > 16) t.position.z -= 126;
        }
        for (const c of clouds) {
          c.position.z += worldStep * 0.25;
          if (c.position.z > 16) c.position.z -= 108;
        }
        for (const bb of billboardEntries) {
          bb.group.position.z += worldStep;
          if (bb.group.position.z > 14) {
            bb.group.position.z -= 112;
          }
        }

        // Player Lateral & Vertical Kinematics
        const targetX = LANE_X[sim.lane + 1];
        const prevX = sim.playerX;
        sim.playerX = THREE.MathUtils.damp(sim.playerX, targetX, 16, dt);
        const lateralVel = (sim.playerX - prevX) / Math.max(dt, 0.001);
        sim.bankAngle = THREE.MathUtils.damp(sim.bankAngle, THREE.MathUtils.clamp(-lateralVel * 0.032, -0.35, 0.35), 14, dt);

        // Reset magnet beams visibility prior to updating magnetized tokens
        for (const mb of magnetBeams) mb.visible = false;

        if (isPlaying) {
          const distDelta = worldStep * 0.65;
          sim.distance += distDelta;
          sim.stageDistance += distDelta;
          if (!isSmashMode) {
            sim.score += dt * 16 * mult * (sim.speed / 22);
          }

          if (sim.introTimer <= 0) {
            sim.runPlayTime += dt;
            sim.stagePlayTime += dt;
          }
          if (sim.bossCooldown > 0) {
            sim.bossCooldown = Math.max(0, sim.bossCooldown - dt);
          }

          if (sim.invulnTimer > 0) sim.invulnTimer = Math.max(0, sim.invulnTimer - dt);
          if (sim.happyFaceTimer > 0) sim.happyFaceTimer = Math.max(0, sim.happyFaceTimer - dt);
          if (sim.shockedFaceTimer > 0) sim.shockedFaceTimer = Math.max(0, sim.shockedFaceTimer - dt);

          // Stage Progression (1 -> 2 -> 3 -> 4)
          if (sim.stage < GAME_STAGES.length) {
            const nextStageMeta = GAME_STAGES[sim.stage];
            if (sim.stageDistance >= nextStageMeta.unlockDistance) {
              sim.stage += 1;
              sim.stagePlayTime = 0;
              sim.bossFoughtInStage = false;
              arcadeAudio.playMilestone();
              spawnBurst(sim.playerX, sim.playerY + 1.5, 0, nextStageMeta.badgeColor, 28);
              spawnShockwave(sim.playerX, sim.playerY + 0.3, 0, nextStageMeta.badgeColor, 5.2);
              sim.happyFaceTimer = 2.2;
              sim.emoteKind = 'spin_joy';
              sim.emoteDuration = 1.35;
              sim.emoteTimer = 1.35;
              callbacksRef.current.onStageUnlocked(sim.stage);
              callbacksRef.current.onPowerUpBanner({
                id: sim.bannerSeq++,
                kind: 'milestone',
                title: `שלב ${sim.stage}: ${nextStageMeta.name}`,
                subtitle: nextStageMeta.subtitle,
              });
            }
          }

          // In-Run Distance Milestones (every 100m + beating previous personal best)
          if (sim.distance >= sim.nextDistanceMilestone) {
            const reached = sim.nextDistanceMilestone;
            sim.nextDistanceMilestone += 100;
            arcadeAudio.playMilestone();
            spawnBurst(sim.playerX, sim.playerY + 1.4, 0, '#F59E0B', 24);
            spawnShockwave(sim.playerX, sim.playerY + 0.25, 0, '#F59E0B', 4.6);
            sim.happyFaceTimer = 1.85;
            callbacksRef.current.onPowerUpBanner({
              id: sim.bannerSeq++,
              kind: 'milestone',
              title: `כל הכבוד! עברתם ${reached} מטרים`,
              subtitle: 'שיא חדש באופק — שמרו על הקצב!',
            });
          }

          if (!sim.beatRecordAnnounced && bestScoreRef.current > 0 && sim.score > bestScoreRef.current) {
            sim.beatRecordAnnounced = true;
            arcadeAudio.playNewRecord();
            spawnBurst(sim.playerX, sim.playerY + 1.5, 0, '#F59E0B', 28);
            spawnShockwave(sim.playerX, sim.playerY + 0.3, 0, '#F59E0B', 5.0);
            sim.happyFaceTimer = 2.2;
            callbacksRef.current.onPowerUpBanner({
              id: sim.bannerSeq++,
              kind: 'milestone',
              title: 'שיא אישי חדש בשידור חי!',
              subtitle: `עקפתם את השיא הקודם (${Math.floor(bestScoreRef.current).toLocaleString('he-IL')})`,
            });
          }

          if (sim.comboTimer > 0) {
            sim.comboTimer -= dt;
            if (sim.comboTimer <= 0) sim.combo = 0;
          }

          sim.activePowerUps.forEach((rem, key) => {
            const next = rem - dt;
            if (next <= 0) sim.activePowerUps.delete(key);
            else sim.activePowerUps.set(key, next);
          });

          if (sim.wasTurbo && !isTurbo) {
            spawnBurst(sim.playerX, sim.playerY + 0.5, 0, '#FF5A36', 16);
            spawnShockwave(sim.playerX, sim.playerY + 0.25, 0, '#FF5A36', 3.4);
          }
          sim.wasTurbo = isTurbo;

          // Slide timer
          if (sim.slideTimer > 0 && !sim.slideHeld) {
            sim.slideTimer = Math.max(0, sim.slideTimer - dt);
          }

          // Surface height check for ramps & elevated sky-bridges
          let surfaceY = 0;
          for (const obs of obstacles) {
            if (obs.kind === 'ramp_bridge' && Math.abs(sim.playerX - obs.x) < 1.05) {
              const localZ = -obs.z; // since player is at z=0, localZ = 0 - obs.z
              // Ramp bottom at localZ=+5.9 -> top at +2.5, bridge +2.5 -> -5.5
              if (localZ <= 5.9 && localZ >= 2.5) {
                const t = (5.9 - localZ) / 3.4;
                surfaceY = Math.max(surfaceY, t * 1.35);
              } else if (localZ < 2.5 && localZ >= -5.5) {
                surfaceY = Math.max(surfaceY, 1.35);
              }
            }
          }
          sim.currentSurfaceY = surfaceY;

          if (isTurbo) {
            sim.playerY = THREE.MathUtils.damp(sim.playerY, 1.55, 8, dt);
            sim.vy = 0;
            sim.grounded = false;
            sim.jumpsUsed = 0;
            sim.usedDoubleJump = false;
          } else {
            sim.vy += -31.5 * dt;
            sim.playerY += sim.vy * dt;

            if (sim.playerY <= surfaceY && sim.vy <= 0.5) {
              if (!sim.grounded && sim.vy < -5) {
                sim.squashY = 0.84;
                if (sim.usedDoubleJump) {
                  spawnBurst(sim.playerX, surfaceY + 0.15, 0, '#38BDF8', 12);
                  spawnShockwave(sim.playerX, surfaceY + 0.08, 0, '#38BDF8', 3.2);
                } else {
                  spawnBurst(sim.playerX, surfaceY + 0.1, 0, '#CBD5E1', 5);
                }
              }
              sim.playerY = surfaceY;
              sim.vy = 0;
              sim.grounded = true;
              sim.jumpsUsed = 0;
              sim.usedDoubleJump = false;
              sim.flipAngle = 0;
            } else if (sim.playerY > surfaceY + 0.05) {
              sim.grounded = false;
            }
          }

          // Continuous Runner / Hoverboard / Escape Dash / Smash Blitz Trail Sparks
          sim.trailCooldown -= dt;
          const hasDashNow = sim.dashBoostTimer > 0;
          if (sim.trailCooldown <= 0 && (isTurbo || hasDashNow || isSmashMode || sim.speed >= 26)) {
            sim.trailCooldown = isTurbo || hasDashNow || isSmashMode ? 0.032 : 0.07;
            if (isTurbo) {
              spawnTrailSpark(sim.playerX + (Math.random() - 0.5) * 0.45, sim.playerY + 0.12, 0.72, '#38BDF8', 0.75);
              spawnTrailSpark(sim.playerX, sim.playerY + 0.16, 0.8, '#FF5A36', 0.65);
            } else if (isSmashMode) {
              spawnTrailSpark(sim.playerX + (Math.random() - 0.5) * 0.48, sim.playerY + 0.16, 0.55, '#F59E0B', 0.78);
              spawnTrailSpark(sim.playerX, sim.playerY + 0.2, 0.65, '#FF5A36', 0.68);
            } else if (hasDashNow) {
              spawnTrailSpark(sim.playerX + (Math.random() - 0.5) * 0.4, sim.playerY + 0.14, 0.55, '#10B981', 0.7);
              spawnTrailSpark(sim.playerX, sim.playerY + 0.18, 0.65, '#38BDF8', 0.6);
            } else if (sim.grounded) {
              spawnTrailSpark(sim.playerX + (Math.random() - 0.5) * 0.35, sim.playerY + 0.1, 0.35, '#38BDF8', 0.45);
            }
          }

          if (sim.dashBoostTimer > 0) {
            sim.dashBoostTimer = Math.max(0, sim.dashBoostTimer - dt);
          }

          // Dynamic Special Events: Smash Blitz, Coin Rush Wave & Stage-End Drone Boss
          const endChaseSuccess = (reason: 'turbo' | 'boost' | 'survived') => {
            sim.chaseActive = false;
            sim.chaseTargetLane = null;
            sim.chaseLockTimer = 0;
            chaser.laserBeam.visible = false;
            sim.bossCooldown = 38;
            sim.bossesDefeatedInRun += 1;
            sim.nextEventTimer = 14 + Math.random() * 4;
            const bonus = Math.round((reason === 'turbo' ? 450 : 400) * mult);
            sim.score += bonus;
            let healedLife = false;
            if (sim.lives < MAX_LIVES) {
              sim.lives += 1;
              healedLife = true;
            }
            arcadeAudio.playChaseEscaped();
            spawnBurst(sim.chaserX, sim.chaserY, sim.chaserZ, '#10B981', 28);
            spawnBurst(sim.chaserX, sim.chaserY, sim.chaserZ, '#F59E0B', 16);
            spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#10B981', 5.2);
            sim.happyFaceTimer = 2.2;
            sim.emoteKind = 'spin_joy';
            sim.emoteDuration = 1.35;
            sim.emoteTimer = 1.35;
            callbacksRef.current.onPowerUpBanner({
              id: sim.bannerSeq++,
              kind: 'escape',
              title: reason === 'turbo' ? 'הבסתם את בוס השלב בטורבו!' : 'ניצחתם את בוס השלב!',
              subtitle: healedLife
                ? `+${bonus.toLocaleString('he-IL')} נקודות בונוס וגם +1 לב!`
                : `+${bonus.toLocaleString('he-IL')} נקודות בונוס ניצחון`,
            });
          };

          if (sim.coinRushTimer > 0) {
            sim.coinRushTimer = Math.max(0, sim.coinRushTimer - dt);
          }

          if (sim.smashModeTimer > 0) {
            sim.smashModeTimer = Math.max(0, sim.smashModeTimer - dt);
            if (sim.smashModeTimer <= 0) {
              sim.invulnTimer = Math.max(sim.invulnTimer, 1.3);
              sim.nextEventTimer = 13 + Math.random() * 4;
              arcadeAudio.playMilestone();
              spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#F59E0B', 4.6);
              callbacksRef.current.onPowerUpBanner({
                id: sim.bannerSeq++,
                kind: 'smash',
                title: 'סיום סבב הניפוץ!',
                subtitle:
                  sim.smashCount > 0
                    ? `פוצצתם ${sim.smashCount} מכשולים בדרך!`
                    : 'נסו להתנגש ישר במחסומים בפעם הבאה!',
              });
            }
          }

          const nextStageDistRemaining =
            sim.stage < GAME_STAGES.length
              ? GAME_STAGES[sim.stage].unlockDistance - sim.stageDistance
              : Number.POSITIVE_INFINITY;
          const nearStageEnd =
            sim.stage < GAME_STAGES.length
              ? nextStageDistRemaining <= 95 || sim.stagePlayTime >= 18
              : sim.stagePlayTime >= 26;
          const canTriggerBoss =
            !isTurbo &&
            sim.runPlayTime >= 28 &&
            sim.bossCooldown <= 0 &&
            nearStageEnd &&
            (!sim.bossFoughtInStage || sim.stage === GAME_STAGES.length);

          if (!sim.chaseActive && sim.coinRushTimer <= 0 && sim.smashModeTimer <= 0 && sim.introTimer <= 0) {
            if (canTriggerBoss) {
              sim.chaseActive = true;
              sim.bossFoughtInStage = true;
              sim.chaseDuration = 15;
              sim.chaseRemaining = 15;
              sim.chaseGap = 35;
              sim.chaseTargetLane = null;
              sim.chaseLockTimer = 0;
              sim.chaseAttackCooldown = 2.6;
              sim.chaseBoostSpawnTimer = 0.85;
              sim.chaseLockedSoundPlayed = false;
              sim.chaserX = 0;
              sim.chaserY = 8.5;
              sim.chaserZ = -48;
              arcadeAudio.playChaseAlert();
              spawnBoostPad();
              callbacksRef.current.onPowerUpBanner({
                id: sim.bannerSeq++,
                kind: 'chase',
                title: 'בוס השלב! רחפן האבטחה מופיע מלפנים',
                subtitle: 'דרכו על חיצי הבוסט הירוקים והתחמקו מהלייזר',
              });
            } else {
              sim.nextEventTimer -= dt;
              if (sim.nextEventTimer <= 0) {
                const eventSlot = sim.eventToggle % 2;
                if (eventSlot === 0) {
                  sim.smashModeTimer = 12;
                  sim.smashCount = 0;
                  sim.spawnCooldown = 0.25;
                  arcadeAudio.playSmashStart();
                  spawnBurst(sim.playerX, sim.playerY + 1.0, 0, '#F59E0B', 24);
                  spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#FF5A36', 4.6);
                  sim.happyFaceTimer = 1.6;
                  callbacksRef.current.onPowerUpBanner({
                    id: sim.bannerSeq++,
                    kind: 'smash',
                    title: 'סבב ניפוץ! התנגשו במחסומים!',
                    subtitle: 'רק פיצוץ מכשולים מזכה בניקוד כעת — אל תתחמקו!',
                  });
                } else {
                  sim.coinRushTimer = 7.5;
                  sim.nextEventTimer = 13 + Math.random() * 4;
                  arcadeAudio.playMilestone();
                  spawnTokenLine(-1, -95, 5, 0.72, 0);
                  spawnTokenLine(0, -95, 5, 0.72, 0);
                  spawnTokenLine(1, -95, 5, 0.72, 0);
                  callbacksRef.current.onPowerUpBanner({
                    id: sim.bannerSeq++,
                    kind: 'milestone',
                    title: 'מבול אסימונים!',
                    subtitle: 'שלושה נתיבים מלאים באוצרות לשניות הקרובות',
                  });
                }
                sim.eventToggle += 1;
              }
            }
          }

          if (sim.chaseActive) {
            if (isTurbo) {
              endChaseSuccess('turbo');
            } else {
              sim.chaseRemaining = Math.max(0, sim.chaseRemaining - dt);
              if (sim.dashBoostTimer > 0) {
                sim.chaseGap = Math.min(100, sim.chaseGap + 7 * dt);
              } else {
                sim.chaseGap = Math.max(12, sim.chaseGap - 0.45 * dt);
              }

              sim.chaseBoostSpawnTimer -= dt;
              if (sim.chaseBoostSpawnTimer <= 0) {
                spawnBoostPad();
                sim.chaseBoostSpawnTimer = 2.1 + Math.random() * 0.75;
              }

              if (sim.chaseTargetLane === null) {
                sim.chaseAttackCooldown -= dt;
                if (sim.chaseAttackCooldown <= 0) {
                  sim.chaseTargetLane = sim.lane;
                  sim.chaseLockTimer = 1.85;
                  sim.chaseLockedSoundPlayed = false;
                  arcadeAudio.playLaserLock();
                }
              } else {
                sim.chaseLockTimer -= dt;
                if (sim.chaseLockTimer <= 0.45 && !sim.chaseLockedSoundPlayed) {
                  sim.chaseLockedSoundPlayed = true;
                  arcadeAudio.playLaserLock();
                }
                if (sim.chaseLockTimer <= 0) {
                  const strikeLane = sim.chaseTargetLane;
                  const strikeX = LANE_X[strikeLane + 1];
                  spawnBurst(strikeX, 0.45, 0, '#EF4444', 22);
                  spawnShockwave(strikeX, 0.18, 0, '#EF4444', 3.6);

                  if (sim.lane === strikeLane && sim.playerY < 1.25) {
                    if (hasShield) {
                      sim.activePowerUps.delete('shield');
                      sim.invulnTimer = 1.25;
                      arcadeAudio.playShieldBreak();
                      triggerShake(0.3, 0.52, 3.0);
                      spawnBurst(sim.playerX, 1.0, 0, '#10B981', 22);
                      spawnShockwave(sim.playerX, 0.35, 0, '#10B981', 4.4);
                    } else if (sim.invulnTimer <= 0) {
                      sim.chaseGap = Math.max(0, sim.chaseGap - 14);
                      triggerShake(0.32, 0.64, 3.4);
                      sim.shockedFaceTimer = 1.15;
                      if (sim.chaseGap <= 0) {
                        sim.lives = Math.max(0, sim.lives - 1);
                        if (sim.lives > 0) {
                          sim.invulnTimer = 2.0;
                          sim.chaseGap = 45;
                          sim.combo = 0;
                          arcadeAudio.playLifeLost();
                          emitSnapshot();
                          callbacksRef.current.onPowerUpBanner({
                            id: sim.bannerSeq++,
                            kind: 'foul',
                            title: 'לייזר הבוס פגע בך!',
                            subtitle: `נותרו ${sim.lives} ניסיונות · עלו על חיצי הבוסט הירוקים`,
                          });
                        } else {
                          sim.chaseActive = false;
                          sim.chaseTargetLane = null;
                          chaser.laserBeam.visible = false;
                          arcadeAudio.playHit();
                          arcadeAudio.playGameOver();
                          triggerShake(0.68, 1.35, 6.0);
                          sim.shockedFaceTimer = 6.0;
                          sim.endingTimer = 1.35;
                          sim.endingDuration = 1.35;
                          sim.endingDone = false;
                          spawnBurst(sim.playerX, sim.playerY + 1, 0, '#EF4444', 34);
                          spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#EF4444', 5.8);
                          const stageMetaEnd = GAME_STAGES[sim.stage - 1] || GAME_STAGES[0];
                          const finalStats: RunStats = {
                            score: Math.floor(sim.score),
                            distance: Math.floor(sim.distance),
                            tokensCollected: sim.tokensCollected,
                            coinsEarned: computeCoinsEarned(),
                            powerUpsUsed: sim.powerUpsUsed,
                            combo: sim.combo,
                            maxCombo: sim.maxCombo,
                            lives: 0,
                            maxLives: MAX_LIVES,
                            stage: sim.stage,
                            stageName: stageMetaEnd.name,
                            speedMultiplier: Number((sim.speed / 22).toFixed(1)),
                            activePowerUps: [],
                            totalSmashesInRun: sim.totalSmashesInRun,
                            bossesDefeatedInRun: sim.bossesDefeatedInRun,
                          };
                          sim.pendingFinalStats = finalStats;
                          callbacksRef.current.onStatsUpdate(finalStats);
                          callbacksRef.current.onEndingStart(finalStats);
                        }
                      } else {
                        arcadeAudio.playLifeLost();
                      }
                    }
                  } else {
                    // Cleanly dodged laser lock-on!
                    sim.chaseGap = Math.min(100, sim.chaseGap + 8);
                    const dodgePts = Math.round(75 * mult);
                    sim.score += dodgePts;
                    spawnBurst(sim.playerX, sim.playerY + 0.9, 0, '#38BDF8', 12);
                    emitFloatingPopup(sim.playerX, sim.playerY + 1.9, 0, `+${dodgePts}`, 'sky', 'התחמקות!');
                  }

                  sim.chaseTargetLane = null;
                  sim.chaseAttackCooldown = 2.5 + Math.random() * 0.8;
                }
              }

              if (sim.chaseActive && (sim.chaseGap >= 100 || sim.chaseRemaining <= 0)) {
                endChaseSuccess(sim.chaseGap >= 100 ? 'boost' : 'survived');
              }
            }
          }

          // Spawners
          sim.spawnCooldown -= dt;
          if (sim.spawnCooldown <= 0) {
            spawnPattern();
            if (sim.coinRushTimer > 0) {
              spawnTokenLine(-1, -112, 4, 0.72, 0);
              spawnTokenLine(0, -112, 4, 0.72, 0);
              spawnTokenLine(1, -112, 4, 0.72, 0);
            }
          }

          sim.powerUpTimer -= dt;
          if (sim.powerUpTimer <= 0) {
            spawnPowerUpOrb();
            sim.powerUpTimer = 9.5 + Math.random() * 4.5;
          }

          // Update & Collide Collectibles & Boost Pads
          let activeBeamIdx = 0;
          _vecA.set(sim.playerX, sim.playerY + 0.95, 0);
          for (let i = collectibles.length - 1; i >= 0; i--) {
            const col = collectibles[i];
            col.z += worldStep;

            if (hasMagnet && col.kind !== 'powerup' && col.kind !== 'boost_pad') {
              const dx = sim.playerX - col.x;
              const dy = sim.playerY + 0.9 - col.y;
              const dz = 0 - col.z;
              const dist = Math.hypot(dx, dy, dz);
              const magnetRadius = 13 + upgradesRef.current.magnet * 2.2;
              if (dist < magnetRadius && dist > 0.05) {
                const pull = (isTurbo ? 34 : 26 + upgradesRef.current.magnet * 2.5) * dt;
                col.x += (dx / dist) * pull;
                col.y += (dy / dist) * pull;
                col.z += (dz / dist) * pull;

                // Render glowing 3D Magnet Beam connecting token to runner
                if (activeBeamIdx < magnetBeams.length && dist > 0.6) {
                  const beam = magnetBeams[activeBeamIdx++];
                  _vecB.set(col.x, col.y, col.z);
                  _vecDir.subVectors(_vecB, _vecA);
                  const len = _vecDir.length();
                  if (len > 0.1) {
                    beam.visible = true;
                    beam.position.copy(_vecA).addScaledVector(_vecDir, 0.5);
                    beam.scale.set(1, len, 1);
                    _vecDir.normalize();
                    beam.quaternion.setFromUnitVectors(_upAxis, _vecDir);
                  }
                }
              }
            }

            if (col.kind === 'boost_pad') {
              col.mesh.position.set(col.x, col.y, col.z);
            } else {
              const bob = Math.sin(sim.time * 4.5 + col.bobOffset) * 0.14;
              col.mesh.position.set(col.x, col.y + bob, col.z);
            }

            if (col.kind === 'powerup') {
              col.ringA?.rotateY(dt * 2.4);
              col.ringA?.rotateX(dt * 1.4);
              col.ringB?.rotateZ(dt * 2.1);
              if (col.medallion) col.medallion.rotation.y = Math.sin(sim.time * 2.5) * 0.45;
            } else if (col.kind !== 'boost_pad') {
              col.mesh.rotation.y += dt * 2.8;
            }

            // Pickup / Activation check
            if (col.kind === 'boost_pad') {
              if (
                Math.abs(col.x - sim.playerX) < 1.15 &&
                Math.abs(col.z) < 1.3 &&
                sim.playerY < 1.5
              ) {
                sim.dashBoostTimer = 1.1;
                sim.impactFovKick = Math.max(sim.impactFovKick, 4.8);
                if (!isSmashMode) {
                  const boostPts = Math.round(80 * mult);
                  sim.score += boostPts;
                  emitFloatingPopup(col.x, 1.5, 0, `+${boostPts}`, 'emerald', 'בוסט!');
                } else {
                  emitFloatingPopup(col.x, 1.5, 0, 'בוסט!', 'emerald');
                }
                sim.happyFaceTimer = 1.2;
                arcadeAudio.playBoostPad();
                spawnBurst(col.x, 0.35, 0, '#10B981', 20);
                spawnShockwave(sim.playerX, 0.15, 0, '#38BDF8', 4.4);
                if (sim.chaseActive) {
                  sim.chaseGap = Math.min(100, sim.chaseGap + 15);
                  sim.chaseRemaining = Math.max(0, sim.chaseRemaining - 1.2);
                  spawnBurst(sim.chaserX, sim.chaserY, sim.chaserZ, '#38BDF8', 14);
                }
                scene.remove(col.mesh);
                collectibles.splice(i, 1);
                continue;
              }
            } else {
              const pickupRadius = col.kind === 'powerup' ? 1.25 : 0.95;
              const playerMidY = sim.playerY + (sim.slideTimer > 0 && sim.grounded ? 0.45 : 0.9);
              const distSq =
                (col.x - sim.playerX) ** 2 +
                (col.y - playerMidY) ** 2 * 0.75 +
                col.z ** 2;

              if (distSq <= pickupRadius ** 2) {
                if (col.kind === 'powerup' && col.powerUpType) {
                  const meta = POWER_UP_META[col.powerUpType];
                  const duration = getPowerUpDuration(col.powerUpType);
                  sim.activePowerUps.set(col.powerUpType, duration);
                  sim.powerUpsUsed += 1;
                  if (!isSmashMode) {
                    const pPts = Math.round(100 * mult);
                    sim.score += pPts;
                    emitFloatingPopup(col.x, col.y + 0.9, 0, meta.title, 'sky', `+${pPts}`);
                  } else {
                    emitFloatingPopup(col.x, col.y + 0.9, 0, meta.title, 'sky');
                  }
                  arcadeAudio.playPowerUp();
                  spawnBurst(col.x, col.y, col.z, meta.color, 22);
                  spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, meta.color, 3.9);
                  sim.happyFaceTimer = 1.9;
                  // Celebrate power-up with a cute happy spin or wave!
                  sim.emoteKind = Math.random() < 0.5 ? 'spin_joy' : 'peek_wave';
                  sim.emoteDuration = 1.65;
                  sim.emoteTimer = 1.65;
                  callbacksRef.current.onPowerUpBanner({
                    id: sim.bannerSeq++,
                    kind: 'powerup',
                    type: col.powerUpType,
                    title: meta.title,
                    subtitle: meta.subtitle,
                  });
                } else {
                  const base = col.kind === 'star' ? 40 : col.kind === 'video' ? 25 : 10;
                  sim.combo += 1;
                  sim.maxCombo = Math.max(sim.maxCombo, sim.combo);
                  sim.comboTimer = 2.4;
                  const comboBonus = Math.min(50, Math.floor(sim.combo / 4) * 5);
                  const ptsEarned = Math.round((base + comboBonus) * mult);
                  if (!isSmashMode) {
                    sim.score += ptsEarned;
                  }
                  sim.tokensCollected += 1;
                  arcadeAudio.playToken(sim.combo);
                  const burstCol = col.kind === 'video' ? '#FF5A36' : col.kind === 'star' ? '#10B981' : '#F59E0B';
                  spawnBurst(col.x, col.y, col.z, burstCol, 9);

                  if (!isSmashMode && (sim.combo > 0 && sim.combo % 5 === 0 || col.kind !== 'coin' || sim.time - sim.lastTokenPopupTime > 0.24)) {
                    sim.lastTokenPopupTime = sim.time;
                    const tone: FloatingPopupEvent['tone'] =
                      col.kind === 'star' ? 'emerald' : col.kind === 'video' ? 'coral' : 'gold';
                    emitFloatingPopup(
                      col.x,
                      col.y + 0.7,
                      0,
                      `+${ptsEarned}`,
                      tone,
                      sim.combo >= 5 && sim.combo % 5 === 0 ? `קומבו ×${sim.combo}!` : undefined
                    );
                  }
                }
                scene.remove(col.mesh);
                collectibles.splice(i, 1);
                continue;
              }
            }

            if (col.z > 8) {
              scene.remove(col.mesh);
              collectibles.splice(i, 1);
            }
          }

          // Update & Collide Obstacles
          let died = false;
          let fatalImpactObs: { kind: ObstacleEntity['kind']; x: number; z: number } | null = null;
          const isSlidingNow = sim.slideTimer > 0 && sim.grounded;
          const playerTopY = sim.playerY + (isSlidingNow ? 0.85 : 1.72);
          const playerBotY = sim.playerY;

          for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.z += worldStep;
            obs.mesh.position.z = obs.z;

            if (obs.rotors) {
              for (const r of obs.rotors) r.rotation.y += dt * 22;
            }

            let hit = false;
            if (obs.kind !== 'ramp_bridge') {
              const halfW = 0.72;
              const halfD = obs.kind === 'crate' ? 0.7 : 0.25;
              const inX = Math.abs(sim.playerX - obs.x) < halfW + 0.28;
              const inZ = Math.abs(obs.z) < halfD + 0.28;

              if (inX && inZ) {
                if (obs.kind === 'barrier') {
                  if (playerBotY < 0.92 && playerTopY > 0.05) hit = true;
                } else if (obs.kind === 'crate') {
                  if (playerBotY < 2.02 && playerTopY > 0.05) hit = true;
                } else if (obs.kind === 'drone_gate') {
                  // Clear underneath if sliding (playerTopY <= 1.15)!
                  if (playerTopY > 1.24 && playerBotY < 2.15) hit = true;
                }
              }
            }

            if (hit) {
              const impactY = obs.kind === 'drone_gate' ? 1.55 : obs.kind === 'crate' ? 1.05 : 0.75;
              if (isSmashMode) {
                sim.smashCount += 1;
                sim.totalSmashesInRun += 1;
                sim.combo += 1;
                sim.maxCombo = Math.max(sim.maxCombo, sim.combo);
                sim.comboTimer = 2.6;
                const smashPts = Math.round((120 + Math.min(180, sim.combo * 15)) * mult);
                sim.score += smashPts;
                sim.happyFaceTimer = 0.9;
                arcadeAudio.playSmashHit(sim.combo);
                triggerShake(0.24, 0.48, 3.0);
                spawnObstacleDebris(obs.kind, obs.x, impactY, obs.z, 1.35);
                spawnBurst(obs.x, impactY, obs.z, '#F59E0B', 22);
                spawnShockwave(obs.x, 0.35, obs.z, '#FF5A36', 4.8);
                emitFloatingPopup(obs.x, impactY + 0.85, 0, `+${smashPts}`, 'coral', 'פיצוץ!');
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
                emitSnapshot();
                continue;
              } else if (isTurbo) {
                const turboPts = Math.round(50 * mult);
                sim.score += turboPts;
                triggerShake(0.24, 0.42, 2.8);
                spawnObstacleDebris(obs.kind, obs.x, impactY, obs.z, 0.95);
                spawnBurst(obs.x, impactY, obs.z, '#FF5A36', 20);
                spawnShockwave(obs.x, 0.35, obs.z, '#FF5A36', 4.3);
                emitFloatingPopup(obs.x, impactY + 0.8, 0, `+${turboPts}`, 'coral');
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
                continue;
              } else if (hasShield) {
                sim.activePowerUps.delete('shield');
                sim.invulnTimer = 1.2;
                const shieldPts = 150 + upgradesRef.current.shield * 50;
                sim.score += shieldPts;
                triggerShake(0.36, 0.65, 3.6);
                arcadeAudio.playShieldBreak();
                spawnObstacleDebris(obs.kind, obs.x, impactY, obs.z, 1.05);
                spawnBurst(obs.x, impactY, obs.z, '#10B981', 26);
                spawnShockwave(sim.playerX, sim.playerY + 0.4, 0, '#10B981', 4.8);
                spawnShockwave(obs.x, 0.35, obs.z, '#FFFFFF', 3.4);
                emitFloatingPopup(sim.playerX, sim.playerY + 1.85, 0, 'המגן ספג!', 'emerald', `+${shieldPts}`);
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
                continue;
              } else if (sim.invulnTimer <= 0) {
                sim.lives = Math.max(0, sim.lives - 1);
                sim.shockedFaceTimer = 1.85;
                sim.happyFaceTimer = 0;
                  if (sim.lives > 0) {
                    sim.invulnTimer = 1.9;
                    triggerShake(0.46, 0.92, 4.4);
                    if (sim.chaseActive) {
                      sim.chaseGap = Math.max(12, sim.chaseGap - 14);
                    }
                    sim.combo = 0;
                    sim.comboTimer = 0;
                    sim.emoteKind = 'wiggle';
                    sim.emoteDuration = 1.05;
                    sim.emoteTimer = 1.05;
                    arcadeAudio.playLifeLost();
                    spawnObstacleDebris(obs.kind, obs.x, impactY, obs.z, 1.2);
                    spawnBurst(obs.x, impactY, obs.z, '#EF4444', 28);
                    spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#EF4444', 4.4);
                    spawnShockwave(obs.x, 0.35, obs.z, '#FF5A36', 3.0);
                    emitFloatingPopup(sim.playerX, sim.playerY + 1.9, 0, '-1 לב', 'rose');
                    scene.remove(obs.mesh);
                    obstacles.splice(i, 1);
                    emitSnapshot();
                    callbacksRef.current.onPowerUpBanner({
                      id: sim.bannerSeq++,
                      kind: 'foul',
                      title:
                        sim.lives === 1
                          ? 'פסילה! נותר ניסיון אחרון'
                          : `פסילה! נשארו ${sim.lives} ניסיונות`,
                      subtitle: 'היזהרו ממכשולים כדי לשמור על הקצב',
                    });
                    continue;
                  } else {
                    died = true;
                    fatalImpactObs = { kind: obs.kind, x: obs.x, z: obs.z };
                    scene.remove(obs.mesh);
                    obstacles.splice(i, 1);
                    break;
                  }
                }
              }

              if (obs.z > 14) {
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
              }
            }

            if (died) {
              sim.chaseActive = false;
              sim.chaseTargetLane = null;
              chaser.laserBeam.visible = false;
              arcadeAudio.playHit();
              arcadeAudio.playGameOver();
              triggerShake(0.68, 1.35, 6.0);
            sim.shockedFaceTimer = 6.0;
            sim.happyFaceTimer = 0;
            sim.endingTimer = 1.35;
            sim.endingDuration = 1.35;
            sim.endingDone = false;
            if (fatalImpactObs) {
              const fy =
                fatalImpactObs.kind === 'drone_gate'
                  ? 1.55
                  : fatalImpactObs.kind === 'crate'
                    ? 1.05
                    : 0.8;
              spawnObstacleDebris(fatalImpactObs.kind, fatalImpactObs.x, fy, fatalImpactObs.z, 1.65);
            }
            spawnBurst(sim.playerX, sim.playerY + 1, 0, '#FF5A36', 34);
            spawnBurst(sim.playerX, sim.playerY + 1.1, 0, '#EF4444', 20);
            spawnShockwave(sim.playerX, sim.playerY + 0.35, 0, '#EF4444', 5.8);
            spawnShockwave(sim.playerX, sim.playerY + 0.45, 0, '#F59E0B', 4.2);

            const stageMetaEnd = GAME_STAGES[sim.stage - 1] || GAME_STAGES[0];
            const finalStats: RunStats = {
              score: Math.floor(sim.score),
              distance: Math.floor(sim.distance),
              tokensCollected: sim.tokensCollected,
              coinsEarned: computeCoinsEarned(),
              powerUpsUsed: sim.powerUpsUsed,
              combo: sim.combo,
              maxCombo: sim.maxCombo,
              lives: 0,
              maxLives: MAX_LIVES,
              stage: sim.stage,
              stageName: stageMetaEnd.name,
              speedMultiplier: Number((sim.speed / 22).toFixed(1)),
              activePowerUps: [],
              totalSmashesInRun: sim.totalSmashesInRun,
              bossesDefeatedInRun: sim.bossesDefeatedInRun,
            };
            sim.pendingFinalStats = finalStats;
            callbacksRef.current.onStatsUpdate(finalStats);
            callbacksRef.current.onEndingStart(finalStats);
          }

          sim.hudTimer += dt;
          if (sim.hudTimer >= 0.08) {
            sim.hudTimer = 0;
            emitSnapshot();
          }
        }

        const isSliding = isPlaying && sim.slideTimer > 0 && sim.grounded;

        // Periodic Cute & Funny Emotes (turning around to show face, waving, back-running, happy spin!)
        if (state === 'TITLE_MENU') {
          // On title menu, frequently face/peek toward camera & wave cheerfully
          sim.emoteCooldown -= dt;
          if (sim.emoteTimer <= 0 && sim.emoteCooldown <= 0) {
            sim.emoteKind = Math.random() < 0.6 ? 'peek_wave' : 'wiggle';
            sim.emoteDuration = 2.6;
            sim.emoteTimer = 2.6;
            sim.emoteCooldown = 2.4;
          }
        } else if (isPlaying) {
          if (sim.emoteTimer <= 0) {
            sim.emoteCooldown -= dt;
            if (sim.emoteCooldown <= 0 && sim.grounded && !isSliding) {
              const emotes: Array<'peek_wave' | 'backrun' | 'spin_joy' | 'wiggle'> = [
                'peek_wave',
                'backrun',
                'spin_joy',
                'wiggle',
              ];
              sim.emoteKind = emotes[Math.floor(Math.random() * emotes.length)];
              sim.emoteDuration = sim.emoteKind === 'spin_joy' ? 1.15 : 2.1;
              sim.emoteTimer = sim.emoteDuration;
              sim.emoteCooldown = 6.5 + Math.random() * 4.0;
            }
          }
        }

        if (sim.emoteTimer > 0) {
          sim.emoteTimer = Math.max(0, sim.emoteTimer - dt);
          if (sim.emoteTimer <= 0) {
            sim.emoteKind = 'none';
          }
        }

        // Runner Pose, Emotes & Limb Animation
        sim.runPhase += dt * (isTurbo ? 18 : 13) * (sim.speed / 22);
        sim.squashY = THREE.MathUtils.damp(sim.squashY, 1, 14, dt);

        if (sim.flipAngle > 0) {
          const step = Math.min(sim.flipAngle, dt * 13);
          sim.flipAngle -= step;
        }

        runner.root.position.set(sim.playerX, sim.playerY, 0);
        runner.root.visible = isEnding
          ? true
          : !(sim.invulnTimer > 0 && Math.floor(sim.invulnTimer * 16) % 2 === 0);

        let targetBodyYaw = isTurbo ? -0.45 : 0;
        let targetHeadYaw = isTurbo ? 0.35 : 0;
        let headTiltZ = 0;
        let cuteBounce = 0;

        if (isEnding) {
          // Knocked-out comedic tumble & dizzy face toward camera
          targetBodyYaw = Math.PI;
          targetHeadYaw = Math.sin(sim.time * 4.5) * 0.18;
          headTiltZ = Math.sin(sim.time * 6.5) * 0.24;
        } else if (isPlaying && sim.introTimer > 0.55) {
          // Hero wave at the camera right as the run launches
          targetBodyYaw = Math.PI;
          targetHeadYaw = Math.sin(sim.time * 6) * 0.1;
          headTiltZ = Math.sin(sim.time * 8) * 0.14;
          cuteBounce = Math.abs(Math.sin(sim.time * 11)) * 0.07;
        } else if (!isSliding && sim.emoteTimer > 0) {
          const progress = 1 - sim.emoteTimer / Math.max(0.01, sim.emoteDuration);
          if (sim.emoteKind === 'peek_wave') {
            targetBodyYaw = Math.PI;
            targetHeadYaw = Math.sin(sim.time * 6) * 0.14;
            headTiltZ = Math.sin(sim.time * 7) * 0.18;
            cuteBounce = Math.abs(Math.sin(sim.time * 10)) * 0.06;
          } else if (sim.emoteKind === 'backrun') {
            targetBodyYaw = Math.PI;
            headTiltZ = Math.sin(sim.time * 9) * 0.22;
          } else if (sim.emoteKind === 'spin_joy') {
            targetBodyYaw = progress * Math.PI * 2;
            cuteBounce = Math.sin(progress * Math.PI) * 0.18;
          } else if (sim.emoteKind === 'wiggle') {
            targetBodyYaw = Math.sin(progress * Math.PI) * 2.25;
            targetHeadYaw = Math.sin(progress * Math.PI) * 0.85;
            headTiltZ = Math.sin(sim.time * 14) * 0.24;
          }
        }

        if (sim.emoteKind === 'spin_joy' && sim.emoteTimer > 0) {
          sim.bodyYaw = targetBodyYaw;
        } else {
          sim.bodyYaw = THREE.MathUtils.damp(sim.bodyYaw, targetBodyYaw, 10, dt);
        }
        sim.headYaw = THREE.MathUtils.damp(sim.headYaw, targetHeadYaw, 12, dt);

        // Expressive Face Eye States
        const showShockedEyes = isEnding || sim.shockedFaceTimer > 0;
        const showHappyEyes =
          !showShockedEyes &&
          ((isPlaying && sim.introTimer > 0.45) ||
            sim.happyFaceTimer > 0 ||
            (sim.emoteTimer > 0 && sim.emoteKind === 'peek_wave'));
        runner.eyesShockedGroup.visible = showShockedEyes;
        runner.eyesHappyGroup.visible = showHappyEyes;
        runner.eyesNormalGroup.visible = !showShockedEyes && !showHappyEyes;

        // 3D Branded Hoverboard during Turbo Mode
        runner.hoverboardGroup.visible = isTurbo && !isEnding;
        if (isTurbo && !isEnding) {
          runner.hoverboardGroup.position.y = Math.sin(sim.time * 11) * 0.045;
          runner.hoverboardGroup.rotation.z = sim.bankAngle * 0.8;
        }

        if (isEnding) {
          // Sit/slump back dizzily after crash
          const endProgress = state === 'GAME_OVER' ? 1 : 1 - sim.endingTimer / Math.max(0.01, sim.endingDuration);
          runner.bodyPivot.position.y = -0.18 * Math.min(1, endProgress * 1.6) + Math.abs(Math.sin(sim.time * 4)) * 0.03;
          runner.bodyPivot.rotation.set(-0.28 + Math.sin(sim.time * 4) * 0.05, sim.bodyYaw, Math.sin(sim.time * 3) * 0.08);
          runner.headGroup.rotation.set(0, sim.headYaw, headTiltZ);
          runner.bodyPivot.scale.set(1, 1, 1);
          runner.leftLeg.rotation.set(-0.95, 0, -0.2);
          runner.rightLeg.rotation.set(-0.85, 0, 0.2);
          runner.leftArm.rotation.set(0.35, 0, -0.78);
          runner.rightArm.rotation.set(0.35, 0, 0.78);
        } else if (isSliding) {
          runner.bodyPivot.position.y = -0.35;
          runner.bodyPivot.rotation.set(0.85, 0, sim.bankAngle);
          runner.headGroup.rotation.set(0, 0, 0);
          runner.bodyPivot.scale.set(1.06, 0.85, 1.06);
          runner.leftLeg.rotation.set(-0.4, 0, 0);
          runner.rightLeg.rotation.set(-0.4, 0, 0);
          runner.leftArm.rotation.set(0.6, 0, 0);
          runner.rightArm.rotation.set(0.6, 0, 0);
        } else {
          const charId = selectedCharacterRef.current;
          const isNormalGroundStride =
            sim.grounded &&
            !isTurbo &&
            !(isPlaying && sim.introTimer > 0.55) &&
            sim.emoteTimer <= 0;

          let charBounce = sim.grounded ? Math.abs(Math.sin(sim.runPhase)) * 0.08 : 0;
          let charLean = isTurbo ? -0.18 : -0.12;
          let charTwist = 0;
          let charRoll = 0;
          let charHeadTilt = 0;

          if (isTurbo) {
            charBounce = 0.12 + Math.sin(sim.time * 11) * 0.045;
          } else if (isNormalGroundStride) {
            if (charId === 'shadow_ninja') {
              const phase = sim.runPhase * 1.38;
              charLean = -0.44;
              charBounce = -0.06 + Math.abs(Math.sin(phase)) * 0.05;
              const swing = Math.sin(phase) * 1.04;
              runner.leftLeg.rotation.set(swing, 0, 0);
              runner.rightLeg.rotation.set(-swing, 0, 0);
              runner.leftArm.rotation.set(1.22 + Math.sin(phase) * 0.12, 0, -0.28);
              runner.rightArm.rotation.set(1.22 - Math.sin(phase) * 0.12, 0, 0.28);
            } else if (charId === 'cyber_bot') {
              const mechWave = Math.tanh(Math.sin(sim.runPhase * 0.92) * 3.5);
              charLean = -0.04;
              charBounce = Math.abs(mechWave) * 0.055;
              charTwist = mechWave * 0.14;
              charHeadTilt = mechWave * 0.09;
              runner.leftLeg.rotation.set(mechWave * 0.78, 0, 0);
              runner.rightLeg.rotation.set(-mechWave * 0.78, 0, 0);
              runner.leftArm.rotation.set(-mechWave * 0.95, 0, -0.18);
              runner.rightArm.rotation.set(mechWave * 0.95, 0, 0.18);
            } else if (charId === 'astro_hover') {
              const hoverSway = Math.sin(sim.runPhase * 0.52);
              charLean = -0.2;
              charBounce = 0.24 + Math.sin(sim.time * 4.5) * 0.085;
              charTwist = hoverSway * 0.15;
              charRoll = hoverSway * 0.11;
              runner.leftLeg.rotation.set(-0.38 + hoverSway * 0.3, 0, -0.09);
              runner.rightLeg.rotation.set(0.55 - hoverSway * 0.3, 0, 0.09);
              runner.leftArm.rotation.set(-0.2 + Math.sin(sim.time * 3.8) * 0.16, 0, -0.82);
              runner.rightArm.rotation.set(-0.2 - Math.sin(sim.time * 3.8) * 0.16, 0, 0.82);
            } else if (charId === 'acrobat_hopper') {
              const phase = sim.runPhase * 1.12;
              charLean = -0.18;
              charBounce = Math.pow(Math.abs(Math.sin(phase)), 0.7) * 0.23;
              charTwist = Math.sin(phase) * 0.12;
              runner.leftLeg.rotation.set(Math.sin(phase) * 1.12 - 0.14, 0, 0);
              runner.rightLeg.rotation.set(-Math.sin(phase) * 1.12 - 0.14, 0, 0);
              runner.leftArm.rotation.set(-Math.sin(phase) * 1.25 - 0.25, 0, -0.18);
              runner.rightArm.rotation.set(Math.sin(phase) * 1.25 - 0.25, 0, 0.18);
            } else {
              const swing = Math.sin(sim.runPhase) * 0.85;
              runner.leftLeg.rotation.set(swing, 0, 0);
              runner.rightLeg.rotation.set(-swing, 0, 0);
              runner.leftArm.rotation.set(-swing * 0.8, 0, -0.08);
              runner.rightArm.rotation.set(swing * 0.8, 0, 0.08);
            }
          }

          runner.bodyPivot.position.y = charBounce + cuteBounce;
          runner.bodyPivot.rotation.x = charLean - sim.flipAngle;
          runner.bodyPivot.rotation.y = sim.bodyYaw + charTwist;
          runner.bodyPivot.rotation.z = sim.bankAngle + charRoll;
          runner.headGroup.rotation.set(0, sim.headYaw, headTiltZ + charHeadTilt);
          runner.bodyPivot.scale.set(1 / Math.sqrt(sim.squashY), sim.squashY, 1 / Math.sqrt(sim.squashY));

          if (isPlaying && sim.introTimer > 0.55) {
            const swing = Math.sin(sim.runPhase) * 0.7;
            runner.leftLeg.rotation.set(swing, 0, 0);
            runner.rightLeg.rotation.set(-swing, 0, 0);
            runner.leftArm.rotation.set(-swing * 0.5, 0, -0.18);
            runner.rightArm.rotation.set(-2.35, 0, 0.35 + Math.sin(sim.time * 18) * 0.45);
          } else if (isTurbo && sim.emoteTimer <= 0) {
            runner.leftLeg.rotation.set(-0.18, 0, -0.12);
            runner.rightLeg.rotation.set(0.18, 0, 0.12);
            runner.leftArm.rotation.set(0.12, 0, -0.88 + Math.sin(sim.time * 8) * 0.08);
            runner.rightArm.rotation.set(-0.12, 0, 0.88 - Math.sin(sim.time * 8) * 0.08);
          } else if (sim.emoteKind === 'peek_wave' && sim.emoteTimer > 0) {
            const swing = Math.sin(sim.runPhase) * 0.75;
            runner.leftLeg.rotation.set(swing, 0, 0);
            runner.rightLeg.rotation.set(-swing, 0, 0);
            runner.leftArm.rotation.set(-swing * 0.6, 0, -0.18);
            runner.rightArm.rotation.set(-2.35, 0, 0.35 + Math.sin(sim.time * 16) * 0.45);
          } else if (sim.emoteKind === 'spin_joy' && sim.emoteTimer > 0) {
            const swing = Math.sin(sim.runPhase) * 0.55;
            runner.leftLeg.rotation.set(swing, 0, 0);
            runner.rightLeg.rotation.set(-swing, 0, 0);
            runner.leftArm.rotation.set(0, 0, -1.1);
            runner.rightArm.rotation.set(0, 0, 1.1);
          } else if (!sim.grounded) {
            runner.leftLeg.rotation.set(0.45, 0, 0);
            runner.rightLeg.rotation.set(-0.35, 0, 0);
            runner.leftArm.rotation.set(-0.5, 0, -0.22);
            runner.rightArm.rotation.set(-0.5, 0, 0.22);
          }
        }

        // Scarf, Astro Halo & Jetpack Wing Dynamic Motion
        runner.scarfGroup.rotation.x = Math.sin(sim.time * 14) * 0.16 + (sim.grounded ? 0.05 : -0.2);
        runner.scarfGroup.rotation.y = -sim.bankAngle * 0.9 + Math.cos(sim.time * 10) * 0.08;
        runner.astroHalo.rotation.z += dt * 2.6;
        const wingSweep = isTurbo ? 0.38 : 0.12 + Math.sin(sim.time * 8) * 0.04;
        runner.leftWing.rotation.y = 0.25 + wingSweep;
        runner.rightWing.rotation.y = -0.25 - wingSweep;

        // Power-Up Visual Auras on Runner
        runner.shieldBubble.visible = hasShield;
        if (hasShield) {
          runner.shieldBubble.rotation.y += dt * 1.6;
        }
        runner.magnetRing.visible = isPlaying && sim.activePowerUps.has('magnet');
        if (runner.magnetRing.visible) {
          runner.magnetRing.rotation.z += dt * 4;
          runner.magnetRing.scale.setScalar(1 + Math.sin(sim.time * 9) * 0.08);
        }
        runner.turboHalo.visible = isTurbo || isSmashMode;
        if (runner.turboHalo.visible) {
          const haloMat = runner.turboHalo.material as THREE.MeshStandardMaterial;
          const haloHex = isSmashMode && !isTurbo ? 0xf59e0b : 0xff5a36;
          haloMat.color.setHex(haloHex);
          haloMat.emissive.setHex(haloHex);
          runner.turboHalo.rotation.z += dt * (isSmashMode ? 8 : 6);
        }
        runner.flameLeft.visible = isTurbo;
        runner.flameRight.visible = isTurbo;
        if (isTurbo) {
          const flick = 0.8 + Math.random() * 0.55;
          runner.flameLeft.scale.set(1, flick, 1);
          runner.flameRight.scale.set(1, flick, 1);
        }

        // Accurate Contact Shadow & Airborne Landing Reticle tracks road OR sky-bridge beneath runner
        const groundSurfaceY = isPlaying ? sim.currentSurfaceY : 0;
        const heightAboveSurface = Math.max(0, sim.playerY - groundSurfaceY);
        contactShadow.position.set(sim.playerX, groundSurfaceY + 0.025, 0);
        const shadowScale = Math.max(0.32, 1 - heightAboveSurface * 0.17);
        contactShadow.scale.setScalar(shadowScale);
        (contactShadow.material as THREE.MeshBasicMaterial).opacity = 0.78 * shadowScale;

        if (isPlaying && heightAboveSurface > 0.18) {
          landingReticle.visible = true;
          landingReticle.position.set(sim.playerX, groundSurfaceY + 0.032, 0);
          const reticlePulse = 0.92 + Math.sin(sim.time * 10) * 0.08;
          landingReticle.scale.setScalar(Math.max(0.55, (1.15 - heightAboveSurface * 0.1) * reticlePulse));
          landingReticleMat.opacity = Math.min(0.82, heightAboveSurface * 0.36);
        } else {
          landingReticle.visible = false;
        }

        // 3D Stage-Boss Drone & Track Laser Lock-On Update (Hovers HIGH IN FRONT facing back at player)
        for (const r of chaser.rotors) {
          r.rotation.y += dt * 28;
        }
        if (isPlaying && sim.chaseActive) {
          chaser.group.visible = true;
          const targetChaserX =
            sim.chaseTargetLane !== null ? LANE_X[sim.chaseTargetLane + 1] : sim.playerX;
          const gapFrac = THREE.MathUtils.clamp(sim.chaseGap / 100, 0, 1);
          const targetChaserZ = -9.0 - gapFrac * 3.2;
          const targetChaserY = 3.95 + Math.sin(sim.time * 4.5) * 0.16;
          const prevCX = sim.chaserX;
          sim.chaserX = THREE.MathUtils.damp(sim.chaserX, targetChaserX, 7.0, dt);
          sim.chaserY = THREE.MathUtils.damp(sim.chaserY, targetChaserY, 6.2, dt);
          sim.chaserZ = THREE.MathUtils.damp(sim.chaserZ, targetChaserZ, 6.2, dt);
          chaser.group.position.set(sim.chaserX, sim.chaserY, sim.chaserZ);
          chaser.group.rotation.y = Math.PI;
          chaser.group.rotation.z = THREE.MathUtils.clamp((sim.chaserX - prevCX) * 2.2, -0.32, 0.32);
          chaser.group.rotation.x = 0.16;

          const beaconPulse = sim.chaseTargetLane !== null ? 2.2 : 1.0;
          chaser.beaconMat.emissiveIntensity = 0.8 + Math.abs(Math.sin(sim.time * 12)) * beaconPulse;
          chaser.eyeMat.emissiveIntensity = sim.chaseTargetLane !== null ? 2.6 : 1.3;

          if (sim.chaseTargetLane !== null) {
            chaser.laserBeam.visible = true;
            chaser.laserBeam.position.x = LANE_X[sim.chaseTargetLane + 1];
            const urgency = sim.chaseLockTimer < 0.5 ? 18 : 8;
            chaser.laserBeamMat.opacity = 0.24 + Math.abs(Math.sin(sim.time * urgency)) * 0.42;
          } else {
            chaser.laserBeam.visible = false;
          }
        } else {
          chaser.laserBeam.visible = false;
          if (chaser.group.visible) {
            sim.chaserY += dt * 8;
            sim.chaserZ -= dt * 16;
            chaser.group.position.set(sim.chaserX, sim.chaserY, sim.chaserZ);
            if (sim.chaserY > 13 || sim.chaserZ < -85) chaser.group.visible = false;
          }
        }

        // 3D Speed Lines update (scale with speed, escape dash, smash blitz & turbo)
        const hasDashTrail = isPlaying && sim.dashBoostTimer > 0;
        const speedIntensity = isPlaying ? Math.min(1, Math.max(0, (sim.speed - 23) / 16)) : 0;
        const lineVisibility = isTurbo || hasDashTrail || isSmashMode ? 1 : speedIntensity;
        for (let i = 0; i < speedLines.length; i++) {
          const sl = speedLines[i];
          if (lineVisibility <= 0.05) {
            sl.mesh.visible = false;
            continue;
          }
          sl.mesh.visible = true;
          sl.mesh.position.z += worldStep * sl.speedScale;
          if (sl.mesh.position.z > 10) {
            sl.mesh.position.z = -90 - Math.random() * 14;
            sl.mesh.position.x = sl.baseX;
            sl.mesh.position.y = sl.baseY;
          }
          const mat = sl.mesh.material as THREE.MeshBasicMaterial;
          mat.color.setHex(
            isTurbo
              ? i % 2 === 0
                ? 0xff5a36
                : 0x38bdf8
              : isSmashMode
                ? i % 2 === 0
                  ? 0xf59e0b
                  : 0xff5a36
                : hasDashTrail
                  ? i % 2 === 0
                    ? 0x10b981
                    : 0x38bdf8
                  : 0xe0f2fe
          );
          mat.opacity = (isTurbo || hasDashTrail || isSmashMode ? 0.62 : 0.42) * lineVisibility;
        }

        // 3D Shockwave Rings update
        for (const sw of shockwaves) {
          if (!sw.active) continue;
          sw.life += dt;
          if (sw.life >= sw.maxLife) {
            sw.active = false;
            sw.mesh.visible = false;
            continue;
          }
          const p = sw.life / sw.maxLife;
          const easeOut = 1 - (1 - p) * (1 - p);
          sw.mesh.scale.setScalar(0.35 + easeOut * sw.maxScale);
          (sw.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.9);
        }

        // Particle updates with ground bounce ricochet
        for (const pt of particlePool) {
          if (!pt.active) continue;
          pt.life += dt;
          if (pt.life >= pt.maxLife) {
            pt.active = false;
            pt.mesh.visible = false;
            continue;
          }
          pt.vy -= 19 * dt;
          pt.mesh.position.x += pt.vx * dt;
          pt.mesh.position.y += pt.vy * dt;
          pt.mesh.position.z += pt.vz * dt;
          if (pt.mesh.position.y <= 0.08 && pt.vy < 0) {
            pt.mesh.position.y = 0.08;
            pt.vy = Math.abs(pt.vy) * 0.42;
            pt.vx *= 0.82;
            pt.vz *= 0.82;
          }
          pt.mesh.rotation.x += pt.rx * dt;
          pt.mesh.rotation.y += pt.ry * dt;
          (pt.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - pt.life / pt.maxLife);
        }

        // 3D Flying Obstacle Debris Shards with gravity, spin & asphalt bounce
        for (const db of debrisPool) {
          if (!db.active) continue;
          db.life += dt;
          if (db.life >= db.maxLife) {
            db.active = false;
            db.mesh.visible = false;
            continue;
          }
          db.vy -= db.gravity * dt;
          db.mesh.position.x += db.vx * dt;
          db.mesh.position.y += db.vy * dt;
          db.mesh.position.z += db.vz * dt;
          if (db.mesh.position.y <= 0.11 && db.vy < 0) {
            db.mesh.position.y = 0.11;
            db.vy = Math.abs(db.vy) * 0.48;
            db.vx *= 0.78;
            db.vz *= 0.78;
            db.rx *= 0.75;
            db.ry *= 0.75;
            db.rz *= 0.75;
          }
          db.mesh.rotation.x += db.rx * dt;
          db.mesh.rotation.y += db.ry * dt;
          db.mesh.rotation.z += db.rz * dt;
          const p = db.life / db.maxLife;
          const fadeStart = 0.65;
          const alpha = p < fadeStart ? 1 : Math.max(0, 1 - (p - fadeStart) / (1 - fadeStart));
          db.mesh.scale.setScalar(db.baseScale * (1 - p * 0.28));
          (db.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
        }

        // Smooth Chase Camera with Dynamic Multi-Axis Trauma Screen Shake & Impact FOV Kick
        const trauma =
          sim.shakeTime > 0 && sim.shakeMaxTime > 0
            ? Math.min(1, sim.shakeTime / sim.shakeMaxTime)
            : 0;
        const amp = trauma * trauma * sim.shakeStrength;
        const shakeX = amp > 0 ? (Math.sin(sim.time * 62) * 0.65 + (Math.random() - 0.5) * 0.7) * amp : 0;
        const shakeY = amp > 0 ? (Math.cos(sim.time * 53) * 0.55 + (Math.random() - 0.5) * 0.6) * amp : 0;
        const shakeRoll = amp > 0 ? Math.sin(sim.time * 47) * 0.048 * amp : 0;

        if (isEnding) {
          const targetCamX = sim.playerX + 1.55;
          const targetCamY = 2.35;
          const targetCamZ = 4.55;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 5.5, dt) + shakeX * 0.42;
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 5.5, dt) + shakeY * 0.38;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 5.5, dt);
          const endFov = 50 + sim.impactFovKick;
          if (Math.abs(camera.fov - endFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, endFov, 7, dt);
            camera.updateProjectionMatrix();
          }
          camera.lookAt(sim.playerX + shakeX * 0.72, 1.0 + shakeY * 0.72, 0);
          camera.rotation.z = shakeRoll;
        } else if (isPlaying && sim.introTimer > 0) {
          const introFrac = Math.min(1, sim.introTimer / 1.4);
          const swoopX = sim.playerX * 0.44 + introFrac * 2.2;
          const swoopY = 4.2 - introFrac * 1.7;
          const swoopZ = 7.7 - introFrac * 3.7;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, swoopX, 8, dt) + shakeX * 0.35;
          camera.position.y = THREE.MathUtils.damp(camera.position.y, swoopY, 8, dt) + shakeY * 0.35;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, swoopZ, 8, dt);
          const lookZ = -14 * (1 - introFrac);
          camera.lookAt(sim.playerX * 0.58 + shakeX * 0.5, 1.35 + shakeY * 0.5, lookZ);
          camera.rotation.z = shakeRoll;
        } else {
          const targetCamX = sim.playerX * 0.44;
          const targetCamY = 4.2 + sim.playerY * 0.45;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 10, dt) + shakeX * 0.45;
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 10, dt) + shakeY * 0.4;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.7, 9, dt);

          const speedFovBoost = isPlaying ? Math.min(5.2, Math.max(0, (sim.speed - 22) * 0.25)) : 0;
          const dashFovBoost = isPlaying && sim.dashBoostTimer > 0 ? 3.5 : 0;
          const targetFov = (isTurbo ? 67 : 58 + speedFovBoost + dashFovBoost) + sim.impactFovKick;
          if (Math.abs(camera.fov - targetFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, dt);
            camera.updateProjectionMatrix();
          }

          camera.lookAt(
            sim.playerX * 0.58 + shakeX * 0.78,
            1.45 + sim.playerY * 0.4 + shakeY * 0.78,
            -14
          );
          camera.rotation.z = shakeRoll;
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('touchend', onTouchEnd);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });

      trackTex.dispose();
      facadeTex.dispose();
      shadowTex.dispose();
      emblemTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [controllerRef]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-sky-500 text-white p-6 text-center">
        <div className="max-w-sm rounded-2xl bg-slate-900/90 p-6 shadow-xl">
          <h2 className="font-display text-xl font-bold">נדרשת תמיכת תלת-ממד (WebGL)</h2>
          <p className="mt-2 text-sm text-slate-300">
            הדפדפן אינו זמין כרגע להרצת גרפיקת WebGL תלת-ממדית. נסו לרענן את העמוד או להפעיל האצת חומרה.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full overflow-hidden select-none touch-none" />;
}
