import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  applyCharacterStridePose,
  createRunnerRig,
  updateSecondaryCharacterProps,
} from '../three/models';
import { createChannelEmblemTexture, createContactShadowTexture } from '../three/textures';
import { AvatarSkinId, CharacterId } from '../types/game';

interface CharacterPreview3DProps {
  characterId: CharacterId;
  skinId: AvatarSkinId;
  autoSpin?: boolean;
}

export function CharacterPreview3D({
  characterId,
  skinId,
  autoSpin = true,
}: CharacterPreview3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const charRef = useRef<CharacterId>(characterId);
  const skinRef = useRef<AvatarSkinId>(skinId);
  const autoSpinRef = useRef<boolean>(autoSpin);
  const applyCharRef = useRef<((id: CharacterId) => void) | null>(null);
  const applySkinRef = useRef<((id: AvatarSkinId) => void) | null>(null);

  useEffect(() => {
    charRef.current = characterId;
    applyCharRef.current?.(characterId);
  }, [characterId]);

  useEffect(() => {
    skinRef.current = skinId;
    applySkinRef.current?.(skinId);
  }, [skinId]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const width = Math.max(180, container.clientWidth);
    const height = Math.max(180, container.clientHeight);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 1.48, -3.55);
    camera.lookAt(0, 0.96, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(3.5, 5.5, -4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-4.0, 3.2, 3.5);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const emblemTex = createChannelEmblemTexture(null, maxAniso);
    const shadowTex = createContactShadowTexture();

    // Studio turntable disc & contact shadow grounding
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.12, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.28,
        metalness: 0.72,
        clearcoat: 0.6,
      })
    );
    pedestal.position.set(0, -0.07, 0);
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.97, 0.025, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.set(0, -0.01, 0);
    scene.add(pedestalRing);

    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.005, 0);
    scene.add(contactShadow);

    const rig = createRunnerRig(emblemTex);
    rig.applySkin(skinRef.current);
    rig.applyCharacter(charRef.current);
    applySkinRef.current = rig.applySkin;
    applyCharRef.current = rig.applyCharacter;
    scene.add(rig.root);

    let targetYaw = 0.35;
    let currentYaw = 0.35;
    let dragging = false;
    let lastPointerX = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastPointerX = e.clientX;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      targetYaw += dx * 0.014;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(180, container.clientWidth);
      const h = Math.max(180, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let runPhase = 0;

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
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;
      runPhase += dt * 11;

      if (!dragging && autoSpinRef.current) {
        targetYaw += dt * 0.68;
      }
      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 10, dt);
      rig.root.rotation.y = currentYaw;

      const cId = charRef.current;
      const pose = applyCharacterStridePose(rig, cId, runPhase, elapsed, true);

      rig.bodyPivot.position.y = pose.bounce;
      rig.bodyPivot.rotation.set(pose.lean, pose.twist, pose.roll);
      rig.bodyPivot.scale.setScalar(rig.characterScale);
      rig.headGroup.rotation.set(pose.headTiltX, 0, pose.headTiltZ);

      updateSecondaryCharacterProps(rig, cId, runPhase, elapsed, dt, 0);

      const sScale = Math.max(0.45, 1 - Math.max(0, pose.bounce) * 0.4);
      contactShadow.scale.setScalar(sScale);

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });

      emblemTex.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label="תצוגה תלת-ממדית אינטראקטיבית של הדמות"
    />
  );
}
