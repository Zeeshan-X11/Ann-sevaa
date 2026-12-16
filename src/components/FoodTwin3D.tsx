import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SpoilageMetrics } from '../lib/spoilageEngine';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';

interface FoodTwin3DProps {
  metrics: SpoilageMetrics;
  covered: boolean;
  batchId: string;
  deviceId: string;
  elapsedMinutes: number;
}

// Reusable scratch colors/vectors outside render loop (zero GC in animation loop)
const _tmpColor = new THREE.Color();
const _riceFresh = new THREE.Color('#FAF7EE');
const _riceSpoiled = new THREE.Color('#B7AF87');
const _dalFresh = new THREE.Color('#E09B18');
const _dalSpoiled = new THREE.Color('#6F6932');
const _sabziFresh = new THREE.Color('#4B8B3B');
const _sabziSpoiled = new THREE.Color('#53593A');
const _rotiFresh = new THREE.Color('#D7A86E');
const _rotiSpoiled = new THREE.Color('#8E7E5F');
const _smellFresh = new THREE.Color('#F6D365');
const _smellWarn = new THREE.Color('#C5A132');
const _smellBad = new THREE.Color('#5E7F34');

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRiceCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F7F3E7';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rice grain ellipses
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const angle = Math.random() * Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#E8E1CE';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.2, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createRotiCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 125);
  grad.addColorStop(0, '#E3B87B');
  grad.addColorStop(0.75, '#D29E5E');
  grad.addColorStop(1, '#B47E3E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Authentic toasted chapati blisters/spots
  for (let i = 0; i < 48; i++) {
    const x = 32 + Math.random() * 192;
    const y = 32 + Math.random() * 192;
    const r = 3 + Math.random() * 9;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 46, 14, 0.48)' : 'rgba(130, 74, 28, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.72, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDalCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#E3A11B';
  ctx.fillRect(0, 0, 256, 256);

  // Tempered mustard seeds, cumin & curry leaf flecks
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 5 === 0 ? '#2E6B2E' : i % 3 === 0 ? '#B93E14' : '#3C2812';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 4.2 : 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 124);
  g.addColorStop(0, 'rgba(18, 28, 22, 0.45)');
  g.addColorStop(0.65, 'rgba(18, 28, 22, 0.16)');
  g.addColorStop(1, 'rgba(18, 28, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function drawSensorOled(
  ctx: CanvasRenderingContext2D,
  metrics: SpoilageMetrics,
  batchId: string,
  deviceId: string,
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#0A1713';
  ctx.fillRect(0, 0, w, h);

  // Subtle screen bezel
  ctx.strokeStyle = '#1E4638';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Header strip
  const statusColor =
    metrics.status === 'SAFE'
      ? '#22C55E'
      : metrics.status === 'USE_NOW'
        ? '#F59E0B'
        : '#EF4444';

  ctx.fillStyle = statusColor;
  ctx.fillRect(10, 10, w - 20, 34);
  ctx.fillStyle = '#07110E';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    metrics.status === 'DO_NOT_SERVE' ? 'DO NOT SERVE' : metrics.status.replace('_', ' '),
    w / 2,
    34,
  );

  // Device + Batch ID
  ctx.fillStyle = '#8FB9A8';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${deviceId} · ${batchId}`, 16, 66);

  // Live telemetry grid
  ctx.fillStyle = '#F7F5EE';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`${metrics.tempC.toFixed(1)}°C`, 16, 104);

  ctx.fillStyle = '#D6E6DF';
  ctx.font = '18px monospace';
  ctx.fillText(`RH ${metrics.humidity}%`, 156, 102);

  ctx.fillStyle = metrics.gasIndex >= 65 ? '#FCA5A5' : '#FDE68A';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`GAS ${metrics.gasIndex.toFixed(0)}/100`, 16, 140);

  ctx.fillStyle = '#D6E6DF';
  ctx.font = '17px monospace';
  ctx.fillText(`DNG ${metrics.dangerMinutes}m`, 156, 140);

  // Safe time left footer bar
  ctx.fillStyle = '#143329';
  ctx.fillRect(12, 156, w - 24, 30);
  ctx.fillStyle = statusColor;
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    metrics.safeTimeLeftMinutes > 0
      ? `SAFE LEFT: ${metrics.safeTimeLeftMinutes} MIN`
      : 'SAFE WINDOW EXPIRED',
    w / 2,
    176,
  );
}

export const FoodTwin3D: React.FC<FoodTwin3DProps> = ({
  metrics,
  covered,
  batchId,
  deviceId,
  elapsedMinutes,
}) => {
  const { state } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ metrics, covered, batchId, deviceId, elapsedMinutes });
  propsRef.current = { metrics, covered, batchId, deviceId, elapsedMinutes };

  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(300, mount.clientWidth);
    const height = Math.max(300, mount.clientHeight);
    renderer.setSize(width, height);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE3');
    scene.fog = new THREE.Fog('#EFECE3', 10, 22);

    // Studio RoomEnvironment for crisp stainless steel PBR reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0.5, 4.1, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.35, 0.35, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.update();

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xcabca4, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.95);
    keyLight.position.set(4.5, 7.2, 3.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9ece6, 0.75);
    rimLight.position.set(-4.5, 4.0, -4.0);
    scene.add(rimLight);

    // Warm tabletop & grounded contact shadow
    const tableGeo = new THREE.CylinderGeometry(8.5, 8.5, 0.2, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd1,
      roughness: 0.88,
      metalness: 0.02,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.1;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const contactTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(-0.2, 0.015, 0);
    scene.add(shadowPlane);

    // =========================================================================
    // 1. COMPOSITE 3D STEEL THALI PLATE GROUP (Rice, Dal, Sabzi, Roti, Cover)
    // =========================================================================
    const thaliGroup = new THREE.Group();
    thaliGroup.position.set(-0.45, 0.02, 0);
    scene.add(thaliGroup);

    // Brushed Stainless Steel material
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce2e6,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.5,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    });

    // Steel Thali Plate via LatheGeometry profile
    const thaliPoints = [
      new THREE.Vector2(0.0, 0.02),
      new THREE.Vector2(1.48, 0.02),
      new THREE.Vector2(1.64, 0.06),
      new THREE.Vector2(1.74, 0.22),
      new THREE.Vector2(1.81, 0.24),
      new THREE.Vector2(1.78, 0.17),
      new THREE.Vector2(1.62, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    const thaliGeo = new THREE.LatheGeometry(thaliPoints, 64);
    const thaliMesh = new THREE.Mesh(thaliGeo, steelMat);
    thaliMesh.castShadow = true;
    thaliMesh.receiveShadow = true;
    thaliGroup.add(thaliMesh);

    // Procedural Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const riceTex = createRiceCanvasTexture();
    riceTex.anisotropy = maxAniso;
    const rotiTex = createRotiCanvasTexture();
    rotiTex.anisotropy = maxAniso;
    const dalTex = createDalCanvasTexture();
    dalTex.anisotropy = maxAniso;

    // A) Steamed Rice Mound (left-front quadrant)
    const riceGeo = new THREE.SphereGeometry(0.66, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const rPos = riceGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const vx = rPos.getX(i);
      const vy = rPos.getY(i);
      const vz = rPos.getZ(i);
      const noise = Math.sin(vx * 11) * Math.cos(vz * 11) * 0.022;
      rPos.setXYZ(i, vx * 1.15, vy * 0.58 + Math.max(0, noise), vz * 0.92);
    }
    riceGeo.computeVertexNormals();
    const riceMat = new THREE.MeshStandardMaterial({
      color: _riceFresh.clone(),
      map: riceTex,
      roughness: 0.72,
      metalness: 0.0,
    });
    const riceMesh = new THREE.Mesh(riceGeo, riceMat);
    riceMesh.position.set(-0.52, 0.03, 0.36);
    riceMesh.castShadow = true;
    riceMesh.receiveShadow = true;
    thaliGroup.add(riceMesh);

    // Helper for small stainless steel katori (bowl)
    const katoriPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.46, 0.14),
      new THREE.Vector2(0.5, 0.32),
      new THREE.Vector2(0.53, 0.33),
      new THREE.Vector2(0.47, 0.31),
      new THREE.Vector2(0.42, 0.14),
      new THREE.Vector2(0.3, 0.03),
      new THREE.Vector2(0.0, 0.03),
    ];
    const katoriGeo = new THREE.LatheGeometry(katoriPts, 36);

    // B) Dal Katori (top-left)
    const dalGroup = new THREE.Group();
    dalGroup.position.set(-0.56, 0.025, -0.68);
    const dalBowl = new THREE.Mesh(katoriGeo, steelMat);
    dalBowl.castShadow = true;
    dalBowl.receiveShadow = true;
    dalGroup.add(dalBowl);

    const dalSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: _dalFresh.clone(),
      map: dalTex,
      roughness: 0.16, // glossy when fresh, rises to 0.85 as it dries!
      metalness: 0.0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
    });
    const dalFill = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.23, 32), dalSurfaceMat);
    dalFill.position.y = 0.15;
    dalGroup.add(dalFill);
    thaliGroup.add(dalGroup);

    // C) Sabzi Katori (top-right)
    const sabziGroup = new THREE.Group();
    sabziGroup.position.set(0.54, 0.025, -0.66);
    const sabziBowl = new THREE.Mesh(katoriGeo, steelMat);
    sabziBowl.castShadow = true;
    sabziBowl.receiveShadow = true;
    sabziGroup.add(sabziBowl);

    const sabziBaseMat = new THREE.MeshStandardMaterial({
      color: _sabziFresh.clone(),
      roughness: 0.42,
      metalness: 0.0,
    });
    const sabziBase = new THREE.Mesh(
      new THREE.SphereGeometry(0.43, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      sabziBaseMat,
    );
    sabziBase.scale.set(1, 0.52, 1);
    sabziBase.position.y = 0.16;
    sabziGroup.add(sabziBase);

    // Vegetable chunks (potato cubes, carrot dices, green peas)
    const chunkColors = [0xd97706, 0xeab308, 0x2f7d32, 0xc2410c];
    const sabziChunkMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (i % 3) * 0.25;
      const rad = 0.08 + ((i * 37) % 10) * 0.03;
      const cMat = new THREE.MeshStandardMaterial({
        color: chunkColors[i % chunkColors.length],
        roughness: 0.45,
      });
      sabziChunkMats.push(cMat);
      const chunk = new THREE.Mesh(
        i % 3 === 0 ? new THREE.SphereGeometry(0.055, 8, 8) : new THREE.BoxGeometry(0.09, 0.06, 0.08),
        cMat,
      );
      chunk.position.set(
        Math.cos(ang) * rad,
        0.26 + ((i % 4) * 0.025),
        Math.sin(ang) * rad,
      );
      chunk.rotation.set(i * 0.5, i * 0.8, 0.2);
      sabziGroup.add(chunk);
    }
    thaliGroup.add(sabziGroup);

    // D) Stacked Rotis (bottom-right quadrant)
    const rotiGroup = new THREE.Group();
    rotiGroup.position.set(0.62, 0.03, 0.44);
    const rotiMat = new THREE.MeshStandardMaterial({
      color: _rotiFresh.clone(),
      map: rotiTex,
      roughness: 0.78,
      metalness: 0.0,
    });
    const rotiMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const rGeo = new THREE.CylinderGeometry(0.58, 0.59, 0.032, 32);
      const rMesh = new THREE.Mesh(rGeo, rotiMat);
      rMesh.position.set(i * 0.04 - 0.04, 0.02 + i * 0.036, -i * 0.03);
      rMesh.rotation.set(0.02 * (i - 1), i * 0.65, 0.03 * (1 - i));
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      rotiGroup.add(rMesh);
      rotiMeshes.push(rMesh);
    }
    thaliGroup.add(rotiGroup);

    // E) Optional Translucent Steel/Glass Food Cloche Cover when "covered" is enabled
    const coverGroup = new THREE.Group();
    const domeGeo = new THREE.SphereGeometry(1.74, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef5f2,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    domeMesh.scale.set(1, 0.62, 1);
    domeMesh.position.y = 0.21;
    domeMesh.renderOrder = 10;
    coverGroup.add(domeMesh);

    const knobMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.16, 20), steelMat);
    knobMesh.position.y = 1.34;
    coverGroup.add(knobMesh);
    thaliGroup.add(coverGroup);

    // F) Late-stage Mould Colonies (hidden until mouldProgress > 0!)
    const mouldGroup = new THREE.Group();
    const mouldMat = new THREE.MeshStandardMaterial({
      color: 0x5c7c48,
      roughness: 0.96,
      metalness: 0.0,
    });
    const mouldFuzzyMat = new THREE.MeshStandardMaterial({
      color: 0xc2d4b0,
      roughness: 1.0,
      metalness: 0.0,
    });
    const mouldSpots = [
      // Rice patches
      { x: -0.58, y: 0.36, z: 0.32, s: 0.12 },
      { x: -0.34, y: 0.31, z: 0.48, s: 0.09 },
      { x: -0.72, y: 0.24, z: 0.55, s: 0.1 },
      // Dal rim patches
      { x: -0.45, y: 0.28, z: -0.58, s: 0.085 },
      { x: -0.68, y: 0.28, z: -0.75, s: 0.095 },
      // Roti patches
      { x: 0.66, y: 0.145, z: 0.38, s: 0.11 },
      { x: 0.46, y: 0.145, z: 0.52, s: 0.085 },
      // Sabzi edge
      { x: 0.58, y: 0.34, z: -0.62, s: 0.08 },
    ];
    const mouldClusters: THREE.Group[] = [];
    mouldSpots.forEach((spot, idx) => {
      const cluster = new THREE.Group();
      cluster.position.set(spot.x, spot.y, spot.z);
      const base = new THREE.Mesh(new THREE.SphereGeometry(spot.s, 12, 10), idx % 2 === 0 ? mouldMat : mouldFuzzyMat);
      base.scale.set(1.2, 0.36, 1.1);
      cluster.add(base);
      const rim = new THREE.Mesh(new THREE.SphereGeometry(spot.s * 0.62, 10, 8), idx % 2 === 0 ? mouldFuzzyMat : mouldMat);
      rim.position.set(spot.s * 0.35, 0.015, -spot.s * 0.22);
      rim.scale.set(1.1, 0.42, 1.0);
      cluster.add(rim);
      cluster.scale.setScalar(0.001);
      cluster.visible = false;
      mouldGroup.add(cluster);
      mouldClusters.push(cluster);
    });
    thaliGroup.add(mouldGroup);

    // =========================================================================
    // 2. COMPOSITE 3D IOT SENSOR DEVICE BESIDE THE PLATE (LED + LIVE SCREEN)
    // =========================================================================
    const sensorGroup = new THREE.Group();
    sensorGroup.position.set(2.1, 0.02, 0.35);
    sensorGroup.rotation.y = -0.42;
    scene.add(sensorGroup);

    // Base stand
    const standMat = new THREE.MeshStandardMaterial({
      color: 0x16392c,
      roughness: 0.45,
      metalness: 0.25,
    });
    const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.12, 0.72), standMat);
    baseFoot.position.y = 0.06;
    baseFoot.castShadow = true;
    sensorGroup.add(baseFoot);

    // Angled instrument chassis
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.84, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0x1d4737,
        roughness: 0.38,
        metalness: 0.35,
      }),
    );
    chassis.position.set(0, 0.5, -0.04);
    chassis.rotation.x = -0.22;
    chassis.castShadow = true;
    sensorGroup.add(chassis);

    // Dynamic OLED canvas screen on front face of sensor
    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 280;
    oledCanvas.height = 196;
    const oledCtx = oledCanvas.getContext('2d')!;
    drawSensorOled(
      oledCtx,
      propsRef.current.metrics,
      propsRef.current.batchId,
      propsRef.current.deviceId,
    );
    const oledTex = new THREE.CanvasTexture(oledCanvas);
    oledTex.colorSpace = THREE.SRGBColorSpace;
    oledTex.anisotropy = maxAniso;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.6),
      new THREE.MeshBasicMaterial({ map: oledTex }),
    );
    screenMesh.position.set(0, 0.5, 0.175);
    screenMesh.rotation.x = -0.22;
    sensorGroup.add(screenMesh);

    // Brass / steel VOC + thermal probe extending toward the plate
    const probeWire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.92, 12),
      new THREE.MeshStandardMaterial({ color: 0xc99628, metalness: 0.85, roughness: 0.28 }),
    );
    probeWire.rotation.z = Math.PI / 2 - 0.15;
    probeWire.position.set(-0.78, 0.38, -0.05);
    sensorGroup.add(probeWire);

    const probeTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      steelMat,
    );
    probeTip.position.set(-1.22, 0.32, -0.05);
    sensorGroup.add(probeTip);

    // Status LED dome on top of sensor
    const ledHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.08, 20),
      steelMat,
    );
    ledHousing.position.set(0.32, 0.94, -0.14);
    sensorGroup.add(ledHousing);

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const ledBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), ledMat);
    ledBulb.position.set(0.32, 1.01, -0.14);
    sensorGroup.add(ledBulb);

    const ledPointLight = new THREE.PointLight(0x22c55e, 0.6, 2.2);
    ledPointLight.position.set(0.32, 1.15, -0.14);
    sensorGroup.add(ledPointLight);

    // =========================================================================
    // 3. STEAM & SMELL/VOC DRIFTING PARTICLE SYSTEMS
    // =========================================================================
    const particleTex = createSoftParticleTexture();

    // Steam particles
    const STEAM_COUNT = 42;
    const steamPos = new Float32Array(STEAM_COUNT * 3);
    const steamPhase = new Float32Array(STEAM_COUNT);
    for (let i = 0; i < STEAM_COUNT; i++) {
      steamPhase[i] = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.95;
      steamPos[i * 3] = -0.45 + Math.cos(ang) * rad;
      steamPos[i * 3 + 1] = 0.35 + steamPhase[i] * 1.45;
      steamPos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
      map: particleTex,
      color: 0xffffff,
      size: 0.42,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const steamPoints = new THREE.Points(steamGeo, steamMat);
    scene.add(steamPoints);

    // Smell / VOC particles (gold -> amber -> murky green)
    const SMELL_COUNT = 54;
    const smellPos = new Float32Array(SMELL_COUNT * 3);
    const smellPhase = new Float32Array(SMELL_COUNT);
    for (let i = 0; i < SMELL_COUNT; i++) {
      smellPhase[i] = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.25 + Math.random() * 1.15;
      smellPos[i * 3] = -0.45 + Math.cos(ang) * rad;
      smellPos[i * 3 + 1] = 0.28 + smellPhase[i] * 1.85;
      smellPos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const smellGeo = new THREE.BufferGeometry();
    smellGeo.setAttribute('position', new THREE.BufferAttribute(smellPos, 3));
    const smellMat = new THREE.PointsMaterial({
      map: particleTex,
      color: _smellFresh.clone(),
      size: 0.26,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const smellPoints = new THREE.Points(smellGeo, smellMat);
    scene.add(smellPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // 4. ANIMATION LOOP (with Software-WebGL afterDraw pacing)
    // =========================================================================
    let frameId = 0;
    let disposed = false;
    let lastOledSig = '';
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.1, clock.getDelta());
      const elapsedSec = clock.getElapsedTime();
      const { metrics: m, covered: isCov, batchId: bId, deviceId: dId } = propsRef.current;

      // Update cover visibility
      coverGroup.visible = isCov;

      // Update food material dulling & drying from spoilageVisualProgress (0..1)
      const sp = m.spoilageVisualProgress;
      _tmpColor.copy(_riceFresh).lerp(_riceSpoiled, sp);
      riceMat.color.copy(_tmpColor);
      riceMat.roughness = 0.7 + sp * 0.28;

      _tmpColor.copy(_dalFresh).lerp(_dalSpoiled, sp);
      dalSurfaceMat.color.copy(_tmpColor);
      dalSurfaceMat.roughness = 0.15 + sp * 0.76; // dries from glossy to dull matte skin
      dalSurfaceMat.clearcoat = Math.max(0, 0.72 * (1 - sp * 1.15));

      _tmpColor.copy(_sabziFresh).lerp(_sabziSpoiled, sp);
      sabziBaseMat.color.copy(_tmpColor);
      sabziBaseMat.roughness = 0.4 + sp * 0.55;

      _tmpColor.copy(_rotiFresh).lerp(_rotiSpoiled, sp);
      rotiMat.color.copy(_tmpColor);
      rotiMat.roughness = 0.75 + sp * 0.24;
      // Subtle edge stiffening/curl tilt on rotis as they dry
      rotiMeshes.forEach((rm, idx) => {
        rm.rotation.z = (0.02 + sp * 0.08) * (idx % 2 === 0 ? 1 : -1);
      });

      // Mould colonies only appear in late stages (m.mouldProgress > 0)
      const mp = m.mouldProgress;
      mouldClusters.forEach((cluster, idx) => {
        const threshold = idx * 0.08;
        const local = Math.max(0, Math.min(1, (mp - threshold) / (1 - threshold + 0.01)));
        if (local > 0.01) {
          cluster.visible = true;
          cluster.scale.setScalar(0.25 + local * 1.15);
        } else {
          cluster.visible = false;
        }
      });

      // Steam wisps fade as food cools
      const steamFactor = m.steamIntensity * (isCov ? 0.25 : 1.0);
      steamMat.opacity = steamFactor * 0.48;
      steamPoints.visible = steamFactor > 0.03;
      if (steamPoints.visible) {
        const arr = steamGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < STEAM_COUNT; i++) {
          steamPhase[i] = (steamPhase[i] + dt * (0.26 + steamFactor * 0.2)) % 1;
          const p = steamPhase[i];
          const baseAng = i * 2.399;
          const r = 0.15 + (i % 7) * 0.13 + p * 0.24;
          arr[i * 3] = -0.45 + Math.cos(baseAng + elapsedSec * 0.4) * r;
          arr[i * 3 + 1] = 0.34 + p * 1.55;
          arr[i * 3 + 2] = Math.sin(baseAng + elapsedSec * 0.4) * r;
        }
        steamGeo.attributes.position.needsUpdate = true;
      }

      // Smell / VOC particles: light gold (fresh) -> amber -> murky green (spoiled)
      const gasNorm = Math.max(0, Math.min(1, m.gasIndex / 85));
      if (gasNorm < 0.45) {
        _tmpColor.copy(_smellFresh).lerp(_smellWarn, gasNorm / 0.45);
      } else {
        _tmpColor.copy(_smellWarn).lerp(_smellBad, (gasNorm - 0.45) / 0.55);
      }
      smellMat.color.copy(_tmpColor);
      smellMat.opacity = 0.28 + gasNorm * 0.58;
      smellMat.size = 0.2 + gasNorm * 0.16;

      const sArr = smellGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < SMELL_COUNT; i++) {
        smellPhase[i] = (smellPhase[i] + dt * (0.14 + gasNorm * 0.14)) % 1;
        const p = smellPhase[i];
        const ang = i * 1.7 + elapsedSec * (0.35 + gasNorm * 0.25);
        const rad = 0.35 + ((i % 9) * 0.11) + Math.sin(p * Math.PI) * 0.35;
        sArr[i * 3] = -0.45 + Math.cos(ang) * rad;
        sArr[i * 3 + 1] = 0.26 + p * 1.9;
        sArr[i * 3 + 2] = Math.sin(ang) * rad;
      }
      smellGeo.attributes.position.needsUpdate = true;

      // Status LED color & flashing alarm on DO_NOT_SERVE
      if (m.status === 'SAFE') {
        ledMat.color.setHex(0x22c55e);
        ledMat.emissive.setHex(0x22c55e);
        ledMat.emissiveIntensity = 1.4;
        ledPointLight.color.setHex(0x22c55e);
        ledPointLight.intensity = 0.5;
      } else if (m.status === 'USE_NOW') {
        ledMat.color.setHex(0xf59e0b);
        ledMat.emissive.setHex(0xf59e0b);
        ledMat.emissiveIntensity = 1.6;
        ledPointLight.color.setHex(0xf59e0b);
        ledPointLight.intensity = 0.7;
      } else {
        // Flashing red alarm LED!
        const flashOn = Math.sin(elapsedSec * 12) > 0;
        ledMat.color.setHex(flashOn ? 0xff2b2b : 0x550808);
        ledMat.emissive.setHex(0xff1e1e);
        ledMat.emissiveIntensity = flashOn ? 3.2 : 0.2;
        ledPointLight.color.setHex(0xff1e1e);
        ledPointLight.intensity = flashOn ? 2.2 : 0.1;
      }

      // Redraw OLED screen only when readings change
      const sig = `${bId}|${dId}|${m.tempC}|${m.humidity}|${m.gasIndex}|${m.dangerMinutes}|${m.status}`;
      if (sig !== lastOledSig) {
        lastOledSig = sig;
        drawSensorOled(oledCtx, m, bId, dId);
        oledTex.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const resizeObs = new ResizeObserver(() => {
      if (!mount || disposed) return;
      const w = Math.max(260, mount.clientWidth);
      const h = Math.max(260, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mt) => mt.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      riceTex.dispose();
      rotiTex.dispose();
      dalTex.dispose();
      oledTex.dispose();
      particleTex.dispose();
      contactTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[340px] bg-[#EFECE3] rounded-xl border border-[#E5DFD2] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-lg font-semibold text-[#154334]">
          {t.foodTwin.webglPaused}
        </p>
        <p className="text-sm text-[#4C5D54] mt-1 max-w-md">
          {t.foodTwin.telemetryActiveBelow}
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] lg:h-[460px] rounded-xl overflow-hidden border border-[#E5DFD2] bg-[#EFECE3]">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-3 left-3 bg-[#154334]/90 text-[#FAF8F3] px-3 py-1.5 rounded-lg text-xs font-medium">
        {t.foodTwin.orbitHint}
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 bg-white/92 border border-[#E5DFD2] text-[#17231D] px-3 py-1.5 rounded-lg text-xs flex items-center gap-3 tabular-nums">
        <span>{t.foodTwin.thaliPlateSummary}</span>
        <span aria-hidden="true">·</span>
        <span>{covered ? t.foodTwin.coveredK : t.foodTwin.uncoveredK}</span>
      </div>
    </div>
  );
};
