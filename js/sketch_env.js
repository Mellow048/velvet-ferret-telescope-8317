/**
 * MODULE 2: RICHLY ILLUSTRATED 3D ENVIRONMENTS (ARCHITECTURAL BRICK, WALLPAPER & COBBLESTONE TEXTURES!)
 * - Dedicated hand-drawn CanvasTextures so walls & London buildings are densely illustrated (NEVER simple boxes!):
 *     1. `getStudyWallpaperTexture()` — Victorian striped wallpaper + wainscoting + wood grain
 *     2. `getBrickFacadeTexture()`    — Hand-sketched London brick courses + arched Victorian windows + sills
 *     3. `getCobblestoneTexture()`    — Hand-sketched London cobblestones & curb details
 * - Plus rich props: hanging chandelier, studio easel, wall clock, vintage London cab, chimneys, railings, Big Ben!
 */
(function (global) {
  'use strict';

  const { hashFloat, createRNG } = global.SketchMath;

  const texCache = {};

  function getPaperHatchTexture() {
    if (texCache.paper) return texCache.paper;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d'); const rng = createRNG(4049);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 48; i++) {
      const x = rng() * 256, y = rng() * 256, r = 18 + rng() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      const s = 220 + Math.floor(rng() * 24);
      g.addColorStop(0, `rgba(${s},${s - 3},${s - 6},0.28)`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Layered diagonal pencil cross-hatching
    ctx.strokeStyle = 'rgba(28, 28, 34, 0.16)'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 240; i++) {
      const x = rng() * 256, y = rng() * 256, l = 16 + rng() * 36;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * 0.72, y + l * 0.68); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(28, 28, 34, 0.09)';
    for (let i = 0; i < 120; i++) {
      const x = rng() * 256, y = rng() * 256, l = 14 + rng() * 28;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.68, y + l * 0.72); ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
    return (texCache.paper = t);
  }

  /**
   * Hand-drawn Victorian Wallpaper + Wood Paneling for Scene 1 Study Walls!
   */
  function getStudyWallpaperTexture() {
    if (texCache.wallpaper) return texCache.wallpaper;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d'); const rng = createRNG(5101);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = 'rgba(28, 32, 40, 0.07)';
      ctx.fillRect(x, 0, 10, 256);
      ctx.strokeStyle = 'rgba(26, 26, 32, 0.20)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rng() - 0.5) * 2.5, 256); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(30, 30, 38, 0.14)';
    for (let i = 0; i < 240; i++) {
      const x = rng() * 256, y = rng() * 256;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y + 14); ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2);
    return (texCache.wallpaper = t);
  }

  /**
   * Hand-drawn London Brickwork + Arched Victorian Window Panes for Scene 2 Buildings!
   */
  function getBrickFacadeTexture() {
    if (texCache.brick) return texCache.brick;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d'); const rng = createRNG(6202);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(24, 24, 30, 0.28)';
    ctx.lineWidth = 1.2;
    for (let y = 0; y < 256; y += 16) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y + (rng() - 0.5) * 2.5); ctx.stroke();
      const offset = (y / 16) % 2 === 0 ? 0 : 18;
      for (let x = offset; x < 256; x += 36) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rng() - 0.5) * 1.5, y + 16); ctx.stroke();
        if (rng() > 0.65) {
          ctx.fillStyle = 'rgba(28, 28, 34, 0.08)';
          ctx.fillRect(x + 2, y + 2, 32, 12);
        }
      }
    }

    [48, 176].forEach(wx => {
      [44, 172].forEach(wy => {
        ctx.fillStyle = 'rgba(28, 34, 48, 0.22)';
        ctx.fillRect(wx - 22, wy - 24, 44, 54);
        ctx.strokeStyle = 'rgba(20, 20, 26, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(wx - 22, wy - 24, 44, 54);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx, wy - 24); ctx.lineTo(wx, wy + 30);
        ctx.moveTo(wx - 22, wy + 2); ctx.lineTo(wx + 22, wy + 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(240, 238, 230, 0.90)';
        ctx.fillRect(wx - 26, wy + 30, 52, 6);
        ctx.strokeRect(wx - 26, wy + 30, 52, 6);
        ctx.strokeRect(wx - 26, wy - 30, 52, 6);
      });
    });

    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3);
    return (texCache.brick = t);
  }

  /**
   * Hand-drawn London Cobblestone Road Texture!
   */
  function getCobblestoneTexture() {
    if (texCache.cobble) return texCache.cobble;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d'); const rng = createRNG(7303);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(26, 26, 32, 0.36)'; ctx.lineWidth = 1.4;
    for (let y = 0; y < 256; y += 22) {
      const off = (y / 22) % 2 === 0 ? 0 : 16;
      for (let x = off; x < 256; x += 32) {
        const w = 27 + (rng() - 0.5) * 3, h = 17 + (rng() - 0.5) * 2;
        ctx.strokeRect(x + 2, y + 2, w, h);
        ctx.beginPath(); ctx.moveTo(x + 4, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 10);
    return (texCache.cobble = t);
  }

  function createSketchProp(geometry, options = {}) {
    const thresholdAngle = options.thresholdAngle !== undefined ? options.thresholdAngle : 16;
    const passes = options.passes || 4;
    const jitterAmount = options.jitterAmount !== undefined ? options.jitterAmount : 0.036;
    const opacity = options.opacity !== undefined ? options.opacity : 0.64;
    const color = options.color !== undefined ? options.color : 0x18181d;
    const baseSeed = options.seed || Math.floor(Math.random() * 10000);
    const occlude = options.occlude !== undefined ? options.occlude : true;
    const paperFill = options.paperFill !== undefined ? options.paperFill : 0xf4f4f0;
    const colorFill = options.colorFill !== undefined ? options.colorFill : paperFill;
    const doubleSide = options.doubleSide || false;
    const surfaceMap = options.map || getPaperHatchTexture();

    const sketchGroup = new THREE.Group();
    sketchGroup.userData.isSketchProp = true;

    if (occlude) {
      // Minecraft-Shader Realistic Lighting & Soft Shadows while preserving hand-drawn paper texture!
      const occMat = new THREE.MeshStandardMaterial({
        color: paperFill,
        map: surfaceMap,
        roughness: 0.88,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: 1.6,
        polygonOffsetUnits: 2.2,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
      });
      const occMesh = new THREE.Mesh(geometry, occMat);
      occMesh.castShadow = !doubleSide;
      occMesh.receiveShadow = true;
      occMesh.userData.isOccluder = true;
      occMesh.userData.paperColor = new THREE.Color(paperFill);
      occMesh.userData.splashColor = new THREE.Color(colorFill);
      sketchGroup.add(occMesh);
    }

    const edges = new THREE.EdgesGeometry(geometry, thresholdAngle);
    for (let p = 0; p < passes; p++) {
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: Math.min(0.92, opacity * (0.70 + (p / Math.max(1, passes)) * 0.38)),
        depthWrite: false
      });

      const clonedEdges = edges.clone();
      const line = new THREE.LineSegments(clonedEdges, mat);
      const scaleJitter = 1.002 + p * 0.0032;
      line.scale.set(scaleJitter, scaleJitter, scaleJitter);
      line.position.set(
        hashFloat(baseSeed + p, 1) * jitterAmount * 0.45,
        hashFloat(baseSeed + p, 2) * jitterAmount * 0.45,
        hashFloat(baseSeed + p, 3) * jitterAmount * 0.45
      );

      line.userData.originalPositions = new Float32Array(clonedEdges.attributes.position.array);
      line.userData.jitterAmount = jitterAmount;
      line.userData.boilSeed = baseSeed + p * 97;
      sketchGroup.add(line);
    }

    return sketchGroup;
  }

  function createSketchSegments(positionsArray, options = {}) {
    const passes = options.passes || 2;
    const jitterAmount = options.jitterAmount !== undefined ? options.jitterAmount : 0.03;
    const opacity = options.opacity !== undefined ? options.opacity : 0.50;
    const baseSeed = options.seed || 777;
    const group = new THREE.Group();

    const baseGeo = new THREE.BufferGeometry();
    baseGeo.setAttribute('position', new THREE.Float32BufferAttribute(positionsArray, 3));

    for (let p = 0; p < passes; p++) {
      const mat = new THREE.LineBasicMaterial({
        color: 0x18181d,
        transparent: true,
        opacity: opacity * (0.75 + p * 0.2),
        depthWrite: false
      });
      const line = new THREE.LineSegments(baseGeo.clone(), mat);
      line.userData.originalPositions = new Float32Array(positionsArray);
      line.userData.jitterAmount = jitterAmount;
      line.userData.boilSeed = baseSeed + p * 61;
      group.add(line);
    }
    return group;
  }

  function applyBoilingLine(rootObject, boilFrame, jitterScale = 1.0) {
    rootObject.traverse((child) => {
      if (child.isLineSegments && child.userData.originalPositions && child.visible) {
        let p = child.parent;
        while (p) { if (p.visible === false) return; p = p.parent; }
        const pos = child.geometry.attributes.position.array;
        const orig = child.userData.originalPositions;
        const jitter = (child.userData.jitterAmount || 0.03) * jitterScale;
        const seed = (child.userData.boilSeed || 1) + boilFrame * 131;
        for (let i = 0; i < pos.length; i++) pos[i] = orig[i] + hashFloat(seed, i) * jitter;
        child.geometry.attributes.position.needsUpdate = true;
      }
    });
  }

  const MOOD_TINTS = {
    neutral: new THREE.Color(0xffffff),
    sadness: new THREE.Color(0xe6edf4),
    fear:    new THREE.Color(0xefeee9),
    positive: new THREE.Color(0xffffff)
  };
  const _tmpCol = new THREE.Color();

  function applyMoodAndColor(rootObject, colorProgress, mood = 'neutral') {
    const tint = MOOD_TINTS[mood] || MOOD_TINTS.neutral;
    const t = Math.max(0, Math.min(1, colorProgress));
    rootObject.traverse((child) => {
      if (child.isMesh && child.userData.isOccluder && child.userData.paperColor && child.userData.splashColor) {
        _tmpCol.copy(child.userData.paperColor).multiply(tint);
        if (t > 0.001) _tmpCol.lerp(child.userData.splashColor, t);
        child.material.color.copy(_tmpCol);
      }
    });
  }

  function create3DPocketWatchProp(seedBase = 1500) {
    const g = new THREE.Group();
    // Deep crimson museum velvet cushion
    const cushion = createSketchProp(new THREE.BoxGeometry(1.75, 0.22, 1.75), {
      passes: 3, opacity: 0.64, paperFill: 0xebe9e1, colorFill: 0x7c2d3b, seed: seedBase
    });
    cushion.position.set(0, 0.11, 0);
    g.add(cushion);

    // Brass pocket watch body
    const bezel = createSketchProp(new THREE.CylinderGeometry(0.64, 0.66, 0.16, 20), {
      passes: 4, opacity: 0.72, paperFill: 0xf4f4f0, colorFill: 0xd9a83e, seed: seedBase + 5
    });
    bezel.position.set(0, 0.30, 0);
    g.add(bezel);

    // Cracked dial CanvasTexture
    const dCan = document.createElement('canvas');
    dCan.width = 256; dCan.height = 256;
    const dCtx = dCan.getContext('2d');
    dCtx.fillStyle = '#f8f5ec'; dCtx.fillRect(0, 0, 256, 256);
    dCtx.strokeStyle = '#9c6c24'; dCtx.lineWidth = 10;
    dCtx.beginPath(); dCtx.arc(128, 128, 118, 0, Math.PI * 2); dCtx.stroke();
    dCtx.strokeStyle = '#222228';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dCtx.lineWidth = i % 3 === 0 ? 7 : 3;
      dCtx.beginPath();
      dCtx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
      dCtx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
      dCtx.stroke();
    }
    // Frozen bent hands
    dCtx.lineWidth = 8; dCtx.lineCap = 'round';
    dCtx.beginPath(); dCtx.moveTo(128, 128); dCtx.lineTo(94, 78); dCtx.moveTo(128, 128); dCtx.lineTo(182, 102); dCtx.stroke();
    // Bullet dent crater + shatter cracks
    const dg = dCtx.createRadialGradient(148, 112, 4, 148, 112, 34);
    dg.addColorStop(0, '#22242c'); dg.addColorStop(0.55, '#635c4e'); dg.addColorStop(1, 'rgba(92,61,21,0)');
    dCtx.fillStyle = dg; dCtx.beginPath(); dCtx.arc(148, 112, 32, 0, Math.PI * 2); dCtx.fill();
    dCtx.strokeStyle = '#18181f'; dCtx.lineWidth = 3;
    [[74, 68], [62, 148], [202, 72], [198, 178], [136, 206], [104, 48]].forEach(([ex, ey]) => {
      dCtx.beginPath(); dCtx.moveTo(148, 112); dCtx.lineTo(ex, ey); dCtx.stroke();
    });
    const dialTex = new THREE.CanvasTexture(dCan);
    const dialMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 20),
      new THREE.MeshBasicMaterial({ map: dialTex })
    );
    dialMesh.rotation.x = -Math.PI / 2;
    dialMesh.position.set(0, 0.386, 0);
    g.add(dialMesh);

    // Top crown stem & bow ring
    const crown = createSketchProp(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 8), {
      passes: 3, opacity: 0.68, colorFill: 0xe2b64a, seed: seedBase + 10
    });
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 0.30, -0.70);
    g.add(crown);
    const ring = createSketchProp(new THREE.TorusGeometry(0.14, 0.035, 6, 14), {
      passes: 3, opacity: 0.68, colorFill: 0xe2b64a, seed: seedBase + 12
    });
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.30, -0.84);
    g.add(ring);

    // Curved brass chain resting on table
    for (let c = 0; c < 6; c++) {
      const link = createSketchProp(new THREE.TorusGeometry(0.09, 0.025, 5, 10), {
        passes: 2, opacity: 0.62, colorFill: 0xd9a83e, seed: seedBase + 20 + c
      });
      link.rotation.x = Math.PI / 2;
      link.position.set(0.18 + Math.sin(c * 0.7) * 0.22, 0.06, -0.92 - c * 0.16);
      g.add(link);
    }
    return g;
  }

  // =========================================================================
  // SCENE 1: RICHLY ILLUSTRATED INTERIOR — INVESTIGATOR'S STUDY
  // =========================================================================
  function buildAtelierInterior(paintingTexture, paintingColorTexture) {
    const root = new THREE.Group();
    root.userData.sceneType = 'INTERIOR';

    const floor = createSketchProp(new THREE.PlaneGeometry(24, 22, 16, 14), {
      thresholdAngle: 1, passes: 1, jitterAmount: 0.018, opacity: 0.24,
      paperFill: 0xf2f1eb, colorFill: 0xe6d7c3, doubleSide: true, seed: 101
    });
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    const rug = createSketchProp(new THREE.BoxGeometry(10.5, 0.05, 6.8), {
      passes: 3, opacity: 0.48, paperFill: 0xebe9e1, colorFill: 0xd99b84, seed: 104
    });
    rug.position.set(0, 0.03, 0.4);
    root.add(rug);

    // Victorian Wallpapered Interior Walls!
    const backWall = createSketchProp(new THREE.BoxGeometry(24, 11.5, 0.3), {
      passes: 2, jitterAmount: 0.03, opacity: 0.34,
      paperFill: 0xeeede6, colorFill: 0xa7cde0, map: getStudyWallpaperTexture(), seed: 110
    });
    backWall.position.set(0, 5.75, -7.2);
    root.add(backWall);

    const leftWall = createSketchProp(new THREE.BoxGeometry(0.3, 11.5, 22), {
      passes: 2, jitterAmount: 0.03, opacity: 0.28,
      paperFill: 0xf0efe8, colorFill: 0xb4d5e6, map: getStudyWallpaperTexture(), seed: 112
    });
    leftWall.position.set(-10.2, 5.75, 0);
    root.add(leftWall);

    // Wainscoting Wood Paneling below chair rail
    const wainscot = createSketchProp(new THREE.BoxGeometry(23.6, 3.0, 0.22), {
      passes: 2, opacity: 0.40, paperFill: 0xeae8e0, colorFill: 0xd4b692, seed: 114
    });
    wainscot.position.set(0, 1.5, -7.02);
    root.add(wainscot);

    const molding = createSketchProp(new THREE.BoxGeometry(23.6, 0.22, 0.28), {
      passes: 3, jitterAmount: 0.024, opacity: 0.48,
      paperFill: 0xf4f4f0, colorFill: 0xf1e3c8, seed: 115
    });
    molding.position.set(0, 3.1, -6.96);
    root.add(molding);

    // Wall Clock + Framed Wall Art
    const clockFace = createSketchProp(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 16), {
      passes: 3, opacity: 0.58, paperFill: 0xf4f4f0, colorFill: 0xf5e8c8, seed: 116
    });
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(-2.2, 7.6, -6.95);
    root.add(clockFace);

    [[-5.2, 6.2, 2.2, 2.7, 0xe8c78a], [-5.2, 6.2, 1.7, 2.2, 0xc9dce6]].forEach((fr, idx) => {
      const f = createSketchProp(new THREE.BoxGeometry(fr[2], fr[3], 0.12 + idx * 0.03), {
        passes: 3, opacity: 0.54, paperFill: 0xf4f4f0, colorFill: fr[4], seed: 118 + idx * 5
      });
      f.position.set(fr[0], fr[1], -6.95 + idx * 0.04);
      root.add(f);
    });

    // Ceiling Beams & Hanging Vintage Pendant Lamp
    for (let i = -2; i <= 1; i++) {
      const beam = createSketchProp(new THREE.BoxGeometry(24, 0.38, 0.42), {
        passes: 2, jitterAmount: 0.03, opacity: 0.32,
        paperFill: 0xeae8e0, colorFill: 0xc29e7c, seed: 120 + i * 7
      });
      beam.position.set(0, 10.6, i * 3.8);
      root.add(beam);
    }
    const cord = createSketchProp(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), { passes: 2, opacity: 0.48, seed: 132 });
    cord.position.set(0.2, 9.3, -0.2);
    root.add(cord);
    const pendant = createSketchProp(new THREE.CylinderGeometry(0.25, 0.95, 0.58, 12), {
      passes: 3, opacity: 0.56, paperFill: 0xf2f0e6, colorFill: 0xf6d87a, seed: 135
    });
    pendant.position.set(0.2, 7.95, -0.2);
    root.add(pendant);

    // Tall Mullioned Window + Potted Fern + Archival Crates
    const winFrame = createSketchProp(new THREE.BoxGeometry(0.35, 5.4, 3.8), {
      passes: 3, opacity: 0.56, paperFill: 0xf4f4f0, colorFill: 0xcde5f5, seed: 140
    });
    winFrame.position.set(-9.9, 5.4, -1.5);
    root.add(winFrame);
    const winGrid = createSketchProp(new THREE.PlaneGeometry(3.4, 5.0, 2, 3), {
      thresholdAngle: 1, passes: 2, opacity: 0.42, occlude: false, seed: 144
    });
    winGrid.rotation.y = Math.PI / 2;
    winGrid.position.set(-9.7, 5.4, -1.5);
    root.add(winGrid);

    const pot = createSketchProp(new THREE.CylinderGeometry(0.55, 0.38, 0.95, 9), {
      passes: 3, opacity: 0.54, paperFill: 0xebe9e1, colorFill: 0xc87a58, seed: 148
    });
    pot.position.set(-7.6, 0.48, -4.8);
    root.add(pot);
    [[-0.35, 0.25], [0.0, 0.0], [0.35, -0.2], [-0.15, -0.35]].forEach((off, i) => {
      const leaf = createSketchProp(new THREE.ConeGeometry(0.42, 1.85, 5), {
        passes: 2, opacity: 0.48, paperFill: 0xeeede6, colorFill: 0x6ea872, seed: 152 + i * 3
      });
      leaf.position.set(-7.6 + off[0], 1.65, -4.8 + off[1]);
      leaf.rotation.z = -off[0] * 0.9; leaf.rotation.x = off[1] * 0.8;
      root.add(leaf);
    });

    const crate1 = createSketchProp(new THREE.BoxGeometry(1.6, 1.2, 1.4), { passes: 3, opacity: 0.52, colorFill: 0xd4b68c, seed: 157 });
    crate1.position.set(-5.8, 0.6, -5.6);
    root.add(crate1);
    const crate2 = createSketchProp(new THREE.BoxGeometry(1.2, 0.95, 1.1), { passes: 3, opacity: 0.52, colorFill: 0xe3c9a4, seed: 159 });
    crate2.position.set(-5.7, 1.68, -5.5); crate2.rotation.y = 0.22;
    root.add(crate2);

    // Stocked Bookshelf
    const shelfGroup = new THREE.Group();
    const shelfBody = createSketchProp(new THREE.BoxGeometry(1.1, 7.2, 4.4), {
      passes: 3, opacity: 0.54, paperFill: 0xebe9e1, colorFill: 0xc9a382, seed: 160
    });
    shelfBody.position.set(0, 3.6, 0);
    shelfGroup.add(shelfBody);
    const bookColors = [0xe08d72, 0x7db3cf, 0xf2d179, 0x8db57a, 0xc98ca2];
    for (let s = 1; s <= 4; s++) {
      for (let b = 0; b < 5; b++) {
        const bh = 0.72 + (b % 3) * 0.16;
        const book = createSketchProp(new THREE.BoxGeometry(0.75, bh, 0.28), {
          passes: 2, opacity: 0.52, paperFill: 0xf4f4f0, colorFill: bookColors[(s + b) % bookColors.length], seed: 180 + s * 11 + b
        });
        book.position.set(-0.28, s * 1.45 + bh * 0.5, -1.5 + b * 0.72);
        if (b === 4) book.rotation.x = 0.18;
        shelfGroup.add(book);
      }
    }
    shelfGroup.position.set(8.2, 0, -2.2);
    root.add(shelfGroup);

    // Evidence Corkboard
    const board = createSketchProp(new THREE.BoxGeometry(4.8, 2.8, 0.14), {
      passes: 3, opacity: 0.54, paperFill: 0xf4f4f0, colorFill: 0xdfc198, seed: 200
    });
    board.position.set(2.4, 6.2, -6.95);
    root.add(board);
    [[1.0, 6.6], [2.4, 6.9], [3.7, 6.2], [1.7, 5.5], [3.3, 5.4]].forEach((np, i) => {
      const note = createSketchProp(new THREE.BoxGeometry(0.78, 0.58, 0.04), {
        passes: 2, opacity: 0.50, paperFill: 0xf7f6f2, colorFill: i % 2 === 0 ? 0xf9e99f : 0xf4f1de, seed: 210 + i
      });
      note.position.set(np[0], np[1], -6.82); note.rotation.z = (i % 2 === 0 ? 0.08 : -0.07);
      root.add(note);
    });
    root.add(createSketchSegments([
      1.0, 6.6, -6.78, 2.4, 6.9, -6.78,
      2.4, 6.9, -6.78, 3.7, 6.2, -6.78,
      1.7, 5.5, -6.78, 2.4, 6.9, -6.78,
      1.7, 5.5, -6.78, 3.3, 5.4, -6.78
    ], { passes: 2, opacity: 0.52, jitterAmount: 0.022, seed: 225 }));

    // Worktable + Antique Sewing Machine + Lamp
    const tableGroup = new THREE.Group();
    const tableTop = createSketchProp(new THREE.BoxGeometry(7.2, 0.34, 4.0), {
      passes: 4, opacity: 0.68, paperFill: 0xf4f4f0, colorFill: 0xd4ad87, seed: 301
    });
    tableTop.position.y = 3.1;
    tableGroup.add(tableTop);

    [[-3.25, 1.5, -1.7], [3.25, 1.5, -1.7], [-3.25, 1.5, 1.7], [3.25, 1.5, 1.7]].forEach((pos, idx) => {
      const leg = createSketchProp(new THREE.BoxGeometry(0.24, 3.0, 0.24), {
        passes: 3, opacity: 0.62, paperFill: 0xf0efe8, colorFill: 0xb98d66, seed: 310 + idx * 9
      });
      leg.position.set(pos[0], pos[1], pos[2]);
      tableGroup.add(leg);
    });

    const smBase = createSketchProp(new THREE.BoxGeometry(2.0, 0.26, 1.0), { passes: 4, opacity: 0.68, paperFill: 0xebeae3, colorFill: 0x7b829c, seed: 330 });
    smBase.position.set(2.0, 3.40, -0.35);
    tableGroup.add(smBase);
    const smPillar = createSketchProp(new THREE.BoxGeometry(0.42, 1.45, 0.78), { passes: 4, opacity: 0.68, paperFill: 0xebeae3, colorFill: 0x676e87, seed: 335 });
    smPillar.position.set(2.75, 4.22, -0.35);
    tableGroup.add(smPillar);
    const smArm = createSketchProp(new THREE.BoxGeometry(1.58, 0.38, 0.64), { passes: 4, opacity: 0.68, paperFill: 0xebeae3, colorFill: 0x676e87, seed: 340 });
    smArm.position.set(2.08, 4.78, -0.35);
    tableGroup.add(smArm);
    const smWheel = createSketchProp(new THREE.CylinderGeometry(0.40, 0.40, 0.14, 14), { passes: 3, opacity: 0.66, paperFill: 0xf4f4f0, colorFill: 0xe8c48d, seed: 345 });
    smWheel.rotation.z = Math.PI / 2; smWheel.position.set(3.08, 4.48, -0.35);
    tableGroup.add(smWheel);

    const lampBase = createSketchProp(new THREE.CylinderGeometry(0.40, 0.48, 0.14, 12), { passes: 3, opacity: 0.62, colorFill: 0x9ca48f, seed: 355 });
    lampBase.position.set(-2.75, 3.34, -1.2);
    tableGroup.add(lampBase);
    const lampStem = createSketchProp(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), { passes: 3, opacity: 0.62, colorFill: 0x9ca48f, seed: 360 });
    lampStem.position.set(-2.75, 4.18, -1.2); lampStem.rotation.z = -0.18;
    tableGroup.add(lampStem);
    const lampShade = createSketchProp(new THREE.CylinderGeometry(0.18, 0.50, 0.52, 12), { passes: 3, opacity: 0.64, paperFill: 0xefeee7, colorFill: 0xf7da86, seed: 365 });
    lampShade.position.set(-2.36, 5.00, -1.1); lampShade.rotation.z = -0.58;
    tableGroup.add(lampShade);

    // Animated Hero Framed Painting (scaled to match character's 2-hand grip span!)
    const paintingGroup = new THREE.Group();
    paintingGroup.add(createSketchProp(new THREE.BoxGeometry(1.72, 2.18, 0.11), {
      passes: 4, opacity: 0.78, jitterAmount: 0.032, paperFill: 0xf4f4f0, colorFill: 0xe6be67, seed: 401
    }));
    let paintingColorMat = null;
    if (paintingTexture) {
      const artMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 1.92),
        new THREE.MeshBasicMaterial({ map: paintingTexture, transparent: false })
      );
      artMesh.position.z = 0.062;
      paintingGroup.add(artMesh);
    }
    if (paintingColorTexture) {
      paintingColorMat = new THREE.MeshBasicMaterial({ map: paintingColorTexture, transparent: true, opacity: 0 });
      const colorArtMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.92), paintingColorMat);
      colorArtMesh.position.z = 0.068;
      paintingGroup.add(colorArtMesh);
    }
    // Vintage WWII Newspaper Wrap over painting while under sewing machine (ref_03.jpg!)
    const newsCanvas = document.createElement('canvas');
    newsCanvas.width = 256; newsCanvas.height = 320;
    const nctx = newsCanvas.getContext('2d');
    nctx.fillStyle = '#e8dcc0'; nctx.fillRect(0, 0, 256, 320);
    nctx.fillStyle = '#2b241d'; nctx.font = 'bold 28px Georgia, serif'; nctx.fillText('BRITAIN', 22, 46);
    nctx.font = 'bold 14px Georgia, serif'; nctx.fillText('AIR RAIDS CONTINUE', 22, 72);
    nctx.fillText('ON LONDON', 22, 92);
    nctx.strokeStyle = 'rgba(43,36,29,0.5)'; nctx.lineWidth = 2;
    for (let ny = 112; ny < 300; ny += 14) {
      nctx.beginPath(); nctx.moveTo(20, ny); nctx.lineTo(234, ny); nctx.stroke();
    }
    const newsTex = new THREE.CanvasTexture(newsCanvas);
    const newspaperMat = new THREE.MeshBasicMaterial({ map: newsTex, side: THREE.DoubleSide });
    const newspaperWrap = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 2.22), newspaperMat);
    newspaperWrap.position.set(1.45, 1.02, 1.85);
    newspaperWrap.rotation.set(-Math.PI / 2, 0, 0.08);
    root.add(newspaperWrap);

    paintingGroup.position.set(1.45, 0.92, 1.85);
    paintingGroup.rotation.set(-Math.PI / 2, 0, 0.08);
    root.add(paintingGroup);

    root.add(tableGroup);

    // Framed Purple Wooden Doorway on Right Wall (swings WIDE OUTWARD so Nephew NEVER phases through!)
    const doorFrameGroup = new THREE.Group();
    doorFrameGroup.position.set(5.4, 0, 2.2);
    // Bright sunlit hallway opening behind doorframe
    const hallGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 6.2),
      new THREE.MeshBasicMaterial({ color: 0xfaf7eb, side: THREE.DoubleSide })
    );
    hallGlow.rotation.y = -Math.PI / 2;
    hallGlow.position.set(0.28, 3.1, -1.4);
    doorFrameGroup.add(hallGlow);
    // Doorframe posts & lintel
    const postF = createSketchProp(new THREE.BoxGeometry(0.26, 6.4, 0.24), { passes: 3, opacity: 0.68, colorFill: 0x5c3658, seed: 436 });
    postF.position.set(0, 3.2, 0.06); doorFrameGroup.add(postF);
    const postB = createSketchProp(new THREE.BoxGeometry(0.26, 6.4, 0.24), { passes: 3, opacity: 0.68, colorFill: 0x5c3658, seed: 437 });
    postB.position.set(0, 3.2, -2.86); doorFrameGroup.add(postB);
    const lintel = createSketchProp(new THREE.BoxGeometry(0.28, 0.28, 3.16), { passes: 3, opacity: 0.68, colorFill: 0x5c3658, seed: 438 });
    lintel.position.set(0, 6.35, -1.4); doorFrameGroup.add(lintel);
    root.add(doorFrameGroup);

    // Hinged Purple Door Leaf (hinged at z = -2.8 so rotating +1.55 swings OUTWARD into +X hallway, away from character!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(5.4, 0, -0.6);
    const doorPanel = createSketchProp(new THREE.BoxGeometry(0.16, 6.2, 2.76), {
      passes: 4, opacity: 0.68, paperFill: 0xebe9e1, colorFill: 0x7c4a78, seed: 440
    });
    doorPanel.position.set(0, 3.1, 1.38);
    doorPivot.add(doorPanel);
    const doorKnob = createSketchProp(new THREE.SphereGeometry(0.14, 8, 8), {
      passes: 2, opacity: 0.64, colorFill: 0xe6be67, seed: 444
    });
    doorKnob.position.set(-0.16, 3.0, 2.38);
    doorPivot.add(doorKnob);
    root.add(doorPivot);

    const atelierWatchGroup = create3DPocketWatchProp(1450);
    atelierWatchGroup.position.set(-1.1, 3.28, 0.25);
    atelierWatchGroup.scale.setScalar(0.82);
    atelierWatchGroup.visible = false;
    root.add(atelierWatchGroup);

    return {
      root,
      type: 'INTERIOR',
      label: 'Interior · Sewing Machine Room',
      doorPivot,
      newspaperWrap,
      paintingGroup,
      paintingColorMat,
      atelierWatchGroup,
      focusPoint: paintingGroup.position.clone(),
      characterPlacement: { x: -4.0, y: 0, z: 3.1, forward: new THREE.Vector3(0.65, 0, -0.75) }
    };
  }

  // =========================================================================
  // SCENE 2: DENSELY ILLUSTRATED LONDON VICTORIAN STREET (BRICKWORK, COBBLESTONES, CAB, BIG BEN!)
  // =========================================================================
  function buildStreetExterior(paintingColorTexture) {
    const root = new THREE.Group();
    root.userData.sceneType = 'EXTERIOR';

    // Hand-drawn Cobblestone Road!
    const road = createSketchProp(new THREE.PlaneGeometry(46, 64, 10, 14), {
      thresholdAngle: 1, passes: 1, jitterAmount: 0.02, opacity: 0.22,
      paperFill: 0xf0efe8, colorFill: 0xc2c8d1, map: getCobblestoneTexture(), doubleSide: true, seed: 501
    });
    road.rotation.x = -Math.PI / 2;
    root.add(road);

    const leftWalk = createSketchProp(new THREE.BoxGeometry(6.5, 0.28, 52), {
      passes: 3, opacity: 0.58, paperFill: 0xf4f4f0, colorFill: 0xe3dac9, map: getCobblestoneTexture(), seed: 510
    });
    leftWalk.position.set(-7.5, 0.14, -4);
    root.add(leftWalk);

    const rightWalk = createSketchProp(new THREE.BoxGeometry(6.5, 0.28, 52), {
      passes: 3, opacity: 0.58, paperFill: 0xf4f4f0, colorFill: 0xe3dac9, map: getCobblestoneTexture(), seed: 515
    });
    rightWalk.position.set(7.5, 0.14, -4);
    root.add(rightWalk);

    for (let z = -26; z <= 14; z += 4.0) {
      const dash = createSketchProp(new THREE.BoxGeometry(0.28, 0.04, 2.0), {
        passes: 2, opacity: 0.42, colorFill: 0xf5d67c, seed: 520 + z
      });
      dash.position.set(0, 0.02, z);
      root.add(dash);
    }

    // Densely Illustrated Victorian Brick Buildings with Arched Windows, Awnings & Chimneys!
    const brickMap = getBrickFacadeTexture();
    [
      { x: -13.5, z: -1,  w: 6.5, h: 16, d: 9.5, fill: 0xefeee7, col: 0xd4a498, awning: 0xc8645a, seed: 540 },
      { x: -13.5, z: -12, w: 7.0, h: 20, d: 10,  fill: 0xeae8e0, col: 0xa7bfd4, awning: 0x5c8ead, seed: 550 },
      { x: 13.5,  z: -1,  w: 6.5, h: 15, d: 9.5, fill: 0xefeee7, col: 0xdfc19f, awning: 0x5d8c68, seed: 560 },
      { x: 13.5,  z: -12, w: 7.2, h: 22, d: 10.5,fill: 0xeae8e0, col: 0x9ab3c7, awning: 0xc99c5b, seed: 570 },
      { x: -5.2,  z: -28, w: 7.5, h: 17, d: 6.0, fill: 0xf1f0e9, col: 0xb4c6d9, seed: 580 },
      { x: 5.5,   z: -29, w: 8.0, h: 21, d: 6.5, fill: 0xeeede6, col: 0xc2b6c7, seed: 590 }
    ].forEach((b) => {
      const bldg = createSketchProp(new THREE.BoxGeometry(b.w, b.h, b.d), {
        passes: 3, jitterAmount: 0.045, opacity: 0.58, paperFill: b.fill, colorFill: b.col, map: brickMap, seed: b.seed
      });
      bldg.position.set(b.x, b.h * 0.5, b.z);
      root.add(bldg);

      const cornice = createSketchProp(new THREE.BoxGeometry(b.w + 0.55, 0.55, b.d + 0.55), {
        passes: 2, opacity: 0.50, paperFill: 0xf4f4f0, colorFill: 0xe8e0d0, seed: b.seed + 1
      });
      cornice.position.set(b.x, b.h + 0.25, b.z);
      root.add(cornice);

      // Victorian Rooftop Chimney Stack
      const chim = createSketchProp(new THREE.BoxGeometry(1.1, 2.2, 1.1), {
        passes: 2, opacity: 0.48, paperFill: 0xeae8e0, colorFill: 0xb8867a, seed: b.seed + 2
      });
      chim.position.set(b.x + (b.x < 0 ? 1.5 : -1.5), b.h + 1.4, b.z - 1.5);
      root.add(chim);

      if (b.awning) {
        const aw = createSketchProp(new THREE.BoxGeometry(2.1, 0.16, b.d * 0.78), {
          passes: 3, opacity: 0.62, paperFill: 0xebe9e1, colorFill: b.awning, seed: b.seed + 7
        });
        aw.position.set(b.x + (b.x < 0 ? b.w * 0.5 + 0.85 : -b.w * 0.5 - 0.85), 3.6, b.z);
        aw.rotation.z = b.x < 0 ? -0.34 : 0.34;
        root.add(aw);
      }
    });

    // Vintage Parked London Cab Silhouette on Right Lane!
    const cab = new THREE.Group();
    const cabBody = createSketchProp(new THREE.BoxGeometry(2.1, 1.1, 4.4), { passes: 3, opacity: 0.64, colorFill: 0x525866, seed: 595 });
    cabBody.position.y = 0.95; cab.add(cabBody);
    const cabTop = createSketchProp(new THREE.BoxGeometry(1.9, 0.95, 2.4), { passes: 3, opacity: 0.64, colorFill: 0x6c7587, seed: 597 });
    cabTop.position.set(0, 1.92, -0.2); cab.add(cabTop);
    [[-1.05, 0.45, 1.3], [1.05, 0.45, 1.3], [-1.05, 0.45, -1.3], [1.05, 0.45, -1.3]].forEach((wp, i) => {
      const wh = createSketchProp(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 10), { passes: 2, opacity: 0.62, colorFill: 0x3b3e47, seed: 599 + i });
      wh.rotation.z = Math.PI / 2; wh.position.set(wp[0], wp[1], wp[2]); cab.add(wh);
    });
    cab.position.set(2.4, 0, -8.5);
    root.add(cab);

    // Iconic Big Ben Clock Tower Skyline
    const towerGroup = new THREE.Group();
    const shaft = createSketchProp(new THREE.BoxGeometry(3.8, 22, 3.8), {
      passes: 3, opacity: 0.46, paperFill: 0xefeee7, colorFill: 0xd9c29c, map: brickMap, seed: 601
    });
    shaft.position.y = 11; towerGroup.add(shaft);
    const clockBox = createSketchProp(new THREE.BoxGeometry(4.4, 4.4, 4.4), {
      passes: 3, opacity: 0.52, paperFill: 0xf4f4f0, colorFill: 0xf5e3b3, seed: 604
    });
    clockBox.position.y = 24; towerGroup.add(clockBox);
    const spire = createSketchProp(new THREE.ConeGeometry(3.0, 8.0, 4), {
      passes: 3, opacity: 0.48, paperFill: 0xe6e4dc, colorFill: 0x7b8c9e, seed: 608
    });
    spire.rotation.y = Math.PI / 4; spire.position.y = 30.2; towerGroup.add(spire);
    towerGroup.position.set(0.4, 0, -36);
    root.add(towerGroup);

    // Classic Red London Phone Booth
    const booth = new THREE.Group();
    booth.add(createSketchProp(new THREE.BoxGeometry(1.45, 3.8, 1.45), {
      passes: 4, opacity: 0.66, paperFill: 0xebe9e1, colorFill: 0xd65a5a, seed: 612
    }));
    const dome = createSketchProp(new THREE.CylinderGeometry(0.65, 0.78, 0.45, 8), {
      passes: 3, opacity: 0.62, paperFill: 0xebe9e1, colorFill: 0xc24949, seed: 615
    });
    dome.position.y = 2.1; booth.add(dome);
    booth.position.set(5.4, 2.18, 1.6);
    root.add(booth);

    // Vintage Streetlamp + Hanging Signboard
    const lampGroup = new THREE.Group();
    lampGroup.add(createSketchProp(new THREE.CylinderGeometry(0.18, 0.34, 1.1, 8), { passes: 3, opacity: 0.66, colorFill: 0x7b829c, seed: 620 }));
    const pole = createSketchProp(new THREE.CylinderGeometry(0.08, 0.12, 7.6, 8), { passes: 3, opacity: 0.66, colorFill: 0x7b829c, seed: 624 });
    pole.position.y = 4.2; lampGroup.add(pole);
    const arm = createSketchProp(new THREE.BoxGeometry(1.8, 0.12, 0.12), { passes: 3, opacity: 0.64, colorFill: 0x7b829c, seed: 628 });
    arm.position.set(0.85, 7.9, 0); lampGroup.add(arm);
    const lantern = createSketchProp(new THREE.CylinderGeometry(0.32, 0.18, 0.65, 6), { passes: 4, opacity: 0.70, colorFill: 0xffe082, seed: 632 });
    lantern.position.set(1.65, 7.55, 0); lampGroup.add(lantern);
    const signBoard = createSketchProp(new THREE.BoxGeometry(1.75, 0.48, 0.08), { passes: 3, opacity: 0.64, paperFill: 0xf4f4f0, colorFill: 0xe6c896, seed: 635 });
    signBoard.position.set(0.95, 5.8, 0); lampGroup.add(signBoard);
    lampGroup.position.set(-4.8, 0.28, -1.2);
    root.add(lampGroup);

    // Overhead Telegraph Wires
    root.add(createSketchSegments([
      -10.2, 11.5, -3,  0, 10.4, -3,   0, 10.4, -3,  10.2, 11.5, -3,
      -10.2, 10.8, -11, 0,  9.7, -11,  0,  9.7, -11, 10.2, 10.8, -11
    ], { passes: 1, opacity: 0.36, jitterAmount: 0.04, seed: 640 }));

    // Park Bench & Hydrant
    const benchSeat = createSketchProp(new THREE.BoxGeometry(1.1, 0.14, 3.2), { passes: 3, opacity: 0.62, colorFill: 0xc9a382, seed: 645 });
    benchSeat.position.set(5.4, 1.15, -3.4); root.add(benchSeat);
    const benchBack = createSketchProp(new THREE.BoxGeometry(0.14, 1.0, 3.2), { passes: 3, opacity: 0.62, colorFill: 0xc9a382, seed: 648 });
    benchBack.position.set(5.9, 1.72, -3.4); root.add(benchBack);
    const hydrant = createSketchProp(new THREE.CylinderGeometry(0.24, 0.28, 1.1, 8), { passes: 3, opacity: 0.64, colorFill: 0xe08080, seed: 652 });
    hydrant.position.set(-4.7, 0.84, 3.2); root.add(hydrant);

    // Street Vendor Art Easel & Chalkboard Sign (WWII London Flashback — properly scaled for 1.85x root!)
    const easel = createSketchProp(new THREE.BoxGeometry(1.15, 1.5, 0.10), {
      passes: 3, opacity: 0.64, paperFill: 0xf4f4f0, colorFill: 0xc9a382, seed: 656
    });
    easel.position.set(-5.4, 1.35, -3.9);
    easel.rotation.y = 0.38;
    root.add(easel);
    const chalk = createSketchProp(new THREE.BoxGeometry(0.85, 1.05, 0.10), {
      passes: 3, opacity: 0.64, paperFill: 0xebe9e1, colorFill: 0x3b424c, seed: 658
    });
    chalk.position.set(-3.5, 0.82, -3.9);
    chalk.rotation.y = -0.28;
    root.add(chalk);

    // Dark London Alleyway Props (Crates + Trash Barrel + Shadow Wall between left buildings)
    const alleyCrate = createSketchProp(new THREE.BoxGeometry(1.1, 0.95, 1.1), { passes: 3, opacity: 0.66, colorFill: 0x8f6b48, seed: 659 });
    alleyCrate.position.set(-7.6, 0.72, -6.2); root.add(alleyCrate);
    const alleyBarrel = createSketchProp(new THREE.CylinderGeometry(0.42, 0.44, 1.15, 10), { passes: 3, opacity: 0.68, colorFill: 0x454a54, seed: 660 });
    alleyBarrel.position.set(-6.6, 0.85, -6.6); root.add(alleyBarrel);

    // Scale entire London street up 1.85x so phone booth, cab, awnings & buildings tower realistically over the 5.85m character!
    root.scale.setScalar(1.85);

    // 3D Flying Brass Bullet + Speed Trail (in world coordinates for bullet-time impact!)
    const flyingBullet = new THREE.Group();
    const bulletTip = createSketchProp(new THREE.ConeGeometry(0.14, 0.46, 8), {
      passes: 3, opacity: 0.85, paperFill: 0xf4e2a0, colorFill: 0xd99b26, seed: 668
    });
    bulletTip.rotation.x = Math.PI / 2;
    flyingBullet.add(bulletTip);
    const bulletCasing = createSketchProp(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 8), {
      passes: 3, opacity: 0.85, paperFill: 0xe6c870, colorFill: 0xc2841e, seed: 669
    });
    bulletCasing.rotation.x = Math.PI / 2;
    bulletCasing.position.z = -0.44;
    flyingBullet.add(bulletCasing);
    const bulletTrail = createSketchSegments([
      0, 0, -0.65, 0, 0, -3.6,
      0.1, 0.08, -0.7, 0.14, 0.12, -2.9,
      -0.1, -0.08, -0.7, -0.14, -0.12, -2.9
    ], { passes: 2, opacity: 0.78, jitterAmount: 0.05, seed: 670 });
    flyingBullet.add(bulletTrail);
    flyingBullet.visible = false;
    // Compensate parent 1.85x scale so bullet is crisp world size
    flyingBullet.scale.setScalar(1 / 1.85);
    root.add(flyingBullet);

    // Uncle's Held Painting in WWII London (sized so his hands grip OUTER EDGES with zero canvas phasing!)
    // Note: street root is scaled 1.85x, so 0.72x0.94 local = 1.33x1.74 world!
    const unclePainting = new THREE.Group();
    unclePainting.add(createSketchProp(new THREE.BoxGeometry(0.72, 0.94, 0.05), {
      passes: 3, opacity: 0.74, paperFill: 0xf4f4f0, colorFill: 0xe6be67, seed: 662
    }));
    if (paintingColorTexture) {
      const uArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.82),
        new THREE.MeshBasicMaterial({ map: paintingColorTexture, transparent: false })
      );
      uArt.position.z = 0.032;
      unclePainting.add(uArt);
    }
    unclePainting.position.set(-3.46, 2.08, -2.14);
    unclePainting.rotation.y = -0.22;
    root.add(unclePainting);

    return {
      root,
      type: 'EXTERIOR',
      label: 'Exterior · WWII London Street',
      unclePainting,
      flyingBullet,
      focusPoint: new THREE.Vector3(-7.7, 4.2, -4.4),
      characterPlacement: { x: -6.4, y: 0.52, z: -4.2, forward: new THREE.Vector3(-0.62, 0, 0.78) }
    };
  }

  // =========================================================================
  // SCENE 3: INTERIOR → EXTERIOR — OBSERVATORY ARCHWAY & TERRACE
  // =========================================================================
  function buildObservatoryHybrid() {
    const root = new THREE.Group();
    root.userData.sceneType = 'INT / EXT';

    const floor = createSketchProp(new THREE.PlaneGeometry(24, 26, 12, 14), {
      thresholdAngle: 1, passes: 1, opacity: 0.22, paperFill: 0xf2f1eb, colorFill: 0xe8dfd0, doubleSide: true, seed: 801
    });
    floor.rotation.x = -Math.PI / 2; root.add(floor);

    [-6.0, -2.8, 2.8, 6.0].forEach((cx, i) => {
      const col = createSketchProp(new THREE.CylinderGeometry(0.38, 0.46, 8.2, 10), {
        passes: 3, opacity: 0.62, paperFill: 0xefeee7, colorFill: 0xede4d3, seed: 810 + i * 7
      });
      col.position.set(cx, 4.1, 0.0); root.add(col);
    });
    const archLintel = createSketchProp(new THREE.BoxGeometry(15.2, 0.9, 1.1), { passes: 3, opacity: 0.60, paperFill: 0xefeee7, colorFill: 0xe5dac7, seed: 840 });
    archLintel.position.set(0, 8.6, 0.0); root.add(archLintel);
    const railTop = createSketchProp(new THREE.BoxGeometry(18.0, 0.22, 0.38), { passes: 3, opacity: 0.62, paperFill: 0xf4f4f0, colorFill: 0xe8decb, seed: 850 });
    railTop.position.set(0, 2.25, -6.5); root.add(railTop);
    for (let bx = -8.2; bx <= 8.2; bx += 1.64) {
      const post = createSketchProp(new THREE.CylinderGeometry(0.10, 0.12, 2.2, 6), { passes: 2, opacity: 0.52, colorFill: 0xe5dac7, seed: 860 + Math.round(bx * 10) });
      post.position.set(bx, 1.1, -6.5); root.add(post);
    }

    const scopeGroup = new THREE.Group();
    const tube = createSketchProp(new THREE.CylinderGeometry(0.24, 0.36, 3.6, 12), { passes: 4, opacity: 0.68, paperFill: 0xebeae2, colorFill: 0xe6c373, seed: 880 });
    tube.rotation.x = Math.PI * 0.38; tube.position.set(0, 4.1, 0); scopeGroup.add(tube);
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2;
      const tleg = createSketchProp(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 5), { passes: 3, opacity: 0.58, colorFill: 0xb98d66, seed: 885 + l });
      tleg.position.set(Math.cos(a) * 0.65, 1.95, Math.sin(a) * 0.65);
      tleg.rotation.z = Math.cos(a) * 0.28; tleg.rotation.x = -Math.sin(a) * 0.28;
      scopeGroup.add(tleg);
    }
    scopeGroup.position.set(2.4, 0, -4.0); scopeGroup.rotation.y = -0.35; root.add(scopeGroup);

    [
      { x: -16, z: -26, r: 9.5, h: 15, col: 0xa6c0d9, seed: 901 },
      { x: -3, z: -30, r: 12.5, h: 20, col: 0x93b2cf, seed: 905 },
      { x: 11, z: -27, r: 10.5, h: 17, col: 0xadc6de, seed: 910 },
      { x: 22, z: -25, r: 9.0, h: 13, col: 0xb8cee3, seed: 915 }
    ].forEach(m => {
      const mtn = createSketchProp(new THREE.ConeGeometry(m.r, m.h, 5), {
        passes: 2, jitterAmount: 0.07, opacity: 0.38, paperFill: 0xf1f0ea, colorFill: m.col, seed: m.seed
      });
      mtn.position.set(m.x, m.h * 0.5 - 2, m.z); root.add(mtn);
    });

    [[-9.5, -10.5, 4.8], [-6.8, -12.0, 5.6], [8.8, -11.0, 5.2], [11.2, -13.5, 6.0]].forEach((p, idx) => {
      const tree = createSketchProp(new THREE.ConeGeometry(1.15, p[2], 6), {
        passes: 2, opacity: 0.44, paperFill: 0xefeee7, colorFill: 0x8fb87c, seed: 925 + idx * 5
      });
      tree.position.set(p[0], p[2] * 0.5 - 0.5, p[1]); root.add(tree);
    });

    return {
      root,
      type: 'INT / EXT',
      label: 'Interior → Exterior · Observatory Terrace',
      focusPoint: new THREE.Vector3(2.4, 4.1, -4.0),
      characterPlacement: { x: -1.1, y: 0, z: -2.4, forward: new THREE.Vector3(0.45, 0, -0.88) }
    };
  }

  // =========================================================================
  // SCENE 1 (VIDEO BEAT 1): AUNT'S BEDROOM (BED, BLANKET, WINDOW & SEWING MACHINE)
  // =========================================================================
  function buildBedroomScene() {
    const root = new THREE.Group();
    root.userData.sceneType = 'INTERIOR';

    const floor = createSketchProp(new THREE.PlaneGeometry(24, 22, 14, 12), {
      thresholdAngle: 1, passes: 1, opacity: 0.22, paperFill: 0xf2f1eb, colorFill: 0xd8e2e8, doubleSide: true, seed: 1001
    });
    floor.rotation.x = -Math.PI / 2; root.add(floor);

    const backWall = createSketchProp(new THREE.BoxGeometry(24, 11.5, 0.3), {
      passes: 2, opacity: 0.34, paperFill: 0xeeede6, colorFill: 0x6ea6d4, map: getStudyWallpaperTexture(), seed: 1005
    });
    backWall.position.set(0, 5.75, -7.2); root.add(backWall);

    // Bed Frame, Mattress, Pillow & Green Blanket (matching video 00:00!)
    const bedFrame = createSketchProp(new THREE.BoxGeometry(4.6, 1.1, 6.8), {
      passes: 4, opacity: 0.64, paperFill: 0xebe9e1, colorFill: 0xc29e7c, seed: 1010
    });
    bedFrame.position.set(-3.2, 0.85, -1.8); root.add(bedFrame);
    const headboard = createSketchProp(new THREE.BoxGeometry(4.8, 3.2, 0.35), {
      passes: 4, opacity: 0.64, paperFill: 0xebe9e1, colorFill: 0xa47148, seed: 1014
    });
    headboard.position.set(-3.2, 2.2, -5.2); root.add(headboard);
    const mattress = createSketchProp(new THREE.BoxGeometry(4.3, 0.75, 6.4), {
      passes: 3, opacity: 0.58, paperFill: 0xf4f4f0, colorFill: 0xe3e8ee, seed: 1018
    });
    mattress.position.set(-3.2, 1.75, -1.8); root.add(mattress);
    const pillow = createSketchProp(new THREE.BoxGeometry(3.6, 0.65, 1.4), {
      passes: 3, opacity: 0.58, paperFill: 0xf4f4f0, colorFill: 0xa7c0de, seed: 1022
    });
    pillow.position.set(-3.2, 2.35, -4.1); root.add(pillow);
    const blanket = createSketchProp(new THREE.BoxGeometry(4.45, 0.45, 4.4), {
      passes: 4, opacity: 0.64, paperFill: 0xe6e8e0, colorFill: 0x56a35e, seed: 1026
    });
    blanket.position.set(-3.2, 2.28, -0.6); root.add(blanket);

    // Tall Window behind Bed
    const win = createSketchProp(new THREE.BoxGeometry(3.2, 3.8, 0.25), {
      passes: 3, opacity: 0.56, paperFill: 0xf4f4f0, colorFill: 0xbce0f5, seed: 1030
    });
    win.position.set(-3.2, 6.8, -6.98); root.add(win);
    const bedBeam = createVolumetricSunbeam(4.6, 10.5); bedBeam.position.set(-1.6, 4.4, -3.4); bedBeam.rotation.set(-0.35, 0.15, -0.45); root.add(bedBeam);

    // Sewing Machine Desk across the room (camera pans here on "to look under her sewing machine"!)
    const desk = createSketchProp(new THREE.BoxGeometry(4.6, 0.32, 2.4), {
      passes: 4, opacity: 0.66, paperFill: 0xf4f4f0, colorFill: 0xb98d66, seed: 1040
    });
    desk.position.set(4.5, 3.0, -3.5); root.add(desk);
    [[2.5, 1.5, -4.5], [6.5, 1.5, -4.5], [2.5, 1.5, -2.5], [6.5, 1.5, -2.5]].forEach((lp, i) => {
      const l = createSketchProp(new THREE.BoxGeometry(0.22, 3.0, 0.22), { passes: 3, opacity: 0.60, colorFill: 0x454852, seed: 1044 + i });
      l.position.set(lp[0], lp[1], lp[2]); root.add(l);
    });
    const smB = createSketchProp(new THREE.BoxGeometry(1.9, 0.26, 0.9), { passes: 4, opacity: 0.66, colorFill: 0x454a5c, seed: 1050 });
    smB.position.set(4.5, 3.30, -3.5); root.add(smB);
    const smA = createSketchProp(new THREE.BoxGeometry(1.5, 1.25, 0.65), { passes: 4, opacity: 0.66, colorFill: 0x3b4052, seed: 1054 });
    smA.position.set(4.9, 4.05, -3.5); root.add(smA);
    const famFrame = createSketchProp(new THREE.BoxGeometry(2.8, 2.1, 0.12), { passes: 3, opacity: 0.56, colorFill: 0xc29e7c, seed: 1060 });
    famFrame.position.set(4.5, 6.8, -6.95); root.add(famFrame);
    // Hidden newspaper-wrapped painting peeking out UNDER the sewing machine for Hook Cut 3!
    const hiddenParcel = createSketchProp(new THREE.BoxGeometry(1.45, 0.14, 1.85), {
      passes: 3, opacity: 0.64, paperFill: 0xe8dcc0, colorFill: 0xd6c39c, seed: 1066
    });
    hiddenParcel.position.set(4.4, 0.16, -3.35);
    hiddenParcel.rotation.y = 0.18;
    root.add(hiddenParcel);

    return {
      root,
      type: 'INTERIOR',
      label: 'Scene 1 · Aunt\'s Bedroom',
      focusPoint: new THREE.Vector3(4.5, 3.4, -3.5),
      characterPlacement: { x: 0.3, y: 0, z: -1.4, forward: new THREE.Vector3(-0.85, 0, -0.52) }
    };
  }

  // =========================================================================
  // SCENE 5 (VIDEO BEAT 5): ART RESTORATION LAB (CALENDAR 2011->2019, MAGNIFIER & $25M!)
  // =========================================================================
  function buildArtLabScene(paintingColorTexture) {
    const root = new THREE.Group();
    root.userData.sceneType = 'INTERIOR';

    const floor = createSketchProp(new THREE.PlaneGeometry(24, 22, 14, 12), {
      thresholdAngle: 1, passes: 1, opacity: 0.22, paperFill: 0xf2f1eb, colorFill: 0xdce4ea, doubleSide: true, seed: 1101
    });
    floor.rotation.x = -Math.PI / 2; root.add(floor);

    const backWall = createSketchProp(new THREE.BoxGeometry(24, 11.5, 0.3), {
      passes: 2, opacity: 0.34, paperFill: 0xeeede6, colorFill: 0x62a2d6, map: getStudyWallpaperTexture(), seed: 1105
    });
    backWall.position.set(0, 5.75, -7.2); root.add(backWall);

    // Weathered Wooden Restoration Inspection Table
    const tableTop = createSketchProp(new THREE.BoxGeometry(7.6, 0.36, 4.2), {
      passes: 4, opacity: 0.68, paperFill: 0xf4f4f0, colorFill: 0xc89b6e, seed: 1110
    });
    tableTop.position.set(0, 3.1, 0); root.add(tableTop);
    [[-3.4, 1.5, -1.8], [3.4, 1.5, -1.8], [-3.4, 1.5, 1.8], [3.4, 1.5, 1.8]].forEach((lp, i) => {
      const l = createSketchProp(new THREE.BoxGeometry(0.24, 3.0, 0.24), { passes: 3, opacity: 0.60, colorFill: 0x9c734b, seed: 1114 + i });
      l.position.set(lp[0], lp[1], lp[2]); root.add(l);
    });

    // Painting Lying Flat on the Restoration Table!
    const labPainting = new THREE.Group();
    labPainting.add(createSketchProp(new THREE.BoxGeometry(2.2, 2.8, 0.12), {
      passes: 4, opacity: 0.76, paperFill: 0xf4f4f0, colorFill: 0xe6be67, seed: 1120
    }));
    if (paintingColorTexture) {
      const artMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.94, 2.50),
        new THREE.MeshBasicMaterial({ map: paintingColorTexture, transparent: false })
      );
      artMesh.position.z = 0.068;
      labPainting.add(artMesh);
    }
    labPainting.position.set(-0.2, 3.35, 0.2);
    labPainting.rotation.set(-Math.PI / 2, 0, -0.08);
    root.add(labPainting);

    // (No floating 3D magnifying glass — magnifier is physically held in the Art Expert's hand!)

    // Dynamic 3D Desk Flip Calendar (2011 -> 2019!)
    const calCanvas = document.createElement('canvas');
    calCanvas.width = 256; calCanvas.height = 256;
    const calCtx = calCanvas.getContext('2d');
    const calTex = new THREE.CanvasTexture(calCanvas);
    function drawCalendarYear(yr) {
      calCtx.fillStyle = '#f4f4f0'; calCtx.fillRect(0, 0, 256, 256);
      calCtx.fillStyle = '#d64545'; calCtx.fillRect(0, 0, 256, 92);
      calCtx.fillStyle = '#ffffff'; calCtx.font = '800 66px Inter, sans-serif'; calCtx.textAlign = 'center';
      calCtx.fillText(String(yr), 128, 70);
      calCtx.fillStyle = '#2a2a32'; calCtx.font = '600 20px Inter, sans-serif';
      calCtx.fillText('Jan  Feb  Mar  Apr', 128, 136);
      calCtx.fillText('May  Jun  Jul  Aug', 128, 178);
      calCtx.fillText('Sep  Oct  Nov  Dec', 128, 220);
      calCtx.strokeStyle = '#18181f'; calCtx.lineWidth = 8; calCtx.strokeRect(4, 4, 248, 248);
      calTex.needsUpdate = true;
    }
    drawCalendarYear(2011);

    const calGroup = new THREE.Group();
    calGroup.add(createSketchProp(new THREE.BoxGeometry(1.45, 1.6, 0.55), { passes: 3, opacity: 0.66, colorFill: 0xf4f4f0, seed: 1135 }));
    const calFace = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.52), new THREE.MeshBasicMaterial({ map: calTex }));
    calFace.position.z = 0.29; calGroup.add(calFace);
    calGroup.position.set(2.45, 4.10, -0.85);
    calGroup.rotation.y = -0.35;
    root.add(calGroup);

    const labWatchGroup = create3DPocketWatchProp(1550);
    labWatchGroup.position.set(-0.2, 3.28, 0.2);
    labWatchGroup.scale.setScalar(1.18);
    labWatchGroup.visible = false;
    root.add(labWatchGroup);

    // Background Studio Easel
    const bgEasel = createSketchProp(new THREE.BoxGeometry(2.2, 2.8, 0.14), { passes: 3, opacity: 0.54, colorFill: 0xf4f4f0, seed: 1140 });
    bgEasel.position.set(-4.2, 4.6, -5.2); bgEasel.rotation.y = 0.25; root.add(bgEasel);
    const labBeam = createVolumetricSunbeam(5.2, 11.0); labBeam.position.set(0.6, 5.2, -1.6); labBeam.rotation.set(-0.28, 0.1, -0.38); root.add(labBeam);

    return {
      root,
      type: 'INTERIOR',
      label: 'Scene 5 · Art Authentication Lab',
      calGroup,
      labPainting,
      labWatchGroup,
      drawCalendarYear,
      focusPoint: labPainting.position.clone(),
      characterPlacement: { x: -1.6, y: 0, z: -2.4, forward: new THREE.Vector3(0.25, 0, 0.96) }
    };
  }

  // =========================================================================
  // SCENE 4 (VIDEO BEAT 4 — ref_07.jpg): CHILDHOOD FLASHBACK — AUNT HANGING PAINTING ON BLUE WALL
  // =========================================================================
  function buildChildhoodWallScene(paintingColorTexture) {
    const root = new THREE.Group();
    root.userData.sceneType = 'INTERIOR';

    const floor = createSketchProp(new THREE.PlaneGeometry(24, 22, 12, 12), {
      thresholdAngle: 1, passes: 1, opacity: 0.22, paperFill: 0xf2f1eb, colorFill: 0xcfe2ee, doubleSide: true, seed: 1201
    });
    floor.rotation.x = -Math.PI / 2; root.add(floor);

    const blueWall = createSketchProp(new THREE.BoxGeometry(24, 12, 0.3), {
      passes: 2, opacity: 0.30, paperFill: 0xeeede6, colorFill: 0x5ea6dd, seed: 1205
    });
    blueWall.position.set(0, 6.0, -4.5); root.add(blueWall);

    const baseboard = createSketchProp(new THREE.BoxGeometry(24, 0.55, 0.14), {
      passes: 2, opacity: 0.50, paperFill: 0xf4f4f0, colorFill: 0xf4f4f0, seed: 1208
    });
    baseboard.position.set(0, 0.28, -4.32); root.add(baseboard);

    // Painting being hung high on the blue wall by Younger Aunt!
    const wallPainting = new THREE.Group();
    wallPainting.add(createSketchProp(new THREE.BoxGeometry(1.75, 2.25, 0.10), {
      passes: 4, opacity: 0.74, paperFill: 0xf4f4f0, colorFill: 0xe6be67, seed: 1212
    }));
    if (paintingColorTexture) {
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(1.56, 2.02),
        new THREE.MeshBasicMaterial({ map: paintingColorTexture, transparent: false })
      );
      art.position.z = 0.06;
      wallPainting.add(art);
    }
    wallPainting.position.set(1.1, 6.0, -4.25);
    root.add(wallPainting);

    // Potted houseplant on left edge (ref_07.jpg!)
    const pot = createSketchProp(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 8), { passes: 3, opacity: 0.60, colorFill: 0xb57c58, seed: 1218 });
    pot.position.set(-4.6, 0.45, -3.2); root.add(pot);
    const leaves = createSketchProp(new THREE.ConeGeometry(1.1, 2.2, 6), { passes: 2, opacity: 0.52, colorFill: 0x4c8a57, seed: 1220 });
    leaves.position.set(-4.6, 1.9, -3.2); root.add(leaves);

    return {
      root,
      type: 'INTERIOR',
      label: 'Scene 4 · Childhood Memory',
      wallPainting,
      focusPoint: wallPainting.position.clone(),
      characterPlacement: { x: -1.8, y: 0, z: -1.0, forward: new THREE.Vector3(0.75, 0, -0.65) }
    };
  }

  // =========================================================================
  // MINECRAFT-SHADER SKYBOX DOME + VOLUMETRIC GOLDEN GOD-RAYS!
  // =========================================================================
  function createShaderSkybox() {
    const cColor = document.createElement('canvas'); cColor.width = 1024; cColor.height = 512;
    const ctx = cColor.getContext('2d');
    const rng = createRNG(9091);

    // Rich golden-hour Minecraft-shader sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skyGrad.addColorStop(0.00, '#2a5a9e');
    skyGrad.addColorStop(0.32, '#5c9ad8');
    skyGrad.addColorStop(0.56, '#b7daf5');
    skyGrad.addColorStop(0.72, '#fde2b8');
    skyGrad.addColorStop(0.84, '#f6c58f');
    skyGrad.addColorStop(1.00, '#d8cfc4');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Radiant Sun Disc + Volumetric Atmospheric Halo
    const sx = 720, sy = 250;
    const halo = ctx.createRadialGradient(sx, sy, 12, sx, sy, 165);
    halo.addColorStop(0.0, 'rgba(255, 252, 232, 0.98)');
    halo.addColorStop(0.18, 'rgba(255, 238, 185, 0.72)');
    halo.addColorStop(0.55, 'rgba(255, 212, 145, 0.22)');
    halo.addColorStop(1.0, 'rgba(255, 212, 145, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sx, sy, 165, 0, Math.PI * 2); ctx.fill();

    // Soft Hand-Sketched Shader Clouds drifting across the sky dome
    for (let i = 0; i < 26; i++) {
      const cx = rng() * 1024, cy = 85 + rng() * 185;
      const w = 55 + rng() * 95, h = 14 + rng() * 22;
      ctx.fillStyle = 'rgba(255, 250, 240, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - w * 0.4, cy + 4, w * 0.55, h * 0.75, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + w * 0.42, cy + 5, w * 0.52, h * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle warm underside shading + graphite sketch rim
      ctx.strokeStyle = 'rgba(65, 78, 102, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    const skyTex = new THREE.CanvasTexture(cColor);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      depthWrite: false,
      color: new THREE.Color(0xf4f4f0)
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 24), skyMat);
    dome.userData.isSkybox = true;
    return dome;
  }

  function createVolumetricSunbeam(width, length) {
    if (!texCache.sunbeam) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, 'rgba(255, 244, 205, 0.36)');
      g.addColorStop(0.55, 'rgba(255, 232, 175, 0.14)');
      g.addColorStop(1.0, 'rgba(255, 232, 175, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 256);
      // Soft horizontal edge fade
      const hMask = ctx.createLinearGradient(0, 0, 128, 0);
      hMask.addColorStop(0.0, 'rgba(0,0,0,1)');
      hMask.addColorStop(0.22, 'rgba(0,0,0,0)');
      hMask.addColorStop(0.78, 'rgba(0,0,0,0)');
      hMask.addColorStop(1.0, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = hMask;
      ctx.fillRect(0, 0, 128, 256);
      texCache.sunbeam = new THREE.CanvasTexture(c);
    }
    const mat = new THREE.MeshBasicMaterial({
      map: texCache.sunbeam,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, length), mat);
  }

  // =========================================================================
  // ONE-SHOT PRESET SET BUILDER FOR STORYBOARD JSON (Zelva & Zack D. Scenes!)
  // =========================================================================
  function buildPresetSet(presetId) {
    const root = new THREE.Group();
    root.userData.sceneType = (presetId === 'beach' || presetId === 'underwater') ? 'EXTERIOR' : 'INTERIOR';

    if (presetId === 'hallway') {
      const floor = createSketchProp(new THREE.PlaneGeometry(14, 48, 8, 20), { thresholdAngle: 1, passes: 1, opacity: 0.24, paperFill: 0xebeae4, colorFill: 0x3b4d63, doubleSide: true, seed: 2101 });
      floor.rotation.x = -Math.PI / 2; root.add(floor);
      [-5.2, 5.2].forEach((wx, side) => {
        const wall = createSketchProp(new THREE.BoxGeometry(0.4, 9.5, 48), { passes: 2, opacity: 0.36, paperFill: 0xeeede6, colorFill: 0x3e628c, seed: 2110 + side });
        wall.position.set(wx, 4.75, -10); root.add(wall);
        for (let z = 6; z >= -26; z -= 3.2) {
          const locker = createSketchProp(new THREE.BoxGeometry(1.1, 5.4, 2.8), { passes: 3, opacity: 0.58, colorFill: 0x2e5888, seed: 2120 + Math.abs(Math.round(z)) + side * 50 });
          locker.position.set(wx + (side === 0 ? 0.75 : -0.75), 2.7, z); root.add(locker);
        }
      });
      const ceil = createSketchProp(new THREE.PlaneGeometry(14, 48, 4, 10), { thresholdAngle: 1, passes: 1, opacity: 0.22, colorFill: 0x2c3c52, doubleSide: true, seed: 2190 });
      ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 9.5, -10); root.add(ceil);
      const beam = createVolumetricSunbeam(4.5, 11); beam.position.set(0, 5.2, -14); beam.rotation.set(-0.25, 0, -0.35); root.add(beam);
    } else if (presetId === 'classroom') {
      const floor = createSketchProp(new THREE.PlaneGeometry(24, 22, 12, 12), { thresholdAngle: 1, passes: 1, opacity: 0.22, colorFill: 0xc2b8a8, doubleSide: true, seed: 2201 });
      floor.rotation.x = -Math.PI / 2; root.add(floor);
      const backWall = createSketchProp(new THREE.BoxGeometry(24, 11, 0.3), { passes: 2, opacity: 0.36, colorFill: 0x5c7394, seed: 2205 });
      backWall.position.set(0, 5.5, -8.5); root.add(backWall);
      const board = createSketchProp(new THREE.BoxGeometry(11.5, 3.8, 0.18), { passes: 4, opacity: 0.66, colorFill: 0x2c5e42, seed: 2210 });
      board.position.set(0, 5.2, -8.25); root.add(board);
      const clock = createSketchProp(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 14), { passes: 3, opacity: 0.64, colorFill: 0xf4f4f0, seed: 2215 });
      clock.rotation.x = Math.PI / 2; clock.position.set(0, 8.2, -8.2); root.add(clock);
      [[-4.2, -2.5], [0, -2.5], [4.2, -2.5], [-4.2, 2.2], [4.2, 2.2]].forEach((d, i) => {
        const desk = createSketchProp(new THREE.BoxGeometry(2.4, 0.18, 1.5), { passes: 3, opacity: 0.60, colorFill: 0xc89a66, seed: 2220 + i });
        desk.position.set(d[0], 2.4, d[1]); root.add(desk);
      });
      const beam = createVolumetricSunbeam(5.5, 12); beam.position.set(-2.5, 5.0, -2.0); beam.rotation.set(-0.3, 0.15, -0.42); root.add(beam);
    } else if (presetId === 'beach') {
      const sand = createSketchProp(new THREE.PlaneGeometry(60, 44, 16, 12), { thresholdAngle: 1, passes: 1, opacity: 0.24, colorFill: 0xdcc49c, doubleSide: true, seed: 2301 });
      sand.rotation.x = -Math.PI / 2; root.add(sand);
      const sea = createSketchProp(new THREE.PlaneGeometry(80, 40, 14, 10), { thresholdAngle: 1, passes: 1, opacity: 0.26, colorFill: 0x2d688f, doubleSide: true, seed: 2305 });
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.08, -28); root.add(sea);
      [[-10, 2.6, -14], [12, 3.2, -16], [18, 4.5, -20]].forEach((r, i) => {
        const rock = createSketchProp(new THREE.DodecahedronGeometry(r[1], 0), { passes: 3, opacity: 0.58, colorFill: 0x625a58, seed: 2310 + i });
        rock.position.set(r[0], r[1] * 0.65, r[2]); root.add(rock);
      });
    } else if (presetId === 'underwater') {
      const seabed = createSketchProp(new THREE.PlaneGeometry(50, 50, 12, 12), { thresholdAngle: 1, passes: 1, opacity: 0.24, colorFill: 0x1e4d5e, doubleSide: true, seed: 2401 });
      seabed.rotation.x = -Math.PI / 2; root.add(seabed);
      [[-7, 1.8, -6], [8, 2.2, -8], [0, 1.4, -10]].forEach((r, i) => {
        const rock = createSketchProp(new THREE.DodecahedronGeometry(r[1], 0), { passes: 3, opacity: 0.54, colorFill: 0x1b3c4a, seed: 2410 + i });
        rock.position.set(r[0], r[1] * 0.5, r[2]); root.add(rock);
      });
    } else {
      // auditorium / stage
      const floor = createSketchProp(new THREE.PlaneGeometry(28, 24, 12, 12), { thresholdAngle: 1, passes: 1, opacity: 0.22, colorFill: 0xb68d68, doubleSide: true, seed: 2501 });
      floor.rotation.x = -Math.PI / 2; root.add(floor);
      const curtain = createSketchProp(new THREE.BoxGeometry(28, 12, 0.4), { passes: 2, opacity: 0.34, colorFill: 0x263859, seed: 2505 });
      curtain.position.set(0, 6.0, -7.5); root.add(curtain);
      const podium = createSketchProp(new THREE.BoxGeometry(2.2, 3.6, 1.6), { passes: 4, opacity: 0.68, colorFill: 0xc28e5c, seed: 2510 });
      podium.position.set(0, 1.8, -1.6); root.add(podium);
      const spot = createVolumetricSunbeam(5.0, 13); spot.position.set(0, 6.2, -2.5); spot.rotation.set(0.1, 0, 0); root.add(spot);
    }

    return {
      root,
      type: root.userData.sceneType,
      label: `Preset · ${presetId.toUpperCase()}`,
      focusPoint: new THREE.Vector3(0, 3.5, 0),
      characterPlacement: { x: 0, y: 0, z: 0, forward: new THREE.Vector3(0, 0, 1) }
    };
  }

  function buildSceneRegistry(scene, paintingTexture, paintingColorTexture) {
    const scenes = {
      bedroom: buildBedroomScene(),
      atelier: buildAtelierInterior(paintingTexture, paintingColorTexture),
      street: buildStreetExterior(paintingColorTexture),
      childhood_wall: buildChildhoodWallScene(paintingColorTexture),
      art_lab: buildArtLabScene(paintingColorTexture),
      observatory: buildObservatoryHybrid()
    };
    Object.values(scenes).forEach(s => { s.root.visible = false; scene.add(s.root); });
    return scenes;
  }

  // =========================================================================
  // CONTINUITY KIT (v2 storyboards)
  // Anchors, door walls, custom rooms and a prop library, so every short can
  // build its own world and connect sets with real doorways instead of cutting.
  // =========================================================================
  function hexToInt(v, fallback) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string') {
      const n = parseInt(v.replace('#', ''), 16);
      if (!Number.isNaN(n)) return n;
    }
    return fallback;
  }

  function kitSeed(base, i) { return (base * 131 + i * 17 + 7) % 99991; }

  function part(g, geo, x, y, z, color, seed, extra) {
    const o = { passes: 3, opacity: 0.58, seed: seed };
    if (color !== undefined && color !== null) o.colorFill = color;
    if (extra) Object.assign(o, extra);
    const p = createSketchProp(geo, o);
    p.position.set(x, y, z);
    g.add(p);
    return p;
  }
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const C = (rt, rb, h, seg) => new THREE.CylinderGeometry(rt, rb, h, seg || 10);
  const SPH = (r) => new THREE.SphereGeometry(r, 10, 8);
  const CONE = (r, h, seg) => new THREE.ConeGeometry(r, h, seg || 8);
  const DODECA = (r) => new THREE.DodecahedronGeometry(r, 0);
  const WOOD = 0xc89a66, WOOD_D = 0x8a6a48, METAL = 0x8d99ae, DARK = 0x3b3f4a, WHITE = 0xf4f4f0;

  // size = [halfX, halfZ, height] of the footprint; solid=false means walkable.

  function attachLiveScreenSurface(group, w, h, pos, rot, isPhone) {
    const cw = isPhone ? 256 : 512, ch = isPhone ? 448 : 300;
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0d1016';
    ctx.fillRect(0, 0, cw, ch);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.userData.isLiveScreen = true;
    group.add(mesh);
    group.userData.liveScreen = { canvas, ctx, tex, mesh, isPhone: Boolean(isPhone) };
  }

  function paintLiveScreen(ls, cfg, t, beatStart) {
    if (!ls || !ls.ctx || !cfg) return;
    const ctx = ls.ctx, w = ls.canvas.width, h = ls.canvas.height;
    const mode = cfg.mode || 'lockscreen';
    const localT = Math.max(0, t - (beatStart || 0));
    const onAt = cfg.onAt !== undefined ? Number(cfg.onAt) : 0;
    const isOn = localT >= onAt;

    ctx.save();
    const comicFont = '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif';
    const bTick = Math.floor(t * 12);
    const j = (k) => Math.sin(bTick * 12.7 + k * 5.3) * 1.8;

    if (!isOn) {
      // Sketched dusty dark-graphite screen when OFF (makes turn-on unmistakably clear)
      ctx.fillStyle = '#2d3138';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(245, 240, 230, 0.18)';
      ctx.lineWidth = 4;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.moveTo(w * (0.12 + g * 0.14), h * 0.08);
        ctx.lineTo(w * (0.04 + g * 0.10), h * 0.42);
        ctx.stroke();
      }
      ctx.restore();
      ls.tex.needsUpdate = true;
      return;
    }

    // Quick TV/screen power-on animation (0.42s horizontal beam expanding vertically + brief static flash)
    const powerAge = localT - onAt;
    if (onAt > 0 && powerAge >= 0 && powerAge < 0.42) {
      const pu = powerAge / 0.42;
      ctx.fillStyle = '#25282f';
      ctx.fillRect(0, 0, w, h);
      const beamH = Math.max(4, h * (pu * pu));
      const beamW = w * Math.min(1, pu * 2.6);
      ctx.fillStyle = pu < 0.35 ? '#fffdf6' : '#e8e4da';
      ctx.fillRect((w - beamW) * 0.5, (h - beamH) * 0.5, beamW, beamH);
      // Sketched horizontal static snow lines during warm-up
      ctx.strokeStyle = 'rgba(40,42,50,0.35)'; ctx.lineWidth = 1.6;
      for (let si = 0; si < 9; si++) {
        const sy = (h - beamH) * 0.5 + ((si * 37 + bTick * 29) % Math.max(8, beamH));
        ctx.beginPath(); ctx.moveTo((w - beamW) * 0.5 + 8, sy); ctx.lineTo((w + beamW) * 0.5 - 8, sy); ctx.stroke();
      }
      ctx.restore();
      ls.tex.needsUpdate = true;
      return;
    }

    if (mode === 'lockscreen') {
      // Warm hand-sketched paper-and-pastel lockscreen (fits the sketchbook world!)
      ctx.fillStyle = cfg.bgTop || '#ede7da';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = cfg.bgBottom || '#d5e0ec';
      ctx.fillRect(10, 10, w - 20, h * 0.40);
      ctx.strokeStyle = '#14141a'; ctx.lineWidth = 3;
      ctx.strokeRect(10 + j(1), 10 + j(2), w - 20, h * 0.40);
      ctx.fillStyle = '#14141a';
      ctx.font = '900 ' + Math.round(w * 0.22) + 'px ' + comicFont;
      ctx.textAlign = 'center';
      ctx.fillText(cfg.time || '10:00 PM', w * 0.5, h * 0.27);
      ctx.fillStyle = '#3d4654';
      ctx.font = '700 ' + Math.round(w * 0.068) + 'px ' + comicFont;
      ctx.fillText(cfg.date || 'THURSDAY, DEC 3', w * 0.5, h * 0.38);
      if (cfg.banner) {
        const pulse = 0.92 + 0.08 * Math.sin(t * 8);
        ctx.fillStyle = cfg.bannerColor || '#f2c94c';
        ctx.globalAlpha = pulse;
        ctx.beginPath(); ctx.roundRect(14 + j(3), h * 0.48 + j(4), w - 28, h * 0.41, 12); ctx.fill();
        ctx.strokeStyle = '#14141a'; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#14141a';
        ctx.font = '900 ' + Math.round(w * 0.082) + 'px ' + comicFont;
        ctx.fillText(cfg.bannerTitle || 'MESSAGES', w * 0.5, h * 0.60);
        ctx.font = '700 ' + Math.round(w * 0.072) + 'px ' + comicFont;
        String(cfg.banner).split('|').forEach((ln, li) => ctx.fillText(ln.trim(), w * 0.5, h * 0.72 + li * (w * 0.095)));
      }
    } else if (mode === 'tv_broadcast') {
      // Exact Character25D fine-graphite & soft watercolor sketchbook style (NOT thick-outline cartoon!)
      const gInk = '#2b2a30';
      const sketchLine = (x1, y1, x2, y2, lw) => {
        ctx.strokeStyle = gInk; ctx.lineWidth = lw || 1.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1 + j(x1) * 0.35, y1 + j(y1) * 0.35); ctx.lineTo(x2 + j(x2) * 0.35, y2 + j(y2) * 0.35); ctx.stroke();
      };
      // Paper-wash studio background
      ctx.fillStyle = '#dcd9d0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c5cfd9';
      ctx.fillRect(6, 6, w - 12, h * 0.60);
      // Subtle diagonal graphite background hatching (matches room walls!)
      ctx.strokeStyle = 'rgba(43,42,48,0.11)'; ctx.lineWidth = 1.0;
      for (let hx = -h; hx < w + h; hx += 18) {
        ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx + h * 0.45, h * 0.65); ctx.stroke();
      }
      // Subtle sketched newsroom map panel on right (fine 1.4px graphite, muted tones)
      ctx.fillStyle = '#ebe6db';
      ctx.fillRect(w * 0.56, h * 0.13, w * 0.38, h * 0.41);
      ctx.strokeStyle = gInk; ctx.lineWidth = 1.4;
      ctx.strokeRect(w * 0.56 + j(1) * 0.3, h * 0.13 + j(2) * 0.3, w * 0.38, h * 0.41);
      if (cfg.theme === 'apocalypse') {
        ctx.fillStyle = '#e6c6b8';
        ctx.fillRect(w * 0.56, h * 0.13, w * 0.38, h * 0.41);
      }
      ctx.fillStyle = '#9aa8b6';
      [[0.60, 0.32, 0.055, 0.20], [0.67, 0.24, 0.065, 0.28], [0.75, 0.27, 0.06, 0.25], [0.83, 0.34, 0.065, 0.18]].forEach(([bx, by, bw, bh]) => {
        ctx.fillRect(w * bx, h * by, w * bw, h * bh);
        ctx.strokeRect(w * bx, h * by, w * bw, h * bh);
      });
      if (cfg.theme === 'apocalypse') {
        // Hand-sketched flaming asteroid streaking diagonally toward the city
        const drift = (t * 14) % 24;
        const mx = w * 0.85 - drift * 0.6, my = h * 0.20 + drift * 0.35;
        sketchLine(mx + 28, my - 18, mx + 6, my - 4, 2.0);
        sketchLine(mx + 22, my - 24, mx + 2, my - 9, 1.4);
        ctx.fillStyle = '#c85a3a'; ctx.strokeStyle = gInk; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(mx, my, 11, 8, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Soft muted LIVE badge
      ctx.fillStyle = '#b94a42'; ctx.fillRect(14, 14, 62, 24);
      ctx.strokeStyle = gInk; ctx.lineWidth = 1.3; ctx.strokeRect(14, 14, 62, 24);
      ctx.fillStyle = '#f8f4ec'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('LIVE', 45, 31);

      // Human-proportioned Character25D-style news anchor (tall oval head, thin neck, blazer lapels, realistic eyes/nose/brows, fine 1.5px graphite!)
      const ax = w * 0.28, ay = h * 0.64;
      const bob = Math.sin(t * 4.5) * 2.2;
      const gest = Math.sin(t * 3.8) * 10;
      // Shoulders & blazer torso (realistic proportions matching Character25D)
      ctx.fillStyle = '#4c6278'; ctx.strokeStyle = gInk; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ax - 52, ay);
      ctx.quadraticCurveTo(ax - 48, ay - 52, ax - 14, ay - 62);
      ctx.lineTo(ax + 14, ay - 62);
      ctx.quadraticCurveTo(ax + 48, ay - 52, ax + 52, ay);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // White dress shirt V + muted red tie
      ctx.fillStyle = '#f2eee6';
      ctx.beginPath(); ctx.moveTo(ax - 12, ay - 62); ctx.lineTo(ax, ay - 22); ctx.lineTo(ax + 12, ay - 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a8443c';
      ctx.beginPath(); ctx.moveTo(ax - 4, ay - 56); ctx.lineTo(ax + 4, ay - 56); ctx.lineTo(ax + 6, ay - 20); ctx.lineTo(ax, ay - 12); ctx.lineTo(ax - 6, ay - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Subtle gesturing forearm & hand
      ctx.fillStyle = '#4c6278';
      ctx.beginPath(); ctx.moveTo(ax + 40, ay - 36); ctx.lineTo(ax + 68, ay - 22 + gest * 0.4); ctx.lineTo(ax + 64, ay - 10 + gest * 0.4); ctx.lineTo(ax + 34, ay - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e7c6ab';
      ctx.beginPath(); ctx.ellipse(ax + 70, ay - 17 + gest * 0.4, 7, 5.5, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Realistic slender neck
      ctx.fillStyle = '#e2be9f';
      ctx.fillRect(ax - 8, ay - 76 + bob * 0.3, 16, 18);
      sketchLine(ax - 8, ay - 76 + bob * 0.3, ax - 8, ay - 58 + bob * 0.3, 1.4);
      sketchLine(ax + 8, ay - 76 + bob * 0.3, ax + 8, ay - 58 + bob * 0.3, 1.4);
      // Tall realistic oval head + ears + fine graphite strands (matches Character25D!)
      const hx = ax, hy = ay - 100 + bob * 0.4;
      ctx.fillStyle = '#e4c2a6'; ctx.strokeStyle = gInk; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(hx - 19, hy + 1, 3.8, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx + 19, hy + 1, 3.8, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e9cab0'; ctx.strokeStyle = gInk; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(hx, hy, 18.5, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Subtle graphite shading along left jaw/cheek (matches Character25D pencil texture)
      for (let sh = 0; sh < 5; sh++) sketchLine(hx - 16, hy + 6 + sh * 3, hx - 10, hy + 10 + sh * 3, 0.8);
      // Soft cheek warmth
      ctx.fillStyle = 'rgba(210, 118, 98, 0.22)';
      ctx.beginPath(); ctx.ellipse(hx - 11, hy + 5, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 11, hy + 5, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      // Fine-stroked parted brown hair (same style as Character25D!)
      ctx.fillStyle = '#6c4d35';
      ctx.beginPath();
      ctx.moveTo(hx - 20, hy - 4);
      ctx.quadraticCurveTo(hx - 21, hy - 28, hx, hy - 28);
      ctx.quadraticCurveTo(hx + 21, hy - 28, hx + 20, hy - 4);
      ctx.quadraticCurveTo(hx + 12, hy - 16, hx - 2, hy - 14);
      ctx.quadraticCurveTo(hx - 13, hy - 13, hx - 20, hy - 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Delicate eyebrows, almond eyes with whites, fine nose, speaking mouth
      sketchLine(hx - 12, hy - 7, hx - 4, hy - 8, 1.3);
      sketchLine(hx + 4, hy - 8, hx + 12, hy - 7, 1.3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(hx - 8, hy - 2, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 8, hy - 2, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gInk;
      ctx.beginPath(); ctx.arc(hx - 8, hy - 2, 1.4, 0, Math.PI * 2); ctx.arc(hx + 8, hy - 2, 1.4, 0, Math.PI * 2); ctx.fill();
      sketchLine(hx, hy - 2, hx + 1, hy + 6, 1.1);
      sketchLine(hx - 2, hy + 7, hx + 3, hy + 7, 1.1);
      const talkOpen = 1.5 + Math.abs(Math.sin(t * 9.5)) * 3.5;
      ctx.fillStyle = '#5c3134';
      ctx.beginPath(); ctx.ellipse(hx, hy + 14, 5.2, talkOpen, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Muted wood news desk + understated editorial headline & ticker
      ctx.fillStyle = '#9c7e5e'; ctx.fillRect(0, h * 0.64, w, h * 0.08);
      sketchLine(0, h * 0.64, w, h * 0.64, 1.6);
      ctx.fillStyle = '#a83c36'; ctx.fillRect(0, h * 0.72, w, h * 0.15);
      sketchLine(0, h * 0.72, w, h * 0.72, 1.5);
      ctx.fillStyle = '#f8f4ec'; ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(cfg.headline || 'BREAKING NEWS', 14, h * 0.82);
      ctx.fillStyle = '#e5cf8e'; ctx.fillRect(0, h * 0.87, w, h * 0.13);
      sketchLine(0, h * 0.87, w, h * 0.87, 1.4);
      ctx.fillStyle = '#232228'; ctx.font = '700 16px Georgia, serif';
      const tick = cfg.ticker || 'BREAKING REPORT IN PROGRESS   •   ';
      const off = ((t * 78) % (w + 260));
      ctx.fillText(tick + '   ' + tick, w - off, h * 0.96);
    } else if (mode === 'social_feed') {
      const scrollCycle = (localT * 0.65) % 2;
      const slideY = scrollCycle > 1.3 ? ((scrollCycle - 1.3) / 0.7) * h : 0;
      const cards = [
        { bg1: '#312e81', bg2: '#be123c', tag: cfg.caption || '#HawaiiAlert IS THIS REAL?!', user: '@island_live' },
        { bg1: '#0f766e', bg2: '#1d4ed8', tag: cfg.caption2 || 'Everyone running outside!!', user: '@honolulu_cam' }
      ];
      cards.forEach((card, ci) => {
        const cy = ci * h - slideY;
        const g = ctx.createLinearGradient(0, cy, 0, cy + h);
        g.addColorStop(0, card.bg1); g.addColorStop(1, card.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, cy, w, h);
        const cx = w * 0.44, chY = cy + h * 0.48, bob = Math.sin(t * 7 + ci) * 10;
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath(); ctx.arc(cx, chY - 40 + bob * 0.4, 28, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(cx - 40, chY - 6 + bob * 0.3, 80, 92, 22); ctx.fill();
        const rx = w - 32;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(rx, cy + h * 0.56, 14 + Math.sin(t * 9) * 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(cfg.likes || '94.2K', rx, cy + h * 0.64);
        ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
        ctx.font = '900 17px system-ui, sans-serif'; ctx.fillText(card.user, 14, cy + h - 42);
        ctx.font = '700 15px system-ui, sans-serif'; ctx.fillText(card.tag, 14, cy + h - 18);
      });
    } else if (mode === 'message_chat') {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(cfg.contact || 'Mom', w * 0.5, 30);
      const msgs = cfg.messages || ['Did you see it?!', 'Get downstairs NOW!', 'I love you'];
      msgs.forEach((m, mi) => {
        if (localT < mi * 0.7) return;
        const my = 66 + mi * 76;
        const isMe = mi % 2 === 1;
        ctx.fillStyle = isMe ? '#2563eb' : '#334155';
        ctx.beginPath(); ctx.roundRect(isMe ? 30 : 12, my, w - 42, 54, 14); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = '700 16px system-ui, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(m, (isMe ? 30 : 12) + 12, my + 33);
      });
    } else if (mode === 'radar_alert') {
      const clear = Boolean(cfg.clear);
      ctx.fillStyle = clear ? '#062016' : '#1f080a'; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.45, rr = Math.min(w, h) * 0.34;
      ctx.strokeStyle = clear ? '#22c55e' : '#ef4444'; ctx.lineWidth = 3;
      [0.33, 0.66, 1.0].forEach(k => { ctx.beginPath(); ctx.arc(cx, cy, rr * k, 0, Math.PI * 2); ctx.stroke(); });
      const ang = (t * 2.8) % (Math.PI * 2);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); ctx.stroke();
      if (!clear) {
        const blips = Number(cfg.blips || 5);
        ctx.fillStyle = '#ff3b3b';
        for (let bi = 0; bi < blips; bi++) {
          const ba = 0.8 + bi * 0.42, br = rr * (0.35 + (bi % 3) * 0.22);
          ctx.beginPath(); ctx.arc(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, 7 + Math.sin(t * 10 + bi) * 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = clear ? '#4ade80' : '#f87171';
      ctx.font = '900 32px monospace'; ctx.textAlign = 'center';
      ctx.fillText(cfg.headline || (clear ? 'ALL CLEAR' : 'ALERT: 5 MISSILES'), cx, h - 22);
    }
    else if (mode === 'picasso_painting') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c2e4e8'); g.addColorStop(1, '#79b8c4');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const strokes = [[0.2,0.2,0.4,0.3,'#9dd2dc'],[0.6,0.3,0.8,0.6,'#62a5b4'],[0.3,0.7,0.7,0.9,'#3c7b88']];
      strokes.forEach(st => { ctx.strokeStyle = st[4]; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(w*st[0], h*st[1]); ctx.lineTo(w*st[2], h*st[3]); ctx.stroke(); });
      ctx.fillStyle = '#3c8594'; ctx.strokeStyle = '#18181f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(w * 0.50, h * 0.88, w * 0.34, h * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2c8b4'; ctx.strokeStyle = '#18181f'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(w * 0.48, h * 0.56, w * 0.16, h * 0.17, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(224,96,96,0.45)';
      ctx.beginPath(); ctx.arc(w * 0.41, h * 0.59, 10, 0, Math.PI * 2); ctx.arc(w * 0.54, h * 0.58, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18181f';
      ctx.beginPath(); ctx.arc(w * 0.43, h * 0.53, 4, 0, Math.PI * 2); ctx.arc(w * 0.53, h * 0.52, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c43e3e';
      ctx.beginPath(); ctx.ellipse(w * 0.48, h * 0.64, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c242e'; ctx.strokeStyle = '#0e1116'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(w * 0.50, h * 0.36, w * 0.30, h * 0.13, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(w * 0.56, h * 0.22, w * 0.12, h * 0.16, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9382b'; ctx.fillRect(w * 0.36, h * 0.34, w * 0.26, h * 0.05);
      ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 4; ctx.strokeRect(w * 0.45, h * 0.33, w * 0.09, h * 0.07);
      ctx.fillStyle = cfg.highlightSig ? '#101014' : '#263038';
      ctx.font = 'italic 900 ' + Math.round(w * 0.11) + 'px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('Picasso', w * 0.08, h * 0.14);
      if (cfg.highlightSig) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(w * 0.28, h * 0.11, w * 0.23, h * 0.07, -0.05, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (mode === 'calendar_flip') {
      const y0 = Number(cfg.yearFrom || 2011), y1 = Number(cfg.yearTo || 2019);
      const yr = Math.min(y1, Math.floor(y0 + (localT / Math.max(1, Number(cfg.span || 3.5))) * (y1 - y0 + 0.99)));
      ctx.fillStyle = '#faf7f0'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c83428'; ctx.fillRect(0, 0, w, h * 0.30);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 ' + Math.round(w * 0.22) + 'px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(yr), w * 0.5, h * 0.23);
      ctx.fillStyle = '#1f242e'; ctx.font = '800 ' + Math.round(w * 0.08) + 'px monospace';
      ctx.fillText('TESTING ARCHIVE', w * 0.5, h * 0.48);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.strokeStyle = '#3a404c'; ctx.lineWidth = 2;
          ctx.strokeRect(w * 0.10 + c * (w * 0.135), h * 0.56 + r * (h * 0.12), w * 0.11, h * 0.09);
        }
      }
    }

    // 12-FPS hand-drawn scribbly pencil hatching & boiling-ink border so every live 3D screen fits the sketchbook style!
    const bf = Math.floor(t * 12);
    const rng = createRNG(9301 + (bf % 4) * 211);
    ctx.strokeStyle = 'rgba(20, 20, 26, 0.22)';
    ctx.lineWidth = 1.6;
    for (let hi = 0; hi < 14; hi++) {
      const hx = rng() * w, hy = rng() * h, hl = 18 + rng() * 34;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + hl, hy - hl * 0.55); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(18, 18, 24, 0.78)';
    ctx.lineWidth = 3.2;
    for (let bp = 0; bp < 2; bp++) {
      const j = () => (rng() - 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(6 + j(), 6 + j()); ctx.lineTo(w - 6 + j(), 6 + j());
      ctx.lineTo(w - 6 + j(), h - 6 + j()); ctx.lineTo(6 + j(), h - 6 + j());
      ctx.closePath(); ctx.stroke();
    }

    ctx.restore();
    ls.tex.needsUpdate = true;
  }

  const PROPS = {
    desk: { size: [1.8, 0.95, 2.6], make(g, c, s) {
      part(g, B(3.6, 0.18, 1.9), 0, 2.5, 0, c || WOOD, s(1));
      [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]].forEach((p, i) => part(g, B(0.16, 2.4, 0.16), p[0], 1.2, p[1], WOOD_D, s(2 + i)));
    } },
    chair: { size: [0.65, 0.6, 3.1], make(g, c, s) {
      part(g, B(1.3, 0.14, 1.2), 0, 1.5, 0, c || WOOD, s(1));
      part(g, B(1.3, 1.5, 0.12), 0, 2.3, -0.55, c || WOOD, s(2));
      [[-0.55, -0.5], [0.55, -0.5], [-0.55, 0.5], [0.55, 0.5]].forEach((p, i) => part(g, B(0.12, 1.45, 0.12), p[0], 0.72, p[1], WOOD_D, s(3 + i)));
    } },
    table: { size: [2.6, 1.5, 2.7], make(g, c, s) {
      part(g, B(5.2, 0.2, 3.0), 0, 2.5, 0, c || WOOD, s(1));
      [[-2.3, -1.2], [2.3, -1.2], [-2.3, 1.2], [2.3, 1.2]].forEach((p, i) => part(g, B(0.2, 2.4, 0.2), p[0], 1.2, p[1], WOOD_D, s(2 + i)));
    } },
    round_table: { size: [2.0, 2.0, 2.7], make(g, c, s) {
      part(g, C(2.0, 2.0, 0.2, 16), 0, 2.5, 0, c || WOOD, s(1));
      part(g, C(0.2, 0.3, 2.4, 8), 0, 1.2, 0, WOOD_D, s(2));
      part(g, C(0.9, 1.0, 0.12, 12), 0, 0.06, 0, WOOD_D, s(3));
    } },
    bed: { size: [2.1, 3.5, 2.6], make(g, c, s) {
      part(g, B(4.2, 0.9, 7.0), 0, 0.45, 0, WOOD_D, s(1));
      part(g, B(3.9, 0.6, 6.6), 0, 1.2, 0, WHITE, s(2));
      part(g, B(2.6, 0.4, 1.3), 0, 1.7, -2.5, 0xe8ecf2, s(3));
      part(g, B(4.2, 2.6, 0.25), 0, 1.3, -3.5, WOOD, s(4));
      part(g, B(4.0, 0.2, 3.8), 0, 1.55, 1.3, c || 0x7d9cc0, s(5));
    } },
    hospital_bed: { size: [2.3, 3.6, 6.6], make(g, c, s) {
      part(g, B(3.6, 0.3, 7.2), 0, 1.9, 0, METAL, s(1));
      part(g, B(3.4, 0.5, 6.8), 0, 2.3, 0, WHITE, s(2));
      part(g, B(2.4, 0.3, 1.2), 0, 2.7, -2.6, 0xe8ecf2, s(3));
      part(g, B(3.6, 1.6, 0.14), 0, 2.9, -3.6, METAL, s(4));
      [[-1.6, -3.3], [1.6, -3.3], [-1.6, 3.3], [1.6, 3.3]].forEach((p, i) => part(g, B(0.16, 1.8, 0.16), p[0], 0.9, p[1], DARK, s(5 + i)));
      part(g, C(0.06, 0.06, 6.4, 6), 2.1, 3.2, -3.2, METAL, s(9));
      part(g, B(0.5, 0.8, 0.2), 2.1, 5.6, -3.2, c || 0xbfe3f2, s(10));
    } },
    sofa: { size: [3.2, 1.3, 2.9], make(g, c, s) {
      part(g, B(6.4, 1.2, 2.6), 0, 0.6, 0, c || 0x8fa3b8, s(1));
      part(g, B(6.4, 2.0, 0.6), 0, 1.9, -1.0, c || 0x8fa3b8, s(2));
      part(g, B(0.6, 1.6, 2.6), -2.9, 1.6, 0, c || 0x7f93a8, s(3));
      part(g, B(0.6, 1.6, 2.6), 2.9, 1.6, 0, c || 0x7f93a8, s(4));
    } },
    bench: { size: [2.3, 0.65, 3.0], make(g, c, s) {
      part(g, B(4.6, 0.16, 1.3), 0, 1.5, 0, c || WOOD, s(1));
      part(g, B(4.6, 1.3, 0.14), 0, 2.3, -0.6, c || WOOD, s(2));
      [[-2.0, -0.5], [2.0, -0.5], [-2.0, 0.5], [2.0, 0.5]].forEach((p, i) => part(g, B(0.16, 1.45, 0.16), p[0], 0.72, p[1], DARK, s(3 + i)));
    } },
    shelf: { size: [1.6, 0.5, 6.8], make(g, c, s) {
      part(g, B(3.2, 6.8, 1.0), 0, 3.4, 0, c || WOOD, s(1));
      [1.4, 2.8, 4.2, 5.6].forEach((y, i) => part(g, B(3.0, 0.1, 0.95), 0, y, 0.12, WOOD_D, s(2 + i)));
      [0xe08d72, 0x7db3cf, 0xf2d179, 0x8db57a, 0xc98ca2].forEach((col, i) => part(g, B(0.4, 0.9, 0.6), -1.1 + i * 0.55, 3.35, 0.2, col, s(8 + i)));
    } },
    locker: { size: [0.55, 1.4, 5.4], make(g, c, s) {
      part(g, B(1.1, 5.4, 2.8), 0, 2.7, 0, c || 0x2e5888, s(1));
      part(g, B(0.06, 4.6, 0.06), 0.56, 2.7, 0, DARK, s(2));
    } },
    cabinet: { size: [1.6, 0.7, 4.4], make(g, c, s) {
      part(g, B(3.2, 4.4, 1.4), 0, 2.2, 0, c || WOOD, s(1));
      part(g, B(0.06, 3.8, 0.06), 0, 2.2, 0.72, WOOD_D, s(2));
      part(g, B(0.12, 0.5, 0.12), -0.3, 2.3, 0.75, DARK, s(3));
      part(g, B(0.12, 0.5, 0.12), 0.3, 2.3, 0.75, DARK, s(4));
    } },
    counter: { size: [3.3, 0.9, 3.2], make(g, c, s) {
      part(g, B(6.4, 3.0, 1.6), 0, 1.5, 0, c || 0xb9a58c, s(1));
      part(g, B(6.6, 0.16, 1.8), 0, 3.08, 0, WHITE, s(2));
    } },
    wardrobe: { size: [1.7, 0.8, 6.6], make(g, c, s) {
      part(g, B(3.4, 6.6, 1.6), 0, 3.3, 0, c || WOOD, s(1));
      part(g, B(0.06, 6.0, 0.06), 0, 3.3, 0.82, WOOD_D, s(2));
      part(g, B(0.14, 0.6, 0.12), -0.3, 3.3, 0.85, DARK, s(3));
      part(g, B(0.14, 0.6, 0.12), 0.3, 3.3, 0.85, DARK, s(4));
    } },
    fridge: { size: [1.1, 0.9, 5.6], make(g, c, s) {
      part(g, B(2.2, 5.6, 1.8), 0, 2.8, 0, c || 0xdfe6ea, s(1));
      part(g, B(2.2, 0.06, 0.06), 0, 3.6, 0.92, DARK, s(2));
      part(g, B(0.12, 1.2, 0.12), 0.8, 4.5, 0.95, METAL, s(3));
      part(g, B(0.12, 1.6, 0.12), 0.8, 2.4, 0.95, METAL, s(4));
    } },
    stove: { size: [1.1, 0.9, 3.1], make(g, c, s) {
      part(g, B(2.2, 3.0, 1.8), 0, 1.5, 0, c || 0xd9dde2, s(1));
      [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].forEach((p, i) => part(g, C(0.3, 0.3, 0.08, 10), p[0], 3.04, p[1], DARK, s(2 + i)));
      part(g, B(1.5, 1.2, 0.06), 0, 1.4, 0.92, DARK, s(6));
    } },
    sink: { size: [1.0, 0.7, 3.4], make(g, c, s) {
      part(g, B(0.5, 2.4, 0.5), 0, 1.2, 0, WHITE, s(1));
      part(g, B(2.0, 0.5, 1.4), 0, 2.65, 0, c || WHITE, s(2));
      part(g, C(0.06, 0.06, 0.7, 6), 0, 3.2, -0.45, METAL, s(3));
    } },
    toilet: { size: [0.6, 0.85, 2.8], make(g, c, s) {
      part(g, B(1.1, 1.3, 1.5), 0, 0.65, 0.1, c || WHITE, s(1));
      part(g, B(1.2, 1.6, 0.5), 0, 2.0, -0.65, c || WHITE, s(2));
    } },
    bathtub: { size: [1.3, 2.7, 1.8], make(g, c, s) {
      part(g, B(2.6, 1.8, 5.4), 0, 0.9, 0, c || WHITE, s(1));
      part(g, B(2.1, 0.1, 4.9), 0, 1.78, 0, 0xbfe3f2, s(2));
    } },
    piano: { size: [2.3, 1.3, 4.2], make(g, c, s) {
      part(g, B(4.6, 1.2, 2.2), 0, 2.4, 0, c || 0x3a2f2a, s(1));
      part(g, B(4.2, 0.12, 0.5), 0, 2.32, 1.2, WHITE, s(2));
      [[-2.0, -0.8], [2.0, -0.8], [-2.0, 0.8], [2.0, 0.8]].forEach((p, i) => part(g, B(0.2, 1.8, 0.2), p[0], 0.9, p[1], 0x2b2320, s(3 + i)));
      const lid = part(g, B(4.4, 0.08, 2.0), 0, 3.5, -0.5, c || 0x3a2f2a, s(7)); lid.rotation.x = -0.5;
    } },
    safe: { size: [1.2, 1.1, 3.2], make(g, c, s) {
      part(g, B(2.4, 3.2, 2.2), 0, 1.6, 0, c || 0x5c6470, s(1));
      const dial = part(g, C(0.35, 0.35, 0.12, 12), 0, 1.8, 1.14, METAL, s(2)); dial.rotation.x = Math.PI / 2;
      part(g, B(0.7, 0.12, 0.12), 0.6, 1.8, 1.14, DARK, s(3));
    } },
    display_case: { size: [1.4, 0.9, 3.2], make(g, c, s) {
      part(g, B(2.8, 1.2, 1.8), 0, 0.6, 0, c || WOOD_D, s(1));
      part(g, B(2.6, 2.0, 1.6), 0, 2.2, 0, 0xdff1f7, s(2), { opacity: 0.42 });
    } },
    vending: { size: [1.3, 0.9, 5.8], make(g, c, s) {
      part(g, B(2.6, 5.8, 1.8), 0, 2.9, 0, c || 0xc85a5a, s(1));
      part(g, B(1.7, 3.2, 0.06), -0.3, 3.6, 0.92, 0xdff1f7, s(2));
      part(g, B(1.7, 0.6, 0.06), -0.3, 1.0, 0.92, DARK, s(3));
    } },
    server_rack: { size: [1.0, 1.1, 6.2], make(g, c, s) {
      part(g, B(2.0, 6.2, 2.2), 0, 3.1, 0, c || DARK, s(1));
      [1.2, 2.2, 3.2, 4.2, 5.2].forEach((y, i) => part(g, B(1.6, 0.5, 0.06), 0, y, 1.12, 0x6c7686, s(2 + i)));
    } },
    podium: { size: [1.1, 0.8, 3.6], make(g, c, s) {
      part(g, B(2.2, 3.6, 1.6), 0, 1.8, 0, c || 0xc28e5c, s(1));
      part(g, B(2.4, 0.14, 1.8), 0, 3.67, 0, WOOD_D, s(2));
    } },
    stage: { size: [4.0, 2.5, 1.2], make(g, c, s) {
      part(g, B(8.0, 1.2, 5.0), 0, 0.6, 0, c || 0xb68d68, s(1));
    } },
    plant: { size: [0.7, 0.7, 3.2], make(g, c, s) {
      part(g, C(0.6, 0.42, 1.0, 9), 0, 0.5, 0, c || 0xc87a58, s(1));
      [[-0.3, 0.2], [0.3, 0.25], [0.0, -0.3], [0.05, 0.0]].forEach((p, i) => {
        const leaf = part(g, CONE(0.42, 1.9, 5), p[0], 1.9, p[1], 0x6ea872, s(2 + i)); leaf.rotation.z = -p[0] * 0.9; leaf.rotation.x = p[1] * 0.8;
      });
    } },
    floor_lamp: { size: [0.8, 0.8, 6.0], make(g, c, s) {
      part(g, C(0.5, 0.55, 0.12, 10), 0, 0.06, 0, DARK, s(1));
      part(g, C(0.06, 0.06, 5.0, 6), 0, 2.6, 0, DARK, s(2));
      part(g, C(0.5, 0.85, 1.0, 12), 0, 5.4, 0, c || 0xf7da86, s(3));
    } },
    rug: { size: [3.0, 2.0, 0.05], solid: false, make(g, c, s) {
      part(g, B(6.0, 0.05, 4.0), 0, 0.03, 0, c || 0xd99b84, s(1), { passes: 2, opacity: 0.46 });
    } },
    painting: { size: [1.1, 0.16, 1.5], solid: false, make(g, c, s) {
      part(g, B(1.75, 2.25, 0.10), 0, 1.15, 0, c || WOOD, s(1));
      attachLiveScreenSurface(g, 1.58, 2.08, [0, 1.15, 0.06], null, true);
    } },
    picture: { size: [1.2, 0.1, 1.8], solid: false, make(g, c, s) {
      part(g, B(2.4, 1.8, 0.1), 0, 5.5, 0, c || 0xe6be67, s(1));
      part(g, B(1.9, 1.3, 0.04), 0, 5.5, 0.07, 0xc9dce6, s(2));
    } },
    clock: { size: [0.8, 0.1, 0.8], solid: false, make(g, c, s) {
      const face = part(g, C(0.8, 0.8, 0.14, 14), 0, 7.5, 0, c || 0xf5e8c8, s(1)); face.rotation.x = Math.PI / 2;
      part(g, B(0.06, 0.5, 0.04), 0, 7.7, 0.1, DARK, s(2));
      part(g, B(0.4, 0.06, 0.04), 0.18, 7.5, 0.1, DARK, s(3));
    } },
    mirror: { size: [0.9, 0.1, 1.7], solid: false, make(g, c, s) {
      part(g, B(1.8, 3.4, 0.1), 0, 4.2, 0, c || WOOD_D, s(1));
      part(g, B(1.4, 3.0, 0.04), 0, 4.2, 0.07, 0xdff1f7, s(2));
    } },
    window: { size: [1.8, 0.15, 2.3], solid: false, make(g, c, s) {
      part(g, B(3.6, 4.6, 0.2), 0, 5.2, 0, c || 0xcde5f5, s(1));
      part(g, B(0.1, 4.6, 0.26), 0, 5.2, 0, WHITE, s(2));
      part(g, B(3.6, 0.1, 0.26), 0, 5.2, 0, WHITE, s(3));
    } },
    board: { size: [3.0, 0.5, 6.7], make(g, c, s) {
      part(g, B(6.0, 3.4, 0.16), 0, 5.0, 0, c || 0x2c5e42, s(1));
      part(g, B(6.0, 0.12, 0.4), 0, 3.3, 0.2, WOOD_D, s(2));
      part(g, B(0.14, 3.3, 0.14), -2.7, 1.65, 0, WOOD_D, s(3));
      part(g, B(0.14, 3.3, 0.14), 2.7, 1.65, 0, WOOD_D, s(4));
    } },
    screen: { size: [2.1, 0.75, 5.4], make(g, c, s) {
      // Wooden sketchy TV console / cabinet stand
      part(g, B(4.3, 1.85, 1.35), 0, 1.05, 0, WOOD, s(1));
      part(g, B(4.45, 0.18, 1.45), 0, 2.0, 0, WOOD_D, s(2));
      part(g, B(0.18, 0.25, 0.18), -1.85, 0.12, 0.45, WOOD_D, s(3));
      part(g, B(0.18, 0.25, 0.18), 1.85, 0.12, 0.45, WOOD_D, s(4));
      part(g, B(0.18, 0.25, 0.18), -1.85, 0.12, -0.45, WOOD_D, s(5));
      part(g, B(0.18, 0.25, 0.18), 1.85, 0.12, -0.45, WOOD_D, s(6));
      // Chunky hand-drawn sketchy TV housing (warm charcoal-brown cabinet, not sleek modern black)
      part(g, B(4.0, 2.55, 0.92), 0, 3.38, 0, c || 0x5c4c40, s(7));
      // Right-side tactile control knobs & speaker slats
      part(g, C(0.11, 0.11, 0.14, 8), 1.72, 3.85, 0.48, 0xd8c8a8, s(8));
      part(g, C(0.11, 0.11, 0.14, 8), 1.72, 3.45, 0.48, 0xd8c8a8, s(9));
      part(g, B(0.32, 0.65, 0.06), 1.72, 2.72, 0.46, 0x3b312a, s(10));
      // Twin sketchy rabbit-ear antennas on top
      const antL = part(g, C(0.03, 0.03, 1.25, 6), -0.42, 5.12, -0.05, 0x2c2c34, s(11));
      antL.rotation.z = 0.42;
      const antR = part(g, C(0.03, 0.03, 1.25, 6), 0.42, 5.12, -0.05, 0x2c2c34, s(12));
      antR.rotation.z = -0.42;
      // Live 3D scribbly screen mounted slightly left of the dials
      attachLiveScreenSurface(g, 3.12, 2.10, [-0.18, 3.38, 0.49], null, false);
    } },
    sign: { size: [1.2, 0.2, 4.7], make(g, c, s) {
      part(g, C(0.08, 0.08, 4.4, 6), 0, 2.2, 0, DARK, s(1));
      part(g, B(2.4, 1.2, 0.1), 0, 4.0, 0, c || 0xe6c896, s(2));
    } },
    pillar: { size: [0.7, 0.7, 9.5], make(g, c, s) {
      part(g, B(1.4, 9.5, 1.4), 0, 4.75, 0, c || 0xd8d4cc, s(1));
    } },
    arch: { size: [2.8, 0.4, 8.5], solid: false, make(g, c, s) {
      part(g, B(0.8, 7.6, 0.8), -2.4, 3.8, 0, c || 0xd8d4cc, s(1));
      part(g, B(0.8, 7.6, 0.8), 2.4, 3.8, 0, c || 0xd8d4cc, s(2));
      part(g, B(5.6, 0.9, 0.8), 0, 8.05, 0, c || 0xd8d4cc, s(3));
    } },
    stairs: { size: [1.8, 2.7, 3.0], make(g, c, s) {
      for (let i = 0; i < 6; i++) part(g, B(3.6, 0.5 * (i + 1), 0.9), 0, 0.25 * (i + 1), i * 0.9 - 2.25, c || 0xc9c2b6, s(1 + i));
    } },
    ladder: { size: [0.6, 0.2, 6.0], make(g, c, s) {
      part(g, B(0.1, 6.0, 0.1), -0.5, 3.0, 0, c || WOOD_D, s(1));
      part(g, B(0.1, 6.0, 0.1), 0.5, 3.0, 0, c || WOOD_D, s(2));
      for (let i = 0; i < 6; i++) part(g, B(1.0, 0.08, 0.08), 0, 0.8 + i * 0.95, 0, c || WOOD_D, s(3 + i));
    } },
    tree: { size: [1.6, 1.6, 11.0], make(g, c, s) {
      part(g, C(0.35, 0.5, 5.5, 8), 0, 2.75, 0, 0xa9825a, s(1));
      part(g, SPH(2.4), 0, 7.2, 0, c || 0x5fa66b, s(2), { thresholdAngle: 48, opacity: 0.28 });
      part(g, SPH(1.8), 1.3, 8.6, 0.4, c || 0x6fb57a, s(3), { thresholdAngle: 48, opacity: 0.28 });
      part(g, SPH(1.7), -1.2, 8.9, -0.3, c || 0x559a61, s(4), { thresholdAngle: 48, opacity: 0.28 });
    } },
    bush: { size: [1.6, 1.4, 2.4], make(g, c, s) {
      part(g, SPH(1.2), 0, 1.0, 0, c || 0x6ea872, s(1), { thresholdAngle: 48, opacity: 0.28 });
      part(g, SPH(0.9), 1.0, 0.8, 0.3, c || 0x5d9c57, s(2), { thresholdAngle: 48, opacity: 0.28 });
      part(g, SPH(0.9), -1.0, 0.8, -0.2, c || 0x7fb37f, s(3), { thresholdAngle: 48, opacity: 0.28 });
    } },
    rock: { size: [1.3, 1.3, 2.0], make(g, c, s) {
      part(g, DODECA(1.4), 0, 0.9, 0, c || 0x8d8880, s(1));
    } },
    fence: { size: [3.0, 0.15, 2.6], make(g, c, s) {
      for (let i = 0; i < 6; i++) part(g, B(0.3, 2.6, 0.12), -2.7 + i * 1.08, 1.3, 0, c || WHITE, s(1 + i));
      part(g, B(6.0, 0.14, 0.08), 0, 2.0, -0.08, c || WHITE, s(8));
      part(g, B(6.0, 0.14, 0.08), 0, 0.8, -0.08, c || WHITE, s(9));
    } },
    car: { size: [2.2, 4.8, 3.4], make(g, c, s) {
      part(g, B(4.4, 1.5, 9.6), 0, 1.35, 0, c || 0x6c7587, s(1));
      part(g, B(3.8, 1.3, 4.6), 0, 2.7, -0.4, c || 0x8a93a5, s(2));
      part(g, B(3.4, 0.9, 0.06), 0, 2.75, 1.92, 0xcfe3ee, s(3));
      [[-2.2, -3.0], [2.2, -3.0], [-2.2, 3.0], [2.2, 3.0]].forEach((p, i) => {
        const w = part(g, C(0.8, 0.8, 0.5, 12), p[0], 0.8, p[1], DARK, s(4 + i)); w.rotation.z = Math.PI / 2;
      });
    } },
    lamppost: { size: [0.4, 0.4, 9.2], make(g, c, s) {
      part(g, C(0.12, 0.16, 8.5, 8), 0, 4.25, 0, c || 0x7b829c, s(1));
      part(g, B(1.6, 0.12, 0.12), 0.7, 8.4, 0, c || 0x7b829c, s(2));
      part(g, C(0.32, 0.18, 0.65, 6), 1.45, 8.05, 0, 0xffe082, s(3));
    } },
    cone: { size: [0.5, 0.5, 1.3], make(g, c, s) {
      part(g, B(1.0, 0.08, 1.0), 0, 0.04, 0, DARK, s(1));
      part(g, CONE(0.42, 1.25, 8), 0, 0.68, 0, c || 0xf08a4b, s(2));
    } },
    mailbox: { size: [0.5, 0.45, 2.8], make(g, c, s) {
      part(g, B(0.16, 1.4, 0.16), 0, 0.7, 0, DARK, s(1));
      part(g, B(1.0, 1.4, 0.9), 0, 2.1, 0, c || 0xc85a5a, s(2));
    } },
    phone_booth: { size: [0.9, 0.9, 6.1], make(g, c, s) {
      part(g, B(1.8, 5.4, 1.8), 0, 2.7, 0, c || 0xd65a5a, s(1));
      part(g, C(0.7, 0.95, 0.6, 8), 0, 5.7, 0, c || 0xc24949, s(2));
      part(g, B(1.3, 3.6, 0.06), 0, 3.0, 0.92, 0xdff1f7, s(3));
    } },
    dumpster: { size: [2.1, 1.1, 2.9], make(g, c, s) {
      part(g, B(4.2, 2.4, 2.2), 0, 1.3, 0, c || 0x4f7a5a, s(1));
      const lid = part(g, B(4.3, 0.14, 2.3), 0, 2.62, 0, DARK, s(2)); lid.rotation.x = 0.12;
    } },
    barrier: { size: [2.0, 0.3, 2.6], make(g, c, s) {
      part(g, B(4.0, 0.3, 0.14), 0, 2.3, 0, c || 0xf2c94c, s(1));
      part(g, B(4.0, 0.3, 0.14), 0, 1.5, 0, c || 0xf2c94c, s(2));
      part(g, B(0.14, 2.6, 0.14), -1.8, 1.3, 0, DARK, s(3));
      part(g, B(0.14, 2.6, 0.14), 1.8, 1.3, 0, DARK, s(4));
    } },
    boat: { size: [2.2, 4.8, 3.6], solid: false, make(g, c, s) {
      // Detailed 3D sketched motor/fishing boat (open deck + pointed bow + gunwales + benches + windshield + lifebuoy + outboard)
      part(g, B(3.6, 0.45, 7.8), 0, 0.25, 0, c || 0xc86e4b, s(1));         // hull floor
      part(g, B(0.28, 1.25, 7.8), -1.75, 0.92, 0, c || 0xc86e4b, s(2));    // port gunwale
      part(g, B(0.28, 1.25, 7.8), 1.75, 0.92, 0, c || 0xc86e4b, s(3));     // starboard gunwale
      part(g, B(3.6, 1.25, 0.32), 0, 0.92, -3.85, c || 0xb85e3c, s(4));    // transom stern
      part(g, B(2.6, 1.25, 1.8), 0, 0.92, 4.6, c || 0xc86e4b, s(5)); part(g, B(1.4, 1.20, 1.3), 0, 0.94, 5.9, c || 0xc86e4b, s(11));
      part(g, B(3.2, 0.22, 0.9), 0, 0.85, -1.6, WOOD, s(6));               // aft wooden bench
      part(g, B(3.2, 0.22, 0.9), 0, 0.85, 1.4, WOOD, s(7));                // fore wooden bench
      part(g, B(2.8, 1.1, 0.14), 0, 1.95, 2.3, 0xa8cde8, s(8));            // windshield
      part(g, B(0.75, 1.35, 0.65), 0, 1.05, -4.35, 0x383d46, s(9));        // outboard motor
      const buoy = part(g, C(0.52, 0.52, 0.16, 12), 1.92, 1.05, -0.4, 0xe04a3a, s(10)); buoy.rotation.z = Math.PI / 2;
    } },
    submarine_cutaway: { size: [6.2, 2.4, 5.2], solid: false, make(g, c, s) {
      // 3D cutaway submarine hull with interior deck, control console, periscope, and fadeable frontFacade
      const hull = part(g, C(2.4, 2.4, 12.4, 14), 0, 2.5, -0.6, c || 0x455260, s(1)); hull.rotation.z = Math.PI / 2;
      part(g, B(10.8, 0.35, 3.6), 0, 0.65, 0, 0x626c76, s(2));             // interior deck
      part(g, B(2.4, 1.4, 0.9), 3.6, 1.5, -0.8, 0x2e3844, s(3));           // sonar console
      part(g, C(0.14, 0.14, 4.4, 8), 0, 5.6, -0.2, 0x3b444e, s(4));        // periscope
      const facade = new THREE.Group(); facade.name = 'frontFacade';
      part(facade, B(11.6, 4.4, 0.32), 0, 2.5, 1.9, c || 0x3b4856, s(5));
      [-3.2, 0, 3.2].forEach((px, pi) => {
        const port = part(facade, C(0.55, 0.55, 0.18, 10), px, 2.8, 2.1, 0x9ec8e6, s(10 + pi)); port.rotation.x = Math.PI / 2;
      });
      g.add(facade);
    } },
    meteor: { size: [1.1, 1.1, 1.4], solid: false, make(g, c, s) {
      // Jagged dark meteorite space rock + glowing fiery core + blazing flame/smoke tail!
      part(g, SPH(0.76), 0, 0.76, 0, c || 0x3a3638, s(1));
      part(g, B(1.0, 0.82, 0.92), 0.14, 0.72, -0.06, 0x2c282a, s(2));
      part(g, SPH(0.36), -0.34, 0.88, 0.24, 0xd8542a, s(3));
      const trail = new THREE.Group();
      trail.name = 'meteorTrail';
      const fl1 = part(trail, C(0.08, 0.95, 5.8, 8), 0, 3.2, 0, 0xe86c2c, s(4)); fl1.rotation.z = -0.58; fl1.position.set(1.6, 3.0, 0);
      const fl2 = part(trail, C(0.05, 0.56, 3.8, 8), 0, 2.2, 0, 0xf6c444, s(5)); fl2.rotation.z = -0.58; fl2.position.set(1.0, 2.2, 0);
      const fl3 = part(trail, C(0.22, 1.25, 7.2, 8), 0, 4.0, 0, 0x5c585c, s(6)); fl3.rotation.z = -0.58; fl3.position.set(2.3, 4.1, -0.2);
      g.add(trail);
    } },
    car_cutaway: { size: [2.8, 1.4, 2.6], solid: false, make(g, c, s) {
      // 3D cutaway car interior with seats, steering wheel, roof, and fadeable side door facade
      part(g, B(5.6, 0.4, 2.6), 0, 0.55, 0, 0x3a3e46, s(1));
      part(g, B(5.2, 0.25, 2.5), 0, 2.75, 0, c || 0x3e6c9e, s(2));         // roof
      part(g, B(0.9, 1.2, 1.1), -0.8, 1.2, -0.4, 0x5c4a3c, s(3));          // driver seat
      part(g, B(0.9, 1.2, 1.1), 1.2, 1.2, -0.4, 0x5c4a3c, s(4));           // rear seat
      const facade = new THREE.Group(); facade.name = 'frontFacade';
      part(facade, B(5.6, 2.1, 0.22), 0, 1.65, 1.32, c || 0x3e6c9e, s(5));
      g.add(facade);
    } },
    helicopter_cutaway: { size: [4.6, 2.4, 4.6], solid: false, make(g, c, s) {
      // 3D cutaway helicopter cabin with spinning main rotor, skids, tail boom, and fadeable door facade
      part(g, B(5.6, 0.3, 3.2), 0, 0.75, 0, 0x48525c, s(1));
      part(g, B(5.4, 0.3, 3.0), 0, 3.85, 0, c || 0x4b6a52, s(2));
      part(g, B(5.2, 0.75, 0.75), -5.0, 2.5, 0, c || 0x4b6a52, s(3));      // tail boom
      part(g, B(9.2, 0.12, 0.38), 0, 4.55, 0, 0x26282e, s(4));             // main rotor
      part(g, B(5.4, 0.14, 0.14), 0, 0.12, 1.45, 0x26282e, s(5));          // skids
      part(g, B(5.4, 0.14, 0.14), 0, 0.12, -1.45, 0x26282e, s(6));
      const facade = new THREE.Group(); facade.name = 'frontFacade';
      part(facade, B(5.4, 2.9, 0.22), 0, 2.3, 1.62, c || 0x4b6a52, s(7));
      g.add(facade);
    } },
    tent: { size: [3.0, 3.0, 4.4], make(g, c, s) {
      part(g, CONE(3.4, 4.4, 4), 0, 2.2, 0, c || 0xd9a05b, s(1));
      part(g, B(1.0, 2.2, 0.1), 0, 1.1, 1.72, DARK, s(2));
    } },
    campfire: { size: [0.9, 0.9, 1.6], make(g, c, s) {
      const l1 = part(g, C(0.16, 0.16, 1.8, 6), 0, 0.16, 0, WOOD_D, s(1)); l1.rotation.z = Math.PI / 2;
      const l2 = part(g, C(0.16, 0.16, 1.8, 6), 0, 0.16, 0, WOOD_D, s(2)); l2.rotation.x = Math.PI / 2;
      part(g, CONE(0.5, 1.4, 6), 0, 0.9, 0, c || 0xf2a541, s(3));
    } },
    gravestone: { size: [0.7, 0.25, 2.4], make(g, c, s) {
      part(g, B(1.4, 1.8, 0.35), 0, 0.9, 0, c || 0xa9a9a4, s(1));
      const top = part(g, C(0.7, 0.7, 0.35, 12), 0, 1.8, 0, c || 0xa9a9a4, s(2)); top.rotation.x = Math.PI / 2;
    } },
    fountain: { size: [3.0, 3.0, 3.4], make(g, c, s) {
      part(g, C(3.0, 3.0, 0.8, 16), 0, 0.4, 0, c || 0xcfc8bc, s(1));
      part(g, C(2.6, 2.6, 0.1, 16), 0, 0.82, 0, 0x9fd0e6, s(2));
      part(g, C(0.4, 0.5, 2.2, 8), 0, 1.9, 0, c || 0xcfc8bc, s(3));
      part(g, C(1.4, 0.6, 0.4, 12), 0, 3.1, 0, c || 0xcfc8bc, s(4));
    } },
    statue: { size: [1.05, 1.05, 6.8], make(g, c, s) {
      const stone = c || 0xd6d0c4, marble = 0xebe7df, bronze = 0x8b6f47;
      // 3-tier stepped classical plinth + front plaque
      part(g, B(2.1, 0.35, 2.1), 0, 0.175, 0, stone, s(1));
      part(g, B(1.55, 1.65, 1.55), 0, 1.175, 0, stone, s(2));
      part(g, B(1.9, 0.24, 1.9), 0, 2.12, 0, marble, s(3));
      part(g, B(0.85, 0.42, 0.08), 0, 1.25, 0.8, bronze, s(4));
      // Sculpted draped classical figure on pedestal
      part(g, C(0.48, 0.72, 1.55, 10), 0, 3.02, 0, marble, s(5));
      part(g, B(1.15, 1.25, 0.62), 0, 4.35, 0, marble, s(6));
      part(g, C(0.22, 0.24, 0.32, 8), 0, 5.12, 0, marble, s(7));
      part(g, SPH(0.44), 0, 5.58, 0, marble, s(8), { thresholdAngle: 48, opacity: 0.28 });
      // Heroic raised right arm + bent left arm + staff/spear silhouette
      const rArm = part(g, C(0.14, 0.16, 1.55, 8), 0.86, 5.15, 0.05, marble, s(9)); rArm.rotation.z = -0.68;
      const lArm = part(g, C(0.14, 0.16, 1.15, 8), -0.78, 4.35, 0.12, marble, s(10)); lArm.rotation.z = 0.55;
      part(g, C(0.05, 0.05, 4.2, 6), 1.38, 4.35, 0.08, bronze, s(11));
    } },
    buoy: { size: [1.0, 1.0, 3.6], make(g, c, s) {
      part(g, C(0.8, 1.0, 1.2, 10), 0, 0.6, 0, c || 0xd65a5a, s(1));
      part(g, CONE(0.6, 1.2, 8), 0, 1.8, 0, WHITE, s(2));
      part(g, C(0.05, 0.05, 1.2, 6), 0, 3.0, 0, DARK, s(3));
    } },
    beach_umbrella: { size: [3.0, 3.0, 6.2], solid: false, make(g, c, s) {
      part(g, C(0.07, 0.07, 5.6, 6), 0, 2.8, 0, WHITE, s(1));
      part(g, CONE(3.0, 1.4, 10), 0, 5.5, 0, c || 0xff6b6b, s(2));
    } },
    towel: { size: [1.0, 1.8, 0.05], solid: false, make(g, c, s) {
      part(g, B(2.0, 0.04, 3.6), 0, 0.03, 0, c || 0x4cc9f0, s(1), { passes: 2, opacity: 0.46 });
    } },
    surfboard: { size: [0.7, 2.8, 0.15], solid: false, make(g, c, s) {
      part(g, B(1.4, 0.12, 5.6), 0, 0.08, 0, c || 0xf2c94c, s(1));
    } },
    ball: { size: [0.6, 0.6, 1.2], make(g, c, s) {
      part(g, SPH(0.6), 0, 0.6, 0, c || 0xe07a42, s(1), { thresholdAngle: 48, opacity: 0.28 });
    } },
    flag: { size: [0.2, 0.2, 8.5], make(g, c, s) {
      part(g, C(0.07, 0.07, 8.4, 6), 0, 4.2, 0, DARK, s(1));
      part(g, B(2.4, 1.5, 0.05), 1.25, 7.5, 0, c || 0xd65a5a, s(2));
    } },
    market_stall: { size: [2.8, 1.3, 5.6], make(g, c, s) {
      part(g, B(5.0, 2.6, 1.8), 0, 1.3, 0, WOOD, s(1));
      [[-2.5, -1.0], [2.5, -1.0], [-2.5, 1.0], [2.5, 1.0]].forEach((p, i) => part(g, B(0.14, 5.2, 0.14), p[0], 2.6, p[1], WOOD_D, s(2 + i)));
      const canopy = part(g, B(5.8, 0.16, 2.8), 0, 5.3, 0, c || 0xc8645a, s(6)); canopy.rotation.x = 0.14;
      [[-1.5, 0xe08d72], [0, 0xf2d179], [1.5, 0x8db57a]].forEach((p, i) => part(g, SPH(0.45), p[0], 3.05, 0.2, p[1], s(7 + i)));
    } },
    cart: { size: [1.5, 0.9, 2.6], make(g, c, s) {
      part(g, B(3.0, 0.8, 1.8), 0, 1.6, 0, c || WOOD, s(1));
      [[-1.2, 0], [1.2, 0]].forEach((p, i) => { const w = part(g, C(0.7, 0.7, 0.2, 12), p[0], 0.7, 0, DARK, s(2 + i)); w.rotation.x = Math.PI / 2; });
      part(g, B(0.12, 0.12, 1.6), 0, 1.9, 1.6, WOOD_D, s(4));
    } },
    well: { size: [1.4, 1.4, 4.6], make(g, c, s) {
      part(g, C(1.4, 1.4, 1.6, 12), 0, 0.8, 0, c || 0xb9b4aa, s(1));
      part(g, B(0.16, 3.0, 0.16), -1.2, 2.6, 0, WOOD_D, s(2));
      part(g, B(0.16, 3.0, 0.16), 1.2, 2.6, 0, WOOD_D, s(3));
      part(g, CONE(2.0, 1.2, 4), 0, 4.5, 0, 0x8a5a3c, s(4));
    } },
    antenna: { size: [0.6, 0.6, 9.0], make(g, c, s) {
      part(g, C(0.08, 0.12, 8.8, 6), 0, 4.4, 0, METAL, s(1));
      [6.0, 7.2, 8.2].forEach((y, i) => part(g, B(1.2 - i * 0.3, 0.08, 0.08), 0, y, 0, METAL, s(2 + i)));
    } },
    satellite_dish: { size: [1.2, 1.2, 4.0], make(g, c, s) {
      part(g, C(0.1, 0.14, 2.6, 6), 0, 1.3, 0, METAL, s(1));
      const dish = part(g, C(1.3, 0.3, 0.4, 14), 0, 3.1, 0.3, c || 0xdfe6ea, s(2)); dish.rotation.x = 1.0;
    } },
    solar_panel: { size: [2.0, 1.2, 2.6], make(g, c, s) {
      const panel = part(g, B(4.0, 0.1, 2.4), 0, 1.7, 0, c || 0x2f4f7f, s(1)); panel.rotation.x = -0.5;
      part(g, B(0.12, 1.6, 0.12), -1.6, 0.8, 0.6, METAL, s(2));
      part(g, B(0.12, 2.2, 0.12), 1.6, 1.1, -0.6, METAL, s(3));
    } },
    tripod: { size: [0.8, 0.8, 4.6], make(g, c, s) {
      [[-0.5, -0.4], [0.5, -0.4], [0, 0.6]].forEach((p, i) => {
        const leg = part(g, C(0.05, 0.05, 4.3, 6), p[0] * 0.6, 2.1, p[1] * 0.6, DARK, s(1 + i)); leg.rotation.z = p[0] * 0.28; leg.rotation.x = -p[1] * 0.28;
      });
      part(g, B(0.7, 0.5, 0.6), 0, 4.4, 0, c || DARK, s(4));
    } },
    spotlight: { size: [0.8, 0.8, 5.4], make(g, c, s) {
      part(g, C(0.06, 0.08, 4.4, 6), 0, 2.2, 0, DARK, s(1));
      part(g, C(0.6, 0.6, 0.12, 10), 0, 0.06, 0, DARK, s(2));
      const lamp = part(g, C(0.45, 0.3, 0.9, 10), 0, 4.8, 0.1, c || 0xf7da86, s(3)); lamp.rotation.x = 0.9;
    } },
    speaker: { size: [0.7, 0.6, 2.4], make(g, c, s) {
      part(g, B(1.4, 2.4, 1.2), 0, 1.2, 0, c || DARK, s(1));
      const a = part(g, C(0.45, 0.45, 0.08, 12), 0, 1.7, 0.62, METAL, s(2)); a.rotation.x = Math.PI / 2;
      const b = part(g, C(0.25, 0.25, 0.08, 10), 0, 0.7, 0.62, METAL, s(3)); b.rotation.x = Math.PI / 2;
    } },
    mic_stand: { size: [0.4, 0.4, 4.6], make(g, c, s) {
      part(g, C(0.4, 0.45, 0.1, 10), 0, 0.05, 0, DARK, s(1));
      part(g, C(0.04, 0.04, 4.2, 6), 0, 2.2, 0, DARK, s(2));
      part(g, B(0.22, 0.5, 0.22), 0, 4.5, 0, c || METAL, s(3));
    } },
    easel: { size: [1.2, 0.7, 5.0], make(g, c, s) {
      [[-0.9, -0.3], [0.9, -0.3], [0, 0.6]].forEach((p, i) => {
        const leg = part(g, B(0.12, 5.0, 0.12), p[0] * 0.7, 2.5, p[1] * 0.7, WOOD_D, s(1 + i)); leg.rotation.z = p[0] * 0.16; leg.rotation.x = -p[1] * 0.2;
      });
      part(g, B(2.2, 2.8, 0.1), 0, 3.4, 0.12, c || WHITE, s(4));
    } },
    crate: { size: [0.75, 0.75, 1.3], make(g, c, s) {
      part(g, B(1.5, 1.3, 1.5), 0, 0.65, 0, c || 0xd4b68c, s(1));
      part(g, B(1.56, 0.14, 1.56), 0, 0.3, 0, WOOD_D, s(2));
      part(g, B(1.56, 0.14, 1.56), 0, 1.0, 0, WOOD_D, s(3));
    } },
    barrel: { size: [0.6, 0.6, 1.5], make(g, c, s) {
      part(g, C(0.6, 0.6, 1.5, 12), 0, 0.75, 0, c || 0x9a6b48, s(1));
      part(g, C(0.63, 0.63, 0.1, 12), 0, 0.35, 0, DARK, s(2));
      part(g, C(0.63, 0.63, 0.1, 12), 0, 1.15, 0, DARK, s(3));
    } },
    box_stack: { size: [1.3, 1.0, 2.6], make(g, c, s) {
      part(g, B(2.0, 1.3, 1.6), -0.2, 0.65, 0, c || 0xd4b68c, s(1));
      part(g, B(1.4, 1.2, 1.3), 0.3, 1.9, 0.1, 0xe3c9a4, s(2));
      part(g, B(0.9, 0.8, 0.9), -0.9, 0.4, 1.0, 0xc9a382, s(3));
    } },
    gurney: { size: [1.1, 2.8, 2.9], make(g, c, s) {
      part(g, B(2.2, 0.3, 5.6), 0, 2.2, 0, METAL, s(1));
      part(g, B(2.0, 0.4, 5.2), 0, 2.55, 0, c || WHITE, s(2));
      part(g, B(1.4, 0.25, 1.0), 0, 2.85, -2.0, 0xe8ecf2, s(3));
      [[-0.9, -2.4], [0.9, -2.4], [-0.9, 2.4], [0.9, 2.4]].forEach((p, i) => part(g, B(0.12, 2.0, 0.12), p[0], 1.0, p[1], DARK, s(4 + i)));
    } },
    laptop: { size: [0.6, 0.4, 0.85], solid: false, make(g, c, s) {
      part(g, B(1.2, 0.06, 0.8), 0, 0.03, 0, c || METAL, s(1));
      const scr = part(g, B(1.2, 0.8, 0.05), 0, 0.42, -0.45, c || METAL, s(2)); scr.rotation.x = -0.25;
      attachLiveScreenSurface(g, 1.08, 0.68, [0, 0.43, -0.41], [-0.25, 0, 0], false);
    } },
    books: { size: [0.5, 0.4, 0.5], solid: false, make(g, c, s) {
      part(g, B(0.9, 0.16, 0.7), 0, 0.08, 0, c || 0x7db3cf, s(1));
      part(g, B(0.8, 0.14, 0.6), 0.03, 0.23, 0, 0xe08d72, s(2));
      part(g, B(0.85, 0.14, 0.65), -0.02, 0.37, 0, 0xf2d179, s(3));
    } },
    papers: { size: [0.5, 0.4, 0.12], solid: false, make(g, c, s) {
      part(g, B(0.9, 0.12, 0.7), 0, 0.06, 0, c || WHITE, s(1));
    } },
    briefcase: { size: [0.65, 0.15, 1.05], make(g, c, s) {
      part(g, B(1.3, 0.95, 0.3), 0, 0.48, 0, c || 0x6f4e37, s(1));
      part(g, B(0.5, 0.1, 0.1), 0, 1.0, 0, DARK, s(2));
    } },
    bag: { size: [0.5, 0.25, 1.3], make(g, c, s) {
      part(g, B(1.0, 1.2, 0.5), 0, 0.6, 0, c || 0x8a6f5a, s(1));
      part(g, B(0.5, 0.14, 0.1), 0, 1.27, 0, DARK, s(2));
    } },
    bottle: { size: [0.2, 0.2, 1.1], make(g, c, s) {
      part(g, C(0.18, 0.2, 0.8, 8), 0, 0.4, 0, c || 0x7fb38a, s(1));
      part(g, C(0.07, 0.1, 0.3, 6), 0, 0.95, 0, c || 0x7fb38a, s(2));
    } },
    cup: { size: [0.2, 0.2, 0.4], make(g, c, s) {
      part(g, C(0.2, 0.16, 0.4, 8), 0, 0.2, 0, c || WHITE, s(1));
    } },
    tray: { size: [0.8, 0.5, 0.1], make(g, c, s) {
      part(g, B(1.6, 0.08, 1.0), 0, 0.04, 0, c || METAL, s(1));
    } },
    trophy: { size: [0.3, 0.3, 1.2], make(g, c, s) {
      part(g, B(0.5, 0.2, 0.5), 0, 0.1, 0, DARK, s(1));
      part(g, C(0.06, 0.08, 0.5, 6), 0, 0.45, 0, c || 0xe6be52, s(2));
      part(g, C(0.3, 0.14, 0.5, 10), 0, 0.95, 0, c || 0xe6be52, s(3));
    } },
    cash: { size: [0.5, 0.3, 0.3], make(g, c, s) {
      part(g, B(0.9, 0.14, 0.5), 0, 0.07, 0, c || 0x8db57a, s(1));
      part(g, B(0.9, 0.14, 0.5), 0.04, 0.21, 0.02, c || 0x7fa66c, s(2));
    } },
    key: { size: [0.2, 0.1, 0.1], make(g, c, s) {
      part(g, B(0.4, 0.06, 0.18), 0, 0.03, 0, c || 0xe6be52, s(1));
    } },
    phone: { size: [0.24, 0.08, 0.78], solid: false, make(g, c, s) {
      // Clean, slim, human-scaled hand-sketched smartphone (no blocky cubes)
      part(g, B(0.44, 0.78, 0.045), 0, 0.39, 0, c || 0x2f333c, s(1));
      attachLiveScreenSurface(g, 0.39, 0.69, [0, 0.39, 0.028], null, true);
    } },
    rifle: { size: [0.22, 0.14, 2.2], solid: false, make(g, c, s) {
      part(g, B(0.14, 0.22, 0.95), 0, 0.14, -0.55, WOOD_D, s(1));
      part(g, B(0.12, 0.16, 0.45), 0, 0.18, 0.10, DARK, s(2));
      const brl = part(g, C(0.04, 0.04, 1.35, 8), 0, 0.22, 0.85, 0x262930, s(3)); brl.rotation.x = Math.PI / 2;
    } },
    remote: { size: [0.16, 0.08, 0.52], solid: false, make(g, c, s) {
      // Slim hand-sketched TV remote with red power button
      part(g, B(0.20, 0.06, 0.56), 0, 0.03, 0, c || 0x3a3d45, s(1));
      part(g, B(0.05, 0.03, 0.05), -0.05, 0.07, -0.20, 0xd4473d, s(2));
      part(g, B(0.12, 0.025, 0.22), 0, 0.068, 0.04, 0x626874, s(3));
    } },
    house: { size: [4.8, 4.2, 8.6], make(g, c, s) {
      // Richly hand-sketched brick & wood cottage/house (matching Zelva / Zack D. Films sketchbook warmth!)
      part(g, B(9.2, 5.8, 8.0), 0, 2.9, 0, c || 0xe2c7a2, s(1), { map: getPaperHatchTexture() });
      if (typeof THREE !== 'undefined' && THREE.Shape && THREE.ExtrudeGeometry) {
        const gShp = new THREE.Shape();
        gShp.moveTo(-4.6, 0); gShp.lineTo(4.6, 0); gShp.lineTo(0, 2.55); gShp.closePath();
        const gGeo = new THREE.ExtrudeGeometry(gShp, { depth: 8.0, bevelEnabled: false });
        gGeo.translate(0, 5.75, -4.0);
        part(g, gGeo, 0, 0, 0, c || 0xe2c7a2, s(31), { map: getPaperHatchTexture() });
      }
      part(g, B(9.5, 0.35, 8.3), 0, 0.18, 0, 0x7c746a, s(11)); // stone foundation
      const rfL = part(g, B(6.0, 0.45, 8.8), -2.4, 6.95, 0, 0xb24a38, s(2), { map: getPaperHatchTexture() }); rfL.rotation.z = 0.48;
      const rfR = part(g, B(6.0, 0.45, 8.8), 2.4, 6.95, 0, 0xb24a38, s(3), { map: getPaperHatchTexture() }); rfR.rotation.z = -0.48;
      part(g, B(1.2, 2.6, 1.2), 2.8, 7.8, -1.6, 0x8a4838, s(4), { map: getPaperHatchTexture() });
      // Wood front door + warm framed mullion windows
      part(g, B(1.8, 3.2, 0.16), 0, 1.6, 4.06, 0x7c4e2e, s(5), { map: getPaperHatchTexture() });
      [[-2.7, 3.7], [2.7, 3.7], [-2.7, 1.6], [2.7, 1.6]].forEach(([wx, wy], wi) => {
        part(g, B(1.9, 1.6, 0.14), wx, wy, 4.05, 0x7db3d8, s(6 + wi));
        part(g, B(1.95, 0.12, 0.18), wx, wy, 4.08, 0xf2eadc, s(14 + wi));
        part(g, B(0.12, 1.65, 0.18), wx, wy, 4.08, 0xf2eadc, s(18 + wi));
      });
    } },
    house_cutaway: { size: [5.4, 4.2, 9.2], solid: false, make(g, c, s) {
      // Richly illustrated 3D cutaway house (open-plan interior with wood floor, cozy rug, warm walls, mullion windows — NO center wall slicing characters!)
      part(g, B(10.8, 0.35, 8.4), 0, 0.18, 0, 0x9b724c, s(1), { map: getPaperHatchTexture() }); // warm wood plank floor
      part(g, B(6.8, 0.06, 4.8), 0, 0.38, 0.2, 0xc8644e, s(13));                          // cozy living room rug
      part(g, B(10.8, 6.8, 0.35), 0, 3.4, -4.0, c || 0xe0c8a4, s(2), { map: getStudyWallpaperTexture() });                     // warm ochre interior back wall
      part(g, B(10.6, 0.45, 0.12), 0, 0.55, -3.80, 0x6e4e34, s(14));                      // wood baseboard trim
      part(g, B(0.35, 6.8, 8.4), -5.25, 3.4, 0, 0xd4b992, s(3));                          // warm left interior wall
      part(g, B(0.35, 6.8, 8.4), 5.25, 3.4, 0, 0xd4b992, s(4));                           // warm right interior wall
      // Cozy framed wall art & wooden bookshelf inside back wall
      part(g, B(2.2, 1.5, 0.14), 0, 4.4, -3.78, 0x7c5032, s(15));
      part(g, B(1.85, 1.18, 0.16), 0, 4.4, -3.74, 0x82b29a, s(16));
      // Sealed triangular back gable wall under pitched roof
      if (typeof THREE !== 'undefined' && THREE.Shape && THREE.ExtrudeGeometry) {
        const bShp = new THREE.Shape();
        bShp.moveTo(-5.4, 0); bShp.lineTo(5.4, 0); bShp.lineTo(0, 2.75); bShp.closePath();
        const bGeo = new THREE.ExtrudeGeometry(bShp, { depth: 0.35, bevelEnabled: false });
        bGeo.translate(0, 6.75, -4.18);
        part(g, bGeo, 0, 0, 0, c || 0xe0c8a4, s(32), { map: getPaperHatchTexture() });
      }
      // Pitched terracotta wood-shingle roof
      const rfL = part(g, B(6.7, 0.45, 9.0), -2.8, 8.2, 0, 0xb24a38, s(7), { map: getPaperHatchTexture() }); rfL.rotation.z = 0.46;
      const rfR = part(g, B(6.7, 0.45, 9.0), 2.8, 8.2, 0, 0xb24a38, s(8), { map: getPaperHatchTexture() }); rfR.rotation.z = -0.46;
      // Sunlit mullion windows on back wall
      [[-3.1, 4.3], [3.1, 4.3]].forEach(([wx, wy], wi) => {
        part(g, B(2.2, 1.9, 0.12), wx, wy, -3.78, 0x8cc4e8, s(9 + wi));
        part(g, B(2.25, 0.12, 0.16), wx, wy, -3.75, 0xf4ece0, s(17 + wi));
        part(g, B(0.12, 1.95, 0.16), wx, wy, -3.75, 0xf4ece0, s(19 + wi));
      });
      // Full sketched brick front facade group — starts SOLID, fades out smoothly on `reveal_interior`, fades back in smoothly on exit!
      const facade = new THREE.Group();
      facade.name = 'frontFacade';
      part(facade, B(10.8, 6.8, 0.35), 0, 3.4, 4.05, c || 0xe2c7a2, s(21), { map: getPaperHatchTexture() });
      if (typeof THREE !== 'undefined' && THREE.Shape && THREE.ExtrudeGeometry) {
        const fShp = new THREE.Shape();
        fShp.moveTo(-5.4, 0); fShp.lineTo(5.4, 0); fShp.lineTo(0, 2.75); fShp.closePath();
        const fGeo = new THREE.ExtrudeGeometry(fShp, { depth: 0.35, bevelEnabled: false });
        fGeo.translate(0, 6.75, 3.88);
        part(facade, fGeo, 0, 0, 0, c || 0xe2c7a2, s(33), { map: getPaperHatchTexture() });
      }
      part(facade, B(1.9, 3.3, 0.16), 0, 1.65, 4.26, 0x7c4e2e, s(22), { map: getPaperHatchTexture() });
      [[-3.0, 3.6], [3.0, 3.6]].forEach(([wx, wy], wi) => {
        part(facade, B(2.1, 1.8, 0.14), wx, wy, 4.25, 0x7db3d8, s(23 + wi));
        part(facade, B(2.15, 0.12, 0.18), wx, wy, 4.28, 0xf2eadc, s(25 + wi));
        part(facade, B(0.12, 1.85, 0.18), wx, wy, 4.28, 0xf2eadc, s(27 + wi));
      });
      g.add(facade);
    } },
    train_tracks: { size: [2.4, 17.0, 0.35], solid: false, make(g, c, s) {
      // Ballast gravel bed + wooden railway sleepers/ties + twin steel rails
      part(g, B(4.8, 0.14, 34.0), 0, 0.07, 0, c || 0x6f6960, s(1));
      for (let zi = -16; zi <= 16; zi += 1.45) {
        part(g, B(3.9, 0.14, 0.34), 0, 0.18, zi, 0x5c422c, s(200 + Math.round(zi * 10)));
      }
      part(g, B(0.18, 0.22, 34.0), -1.45, 0.30, 0, 0x8d959e, s(2));
      part(g, B(0.18, 0.22, 34.0), 1.45, 0.30, 0, 0x8d959e, s(3));
    } },
    train: { size: [2.2, 10.5, 4.6], make(g, c, s) {
      // Detailed 3D sketched commuter/express train (front faces +Z, rounded cab, windows, doors, bogies, tracks-ready!)
      const bodyCol = c || 0xd6dce4;
      const stripeCol = 0x2d5a88;
      // Lead car undercarriage & bogie frames
      part(g, B(3.0, 0.55, 11.2), 0, 0.85, 0.4, 0x2c3038, s(1));
      // Main passenger/express fuselage + sloped aerodynamic nose
      part(g, B(3.3, 2.9, 9.8), 0, 2.55, -0.3, bodyCol, s(2));
      const nose = part(g, B(3.26, 2.35, 2.2), 0, 2.15, 5.2, bodyCol, s(3)); nose.rotation.x = 0.28;
      // Accent livery stripe along sides & front
      part(g, B(3.36, 0.42, 10.2), 0, 1.95, 0.1, stripeCol, s(4));
      // Roof fairing + AC pods + pantograph bar
      part(g, B(2.6, 0.38, 9.4), 0, 4.18, -0.3, 0x8f98a4, s(5));
      part(g, B(1.8, 0.28, 2.0), 0, 4.46, 1.8, 0x626a75, s(6));
      part(g, B(1.8, 0.28, 2.0), 0, 4.46, -2.6, 0x626a75, s(7));
      // Dark tinted windshield + glowing warm headlight + destination board
      const ws = part(g, B(2.6, 1.05, 0.16), 0, 3.05, 5.65, 0x1e2c3e, s(8)); ws.rotation.x = 0.28;
      part(g, C(0.24, 0.24, 0.18, 10), -0.95, 1.62, 6.22, 0xf8e28c, s(9)).rotation.x = Math.PI / 2;
      part(g, C(0.24, 0.24, 0.18, 10), 0.95, 1.62, 6.22, 0xf8e28c, s(10)).rotation.x = Math.PI / 2;
      part(g, B(1.4, 0.32, 0.14), 0, 3.75, 5.1, 0x181c24, s(11));
      // Recessed side passenger windows + sliding doors along both sides
      [-3.6, -1.6, 0.4, 2.4, 3.9].forEach((wz, wi) => {
        part(g, B(3.38, 0.95, 1.25), 0, 2.92, wz, 0x223346, s(20 + wi));
      });
      part(g, B(3.40, 2.25, 1.35), 0, 2.35, -0.6, 0x526478, s(30));
      // Second coupled passenger coach behind (-11.6z)
      part(g, B(1.6, 0.45, 1.4), 0, 1.15, -5.8, 0x262930, s(31));
      part(g, B(3.0, 0.55, 9.6), 0, 0.85, -11.4, 0x2c3038, s(32));
      part(g, B(3.3, 2.9, 9.6), 0, 2.55, -11.4, bodyCol, s(33));
      part(g, B(3.36, 0.42, 9.6), 0, 1.95, -11.4, stripeCol, s(34));
      part(g, B(2.6, 0.38, 9.2), 0, 4.18, -11.4, 0x8f98a4, s(35));
      [-14.6, -12.6, -10.2, -8.2].forEach((wz, wi) => {
        part(g, B(3.38, 0.95, 1.25), 0, 2.92, wz, 0x223346, s(40 + wi));
      });
      // Steel rail wheels along both sides
      [4.2, 2.6, -3.2, -4.8, -7.8, -9.4, -13.4, -15.0].forEach((wz, wi) => {
        const wl = part(g, C(0.52, 0.52, 0.22, 10), -1.52, 0.52, wz, 0x20232a, s(60 + wi)); wl.rotation.z = Math.PI / 2;
        const wr = part(g, C(0.52, 0.52, 0.22, 10), 1.52, 0.52, wz, 0x20232a, s(80 + wi)); wr.rotation.z = Math.PI / 2;
      });
    } },
    airplane: { size: [7.5, 6.8, 4.4], solid: false, make(g, c, s) {
      // 3D sketched airliner fuselage, swept wings, tail fin & rear engines
      const body = part(g, C(1.25, 1.25, 12.6, 12), 0, 2.4, 0, c || 0xe8edf2, s(1)); body.rotation.x = Math.PI / 2;
      const nose = part(g, C(0.35, 1.25, 2.2, 10), 0, 2.4, 7.2, c || 0xe8edf2, s(2)); nose.rotation.x = Math.PI / 2;
      const wingL = part(g, B(7.2, 0.22, 2.4), -4.2, 2.1, 0.2, 0xcad4de, s(3)); wingL.rotation.y = 0.26;
      const wingR = part(g, B(7.2, 0.22, 2.4), 4.2, 2.1, 0.2, 0xcad4de, s(4)); wingR.rotation.y = -0.26;
      part(g, B(0.28, 3.2, 2.4), 0, 4.2, -5.2, 0x2e5e96, s(5));       // vertical tail fin
      part(g, B(4.2, 0.20, 1.3), 0, 5.2, -5.4, 0xcad4de, s(6));       // horizontal T-tail
      part(g, B(1.8, 0.55, 0.4), 0, 2.85, 6.4, 0x243448, s(7));       // cockpit windshield
    } },
    cliff: { size: [8.0, 5.5, 7.0], make(g, c, s) {
      // Dramatic terraced 3D rock cliff edge & canyon drop-off
      part(g, B(16.0, 5.2, 10.0), 0, 2.6, -2.0, c || 0x8d7f70, s(1));
      part(g, B(15.6, 0.65, 10.4), 0, 5.35, -2.0, 0x6f8c56, s(2));    // grassy cliff top
      part(g, B(6.2, 3.8, 4.2), -5.0, 1.9, 4.2, 0x7a6d60, s(3));      // jutting rock ledge
      part(g, B(5.4, 2.6, 3.6), 5.2, 1.3, 4.0, 0x7a6d60, s(4));
    } },
    wrecking_ball: { size: [2.6, 2.6, 10.5], solid: false, make(g, c, s) {
      // Tall 3D sketched demolition crane boom + cable + heavy iron wrecking ball
      part(g, B(2.6, 1.8, 3.2), 0, 0.9, 0, c || 0xd4a438, s(1));      // crane cab base
      const boom = part(g, B(0.65, 10.8, 0.65), 0, 5.8, 2.8, 0xc8962e, s(2)); boom.rotation.x = 0.46;
      const pend = new THREE.Group();
      pend.position.set(0, 10.2, 5.2);
      pend.name = 'pendulum';
      part(pend, C(0.06, 0.06, 5.4, 6), 0, -2.7, 0, 0x24262c, s(3));
      part(pend, SPH(1.15), 0, -5.6, 0, 0x3b404c, s(4), { thresholdAngle: 48, opacity: 0.35 });
      g.add(pend);
    } },
    water_zone: { size: [17.0, 8.5, 0.2], solid: false, make(g, c, s) {
      // Wide 3D sketched blue ocean water surface with white foam shoreline & wave crests
      part(g, B(34.0, 0.14, 17.0), 0, 0.07, 0, c || 0x5c9ac4, s(1));
      part(g, B(34.0, 0.16, 1.1), 0, 0.09, 8.1, 0xe8f2f8, s(2)); // white surf foam along beach edge
      [-5.5, -2.0, 1.8, 5.0].forEach((wz, wi) => {
        part(g, B(10.0 + (wi % 2) * 6, 0.18, 0.28), (wi % 2 ? -5 : 5), 0.10, wz, 0xd8ecf8, s(10 + wi));
      });
    } },
    fire: { size: [1.8, 1.8, 4.2], solid: false, make(g, c, s) {
      // Vivid multi-layered hand-sketched 3D flames (orange/red/gold) + dark rising charcoal smoke
      const flames = new THREE.Group();
      flames.name = 'flameCluster';
      const specs = [
        [0, 1.6, 0, 1.25, 3.4, 0xff521b],
        [-0.95, 1.25, 0.35, 0.95, 2.7, 0xff8c1a],
        [0.95, 1.2, 0.25, 0.95, 2.6, 0xe63214],
        [0.18, 1.85, 0.55, 0.72, 2.9, 0xffd23f],
        [-0.48, 1.15, 0.48, 0.78, 2.3, 0xffae19]
      ];
      specs.forEach(([fx, fy, fz, fr, fh, col], fi) => {
        const cone = part(flames, C(0.04, fr, fh, 7), fx, fy, fz, col, s(1 + fi));
        cone.userData.baseY = fy;
        cone.traverse(o => { if (o.isMesh && o.material && o.material.color) o.material.color.setHex(col); });
      });
      g.add(flames);
      const smoke = new THREE.Group();
      smoke.name = 'smokePlume';
      [[0, 3.8, -0.2, 0.95], [-0.65, 4.9, 0.1, 1.15], [0.55, 6.0, -0.2, 1.3]].forEach(([sx, sy, sz, sr], si) => {
        const pf = part(smoke, SPH(sr), sx, sy, sz, 0x3b3d44, s(20 + si));
        pf.userData.baseY = sy;
        pf.traverse(o => { if (o.isMesh && o.material && o.material.color) o.material.color.setHex(0x3b3d44); });
      });
      g.add(smoke);
    } },
    smoke: { size: [1.8, 1.8, 6.2], solid: false, make(g, c, s) {
      const smoke = new THREE.Group();
      smoke.name = 'smokePlume';
      [[0, 1.6, 0, 1.0], [-0.5, 3.0, 0.3, 1.25], [0.55, 4.5, -0.2, 1.45], [-0.2, 5.9, 0.15, 1.6]].forEach(([sx, sy, sz, sr], si) => {
        const pf = part(smoke, SPH(sr), sx, sy, sz, c || 0x45474e, s(1 + si));
        pf.userData.baseY = sy;
      });
      g.add(smoke);
    } },
    bridge: { size: [8.0, 2.4, 5.2], solid: false, make(g, c, s) {
      // 3D sketched steel truss bridge span
      part(g, B(16.0, 0.55, 4.4), 0, 0.28, 0, c || 0x7c828a, s(1));
      part(g, B(16.0, 0.35, 0.35), 0, 4.6, -2.0, 0x566474, s(2));
      part(g, B(16.0, 0.35, 0.35), 0, 4.6, 2.0, 0x566474, s(3));
      [-7.2, -3.6, 0, 3.6, 7.2].forEach((bx, bi) => {
        part(g, B(0.35, 4.4, 0.35), bx, 2.4, -2.0, 0x566474, s(10 + bi));
        part(g, B(0.35, 4.4, 0.35), bx, 2.4, 2.0, 0x566474, s(20 + bi));
      });
    } },
    throne: { size: [2.4, 1.8, 7.6], make(g, c, s) {
      // Ornate royal teal-and-gold arched palace throne
      part(g, B(4.4, 1.4, 3.0), 0, 0.7, 0, 0x26748a, s(1));         // cushioned base
      part(g, B(4.6, 0.28, 3.2), 0, 1.5, 0, 0xd8a838, s(2));        // gold seat trim
      part(g, B(4.2, 5.4, 0.45), 0, 4.2, -1.3, 0x1d5f74, s(3));     // tall royal teal back
      part(g, B(4.8, 0.45, 0.55), 0, 7.0, -1.3, 0xd8a838, s(4));    // gold crown arch top
      part(g, C(0.55, 0.55, 0.3, 10), 0, 7.6, -1.3, 0xe2b846, s(5));// finial crest
      part(g, B(0.55, 1.4, 2.8), -2.0, 2.1, 0, 0xd8a838, s(6));     // left gold armrest
      part(g, B(0.55, 1.4, 2.8), 2.0, 2.1, 0, 0xd8a838, s(7));      // right gold armrest
    } },
    stone_bag: { size: [0.55, 0.55, 0.95], solid: false, make(g, c, s) {
      // Royal purple velvet drawstring pouch with gold cord
      part(g, C(0.42, 0.52, 0.78, 10), 0, 0.39, 0, c || 0x5a3cc4, s(1));
      part(g, C(0.46, 0.46, 0.12, 10), 0, 0.72, 0, 0xe4be46, s(2)); // gold drawstring band
      part(g, C(0.48, 0.38, 0.22, 10), 0, 0.88, 0, c || 0x5a3cc4, s(3)); // ruffled top opening
    } },
    stone_white: { size: [0.22, 0.22, 0.16], solid: false, make(g, c, s) {
      part(g, SPH(0.20), 0, 0.14, 0, c || 0xf6f4ee, s(1));
    } },
    stone_black: { size: [0.22, 0.22, 0.16], solid: false, make(g, c, s) {
      part(g, SPH(0.20), 0, 0.14, 0, c || 0x22242c, s(1));
    } },
    red_pillow: { size: [0.9, 0.65, 0.22], solid: false, make(g, c, s) {
      part(g, B(1.6, 0.18, 1.1), 0, 0.09, 0, c || 0xa6343c, s(1));
      part(g, B(1.68, 0.08, 1.18), 0, 0.06, 0, 0xd8b042, s(2));
    } },
    candle_stand: { size: [0.45, 0.45, 5.2], make(g, c, s) {
      part(g, C(0.45, 0.55, 0.25, 8), 0, 0.12, 0, 0xd4a63c, s(1));
      part(g, C(0.10, 0.14, 4.4, 8), 0, 2.3, 0, 0xd4a63c, s(2));
      part(g, C(0.38, 0.22, 0.25, 8), 0, 4.6, 0, 0xe0b648, s(3));
      part(g, SPH(0.24), 0, 5.0, 0, 0xffe478, s(4));                // warm candle flame
    } },
    open_book: { size: [0.95, 0.65, 0.18], solid: false, make(g, c, s) {
      // Edward de Bono's 1967 open blue-bound notebook
      part(g, B(1.85, 0.06, 1.25), 0, 0.03, 0, c || 0x2d5da8, s(1));
      part(g, B(0.84, 0.10, 1.14), -0.45, 0.08, 0, 0xf6f2e8, s(2));
      part(g, B(0.84, 0.10, 1.14), 0.45, 0.08, 0, 0xf6f2e8, s(3));
      part(g, B(0.70, 0.05, 0.07), 0, 0.15, -0.46, 0x282b34, s(4)); // pen resting on top
    } },
    dog: { size: [0.55, 1.15, 1.45], solid: false, make(g, c, s) {
      // Hand-sketched German Shepherd / dog (front faces +Z)
      const fur = c || 0x9c6e44, dark = 0x3b2c20;
      part(g, B(0.62, 0.58, 1.38), 0, 0.88, 0, fur, s(1));           // torso
      part(g, B(0.56, 0.36, 0.72), 0, 1.06, -0.15, dark, s(2));      // dark saddle back
      part(g, B(0.46, 0.46, 0.54), 0, 1.34, 0.68, fur, s(3));        // head
      part(g, B(0.26, 0.22, 0.36), 0, 1.24, 1.02, dark, s(4));       // snout
      part(g, B(0.11, 0.28, 0.08), -0.16, 1.66, 0.60, dark, s(5));   // pointed left ear
      part(g, B(0.11, 0.28, 0.08), 0.16, 1.66, 0.60, dark, s(6));    // pointed right ear
      const tail = part(g, B(0.12, 0.12, 0.66), 0, 1.02, -0.92, dark, s(7)); tail.rotation.x = 0.45;
      [[-0.20, 0.48], [0.20, 0.48], [-0.20, -0.46], [0.20, -0.46]].forEach(([lx, lz], li) => {
        part(g, B(0.15, 0.62, 0.16), lx, 0.31, lz, fur, s(10 + li));
      });
    } },
    cat: { size: [0.40, 0.85, 0.98], solid: false, make(g, c, s) {
      const fur = c || 0xd4965a;
      part(g, B(0.42, 0.42, 0.92), 0, 0.56, 0, fur, s(1));
      part(g, B(0.38, 0.36, 0.38), 0, 0.86, 0.48, fur, s(2));
      part(g, B(0.09, 0.18, 0.06), -0.13, 1.08, 0.46, fur, s(3));
      part(g, B(0.09, 0.18, 0.06), 0.13, 1.08, 0.46, fur, s(4));
      const tail = part(g, B(0.08, 0.68, 0.08), 0, 0.92, -0.52, fur, s(5)); tail.rotation.x = -0.35;
      [[-0.14, 0.30], [0.14, 0.30], [-0.14, -0.30], [0.14, -0.30]].forEach(([lx, lz], li) => {
        part(g, B(0.10, 0.38, 0.10), lx, 0.19, lz, fur, s(10 + li));
      });
    } },
    meerkat: { size: [0.32, 0.32, 1.25], solid: false, make(g, c, s) {
      // Upright-standing desert meerkat on hind legs with dark eye patches & tail prop
      const fur = c || 0xc8a472, dark = 0x3b2d22;
      part(g, B(0.34, 0.72, 0.30), 0, 0.56, 0, fur, s(1));
      part(g, B(0.30, 0.28, 0.30), 0, 1.04, 0.04, fur, s(2));
      part(g, B(0.12, 0.10, 0.18), 0, 1.00, 0.22, dark, s(3));
      part(g, B(0.09, 0.26, 0.09), -0.14, 0.72, 0.16, fur, s(4));
      part(g, B(0.09, 0.26, 0.09), 0.14, 0.72, 0.16, fur, s(5));
      part(g, B(0.12, 0.22, 0.16), -0.10, 0.11, 0.04, fur, s(6));
      part(g, B(0.12, 0.22, 0.16), 0.10, 0.11, 0.04, fur, s(7));
      const tail = part(g, B(0.08, 0.08, 0.55), 0, 0.22, -0.28, dark, s(8)); tail.rotation.x = 0.5;
    } },
    horse: { size: [0.95, 2.2, 3.2], solid: false, make(g, c, s) {
      const fur = c || 0x7c4e2e, mane = 0x2c1e16;
      part(g, B(1.05, 1.05, 2.35), 0, 1.95, 0, fur, s(1));
      const neck = part(g, B(0.48, 1.25, 0.58), 0, 2.65, 1.15, fur, s(2)); neck.rotation.x = 0.38;
      part(g, B(0.46, 0.52, 0.92), 0, 3.12, 1.62, fur, s(3));
      part(g, B(0.16, 1.05, 0.16), 0, 2.82, 0.92, mane, s(4));
      part(g, B(0.16, 1.15, 0.16), 0, 1.68, -1.28, mane, s(5));
      [[-0.34, 0.85], [0.34, 0.85], [-0.34, -0.85], [0.34, -0.85]].forEach(([lx, lz], li) => {
        part(g, B(0.22, 1.45, 0.22), lx, 0.72, lz, fur, s(10 + li));
      });
    } },
    bear: { size: [1.15, 1.9, 2.2], solid: false, make(g, c, s) {
      const fur = c || 0x5c3e2a;
      part(g, B(1.35, 1.18, 2.05), 0, 1.28, 0, fur, s(1));
      part(g, B(0.82, 0.78, 0.82), 0, 1.68, 1.12, fur, s(2));
      part(g, B(0.42, 0.34, 0.42), 0, 1.54, 1.58, 0x3b2618, s(3));
      part(g, B(0.18, 0.18, 0.10), -0.32, 2.12, 1.02, fur, s(4));
      part(g, B(0.18, 0.18, 0.10), 0.32, 2.12, 1.02, fur, s(5));
      [[-0.44, 0.68], [0.44, 0.68], [-0.44, -0.68], [0.44, -0.68]].forEach(([lx, lz], li) => {
        part(g, B(0.34, 0.78, 0.34), lx, 0.39, lz, fur, s(10 + li));
      });
    } },
    bird: { size: [0.85, 0.55, 0.65], solid: false, make(g, c, s) {
      const col = c || 0x4b749f;
      part(g, B(0.32, 0.28, 0.58), 0, 0.35, 0, col, s(1));
      part(g, B(0.22, 0.22, 0.24), 0, 0.52, 0.32, col, s(2));
      part(g, B(0.08, 0.08, 0.18), 0, 0.50, 0.48, 0xe2a832, s(3));
      const wL = part(g, B(0.72, 0.06, 0.32), -0.48, 0.42, 0, col, s(4)); wL.rotation.z = 0.22;
      const wR = part(g, B(0.72, 0.06, 0.32), 0.48, 0.42, 0, col, s(5)); wR.rotation.z = -0.22;
    } },
    deer: { size: [0.75, 1.75, 2.6], solid: false, make(g, c, s) {
      const fur = c || 0xa6784c;
      part(g, B(0.76, 0.78, 1.85), 0, 1.62, 0, fur, s(1));
      const neck = part(g, B(0.34, 0.96, 0.38), 0, 2.24, 0.86, fur, s(2)); neck.rotation.x = 0.3;
      part(g, B(0.34, 0.36, 0.64), 0, 2.66, 1.16, fur, s(3));
      part(g, B(0.06, 0.65, 0.06), -0.18, 3.08, 1.04, 0x5c4a38, s(4));
      part(g, B(0.06, 0.65, 0.06), 0.18, 3.08, 1.04, 0x5c4a38, s(5));
      [[-0.24, 0.68], [0.24, 0.68], [-0.24, -0.68], [0.24, -0.68]].forEach(([lx, lz], li) => {
        part(g, B(0.14, 1.24, 0.14), lx, 0.62, lz, fur, s(10 + li));
      });
    } },
    shark: { size: [1.2, 2.8, 1.3], solid: false, make(g, c, s) {
      const col = c || 0x5c7286;
      const body = part(g, C(0.45, 0.55, 3.4, 10), 0, 0.72, 0, col, s(1)); body.rotation.x = Math.PI / 2;
      const fin = part(g, B(0.12, 0.92, 0.75), 0, 1.45, -0.1, col, s(2)); fin.rotation.x = -0.35;
      part(g, B(1.85, 0.12, 0.62), 0, 0.55, 0.35, col, s(3));
      part(g, B(0.12, 1.15, 0.68), 0, 0.82, -1.85, col, s(4));
    } },
    ocean_surface: { size: [22.0, 14.0, 0.4], solid: false, make(g, c, s) {
      // Sketched 3D ocean surface plane with sandy shoreline foam lip & wave ridges
      part(g, B(44.0, 0.18, 28.0), 0, 0.09, 0, c || 0x4c8ab8, s(1));
      part(g, B(44.0, 0.22, 1.4), 0, 0.12, 13.8, 0xe8f4fa, s(2)); // white shoreline foam
      [[-9.5, -8.0, 8.5], [7.5, -5.0, 7.0], [-4.0, 1.5, 9.0], [9.0, 6.0, 6.5], [-10.0, 9.5, 7.5]].forEach(([wx, wz, wl], wi) => {
        part(g, B(wl, 0.06, 0.22), wx, 0.17, wz, 0xd8eefc, s(5 + wi));
      });
    } },
    water_ripples: { size: [2.4, 2.4, 0.2], solid: false, make(g, c, s) {
      // Hollow 3D sketched foam ripple rings (NEVER solid flat octagonal pancakes!)
      const T = (R, r, seg) => new THREE.TorusGeometry(R, r, 6, seg || 28);
      const r1 = part(g, T(1.35, 0.055, 28), 0, 0.22, 0, c || 0xeaf6ff, s(1));
      r1.rotation.x = Math.PI / 2;
      r1.name = 'ripple1';
      const r2 = part(g, T(2.35, 0.045, 32), 0, 0.20, 0, 0x9acae6, s(2));
      r2.rotation.x = Math.PI / 2;
      r2.name = 'ripple2';
    } },
    letter: { size: [0.45, 0.3, 0.03], make(g, c, s) {
      part(g, B(0.9, 0.02, 0.6), 0, 0.01, 0, c || WHITE, s(1));
    } },
    clipboard: { size: [0.4, 0.55, 0.08], make(g, c, s) {
      part(g, B(0.8, 0.06, 1.1), 0, 0.03, 0, c || WOOD, s(1));
      part(g, B(0.7, 0.02, 0.9), 0, 0.07, 0.05, WHITE, s(2));
    } },
    box: { size: [0.5, 0.5, 1.0], make(g, c, s) {
      part(g, B(1.0, 1.0, 1.0), 0, 0.5, 0, c || 0xd4b68c, s(1));
    } },
    camera: { size: [0.4, 0.35, 0.5], make(g, c, s) {
      part(g, B(0.8, 0.5, 0.4), 0, 0.25, 0, c || DARK, s(1));
      const lens = part(g, C(0.18, 0.18, 0.3, 10), 0, 0.25, 0.3, METAL, s(2)); lens.rotation.x = Math.PI / 2;
    } },
    globe: { size: [0.5, 0.5, 1.5], make(g, c, s) {
      part(g, C(0.3, 0.35, 0.1, 10), 0, 0.05, 0, WOOD_D, s(1));
      part(g, C(0.04, 0.04, 0.5, 6), 0, 0.35, 0, WOOD_D, s(2));
      part(g, SPH(0.55), 0, 1.0, 0, c || 0x7db3cf, s(3), { thresholdAngle: 48, opacity: 0.28 });
    } },
    telescope: { size: [0.7, 0.7, 4.4], make(g, c, s) {
      [[-0.5, -0.4], [0.5, -0.4], [0, 0.6]].forEach((p, i) => {
        const leg = part(g, C(0.05, 0.05, 3.4, 6), p[0] * 0.6, 1.7, p[1] * 0.6, WOOD_D, s(1 + i)); leg.rotation.z = p[0] * 0.3; leg.rotation.x = -p[1] * 0.3;
      });
      const tube = part(g, C(0.28, 0.2, 2.6, 10), 0, 3.7, 0.2, c || 0xe6be52, s(4)); tube.rotation.x = 1.1;
    } },
    microscope: { size: [0.3, 0.3, 1.1], make(g, c, s) {
      part(g, B(0.6, 0.1, 0.6), 0, 0.05, 0, DARK, s(1));
      part(g, B(0.12, 0.8, 0.12), 0, 0.5, -0.2, METAL, s(2));
      const tube = part(g, C(0.08, 0.08, 0.6, 8), 0, 0.8, 0.05, c || METAL, s(3)); tube.rotation.x = 0.5;
    } },
    weights: { size: [1.4, 0.5, 2.6], make(g, c, s) {
      part(g, B(2.8, 0.12, 0.9), 0, 1.2, 0, DARK, s(1));
      part(g, B(0.12, 1.2, 0.12), -1.3, 0.6, 0, DARK, s(2));
      part(g, B(0.12, 1.2, 0.12), 1.3, 0.6, 0, DARK, s(3));
      [[-0.8, 1.6], [0, 1.6], [0.8, 1.6], [-0.8, 2.1], [0, 2.1], [0.8, 2.1]].forEach((p, i) => part(g, B(0.5, 0.36, 0.36), p[0], p[1], 0, c || 0x4a4f5a, s(4 + i)));
    } },
    hoop: { size: [0.6, 0.6, 8.5], make(g, c, s) {
      part(g, C(0.1, 0.12, 7.6, 8), 0, 3.8, 0, DARK, s(1));
      part(g, B(2.4, 1.6, 0.1), 0, 7.7, -0.3, WHITE, s(2));
      const ring = part(g, C(0.5, 0.5, 0.08, 12), 0, 7.1, 0.25, c || 0xe07a42, s(3));
    } },
    drum: { size: [0.8, 0.8, 0.9], make(g, c, s) {
      part(g, C(0.8, 0.8, 0.9, 14), 0, 0.45, 0, c || 0xd65a5a, s(1));
      part(g, C(0.82, 0.82, 0.06, 14), 0, 0.9, 0, WHITE, s(2));
    } },
    guitar: { size: [0.5, 0.2, 3.0], make(g, c, s) {
      part(g, B(0.9, 1.1, 0.25), 0, 0.55, 0, c || 0xc98a4b, s(1));
      part(g, B(0.14, 1.9, 0.1), 0, 2.0, 0, WOOD_D, s(2));
    } },
    house_front: { size: [14, 0.5, 9.5], solid: false, make(g, c, s) {
      const wall = c || 0xd9c7ad;
      // Two facade wings leave the portal's real, animated door leaf unobstructed.
      part(g, B(5.35, 9.0, 0.28), -4.275, 4.5, 0, wall, s(1));
      part(g, B(5.35, 9.0, 0.28), 4.275, 4.5, 0, wall, s(2));
      part(g, B(3.5, 1.75, 0.28), 0, 8.125, 0, wall, s(3));
      // Warm trim, two picture windows, and a modest porch canopy make the approach read as home.
      [-1.72, 1.72].forEach((x, i) => part(g, B(0.12, 7.25, 0.18), x, 3.62, 0.19, 0x765f51, s(4 + i)));
      part(g, B(3.55, 0.13, 0.18), 0, 7.43, 0.19, 0x765f51, s(6));
      [-4.15, 4.15].forEach((x, i) => {
        part(g, B(1.85, 2.05, 0.10), x, 4.65, 0.19, 0x91b8c8, s(7 + i));
        part(g, B(2.02, 0.12, 0.16), x, 4.65, 0.28, 0xf3e7d5, s(9 + i));
        part(g, B(0.12, 2.16, 0.16), x, 4.65, 0.28, 0xf3e7d5, s(11 + i));
      });
      part(g, B(4.6, 0.22, 1.45), 0, 7.68, 0.72, 0x8b6d5a, s(13));
      part(g, B(14.4, 0.28, 1.6), 0, 9.12, -0.34, 0x8d6470, s(14));
    } },
    neighbor_house: { size: [3.3, 0.65, 8.2], solid: false, make(g, c, s) {
      const wall = c || 0xe7d5be;
      part(g, B(6.2, 5.8, 1.1), 0, 3.0, 0, wall, s(1));
      part(g, B(1.25, 2.8, 0.12), 0, 1.45, 0.61, 0x7d6554, s(2));
      part(g, B(0.12, 0.12, 0.18), 0.42, 1.5, 0.72, 0xe6be67, s(3));
      [-1.9, 1.9].forEach((x, i) => {
        part(g, B(1.0, 1.2, 0.12), x, 3.6, 0.61, i ? 0xa8c9d9 : 0xb4c9df, s(4 + i));
        part(g, B(1.1, 0.1, 0.2), x, 3.6, 0.72, 0xf2eee5, s(6 + i));
        part(g, B(0.1, 1.25, 0.2), x, 3.6, 0.72, 0xf2eee5, s(8 + i));
      });
      const left = part(g, B(4.0, 0.18, 2.2), -1.35, 6.55, 0, c || 0x8d6470, s(10)); left.rotation.z = 0.48;
      const right = part(g, B(4.0, 0.18, 2.2), 1.35, 6.55, 0, c || 0x8d6470, s(11)); right.rotation.z = -0.48;
      part(g, B(0.28, 1.6, 2.1), 0, 7.3, -0.2, 0xb97963, s(12));
    } },
    flower_bed: { size: [1.45, 0.62, 1.25], make(g, c, s) {
      part(g, B(2.8, 0.34, 1.2), 0, 0.18, 0, c || 0x9a7558, s(1));
      const colors = [0xe66e83, 0xf1c75b, 0xb87fcb, 0xf18b55, 0xe9d9e7, 0xd95d71];
      for (let i = 0; i < 6; i++) {
        const x = -1.08 + (i % 3) * 0.88, z = i < 3 ? -0.32 : 0.32, h = 0.62 + (i % 2) * 0.16;
        part(g, C(0.035, 0.035, h, 5), x, 0.34 + h * 0.5, z, 0x628b50, s(2 + i));
        part(g, SPH(0.22), x, 0.34 + h, z, colors[i], s(9 + i));
        part(g, SPH(0.075), x, 0.34 + h, z, 0xf7e7a1, s(15 + i));
      }
    } }
  };

  function buildProp(type, opts = {}) {
    const def = PROPS[type];
    if (!def) return null;
    const g = new THREE.Group();
    g.userData.propType = type;
    const color = hexToInt(opts.color, undefined);
    let base = 4000;
    for (let i = 0; i < type.length; i++) base += type.charCodeAt(i) * (i + 3);
    base = (base + Math.round((opts.seedOffset || 0) * 31)) % 90000;
    def.make(g, color, (i) => kitSeed(base, i));
    const sc = opts.scale || 1;
    if (sc !== 1) g.scale.setScalar(sc);
    return { root: g, type, hx: def.size[0] * sc, hz: def.size[1] * sc, h: def.size[2] * sc, solid: def.solid !== false };
  }

  // A wall with a doorway and a hinged leaf. Local frame: wall spans X, the
  // doorway is centred on the origin, +rotation.y swings the leaf toward -Z.
  function buildDoorWall(opts = {}) {
    const width = opts.width || 12;
    const height = opts.height || 9.5;
    const doorW = opts.doorW || 3.4;
    const doorH = Math.min(opts.doorH || 7.4, height - 0.4);
    const wallColor = hexToInt(opts.color, 0xcfd8e2);
    const leafColor = hexToInt(opts.leafColor, 0x6b3f55);
    const seed = opts.seed || 7001;
    const root = new THREE.Group();
    const sideW = Math.max(0.2, (width - doorW) / 2);
    const wallOpts = { passes: 2, opacity: 0.36, paperFill: 0xeeede6, colorFill: wallColor };
    part(root, B(sideW, height, 0.3), -(doorW / 2 + sideW / 2), height / 2, 0, wallColor, seed + 1, wallOpts);
    part(root, B(sideW, height, 0.3), (doorW / 2 + sideW / 2), height / 2, 0, wallColor, seed + 2, wallOpts);
    const lintelH = Math.max(0.2, height - doorH);
    part(root, B(doorW, lintelH, 0.3), 0, doorH + lintelH / 2, 0, wallColor, seed + 3, wallOpts);
    part(root, B(0.3, doorH, 0.44), -(doorW / 2 + 0.02), doorH / 2, 0, 0x5c4a3e, seed + 4);
    part(root, B(0.3, doorH, 0.44), (doorW / 2 + 0.02), doorH / 2, 0, 0x5c4a3e, seed + 5);
    part(root, B(doorW + 0.7, 0.3, 0.44), 0, doorH + 0.15, 0, 0x5c4a3e, seed + 6);
    const pivot = new THREE.Group();
    pivot.position.set(-doorW / 2, 0, 0);
    part(pivot, B(doorW - 0.12, doorH - 0.1, 0.16), doorW / 2, doorH / 2, 0, leafColor, seed + 7, { passes: 4, opacity: 0.68, paperFill: 0xa9a5ad });
    // Set the handle at an actionable human reach height and give it a visible lever that can turn.
    const handleY = Math.min(2.1, doorH * 0.29);
    const handles = [];
    [0.2, -0.2].forEach((side, i) => {
      const handle = new THREE.Group();
      handle.position.set(doorW - 0.55, handleY, side);
      const rosette = part(handle, new THREE.CylinderGeometry(0.17, 0.17, 0.07, 10), 0, 0, 0, 0x8b7353, seed + 8 + i * 3);
      rosette.rotation.x = Math.PI / 2;
      part(handle, new THREE.SphereGeometry(0.13, 8, 8), 0, 0, side > 0 ? 0.06 : -0.06, 0xe6be67, seed + 9 + i * 3);
      part(handle, B(0.46, 0.10, 0.09), -0.22, 0, side > 0 ? 0.08 : -0.08, 0xe6be67, seed + 10 + i * 3, { paperFill: 0xc9b78e });
      pivot.add(handle);
      handles.push(handle);
    });
    root.add(pivot);
    return { root, pivot, handles, doorW, doorH, width, height };
  }

  // A parametric room (or open ground when `exterior`), so a short can have its
  // own set instead of a preset. Local frame: entry at +Z, exit at -Z.
  function buildRoomSet(def = {}) {
    const root = new THREE.Group();
    const size = def.size || [18, 9.5, 20];
    const w = size[0], h = size[1], d = size[2];
    const exterior = Boolean(def.exterior);
    root.userData.sceneType = exterior ? 'EXTERIOR' : 'INTERIOR';
    const floorCol = hexToInt(def.floor || def.ground, exterior ? 0x7b9862 : 0xebeae4);
    const wallCol = hexToInt(def.wall, 0xcfd8e2);
    const ceilCol = hexToInt(def.ceiling, 0xf2f1eb);
    const seed = def.seed || 8101;
    const floor = createSketchProp(new THREE.PlaneGeometry(w, d, Math.max(2, Math.round(w / 4)), Math.max(2, Math.round(d / 4))), {
      thresholdAngle: 1, passes: 1, opacity: exterior ? 0.14 : 0.22, paperFill: 0xf2f1eb, colorFill: floorCol,
      map: exterior ? getCobblestoneTexture() : getPaperHatchTexture(), doubleSide: true, seed
    });
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);
    if (!exterior) {
      if (def.ceiling !== false) {
        const ceil = createSketchProp(new THREE.PlaneGeometry(w, d, Math.max(2, Math.round(w / 4)), Math.max(2, Math.round(d / 4))), {
          thresholdAngle: 1, passes: 1, opacity: 0.22, colorFill: ceilCol, doubleSide: true, seed: seed + 1
        });
        ceil.rotation.x = Math.PI / 2;
        ceil.position.set(0, h, 0);
        root.add(ceil);
      }
      const walls = def.walls || ['back', 'left', 'right'];
      walls.forEach((side, i) => {
        const alongX = side === 'back' || side === 'front';
        const wall = createSketchProp(alongX ? new THREE.BoxGeometry(w, h, 0.3) : new THREE.BoxGeometry(0.3, h, d), {
          passes: 2, opacity: 0.36, paperFill: 0xeeede6, colorFill: wallCol, seed: seed + 10 + i
        });
        if (side === 'back') wall.position.set(0, h / 2, -d / 2);
        else if (side === 'front') wall.position.set(0, h / 2, d / 2);
        else if (side === 'left') wall.position.set(-w / 2, h / 2, 0);
        else if (side === 'right') wall.position.set(w / 2, h / 2, 0);
        else return;
        root.add(wall);
      });
      const arch = def.arch || def.style || null;
      const trimCol = hexToInt(def.trim, arch === 'industrial' || arch === 'vault' ? 0x5c6670 : 0x8f8578);
      // Architectural shell differentiation (non-colliding wall/ceiling trim so rooms never read as identical plain boxes)
      if (arch === 'gallery' || arch === 'studio') {
        const dadoH = arch === 'gallery' ? 2.1 : 1.35;
        ['left', 'right'].forEach((side, si) => {
          if (walls.indexOf(side) === -1) return;
          const sx = side === 'left' ? -w / 2 + 0.18 : w / 2 - 0.18;
          // Dado / chair rail + baseboard + crown molding
          [0.18, dadoH, h - 0.22].forEach((ry, ri) => {
            const rail = createSketchProp(new THREE.BoxGeometry(0.12, ri === 2 ? 0.26 : 0.16, d - 0.4), {
              passes: 1, opacity: 0.42, paperFill: 0xf0eee8, colorFill: trimCol, seed: seed + 40 + si * 10 + ri
            });
            rail.position.set(sx, ry, 0);
            root.add(rail);
          });
          // Fluted pilasters along gallery walls
          if (arch === 'gallery') {
            const step = Math.max(4.5, d / 4);
            for (let pz = -d / 2 + step * 0.6; pz <= d / 2 - step * 0.5; pz += step) {
              const pil = createSketchProp(new THREE.BoxGeometry(0.32, h - 0.4, 0.55), {
                passes: 2, opacity: 0.44, paperFill: 0xf4f2ec, colorFill: trimCol, seed: seed + 90 + Math.round(pz * 7) + si
              });
              pil.position.set(sx + (side === 'left' ? 0.08 : -0.08), h / 2, pz);
              root.add(pil);
            }
          }
        });
        // Overhead coffered beams / joists
        if (def.ceiling !== false) {
          const bStep = Math.max(4.5, d / 4);
          for (let bz = -d / 2 + bStep * 0.6; bz <= d / 2 - bStep * 0.5; bz += bStep) {
            const beamBar = createSketchProp(new THREE.BoxGeometry(w - 0.4, arch === 'gallery' ? 0.42 : 0.28, 0.42), {
              passes: 1, opacity: 0.38, paperFill: 0xf0eee8, colorFill: trimCol, seed: seed + 140 + Math.round(bz * 5)
            });
            beamBar.position.set(0, h - 0.2, bz);
            root.add(beamBar);
          }
        }
      } else if (arch === 'industrial' || arch === 'vault') {
        const ribStep = Math.max(4.2, d / 4);
        for (let rz = -d / 2 + ribStep * 0.6; rz <= d / 2 - ribStep * 0.5; rz += ribStep) {
          ['left', 'right'].forEach((side, si) => {
            if (walls.indexOf(side) === -1) return;
            const sx = side === 'left' ? -w / 2 + 0.24 : w / 2 - 0.24;
            const rib = createSketchProp(new THREE.BoxGeometry(arch === 'vault' ? 0.48 : 0.28, h - 0.2, arch === 'vault' ? 0.6 : 0.32), {
              passes: 2, opacity: 0.48, paperFill: 0xe2e5e8, colorFill: trimCol, seed: seed + 180 + Math.round(rz * 5) + si
            });
            rib.position.set(sx, h / 2, rz);
            root.add(rib);
          });
          if (def.ceiling !== false) {
            const truss = createSketchProp(new THREE.BoxGeometry(w - 0.4, arch === 'vault' ? 0.55 : 0.32, arch === 'vault' ? 0.6 : 0.3), {
              passes: 2, opacity: 0.46, paperFill: 0xe2e5e8, colorFill: trimCol, seed: seed + 220 + Math.round(rz * 5)
            });
            truss.position.set(0, h - 0.28, rz);
            root.add(truss);
          }
        }
      }
      if (def.skylight && def.ceiling !== false) {
        const sw = Math.min(w * 0.55, 7.5), sd = Math.min(d * 0.45, 7.5);
        const skyPane = createSketchProp(new THREE.PlaneGeometry(sw, sd, 2, 2), {
          thresholdAngle: 1, passes: 2, opacity: 0.5, paperFill: 0xfcfdf8, colorFill: 0xd9eefc, doubleSide: true, seed: seed + 260
        });
        skyPane.rotation.x = Math.PI / 2;
        skyPane.position.set(0, h - 0.04, 0);
        root.add(skyPane);
      }
      if (def.floorPattern === 'planks' || def.floorPattern === 'checker' || def.floorPattern === 'concrete') {
        const pts = [];
        if (def.floorPattern === 'planks') {
          for (let fx = -w / 2 + 1.2; fx < w / 2 - 0.5; fx += 1.2) pts.push(fx, 0.02, -d / 2, fx, 0.02, d / 2);
        } else if (def.floorPattern === 'checker') {
          const t = 2.2;
          for (let fx = -w / 2 + t; fx < w / 2 - 0.2; fx += t) pts.push(fx, 0.02, -d / 2, fx, 0.02, d / 2);
          for (let fz = -d / 2 + t; fz < d / 2 - 0.2; fz += t) pts.push(-w / 2, 0.02, fz, w / 2, 0.02, fz);
        } else {
          const t = 4.0;
          for (let fx = -w / 2 + t; fx < w / 2 - 0.2; fx += t) pts.push(fx, 0.02, -d / 2, fx, 0.02, d / 2);
          for (let fz = -d / 2 + t; fz < d / 2 - 0.2; fz += t) pts.push(-w / 2, 0.02, fz, w / 2, 0.02, fz);
        }
        if (pts.length) root.add(createSketchSegments(pts, { passes: 1, opacity: 0.26, seed: seed + 300 }));
      }
      // Panoramic indoor window bays (shows sunlit sky & distant trees outside so rooms feel grounded, never sealed boxes)
      const winSides = def.windows === 'both' ? ['left', 'right'] : (typeof def.windows === 'string' ? [def.windows] : (Array.isArray(def.windows) ? def.windows : []));
      const winSkyCol = hexToInt(def.windowSky, 0x9ecdf2);
      const winTreeCol = hexToInt(def.windowTrees, 0x6f9960);
      winSides.forEach((side, wi) => {
        if (side !== 'left' && side !== 'right' && side !== 'back') return;
        const alongX = side === 'back';
        const span = Math.min((alongX ? w : d) * 0.72, 16);
        const winH = Math.min(h * 0.52, 5.2);
        const winY = Math.min(h * 0.54, 4.9);
        const wGroup = new THREE.Group();
        // Glowing sky pane flush inside wall
        const glass = createSketchProp(new THREE.PlaneGeometry(span, winH, 3, 2), {
          thresholdAngle: 1, passes: 2, opacity: 0.42, paperFill: 0xf4f8fc, colorFill: winSkyCol, doubleSide: true, seed: seed + 340 + wi * 20
        });
        wGroup.add(glass);
        // Distant sunlit tree crowns & horizon band visible through the window
        const hBand = createSketchProp(new THREE.PlaneGeometry(span * 0.96, winH * 0.34, 1, 1), {
          thresholdAngle: 1, passes: 1, opacity: 0.32, paperFill: 0xdce4d8, colorFill: winTreeCol, doubleSide: true, seed: seed + 355 + wi * 20
        });
        hBand.position.set(0, -winH * 0.31, 0.03);
        wGroup.add(hBand);
        const numTrees = Math.max(3, Math.floor(span / 3.2));
        for (let ti = 0; ti < numTrees; ti++) {
          const tx = -span * 0.42 + (ti / Math.max(1, numTrees - 1)) * span * 0.84;
          const tr = 0.75 + ((ti * 37) % 5) * 0.14;
          const crown = createSketchProp(new THREE.CircleGeometry(tr, 8), {
            thresholdAngle: 1, passes: 1, opacity: 0.36, paperFill: 0xd0d8c8, colorFill: ti % 2 ? winTreeCol : 0xd98a4a, doubleSide: true, seed: seed + 370 + wi * 20 + ti
          });
          crown.position.set(tx, -winH * 0.14 + (ti % 2) * 0.25, 0.05);
          wGroup.add(crown);
        }
        // Crisp window frame & mullions
        const frameCol = hexToInt(def.trim, 0x5c554c);
        const bars = [
          [0, winH / 2, span + 0.24, 0.22], [0, -winH / 2, span + 0.24, 0.28],
          [-span / 2, 0, 0.22, winH + 0.2], [span / 2, 0, 0.22, winH + 0.2],
          [0, winH * 0.08, span, 0.12]
        ];
        const panes = Math.max(2, Math.round(span / 3.4));
        for (let pi = 1; pi < panes; pi++) bars.push([-span / 2 + (pi / panes) * span, 0, 0.14, winH]);
        bars.forEach((b, bi) => {
          const m = createSketchProp(new THREE.BoxGeometry(b[2], b[3], 0.16), {
            passes: 1, opacity: 0.55, paperFill: 0xeeece6, colorFill: frameCol, seed: seed + 410 + wi * 30 + bi
          });
          m.position.set(b[0], b[1], 0.08);
          wGroup.add(m);
        });
        if (side === 'left') { wGroup.position.set(-w / 2 + 0.22, winY, 0); wGroup.rotation.y = Math.PI / 2; }
        else if (side === 'right') { wGroup.position.set(w / 2 - 0.22, winY, 0); wGroup.rotation.y = -Math.PI / 2; }
        else { wGroup.position.set(0, winY, -d / 2 + 0.22); }
        root.add(wGroup);
      });
      if (def.sunbeam !== false) {
        const beam = createVolumetricSunbeam(Math.min(6, w * 0.3), Math.min(13, h * 1.3));
        beam.position.set(-w / 2 + 2.2, h * 0.55, -d * 0.1);
        beam.rotation.set(-0.3, 0.15, -0.35);
        root.add(beam);
      }
    } else {
      // Deep exterior horizon: extended ground + distant hills/treeline/city so outdoor sets NEVER cut off like 1-chunk floating slabs
      const farGroundCol = hexToInt(def.ground, (def.water || def.horizon === 'coast') ? 0x3a82b0 : (def.horizon === 'city' ? 0x8f9499 : 0x86a374));
      const farGround = createSketchProp(new THREE.PlaneGeometry(280, 280, 12, 12), {
        thresholdAngle: 1, passes: 1, opacity: 0.12, paperFill: def.water ? 0xcfe4f2 : 0xebeae4, colorFill: farGroundCol, doubleSide: true, seed: seed + 500
      });
      farGround.rotation.x = -Math.PI / 2;
      farGround.position.set(0, -0.05, 0);
      root.add(farGround);
      if (def.water && typeof document !== 'undefined') {
        // Real continuous hand-sketched watercolor ocean plane (replaces boxy wave bars!)
        const wc = document.createElement('canvas');
        wc.width = 1024; wc.height = 1024;
        const wctx = wc.getContext('2d');
        const grad = wctx.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0, '#2c6f9e');
        grad.addColorStop(0.5, '#3d89ba');
        grad.addColorStop(1, '#2f78a8');
        wctx.fillStyle = grad;
        wctx.fillRect(0, 0, 1024, 1024);
        // Organic watercolor depth patches
        for (let pi = 0; pi < 48; pi++) {
          const px = ((pi * 197) % 1024), py = ((pi * 313) % 1024);
          wctx.fillStyle = pi % 2 === 0 ? 'rgba(122, 194, 232, 0.22)' : 'rgba(26, 78, 118, 0.20)';
          wctx.beginPath(); wctx.ellipse(px, py, 90 + (pi % 5) * 28, 22 + (pi % 3) * 10, 0.08 * ((pi % 3) - 1), 0, Math.PI * 2); wctx.fill();
        }
        // Organic curved hand-sketched graphite wave arcs & soft whitecap crests
        for (let wi = 0; wi < 85; wi++) {
          const wx = ((wi * 149) % 940) + 40;
          const wy = ((wi * 227) % 960) + 30;
          const wl = 58 + (wi % 5) * 24;
          wctx.strokeStyle = wi % 3 === 0 ? 'rgba(246, 252, 255, 0.62)' : 'rgba(24, 58, 86, 0.34)';
          wctx.lineWidth = wi % 3 === 0 ? 3.2 : 2.0;
          wctx.lineCap = 'round';
          wctx.beginPath();
          wctx.moveTo(wx - wl * 0.5, wy);
          wctx.quadraticCurveTo(wx, wy - 10 - (wi % 3) * 4, wx + wl * 0.5, wy);
          wctx.stroke();
        }
        const wtex = new THREE.CanvasTexture(wc);
        wtex.wrapS = THREE.RepeatWrapping; wtex.wrapT = THREE.RepeatWrapping;
        wtex.repeat.set(3, 3);
        const wmat = new THREE.MeshBasicMaterial({ map: wtex, side: THREE.DoubleSide });
        const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), wmat);
        waterPlane.rotation.x = -Math.PI / 2;
        waterPlane.position.set(0, 0.04, 0);
        waterPlane.userData.isWaterPlane = true;
        root.add(waterPlane);
      }
      const horizonKind = def.horizon || 'hills';
      const ringR = Math.max(w, d) * 0.5 + 36;
      const count = 18;
      // Layered atmospheric scenery: near ridge + far pale misty mountains + sketched sky clouds & glowing sun disc
      for (let hi = 0; hi < count; hi++) {
        const ang = (hi / count) * Math.PI * 2;
        const hx = Math.sin(ang) * ringR;
        const hz = Math.cos(ang) * ringR;
        if (horizonKind === 'city') {
          const bw = 9 + ((hi * 17) % 9), bh = 14 + ((hi * 29) % 24), bd = 8;
          const bld = createSketchProp(new THREE.BoxGeometry(bw, bh, bd), {
            passes: 2, opacity: 0.32, paperFill: 0xe6e8ec, colorFill: hi % 3 === 0 ? 0x66788e : (hi % 2 ? 0x7c8a99 : 0x9aa4ae), seed: seed + 520 + hi
          });
          bld.position.set(hx, bh / 2 - 0.1, hz);
          bld.rotation.y = -ang;
          root.add(bld);
        } else {
          const hr = 15 + ((hi * 19) % 11), hh = horizonKind === 'coast' ? (7 + (hi % 4) * 3.5) : (11 + ((hi * 23) % 11));
          const hillCol = horizonKind === 'campus' ? (hi % 3 === 0 ? 0xd97d3e : 0x678f56) : (hi % 2 ? 0x5c8058 : 0x7a996e);
          const hill = createSketchProp(new THREE.ConeGeometry(hr, hh, 8), {
            passes: 1, opacity: 0.24, paperFill: 0xe4e8df, colorFill: hillCol, seed: seed + 520 + hi
          });
          hill.position.set(hx, hh * 0.42 - 0.2, hz);
          root.add(hill);
          // Second far misty mountain ridge behind the near ridge for painterly graphic-novel depth
          if (hi % 2 === 0) {
            const farR = ringR + 28, fh = hh * 1.65;
            const mtn = createSketchProp(new THREE.ConeGeometry(hr * 1.45, fh, 7), {
              passes: 1, opacity: 0.14, paperFill: 0xe8edf2, colorFill: 0x9ab0c4, seed: seed + 560 + hi
            });
            mtn.position.set(Math.sin(ang + 0.18) * farR, fh * 0.42 - 0.2, Math.cos(ang + 0.18) * farR);
            root.add(mtn);
          }
        }
      }
      // Painterly sketched cloud puffs + glowing horizon sun disc
      for (let ci = 0; ci < 7; ci++) {
        const cAng = (ci / 7) * Math.PI * 2 + 0.3;
        const cR = ringR + 12, cy = 22 + (ci % 3) * 5;
        const cloud = createSketchProp(new THREE.SphereGeometry(5.5 + (ci % 3) * 1.8, 8, 6), {
          passes: 1, opacity: 0.16, paperFill: 0xfcfbf7, colorFill: 0xfff3e0, seed: seed + 610 + ci
        });
        cloud.scale.set(2.2, 0.55, 0.9);
        cloud.position.set(Math.sin(cAng) * cR, cy, Math.cos(cAng) * cR);
        root.add(cloud);
      }
      const sunDisc = createSketchProp(new THREE.CircleGeometry(5.8, 16), {
        thresholdAngle: 1, passes: 1, opacity: 0.22, paperFill: 0xfff8e6, colorFill: 0xffcf7a, doubleSide: true, seed: seed + 640
      });
      sunDisc.position.set(-18, 24, -ringR - 8);
      root.add(sunDisc);
    }
    return {
      root,
      type: root.userData.sceneType,
      label: def.label || 'Custom Set',
      anchors: { entry: [0, 0, d / 2], exit: [0, 0, -d / 2] },
      bounds: { x: [-w / 2, w / 2], z: [-d / 2, d / 2], h },
      footprints: []
    };
  }

  // Entry/exit anchors, walkable bounds and furniture footprints for each preset.
  const PRESET_INFO = {
    hallway: {
      entry: [0, 0, 14], exit: [0, 0, -34], bounds: { x: [-5.2, 5.2], z: [-34, 14], h: 9.5 },
      footprints: [{ x: -4.45, z: -10, hx: 0.55, hz: 17.4, h: 5.4 }, { x: 4.45, z: -10, hx: 0.55, hz: 17.4, h: 5.4 }]
    },
    classroom: {
      entry: [0, 0, 11], exit: [0, 0, -8.5], bounds: { x: [-12, 12], z: [-8.5, 11], h: 11 },
      footprints: [[-4.2, -2.5], [0, -2.5], [4.2, -2.5], [-4.2, 2.2], [4.2, 2.2]].map(p => ({ x: p[0], z: p[1], hx: 1.2, hz: 0.75, h: 2.5 }))
    },
    beach: {
      entry: [0, 0, 22], exit: [0, 0, -8], bounds: { x: [-30, 30], z: [-22, 22], h: 14 },
      footprints: [[-10, 2.6, -14], [12, 3.2, -16], [18, 4.5, -20]].map(r => ({ x: r[0], z: r[2], hx: r[1] * 0.9, hz: r[1] * 0.9, h: r[1] * 1.5 }))
    },
    underwater: {
      entry: [0, 0, 25], exit: [0, 0, -25], bounds: { x: [-25, 25], z: [-25, 25], h: 14 },
      footprints: [[-7, 1.8, -6], [8, 2.2, -8], [0, 1.4, -10]].map(r => ({ x: r[0], z: r[2], hx: r[1] * 0.9, hz: r[1] * 0.9, h: r[1] * 1.5 }))
    },
    auditorium: {
      entry: [0, 0, 12], exit: [0, 0, -7.5], bounds: { x: [-14, 14], z: [-7.5, 12], h: 12 },
      footprints: [{ x: 0, z: -1.6, hx: 1.1, hz: 0.8, h: 3.6 }]
    }
  };

  global.SketchEnv = {
    createSketchProp,
    createSketchSegments,
    applyBoilingLine,
    applyMoodAndColor,
    createShaderSkybox,
    createVolumetricSunbeam,
    buildSceneRegistry,
    buildPresetSet,
    hexToInt,
    buildProp,
    buildRoomSet,
    buildDoorWall,
    paintLiveScreen,
    animateSetPiece(node, cfg, t, beatStart) {
      if (!node || !node.root || !cfg) return;
      const root = node.root;
      const bp = node.basePos, br = node.baseRot;
      const localT = Math.max(0, t - (beatStart || 0));
      const at = cfg.at !== undefined ? Number(cfg.at) : 0;
      const dur = Math.max(0.2, Number(cfg.dur) || 2.5);
      const u = Math.max(0, Math.min(1, (localT - at) / dur));
      const anim = cfg.anim || cfg.mode || 'none';
      // Reset to authored base before applying offset
      root.position.set(bp[0], bp[1], bp[2]);
      root.rotation.set(0, br, 0);
      root.scale.set(1, 1, 1);
      const setFacadeAlpha = (a) => {
        const ff = root.getObjectByName('frontFacade');
        if (!ff) return;
        ff.visible = a > 0.02;
        ff.traverse(o => {
          if (o.material) {
            o.material.transparent = a < 0.99;
            o.material.opacity = a;
          }
        });
      };
      if (anim === 'reveal_interior') {
        let alpha = 1 - u;
        if (cfg.closeAt !== undefined) {
          const cAt = Number(cfg.closeAt), cDur = Math.max(0.25, Number(cfg.closeDur) || 0.7);
          if (localT >= cAt) alpha = Math.max(alpha, Math.min(1, (localT - cAt) / cDur));
        }
        setFacadeAlpha(alpha);
        node._facadeAlpha = alpha;
        return;
      } else if (anim === 'close_interior') {
        const alpha = u;
        setFacadeAlpha(alpha);
        node._facadeAlpha = alpha;
        return;
      } else {
        setFacadeAlpha(1);
        node._facadeAlpha = 1;
      }
      if (u <= 0) return;
      // Lazy-attach deterministic 3D sketched debris chunks & rising dust/foam puffs for high-impact spectacles!
      const isImpactAnim = anim === 'demolish' || anim === 'fall_cliff' || anim === 'break_apart' || anim === 'capsize';
      let fxGrp = root.getObjectByName('impactFX');
      if (isImpactAnim && !fxGrp && typeof THREE !== 'undefined') {
        fxGrp = new THREE.Group();
        fxGrp.name = 'impactFX';
        const chunkCol = anim === 'capsize' ? 0xdbe8f4 : 0x8a6c52;
        const dustCol = anim === 'capsize' ? 0xe8f2fa : 0xc8bfb2;
        for (let ci = 0; ci < 8; ci++) {
          const ang = (ci / 8) * Math.PI * 2 + 0.3;
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.55), new THREE.MeshBasicMaterial({ color: chunkCol }));
          m.userData = { kind: 'chunk', vx: Math.cos(ang) * (3.2 + (ci % 3) * 1.4), vy: 4.5 + (ci % 2) * 2.2, vz: Math.sin(ang) * (3.2 + (ci % 3) * 1.4), rx: (ci % 2 ? 1 : -1) * 4.5 };
          fxGrp.add(m);
        }
        for (let di = 0; di < 5; di++) {
          const ang = (di / 5) * Math.PI * 2;
          const m = new THREE.Mesh(new THREE.SphereGeometry(0.95, 7, 6), new THREE.MeshBasicMaterial({ color: dustCol, transparent: true, opacity: 0.72 }));
          m.userData = { kind: 'dust', vx: Math.cos(ang) * 2.1, vy: 2.2 + (di % 2) * 0.9, vz: Math.sin(ang) * 2.1 };
          fxGrp.add(m);
        }
        root.add(fxGrp);
      }
      if (fxGrp) {
        fxGrp.visible = isImpactAnim && u > 0.01 && u < 0.98;
        if (fxGrp.visible) {
          fxGrp.children.forEach(ch => {
            const d = ch.userData;
            if (d.kind === 'chunk') {
              ch.position.set(d.vx * u, Math.max(-0.5, 2.2 + d.vy * u - 6.8 * u * u), d.vz * u);
              ch.rotation.set(u * d.rx, u * d.rx * 0.7, u * d.rx * 0.5);
            } else {
              ch.position.set(d.vx * u, 1.4 + d.vy * u, d.vz * u);
              const sc = 0.6 + u * 2.4;
              ch.scale.set(sc, sc, sc);
              if (ch.material) ch.material.opacity = Math.max(0, 0.72 * (1 - u));
            }
          });
        }
      }
      if (anim === 'demolish') {
        // Snappy impact slam -> collapse into tilted rubble (persists at u=1!)
        const slam = 1 - Math.pow(1 - u, 2.4);
        const shake = Math.sin(t * 42) * 0.36 * Math.max(0, 1 - u * 1.2);
        root.position.set(bp[0] + shake, bp[1] - slam * 2.2, bp[2] + shake * 0.6);
        root.rotation.set(slam * 0.28, br + shake * 0.1, -slam * 0.42);
        root.scale.set(1 + slam * 0.22, Math.max(0.18, 1 - slam * 0.78), 1 + slam * 0.18);
      } else if (anim === 'capsize') {
        // Rogue wave slams boat -> flips upside down (180 deg) and plunges beneath surface!
        const flip = u * u * (3 - 2 * u);
        const shake = Math.sin(t * 30) * 0.28 * (1 - u);
        root.position.set(bp[0] + shake, bp[1] - flip * 2.8, bp[2] + flip * 2.4);
        root.rotation.set(flip * 0.35, br, flip * Math.PI);
      } else if (anim === 'fall_cliff') {
        const fwd = Math.sin(br), fz = Math.cos(br);
        const travel = u * 11.5;
        const drop = u > 0.35 ? Math.pow((u - 0.35) / 0.65, 2) * 14.0 : 0;
        const pitch = u > 0.30 ? Math.min(1.15, ((u - 0.30) / 0.70) * 1.25) : 0;
        root.position.set(bp[0] + fwd * travel, bp[1] - drop, bp[2] + fz * travel);
        root.rotation.set(pitch, br, u > 0.4 ? (u - 0.4) * 0.45 : 0);
      } else if (anim === 'swing_hit') {
        const pend = root.getObjectByName('pendulum');
        const sw = Math.sin(u * Math.PI * 1.5 - 0.8) * 0.95;
        if (pend) pend.rotation.x = sw;
        else root.rotation.z = sw * 0.35;
      } else if (anim === 'break_apart') {
        const sh = Math.sin(t * 28) * 0.35;
        root.position.set(bp[0] + sh, bp[1] - u * u * 8.5, bp[2] + u * 7.0);
        root.rotation.set(u * 0.75, br + u * 0.4, u * 0.95);
      } else if (anim === 'capsize') {
        const rock = Math.sin(u * Math.PI * 3.0) * 0.25 * (1 - u * 0.6);
        const roll = u * u * 2.45 + rock; // violently rolls upside-down (~140 deg)!
        const sink = u * u * 1.15;
        root.position.set(bp[0] + Math.sin(u * 8) * 0.4, bp[1] - sink, bp[2]);
        root.rotation.set(u * 0.22, br, roll);
      } else if (anim === 'ripple') {
        const ph = (t * 1.3) % 1.0;
        const sc = 0.75 + ph * 0.85;
        root.scale.set(sc, 1, sc);
        root.position.set(bp[0], bp[1] + Math.sin(t * 4.0) * 0.06, bp[2]);
      } else if (anim === 'burn') {
        let blaze = root.getObjectByName('attachedBlaze');
        if (!blaze) {
          const built = buildProp('fire', { scale: Number(cfg.scale) || 2.1, seedOffset: 77 });
          if (built) {
            blaze = built.root;
            blaze.name = 'attachedBlaze';
            blaze.position.set(0, Number(cfg.yOffset) || 3.4, Number(cfg.zOffset) || 4.1);
            root.add(blaze);
          }
        }
        if (blaze) {
          blaze.visible = true;
          const sc = (Number(cfg.scale) || 2.1) * (0.4 + 0.6 * Math.min(1, u * 2.5));
          blaze.scale.set(sc, sc * (0.9 + 0.22 * Math.sin(t * 16)), sc);
          const fc = blaze.getObjectByName('flameCluster');
          if (fc) fc.children.forEach((ch, ci) => { ch.scale.y = 0.82 + 0.35 * Math.abs(Math.sin(t * 14 + ci * 1.7)); ch.rotation.y = Math.sin(t * 6 + ci) * 0.3; });
          const sp = blaze.getObjectByName('smokePlume');
          if (sp) sp.children.forEach((ch, ci) => {
            const rise = ((t * 1.6 + ci * 0.45) % 1.0);
            ch.position.y = (ch.userData.baseY || 3.3) + rise * 2.2;
            const sP = 0.75 + rise * 0.65;
            ch.scale.set(sP, sP, sP);
          });
        }
      } else if (anim === 'meteor_strike') {
        const trail = root.getObjectByName('meteorTrail');
        if (u < 1) {
          const ease = u * u;
          root.position.set(bp[0] + (1 - ease) * 15.0, bp[1] + (1 - ease) * 19.0, bp[2] - (1 - ease) * 6.0);
          root.rotation.set(u * 5.0, br + u * 3.5, u * 2.8);
          const sc = 1.0 + (1 - u) * 0.55;
          root.scale.set(sc, sc, sc);
          if (trail) trail.visible = true;
        } else {
          const jolt = Math.max(0, 1 - (localT - (at + dur)) * 4.5) * 0.28;
          root.position.set(bp[0] + Math.sin(t * 44) * jolt, bp[1], bp[2]);
          if (trail) trail.visible = false;
        }
      } else if (anim === 'drive_forward' || anim === 'fly_across') {
        const distU = Number(cfg.distance) || 14.0;
        const fwd = Math.sin(br), fz = Math.cos(br);
        root.position.set(bp[0] + fwd * u * distU, bp[1] + (anim === 'fly_across' ? Math.sin(u * Math.PI) * 1.4 : 0), bp[2] + fz * u * distU);
      } else if (anim === 'animal_run' || anim === 'animal_hop') {
        const distU = Number(cfg.distance) || 10.0;
        const fwd = Math.sin(br), fz = Math.cos(br);
        const bounce = Math.abs(Math.sin(t * (anim === 'animal_hop' ? 8.5 : 11.5))) * (anim === 'animal_hop' ? 0.55 : 0.32);
        root.position.set(bp[0] + fwd * u * distU, bp[1] + bounce, bp[2] + fz * u * distU);
        root.rotation.set(Math.sin(t * 11.5) * 0.14, br, 0);
      }
    },
    PROP_TYPES: Object.keys(PROPS),
    PROP_INFO: Object.keys(PROPS).reduce((acc, k) => { acc[k] = { size: PROPS[k].size, solid: PROPS[k].solid !== false }; return acc; }, {}),
    PRESET_INFO
  };
})(window);
