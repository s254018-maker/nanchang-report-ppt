/**
 * 滕王閣 → 南昌新城 轉場動畫（Canvas 版）
 * 由使用者提供的 Anime.html 改寫為模組，供 PPT 轉場呼叫
 * 5 個階段：盛唐遺韻 / 孤鶩齊飛 / 飛檐化韻 / 整合重組 / 都市與大橋
 */

const CYCLE_DURATION = 5.2

let canvas = null
let ctx = null
let width = 0
let height = 0
let dpr = 1
let progress = 0
let globalTime = 0
let rafId = null
let startTime = null
let onProgress = null
let running = false

// 大氣雲層與浮塵
const clouds = Array.from({ length: 7 }, (_, i) => ({
    x: (i / 7) * 1.2,
    y: 0.14 + (i % 4) * 0.14,
    w: 0.24 + (i % 3) * 0.11,
    h: 0.045 + (i % 2) * 0.025,
    speed: 0.008 + (i % 3) * 0.004,
    layer: (i % 3) / 2
}))

const particles = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 92) / 100,
    size: 1.1 + (i % 3) * 0.7,
    speedX: 0.004 + (i % 4) * 0.002,
    alpha: 0.35 + (i % 5) * 0.1,
    phase: i * 0.9
}))

function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
      }

function lerp(a, b, t) {
        return a + (b - a) * t;
      }

function smoothstep(edge0, edge1, x) {
        const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
      }

function easeInOutCubic(t) {
        const k = clamp(t, 0, 1);
        return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      }

function lerpRGB(c1, c2, t) {
        const k = clamp(t, 0, 1);
        return [
          Math.round(lerp(c1[0], c2[0], k)),
          Math.round(lerp(c1[1], c2[1], k)),
          Math.round(lerp(c1[2], c2[2], k))
        ];
      }

function getSkyColors(p) {
        const t = smoothstep(0.18, 0.86, p);
        return {
          t,
          zenith: lerpRGB([78, 24, 56], [12, 42, 92], t),
          mid: lerpRGB([214, 78, 42], [34, 98, 178], t),
          horizon: lerpRGB([255, 178, 72], [128, 198, 248], t),
          sun: lerpRGB([255, 228, 148], [214, 240, 255], t),
          waterGlow: lerpRGB([246, 156, 68], [96, 172, 232], t),
          waterMid: lerpRGB([168, 58, 44], [28, 84, 154], t),
          waterDeep: lerpRGB([56, 18, 36], [10, 32, 72], t)
        };
      }

function drawSky(skyColors, horizonY, p) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0.0, `rgb(${skyColors.zenith.join(',')})`);
        skyGrad.addColorStop(0.55, `rgb(${skyColors.mid.join(',')})`);
        skyGrad.addColorStop(1.0, `rgb(${skyColors.horizon.join(',')})`);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, horizonY + 2);

        // Radiant sunset / clear sky atmospheric halo
        const sunX = lerp(width * 0.46, width * 0.72, skyColors.t);
        const sunY = lerp(horizonY * 0.68, horizonY * 0.28, skyColors.t);
        const sunR = Math.max(width, height) * lerp(0.46, 0.54, skyColors.t);

        const haloGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
        haloGrad.addColorStop(0.0, `rgba(${skyColors.sun.join(',')}, ${lerp(0.68, 0.34, skyColors.t).toFixed(2)})`);
        haloGrad.addColorStop(0.32, `rgba(${skyColors.horizon.join(',')}, ${lerp(0.36, 0.16, skyColors.t).toFixed(2)})`);
        haloGrad.addColorStop(1.0, `rgba(${skyColors.mid.join(',')}, 0)`);
        ctx.fillStyle = haloGrad;
        ctx.fillRect(0, 0, width, horizonY);

        // Soft glowing solar disc during the classical sunset opening
        const discAlpha = (1 - smoothstep(0.15, 0.62, p)) * 0.55;
        if (discAlpha > 0.01) {
          ctx.save();
          ctx.fillStyle = `rgba(255, 240, 185, ${discAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sunX, sunY, clamp(Math.min(width, height) * 0.065, 26, 56), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Layered drifting clouds ("落霞流雲")
        const cloudLitRGB = lerpRGB([255, 206, 134], [222, 242, 255], skyColors.t);
        const cloudShadeRGB = lerpRGB([176, 62, 54], [74, 138, 212], skyColors.t);

        clouds.forEach((c) => {
          const cx = (((c.x + globalTime * c.speed) % 1.35) - 0.18) * width;
          const cy = c.y * horizonY;
          const cw = c.w * width;
          const ch = c.h * horizonY;

          const cGrad = ctx.createLinearGradient(cx, cy - ch, cx, cy + ch);
          cGrad.addColorStop(0, `rgba(${cloudLitRGB.join(',')}, ${(0.24 - c.layer * 0.06).toFixed(3)})`);
          cGrad.addColorStop(1, `rgba(${cloudShadeRGB.join(',')}, 0)`);

          ctx.fillStyle = cGrad;
          ctx.beginPath();
          ctx.ellipse(cx, cy, cw * 0.5, ch * 0.55, 0, 0, Math.PI * 2);
          ctx.ellipse(cx - cw * 0.24, cy + ch * 0.12, cw * 0.32, ch * 0.4, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + cw * 0.25, cy + ch * 0.1, cw * 0.34, ch * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle atmospheric motes
        const moteRGB = lerpRGB([255, 224, 156], [198, 236, 255], skyColors.t);
        particles.forEach((pt) => {
          const px = ((pt.x + globalTime * pt.speedX) % 1) * width;
          const py = pt.y * horizonY + Math.sin(globalTime * 1.4 + pt.phase) * 5;
          const twinkle = 0.55 + 0.45 * Math.sin(globalTime * 2.2 + pt.phase);
          ctx.fillStyle = `rgba(${moteRGB.join(',')}, ${(pt.alpha * twinkle * 0.48).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, pt.size, 0, Math.PI * 2);
          ctx.fill();
        });
      }

function getBirdPosition(horizonY, p) {
        const titleY = Math.max(54, horizonY * 0.225);
        const titleSize = clamp(Math.min(width * 0.048, height * 0.058), 24, 50);
        const sweepCenterY = titleY + titleSize * 0.32;

        const bx = lerp(width * 0.06, width * 1.06, p);
        const startY = Math.max(36, horizonY * 0.14);
        const endY = Math.max(32, horizonY * 0.10);
        const baseArcY = lerp(startY, endY, p);
        const sweepPull = Math.sin(clamp(p, 0, 1) * Math.PI);
        const by = lerp(baseArcY, sweepCenterY, sweepPull * 0.88) + Math.sin(p * Math.PI * 3) * 4;

        return { bx, by };
      }

function drawLoneBird(horizonY, p) {
        const { bx, by } = getBirdPosition(horizonY, p);
        const t = smoothstep(0.18, 0.86, p);

        const exitAlpha = 1 - smoothstep(0.92, 1.0, p);
        if (exitAlpha <= 0.01) return;

        // Parametric luminous wake ribbon behind the bird
        const trailRGB = lerpRGB([255, 218, 138], [178, 234, 255], t);
        const trailSteps = 18;
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < trailSteps; i++) {
          const r0 = i / trailSteps;
          const r1 = (i + 1) / trailSteps;
          const p0 = Math.max(0, p - r0 * 0.16);
          const p1 = Math.max(0, p - r1 * 0.16);
          if (p0 <= 0.001) break;

          const pt0 = getBirdPosition(horizonY, p0);
          const pt1 = getBirdPosition(horizonY, p1);
          const segAlpha = (1 - r0) * 0.34 * exitAlpha;

          ctx.strokeStyle = `rgba(${trailRGB.join(',')}, ${segAlpha.toFixed(3)})`;
          ctx.lineWidth = (1 - r0) * 3.2;
          ctx.beginPath();
          ctx.moveTo(pt0.bx, pt0.by);
          ctx.lineTo(pt1.bx, pt1.by);
          ctx.stroke();
        }
        ctx.restore();

        // Expressive soaring bird silhouette with dynamic wing-beat kinematics
        const wingPhase = p * 26 + globalTime * 4.2;
        const flap = Math.sin(wingPhase);
        const secondaryFlap = Math.cos(wingPhase - 0.5);
        const scale = clamp(Math.min(width, height) * 0.00115, 0.72, 1.18);

        const bodyFill = lerpRGB([46, 20, 26], [18, 44, 84], t);
        const rimStroke = lerpRGB([255, 226, 158], [198, 240, 255], t);

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-0.14 + flap * 0.04);
        ctx.scale(scale, scale);
        ctx.globalAlpha = exitAlpha;

        const birdAura = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
        birdAura.addColorStop(0, `rgba(${rimStroke.join(',')}, 0.32)`);
        birdAura.addColorStop(1, `rgba(${rimStroke.join(',')}, 0)`);
        ctx.fillStyle = birdAura;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgb(${bodyFill.join(',')})`;
        ctx.strokeStyle = `rgb(${rimStroke.join(',')})`;
        ctx.lineWidth = 1.6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Far wing
        const farTipX = -10 - secondaryFlap * 6;
        const farTipY = -20 + flap * 16;
        ctx.beginPath();
        ctx.moveTo(-2, -1);
        ctx.quadraticCurveTo(-6, -12 + flap * 7, farTipX, farTipY);
        ctx.quadraticCurveTo(2, -9 + flap * 6, 6, -1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Body, outstretched neck, beak & tail
        ctx.beginPath();
        ctx.moveTo(-20, 3);
        ctx.quadraticCurveTo(-8, -1, 4, -2);
        ctx.quadraticCurveTo(14, -4, 22, -2);
        ctx.lineTo(27, -1);
        ctx.lineTo(21, 1);
        ctx.quadraticCurveTo(12, 3, 2, 4);
        ctx.quadraticCurveTo(-9, 5, -22, 6);
        ctx.lineTo(-18, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Near sweeping wing
        const nearTipX = -14 + flap * 5;
        const nearTipY = -24 + flap * 24;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-3, -13 + flap * 11, nearTipX, nearTipY);
        ctx.quadraticCurveTo(5, -10 + flap * 10, 9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }

function drawSweepingEave(cx, y, halfW, archH, tipLift, tileRGB, ridgeRGB, alpha = 1, morphFactor = 0) {
        if (alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= alpha;

        const curArchH = lerp(archH, 3, morphFactor);
        const curTipLift = lerp(tipLift, -2, morphFactor);
        const curThickness = lerp(6, 2.5, morphFactor);

        const roofGrad = ctx.createLinearGradient(cx, y - curArchH - curTipLift * 0.4, cx, y + curThickness);
        roofGrad.addColorStop(0, `rgb(${ridgeRGB.join(',')})`);
        roofGrad.addColorStop(0.28, `rgb(${tileRGB.join(',')})`);
        roofGrad.addColorStop(1, `rgb(${Math.max(12, tileRGB[0] - 18)}, ${Math.max(18, tileRGB[1] - 18)}, ${Math.max(22, tileRGB[2] - 18)})`);

        ctx.fillStyle = roofGrad;
        ctx.strokeStyle = `rgba(${ridgeRGB.join(',')}, 0.95)`;
        ctx.lineWidth = 1.65;
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(cx - halfW * 1.04, y - curTipLift * 1.18);
        ctx.quadraticCurveTo(cx - halfW * 0.46, y - curArchH * 0.22, cx, y - curArchH);
        ctx.quadraticCurveTo(cx + halfW * 0.46, y - curArchH * 0.22, cx + halfW * 1.04, y - curTipLift * 1.18);
        ctx.lineTo(cx + halfW * 0.92, y + curThickness - curTipLift * 0.45);
        ctx.quadraticCurveTo(cx, y - curArchH * 0.32 + curThickness + 1, cx - halfW * 0.92, y + curThickness - curTipLift * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (morphFactor < 0.75) {
          const ridgeAlpha = (1 - morphFactor / 0.75) * 0.72;
          ctx.strokeStyle = `rgba(${ridgeRGB.join(',')}, ${ridgeAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx - halfW * 0.14, y - curArchH * 0.92);
          ctx.quadraticCurveTo(cx - halfW * 0.52, y - curArchH * 0.24, cx - halfW * 0.98, y - curTipLift * 1.08);
          ctx.moveTo(cx + halfW * 0.14, y - curArchH * 0.92);
          ctx.quadraticCurveTo(cx + halfW * 0.52, y - curArchH * 0.24, cx + halfW * 0.98, y - curTipLift * 1.08);
          ctx.stroke();

          ctx.fillStyle = `rgba(${ridgeRGB.join(',')}, ${ridgeAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx - halfW * 1.02, y - curTipLift * 1.12, 1.7, 0, Math.PI * 2);
          ctx.arc(cx + halfW * 1.02, y - curTipLift * 1.12, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

function drawPavilionStory(cx, topY, bodyW, storyH, wallRGB, trimRGB, bracketRGB, pillarCount, alpha = 1) {
        if (alpha <= 0.01 || storyH <= 1) return;
        ctx.save();
        ctx.globalAlpha *= alpha;
        const halfW = bodyW * 0.5;

        const innerGrad = ctx.createLinearGradient(cx, topY, cx, topY + storyH);
        innerGrad.addColorStop(0, `rgb(${Math.max(20, wallRGB[0] - 28)}, ${Math.max(12, wallRGB[1] - 14)}, ${Math.max(16, wallRGB[2] - 14)})`);
        innerGrad.addColorStop(0.6, `rgb(${wallRGB.join(',')})`);
        innerGrad.addColorStop(1, `rgb(${Math.min(255, wallRGB[0] + 24)}, ${Math.min(255, wallRGB[1] + 18)}, ${Math.min(255, wallRGB[2] + 12)})`);
        ctx.fillStyle = innerGrad;
        ctx.fillRect(cx - halfW, topY, bodyW, storyH);

        // Dougong bracket frieze
        const bracketH = Math.max(3, storyH * 0.18);
        ctx.fillStyle = `rgba(${bracketRGB.join(',')}, 0.85)`;
        const step = bodyW / (pillarCount + 1);
        for (let b = 1; b <= pillarCount; b++) {
          const bx = cx - halfW + step * b;
          ctx.fillRect(bx - 4.5, topY + 1, 9, bracketH * 0.55);
          ctx.fillRect(bx - 2.5, topY + 1 + bracketH * 0.55, 5, bracketH * 0.45);
        }

        // Vermilion colonnade pillars
        ctx.strokeStyle = `rgba(${trimRGB.join(',')}, 0.92)`;
        ctx.lineWidth = 2.1;
        for (let c = 0; c <= pillarCount; c++) {
          const px = cx - halfW + (bodyW / pillarCount) * c;
          ctx.beginPath();
          ctx.moveTo(px, topY + bracketH);
          ctx.lineTo(px, topY + storyH);
          ctx.stroke();
        }

        // Horizontal wooden balustrade rail
        ctx.strokeStyle = `rgba(${trimRGB.join(',')}, 0.78)`;
        ctx.lineWidth = 1.3;
        ctx.strokeRect(cx - halfW, topY + storyH * 0.72, bodyW, storyH * 0.28);
        ctx.restore();
      }

function drawArchitecture(horizonY, p) {
        const cx = width * 0.5;
        const sceneW = Math.min(width * 0.93, 1220);
        const leftBound = cx - sceneW * 0.5;

        const splitToColsT = easeInOutCubic(clamp(p / 0.32, 0, 1));
        const unfoldRoofT = easeInOutCubic(clamp((p - 0.08) / 0.36, 0, 1));
        const cityMorphT = easeInOutCubic(clamp((p - 0.44) / 0.50, 0, 1));

        const pavW = Math.min(sceneW * 0.70, horizonY * 1.04);
        const pavH = horizonY * 0.72;
        const baseH = pavH * 0.24;

        const wallRGB = lerpRGB([164, 42, 38], [20, 52, 98], cityMorphT);
        const wallLitRGB = lerpRGB([192, 58, 48], [36, 84, 148], cityMorphT);
        const tileRGB = lerpRGB([28, 78, 72], [32, 78, 140], cityMorphT);
        const roofRGB = lerpRGB([44, 52, 64], [44, 98, 168], cityMorphT);
        const trimRGB = lerpRGB([248, 202, 114], [156, 220, 255], cityMorphT);
        const marbleRGB = lerpRGB([244, 235, 220], [28, 68, 124], splitToColsT);
        const glassRGB = lerpRGB([255, 216, 144], [194, 238, 255], cityMorphT);

        // 0. Distant Hazy Meiling Mountains ("梅嶺遠山")
        if (cityMorphT > 0.25) {
          const mtnAlpha = smoothstep(0.25, 0.92, cityMorphT) * 0.38;
          ctx.save();
          ctx.fillStyle = `rgba(38, 96, 168, ${mtnAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, horizonY);
          ctx.lineTo(0, horizonY - horizonY * 0.14);
          ctx.quadraticCurveTo(width * 0.18, horizonY - horizonY * 0.24, width * 0.36, horizonY - horizonY * 0.15);
          ctx.quadraticCurveTo(width * 0.56, horizonY - horizonY * 0.27, width * 0.76, horizonY - horizonY * 0.14);
          ctx.quadraticCurveTo(width * 0.90, horizonY - horizonY * 0.20, width, horizonY - horizonY * 0.12);
          ctx.lineTo(width, horizonY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // 1. Nanchang Star Ferris Wheel ("南昌之星摩天輪") Distant Silhouette
        if (cityMorphT > 0.45) {
          const wheelT = smoothstep(0.45, 0.96, cityMorphT);
          const wheelX = leftBound + sceneW * 0.545;
          const wheelR = clamp(horizonY * 0.135, 36, 78) * wheelT;
          const wheelCenterY = horizonY - wheelR * 1.18;

          ctx.save();
          ctx.globalAlpha = wheelT * 0.52;
          ctx.strokeStyle = `rgb(${trimRGB.join(',')})`;
          ctx.lineWidth = 1.4;

          ctx.beginPath();
          ctx.arc(wheelX, wheelCenterY, wheelR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wheelX, wheelCenterY, wheelR * 0.74, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(wheelX, wheelCenterY);
          ctx.lineTo(wheelX - wheelR * 0.48, horizonY);
          ctx.moveTo(wheelX, wheelCenterY);
          ctx.lineTo(wheelX + wheelR * 0.48, horizonY);
          ctx.stroke();

          const spokeCount = 12;
          const rot = globalTime * 0.12;
          for (let s = 0; s < spokeCount; s++) {
            const ang = rot + (s / spokeCount) * Math.PI * 2;
            const sx = wheelX + Math.cos(ang) * wheelR;
            const sy = wheelCenterY + Math.sin(ang) * wheelR;
            ctx.beginPath();
            ctx.moveTo(wheelX, wheelCenterY);
            ctx.lineTo(sx, sy);
            ctx.stroke();

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. Six Homologous Architectural Masses
        const startTotalW = pavW * 0.94;
        const cityTargets = [
          { x: leftBound + sceneW * 0.015, w: sceneW * 0.084, h: horizonY * 0.43, style: 'peakedLandmark' },
          { x: leftBound + sceneW * 0.122, w: sceneW * 0.098, h: horizonY * 0.61, style: 'twinTower', twinSide: 'left' },
          { x: leftBound + sceneW * 0.236, w: sceneW * 0.098, h: horizonY * 0.59, style: 'twinTower', twinSide: 'right' },
          { x: leftBound + sceneW * 0.354, w: sceneW * 0.078, h: horizonY * 0.47, style: 'glassStep' },
          { x: leftBound + sceneW * 0.450, w: sceneW * 0.080, h: horizonY * 0.42, style: 'peakedFinancial' }
        ];

        const finalBridgeStartX = leftBound + sceneW * 0.555;
        const finalBridgeEndX = width + 10;
        const finalSpanW = finalBridgeEndX - finalBridgeStartX;
        const finalTower1X = finalBridgeStartX + finalSpanW * 0.28;
        const finalTower2X = finalBridgeStartX + finalSpanW * 0.68;
        const finalTowerTopY = horizonY - horizonY * 0.32;
        const finalTowerW = clamp(finalSpanW * 0.032, 6, 13);

        // White Marble Balustrade & Central Archway at 00:00
        const balustradeAlpha = 1 - smoothstep(0.05, 0.28, p);
        if (balustradeAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = balustradeAlpha;
          const bTopY = horizonY - baseH;
          const bLeft = cx - startTotalW * 0.5;

          ctx.fillStyle = `rgba(${marbleRGB.join(',')}, 0.95)`;
          ctx.fillRect(bLeft - 6, bTopY - 8, startTotalW + 12, 8);

          ctx.strokeStyle = `rgba(${trimRGB.join(',')}, 0.78)`;
          ctx.lineWidth = 1.4;
          const postCount = 18;
          for (let k = 0; k <= postCount; k++) {
            const px = bLeft + (startTotalW / postCount) * k;
            ctx.beginPath();
            ctx.moveTo(px, bTopY - 12);
            ctx.lineTo(px, bTopY);
            ctx.stroke();
          }

          ctx.fillStyle = `rgb(${wallRGB.join(',')})`;
          const archW = startTotalW * 0.11;
          const archH = baseH * 0.68;
          ctx.beginPath();
          ctx.arc(cx, horizonY - archH + archW * 0.5, archW * 0.5, Math.PI, 0);
          ctx.lineTo(cx + archW * 0.5, horizonY);
          ctx.lineTo(cx - archW * 0.5, horizonY);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = `rgb(${trimRGB.join(',')})`;
          ctx.stroke();
          ctx.restore();
        }

        // Blocks 0..4: Rise & morph into Modern Nanchang Skyscrapers
        for (let i = 0; i < 5; i++) {
          const waveStagger = i * 0.035;
          const blockMorph = easeInOutCubic(clamp((p - 0.42 - waveStagger) / 0.48, 0, 1));

          const startSlotW = startTotalW / 6;
          const startX = cx - startTotalW * 0.5 + i * startSlotW;
          const gap = lerp(0, Math.min(7, startSlotW * 0.11), splitToColsT);
          const colX = startX + gap * 0.5;
          const colW = startSlotW - gap;
          const colH = lerp(baseH, baseH * 1.48, splitToColsT);

          const target = cityTargets[i];
          const curX = lerp(colX, target.x, blockMorph);
          const curW = lerp(colW, target.w, blockMorph);
          const curH = lerp(colH, target.h, blockMorph);
          const topY = horizonY - curH;

          const bodyFill = lerpRGB(marbleRGB, wallRGB, blockMorph);
          const bodyLit = lerpRGB([255, 250, 240], wallLitRGB, blockMorph);
          const bGrad = ctx.createLinearGradient(curX, topY, curX, horizonY);
          bGrad.addColorStop(0, `rgba(${bodyLit.join(',')}, 0.96)`);
          bGrad.addColorStop(0.55, `rgba(${bodyFill.join(',')}, 0.96)`);
          bGrad.addColorStop(1, `rgba(${Math.max(10, bodyFill[0] - 12)}, ${Math.max(24, bodyFill[1] - 16)}, ${Math.max(46, bodyFill[2] - 22)}, 0.98)`);

          ctx.fillStyle = bGrad;
          ctx.fillRect(curX, topY, curW, curH);

          // 2.5D shaded side facet on modern towers
          if (blockMorph > 0.25) {
            const facetW = curW * 0.28;
            ctx.fillStyle = `rgba(10, 28, 62, ${(blockMorph * 0.46).toFixed(3)})`;
            ctx.fillRect(curX + curW - facetW, topY, facetW, curH);
          }

          const borderAlpha = lerp(0.35 + splitToColsT * 0.4, 0.92, blockMorph);
          ctx.strokeStyle = `rgba(${trimRGB.join(',')}, ${borderAlpha.toFixed(2)})`;
          ctx.lineWidth = lerp(1.2, 1.85, blockMorph);
          ctx.strokeRect(curX, topY, curW, curH);

          // Modern facade curtain wall lines & illuminated windows
          if (blockMorph > 0.35) {
            const detailAlpha = smoothstep(0.35, 0.92, blockMorph);
            ctx.save();
            ctx.globalAlpha = detailAlpha;

            if (target.style === 'twinTower') {
              // Vertical glass curtain fins
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.34)`;
              ctx.lineWidth = 1.1;
              const finCount = 4;
              for (let f = 1; f < finCount; f++) {
                const fx = curX + (curW / finCount) * f;
                ctx.beginPath();
                ctx.moveTo(fx, topY + 12);
                ctx.lineTo(fx, horizonY - 8);
                ctx.stroke();
              }
              // Recessed crown frame + glowing spire
              const crownPad = curW * 0.16;
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.85)`;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(curX + crownPad, topY + 8, curW - crownPad * 2, 18);

              const spireX = curX + curW * 0.5;
              ctx.beginPath();
              ctx.moveTo(spireX, topY);
              ctx.lineTo(spireX, topY - 18 * detailAlpha);
              ctx.stroke();
              ctx.fillStyle = '#fde047';
              ctx.beginPath();
              ctx.arc(spireX, topY - 18 * detailAlpha, 2.2, 0, Math.PI * 2);
              ctx.fill();

              // Skybridge linking the Twin Towers
              if (target.twinSide === 'left') {
                const nextT = cityTargets[2];
                const curNextX = lerp(cx - startTotalW * 0.5 + 2 * startSlotW, nextT.x, blockMorph);
                const bridgeGap = curNextX - (curX + curW);
                if (bridgeGap > 2) {
                  const sbY = topY + curH * 0.36;
                  ctx.fillStyle = `rgba(${glassRGB.join(',')}, 0.72)`;
                  ctx.fillRect(curX + curW, sbY, bridgeGap, 7);
                }
              }
            } else if (target.style === 'peakedLandmark' || target.style === 'peakedFinancial') {
              // Welded peaked roof crown (formed from descending chevron eaves)
              const peakH = (target.style === 'peakedLandmark' ? 26 : 22) * detailAlpha;
              ctx.fillStyle = `rgba(${wallLitRGB.join(',')}, 0.95)`;
              ctx.beginPath();
              ctx.moveTo(curX, topY);
              ctx.lineTo(curX + curW * 0.5, topY - peakH);
              ctx.lineTo(curX + curW, topY);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.92)`;
              ctx.lineWidth = 1.6;
              ctx.stroke();

              // Horizontal illuminated window bands
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.36)`;
              ctx.lineWidth = 1.1;
              const rows = 6;
              for (let r = 1; r <= rows; r++) {
                const wy = topY + (curH / (rows + 1)) * r;
                ctx.beginPath();
                ctx.moveTo(curX + 6, wy);
                ctx.lineTo(curX + curW - 6, wy);
                ctx.stroke();
              }
            } else {
              // Glass step tower grid
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.32)`;
              ctx.lineWidth = 1.0;
              for (let r = 1; r <= 7; r++) {
                const wy = topY + (curH / 8) * r;
                ctx.beginPath();
                ctx.moveTo(curX + 4, wy);
                ctx.lineTo(curX + curW - 4, wy);
                ctx.stroke();
              }
            }
            ctx.restore();
          }
        }

        // Block 5 (Rightmost): Morphs smoothly into Nanchang Bridge ("南昌大橋")
        {
          const bridgeMorph = easeInOutCubic(clamp((p - 0.38) / 0.54, 0, 1));
          const startSlotW = startTotalW / 6;
          const startX = cx - startTotalW * 0.5 + 5 * startSlotW;
          const gap = lerp(0, Math.min(7, startSlotW * 0.11), splitToColsT);
          const colX = startX + gap * 0.5;
          const colW = startSlotW - gap;
          const colH = lerp(baseH, baseH * 1.48, splitToColsT);

          const bStartX = lerp(colX, finalBridgeStartX, bridgeMorph);
          const bEndX = lerp(colX + colW, finalBridgeEndX, bridgeMorph);
          const spanW = bEndX - bStartX;
          const deckThick = lerp(colH, clamp(horizonY * 0.036, 11, 18), bridgeMorph);
          const deckY = lerp(horizonY - colH, horizonY - horizonY * 0.145, bridgeMorph);

          // River bridge piers emerging beneath the elevated bridge deck
          if (bridgeMorph > 0.25) {
            const pierAlpha = smoothstep(0.25, 0.85, bridgeMorph);
            const pierCount = 5;
            const pierW = clamp(spanW * 0.018, 4, 9);
            ctx.save();
            ctx.globalAlpha = pierAlpha;
            ctx.fillStyle = `rgb(${wallRGB.join(',')})`;
            ctx.strokeStyle = `rgba(${trimRGB.join(',')}, 0.72)`;
            ctx.lineWidth = 1.1;
            for (let k = 0; k < pierCount; k++) {
              const px = bStartX + spanW * (0.12 + k * 0.19);
              ctx.fillRect(px - pierW * 0.5, deckY + deckThick, pierW, horizonY - (deckY + deckThick));
              ctx.strokeRect(px - pierW * 0.5, deckY + deckThick, pierW, horizonY - (deckY + deckThick));
            }
            ctx.restore();
          }

          // Twin H-shaped cable-stayed pylons & fan-shaped stay cables
          if (bridgeMorph > 0.32) {
            const towerT = smoothstep(0.32, 0.94, bridgeMorph);
            const t1X = lerp(bStartX + spanW * 0.35, finalTower1X, towerT);
            const t2X = lerp(bStartX + spanW * 0.65, finalTower2X, towerT);
            const curTopY = lerp(deckY, finalTowerTopY, towerT);
            const legW = Math.max(2.5, finalTowerW * 0.28);

            ctx.save();
            ctx.globalAlpha = towerT;

            // Fan-shaped stay cables ("斜拉鋼索")
            ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.76)`;
            ctx.lineWidth = 1.15;
            const cablePairs = 5;
            [t1X, t2X].forEach((tx) => {
              for (let c = 1; c <= cablePairs; c++) {
                const ratio = c / cablePairs;
                const anchorY = curTopY + (deckY - curTopY) * (0.14 + ratio * 0.28);
                const spread = spanW * (0.045 + ratio * 0.155);
                ctx.beginPath();
                ctx.moveTo(tx, anchorY);
                ctx.lineTo(Math.max(bStartX + 6, tx - spread), deckY);
                ctx.moveTo(tx, anchorY);
                ctx.lineTo(Math.min(bEndX - 6, tx + spread), deckY);
                ctx.stroke();
              }

              // Twin vertical legs of each H-pylon
              ctx.fillStyle = `rgb(${wallLitRGB.join(',')})`;
              ctx.strokeStyle = `rgba(${glassRGB.join(',')}, 0.92)`;
              ctx.lineWidth = 1.3;
              ctx.fillRect(tx - finalTowerW * 0.5, curTopY, legW, deckY - curTopY);
              ctx.strokeRect(tx - finalTowerW * 0.5, curTopY, legW, deckY - curTopY);
              ctx.fillRect(tx + finalTowerW * 0.5 - legW, curTopY, legW, deckY - curTopY);
              ctx.strokeRect(tx + finalTowerW * 0.5 - legW, curTopY, legW, deckY - curTopY);

              // Upper & lower crossbeams (where airborne eaves merge cleanly)
              const beam1Y = curTopY + (deckY - curTopY) * 0.14;
              const beam2Y = curTopY + (deckY - curTopY) * 0.56;
              ctx.fillStyle = `rgba(${glassRGB.join(',')}, 0.88)`;
              ctx.fillRect(tx - finalTowerW * 0.55, beam1Y, finalTowerW * 1.1, 3.5);
              ctx.fillRect(tx - finalTowerW * 0.55, beam2Y, finalTowerW * 1.1, 3.5);

              // Beacon light at top of pylon
              ctx.fillStyle = '#fde047';
              ctx.beginPath();
              ctx.arc(tx, curTopY - 3, 2.5, 0, Math.PI * 2);
              ctx.fill();
            });

            ctx.restore();
          }

          // Main bridge deck girder (starts with unified marble tone matching blocks 0..4)
          const bridgeBodyFill = lerpRGB(marbleRGB, wallRGB, bridgeMorph);
          const bridgeBodyLit = lerpRGB([255, 250, 240], wallLitRGB, bridgeMorph);
          const bridgeGrad = ctx.createLinearGradient(bStartX, deckY, bStartX, deckY + deckThick);
          bridgeGrad.addColorStop(0, `rgba(${bridgeBodyLit.join(',')}, 0.96)`);
          bridgeGrad.addColorStop(0.55, `rgba(${bridgeBodyFill.join(',')}, 0.96)`);
          bridgeGrad.addColorStop(1, `rgba(${Math.max(10, bridgeBodyFill[0] - 12)}, ${Math.max(24, bridgeBodyFill[1] - 16)}, ${Math.max(46, bridgeBodyFill[2] - 22)}, 0.98)`);

          ctx.fillStyle = bridgeGrad;
          ctx.fillRect(bStartX, deckY, spanW, deckThick);
          const bridgeBorderAlpha = lerp(0.35 + splitToColsT * 0.4, 0.95, bridgeMorph);
          ctx.strokeStyle = `rgba(${trimRGB.join(',')}, ${bridgeBorderAlpha.toFixed(2)})`;
          ctx.lineWidth = lerp(1.2, 1.75, bridgeMorph);
          ctx.strokeRect(bStartX, deckY, spanW, deckThick);

          // Unified outer terrace border at opening frame (00:00)
          if (splitToColsT < 0.35) {
            const terraceOutlineAlpha = (1 - splitToColsT / 0.35) * 0.85;
            ctx.strokeStyle = `rgba(${trimRGB.join(',')}, ${terraceOutlineAlpha.toFixed(2)})`;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(cx - startTotalW * 0.5, horizonY - baseH, startTotalW, baseH);
          }

          // Bridge streetlights & subtle moving traffic
          if (bridgeMorph > 0.55) {
            const lightAlpha = smoothstep(0.55, 0.95, bridgeMorph);
            ctx.save();
            ctx.globalAlpha = lightAlpha;
            const lampCount = 11;
            for (let l = 1; l < lampCount; l++) {
              const lx = bStartX + (spanW / lampCount) * l;
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(lx, deckY - 3, 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
            const car1X = bStartX + ((globalTime * 42) % Math.max(40, spanW - 20));
            const car2X = bEndX - ((globalTime * 34 + spanW * 0.4) % Math.max(40, spanW - 20));
            ctx.fillStyle = '#fca5a5';
            ctx.fillRect(car1X, deckY - 2.5, 7, 2.2);
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(car2X, deckY - 2.5, 7, 2.2);
            ctx.restore();
          }
        }

        // 3. Tengwang Pavilion Upper Tiers ("明三暗七 · 三重碧瓦飛檐與山花抱厦")
        const upperDissolveT = smoothstep(0.28, 0.66, p);
        const upperAlpha = 1 - upperDissolveT;

        if (upperAlpha > 0.01) {
          const riseSpread = unfoldRoofT * 14;
          const flatMorph = smoothstep(0.15, 0.55, p);

          // Tier 1 (Main Pavilion Hall)
          const t1BottomY = horizonY - baseH - riseSpread * 0.3;
          const t1H = pavH * 0.23;
          const t1TopY = t1BottomY - t1H;
          const t1W = pavW * 0.72;
          drawPavilionStory(cx, t1TopY, t1W, t1H, wallRGB, trimRGB, trimRGB, 6, upperAlpha);
          drawSweepingEave(cx, t1TopY, pavW * 0.52, 16, 14, tileRGB, trimRGB, upperAlpha, flatMorph);

          // Lower-center Triangular Gable Portico ("山花抱厦")
          const porticoAlpha = 1 - smoothstep(0.14, 0.42, p);
          if (porticoAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = porticoAlpha;
            const pBaseY = horizonY - baseH * 0.88 - unfoldRoofT * 18;
            const pHalfW = pavW * 0.22;
            const pPeakH = pavH * 0.19;

            ctx.fillStyle = `rgb(${tileRGB.join(',')})`;
            ctx.strokeStyle = `rgb(${trimRGB.join(',')})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(cx - pHalfW * 1.12, pBaseY - 4);
            ctx.quadraticCurveTo(cx - pHalfW * 0.5, pBaseY - pPeakH * 0.38, cx, pBaseY - pPeakH);
            ctx.quadraticCurveTo(cx + pHalfW * 0.5, pBaseY - pPeakH * 0.38, cx + pHalfW * 1.12, pBaseY - 4);
            ctx.lineTo(cx + pHalfW * 0.88, pBaseY + 4);
            ctx.lineTo(cx, pBaseY - pPeakH * 0.62);
            ctx.lineTo(cx - pHalfW * 0.88, pBaseY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Tier 2 (Middle Pavilion Story)
          const t2BottomY = t1TopY - 4 - riseSpread * 0.5;
          const t2H = pavH * 0.19;
          const t2TopY = t2BottomY - t2H;
          const t2W = pavW * 0.54;
          drawPavilionStory(cx, t2TopY, t2W, t2H, wallRGB, trimRGB, trimRGB, 4, upperAlpha * 0.96);
          drawSweepingEave(cx, t2TopY, pavW * 0.41, 14, 12, tileRGB, trimRGB, upperAlpha * 0.96, flatMorph);

          // Tier 3 (Top Crown Pavilion & "滕王閣" Plaque)
          const t3BottomY = t2TopY - 4 - riseSpread * 0.7;
          const t3H = pavH * 0.15;
          const t3TopY = t3BottomY - t3H;
          const t3W = pavW * 0.36;
          drawPavilionStory(cx, t3TopY, t3W, t3H, wallRGB, trimRGB, trimRGB, 2, upperAlpha * 0.92);
          drawSweepingEave(cx, t3TopY, pavW * 0.28, 15, 11, tileRGB, trimRGB, upperAlpha * 0.92, flatMorph);

          // Golden Ridge Finials ("鴟吻寶頂")
          if (flatMorph < 0.55) {
            const finialAlpha = (1 - flatMorph / 0.55) * upperAlpha;
            ctx.save();
            ctx.globalAlpha = finialAlpha;
            ctx.fillStyle = `rgb(${trimRGB.join(',')})`;
            ctx.beginPath();
            ctx.arc(cx, t3TopY - 19, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(cx - 1.4, t3TopY - 19, 2.8, 6);
            ctx.restore();
          }

          // Inscribed "滕王閣" Plaque
          const plaqueAlpha = 1 - smoothstep(0.10, 0.34, p);
          if (plaqueAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = plaqueAlpha;
            const pqW = clamp(t3W * 0.44, 46, 78);
            const pqH = clamp(t3H * 0.44, 16, 26);
            const pqX = cx - pqW * 0.5;
            const pqY = t3TopY + (t3H - pqH) * 0.48;

            ctx.fillStyle = 'rgba(42, 16, 18, 0.92)';
            ctx.strokeStyle = `rgb(${trimRGB.join(',')})`;
            ctx.lineWidth = 1.4;
            ctx.fillRect(pqX, pqY, pqW, pqH);
            ctx.strokeRect(pqX, pqY, pqW, pqH);

            ctx.fillStyle = `rgb(${trimRGB.join(',')})`;
            ctx.font = `700 ${Math.round(pqH * 0.64)}px "Noto Serif TC", serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('滕王閣', cx, pqY + pqH * 0.54);
            ctx.restore();
          }
        }

        // 4. Sky Dashed Rhythm Lines ("— — — — —" at 00:01–00:02 -> Merge cleanly into Twin Towers & Nanchang Bridge)
        const dashAppear = smoothstep(0.14, 0.32, p);
        const dashMerge = easeInOutCubic(clamp((p - 0.52) / 0.40, 0, 1));
        const dashFadeOut = 1 - smoothstep(0.84, 0.93, p);
        const dashAlpha = dashAppear * dashFadeOut;

        if (dashAlpha > 0.01) {
          const dashCount = 6;
          const dashSpanW = pavW * 0.86;
          const dashY = horizonY - pavH * 0.84;

          const dashTargets = [
            { x: cityTargets[1].x + cityTargets[1].w * 0.5, y: horizonY - cityTargets[1].h + 14, w: cityTargets[1].w * 0.55 },
            { x: cityTargets[2].x + cityTargets[2].w * 0.5, y: horizonY - cityTargets[2].h + 14, w: cityTargets[2].w * 0.55 },
            { x: cityTargets[3].x + cityTargets[3].w * 0.5, y: horizonY - cityTargets[3].h + 10, w: cityTargets[3].w * 0.55 },
            { x: finalTower1X, y: finalTowerTopY + (horizonY - horizonY * 0.145 - finalTowerTopY) * 0.14, w: finalTowerW * 1.1 },
            { x: finalTower2X, y: finalTowerTopY + (horizonY - horizonY * 0.145 - finalTowerTopY) * 0.14, w: finalTowerW * 1.1 },
            { x: finalTower2X, y: finalTowerTopY + (horizonY - horizonY * 0.145 - finalTowerTopY) * 0.56, w: finalTowerW * 1.1 }
          ];

          ctx.save();
          ctx.strokeStyle = `rgba(${trimRGB.join(',')}, ${(dashAlpha * 0.88).toFixed(3)})`;
          ctx.lineWidth = lerp(2.2, 1.5, dashMerge);
          ctx.lineCap = 'round';

          for (let d = 0; d < dashCount; d++) {
            const startCenterX = cx - dashSpanW * 0.5 + (dashSpanW / (dashCount - 1)) * d;
            const startW = (dashSpanW / dashCount) * 0.56;
            const dt = dashTargets[d];

            const curCX = lerp(startCenterX, dt.x, dashMerge);
            const curCY = lerp(dashY, dt.y, dashMerge);
            const curHalfW = lerp(startW * 0.5, dt.w * 0.5, dashMerge);

            ctx.beginPath();
            ctx.moveTo(curCX - curHalfW, curCY);
            ctx.lineTo(curCX + curHalfW, curCY);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 5. Airborne Chevron Eaves ("/\ /\ /\" at 00:02–00:03 -> Weld cleanly into Peaked Towers & Nanchang Bridge Pylon 1)
        const chevAppear = smoothstep(0.28, 0.46, p);
        const chevWeld = easeInOutCubic(clamp((p - 0.54) / 0.38, 0, 1));
        const chevFadeOut = 1 - smoothstep(0.86, 0.94, p);
        const chevAlpha = chevAppear * chevFadeOut;

        if (chevAlpha > 0.01) {
          const chevConfigs = [
            {
              startX: cx - pavW * 0.25,
              startY: horizonY - pavH * 0.58,
              startHalfW: pavW * 0.085,
              startH: 18,
              endX: cityTargets[0].x + cityTargets[0].w * 0.5,
              endY: horizonY - cityTargets[0].h,
              endHalfW: cityTargets[0].w * 0.5,
              endH: 26
            },
            {
              startX: cx,
              startY: horizonY - pavH * 0.62,
              startHalfW: pavW * 0.09,
              startH: 20,
              endX: cityTargets[4].x + cityTargets[4].w * 0.5,
              endY: horizonY - cityTargets[4].h,
              endHalfW: cityTargets[4].w * 0.5,
              endH: 22
            },
            {
              startX: cx + pavW * 0.25,
              startY: horizonY - pavH * 0.56,
              startHalfW: pavW * 0.085,
              startH: 18,
              endX: finalTower1X,
              endY: finalTowerTopY + (horizonY - horizonY * 0.145 - finalTowerTopY) * 0.14,
              endHalfW: finalTowerW * 0.55,
              endH: 0
            }
          ];

          ctx.save();
          ctx.strokeStyle = `rgba(${trimRGB.join(',')}, ${(chevAlpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = lerp(2.2, 1.6, chevWeld);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          chevConfigs.forEach((cfg) => {
            const curX = lerp(cfg.startX, cfg.endX, chevWeld);
            const curY = lerp(cfg.startY, cfg.endY, chevWeld);
            const curHalfW = lerp(cfg.startHalfW, cfg.endHalfW, chevWeld);
            const curH = lerp(cfg.startH, cfg.endH, chevWeld);

            ctx.beginPath();
            ctx.moveTo(curX - curHalfW, curY);
            ctx.lineTo(curX, curY - curH);
            ctx.lineTo(curX + curHalfW, curY);
            ctx.stroke();
          });

          ctx.restore();
        }
      }

function drawAutumnWater(skyColors, horizonY, p) {
        const waterH = height - horizonY;
        const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        waterGrad.addColorStop(0.0, `rgb(${skyColors.waterGlow.join(',')})`);
        waterGrad.addColorStop(0.42, `rgb(${skyColors.waterMid.join(',')})`);
        waterGrad.addColorStop(1.0, `rgb(${skyColors.waterDeep.join(',')})`);
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, horizonY, width, waterH);

        // Horizon mist & golden/azure shimmer line
        const mistGrad = ctx.createLinearGradient(0, horizonY - 6, 0, horizonY + 18);
        mistGrad.addColorStop(0, `rgba(${skyColors.horizon.join(',')}, 0.55)`);
        mistGrad.addColorStop(1, `rgba(${skyColors.waterGlow.join(',')}, 0)`);
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, horizonY - 6, width, 24);

        const cx = width * 0.5;
        const sceneW = Math.min(width * 0.93, 1220);
        const leftBound = cx - sceneW * 0.5;
        const t = skyColors.t;

        // Classical Tengwang Pavilion reflection shimmer (00:00 -> 00:02)
        const pavRefAlpha = (1 - smoothstep(0.18, 0.65, p)) * 0.34;
        if (pavRefAlpha > 0.01) {
          const pavW = Math.min(sceneW * 0.70, horizonY * 1.04);
          ctx.save();
          ctx.globalAlpha = pavRefAlpha;
          const refGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + waterH * 0.78);
          refGrad.addColorStop(0, 'rgba(255, 214, 132, 0.75)');
          refGrad.addColorStop(0.5, 'rgba(186, 68, 48, 0.45)');
          refGrad.addColorStop(1, 'rgba(84, 24, 38, 0)');
          ctx.fillStyle = refGrad;

          for (let row = 0; row < 12; row++) {
            const ry = horizonY + 6 + row * (waterH * 0.058);
            const rowRatio = 1 - row / 14;
            const wobble = Math.sin(globalTime * 2.2 + row * 1.1) * 8;
            const rw = pavW * (0.35 + rowRatio * 0.48);
            ctx.fillRect(cx - rw * 0.5 + wobble, ry, rw, 3.2);
          }
          ctx.restore();
        }

        // Modern Skyline & Nanchang Bridge reflection columns (00:03 -> 00:04)
        const cityRefAlpha = smoothstep(0.45, 0.94, p) * 0.36;
        if (cityRefAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = cityRefAlpha;
          const towers = [
            { x: leftBound + sceneW * 0.015, w: sceneW * 0.084, len: waterH * 0.52 },
            { x: leftBound + sceneW * 0.122, w: sceneW * 0.098, len: waterH * 0.74 },
            { x: leftBound + sceneW * 0.236, w: sceneW * 0.098, len: waterH * 0.70 },
            { x: leftBound + sceneW * 0.354, w: sceneW * 0.078, len: waterH * 0.56 },
            { x: leftBound + sceneW * 0.450, w: sceneW * 0.080, len: waterH * 0.48 }
          ];

          towers.forEach((tw, idx) => {
            const rGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + tw.len);
            rGrad.addColorStop(0, 'rgba(168, 224, 255, 0.52)');
            rGrad.addColorStop(1, 'rgba(18, 56, 112, 0)');
            ctx.fillStyle = rGrad;
            const shift = Math.sin(globalTime * 1.7 + idx) * 3;
            ctx.fillRect(tw.x + shift, horizonY + 2, tw.w, tw.len);
          });

          // Bridge pier reflections on the right
          const bridgeStartX = leftBound + sceneW * 0.555;
          const spanW = width + 10 - bridgeStartX;
          for (let k = 0; k < 5; k++) {
            const px = bridgeStartX + spanW * (0.12 + k * 0.19);
            const pGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + waterH * 0.62);
            pGrad.addColorStop(0, 'rgba(156, 218, 255, 0.58)');
            pGrad.addColorStop(1, 'rgba(16, 48, 98, 0)');
            ctx.fillStyle = pGrad;
            ctx.fillRect(px - 4, horizonY + 2, 8, waterH * 0.62);
          }
          ctx.restore();
        }

        // Animated horizontal water ripples across the Gan River
        const rippleRGB = lerpRGB([255, 224, 152], [186, 234, 255], t);
        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 18; r++) {
          const norm = r / 18;
          const ry = horizonY + 8 + Math.pow(norm, 1.35) * (waterH - 14);
          const segW = lerp(34, 150, norm);
          const rx = ((r * 197 + globalTime * (14 + norm * 22)) % (width + segW)) - segW * 0.5;
          const rAlpha = (0.12 + (1 - norm) * 0.18) * (0.7 + 0.3 * Math.sin(globalTime * 2 + r));

          ctx.strokeStyle = `rgba(${rippleRGB.join(',')}, ${rAlpha.toFixed(3)})`;
          ctx.lineWidth = lerp(1.0, 2.1, norm);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + segW, ry);
          ctx.stroke();
        }
        ctx.restore();
      }

function drawPoeticTextTransition(horizonY, p) {
        const { bx, by } = getBirdPosition(horizonY, p);
        const cx = width * 0.5;
        const titleY = Math.max(54, horizonY * 0.225);
        const titleSize = clamp(Math.min(width * 0.048, height * 0.058), 24, 50);
        const subSize = clamp(titleSize * 0.34, 12, 18);
        const subY = titleY + titleSize * 0.78;

        // Spatial wipe boundary synced to the bird's horizontal position
        const wipeX = lerp(width * 0.02, width * 1.02, clamp(p / 0.88, 0, 1));

        // 1. Old Era Title: "豫章故郡 · 洪都新府 · 落霞孤鶩" (visible to the RIGHT of the bird)
        if (wipeX < width * 0.96) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(wipeX, 0, width - wipeX + 20, horizonY);
          ctx.clip();

          const oldFade = 1 - smoothstep(0.68, 0.86, p);
          ctx.globalAlpha = oldFade;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.shadowColor = 'rgba(255, 168, 58, 0.65)';
          ctx.shadowBlur = 18;
          ctx.fillStyle = '#fff7ed';
          ctx.font = `900 ${Math.round(titleSize)}px "Noto Serif TC", serif`;
          ctx.fillText('豫 章 故 郡', cx, titleY);

          ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(254, 240, 212, 0.92)';
          ctx.font = `500 ${Math.round(subSize)}px "Noto Serif TC", serif`;
          ctx.fillText('—  洪 都 新 府  ·  落 霞 孤 鶩  —', cx, subY);
          ctx.restore();
        }

        // 2. New Era Title: "南昌新圖 · 贛江新姿 · 長天一色" (revealed to the LEFT of the bird)
        if (wipeX > width * 0.08) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, wipeX, horizonY);
          ctx.clip();

          const newAppear = smoothstep(0.14, 0.34, p);
          ctx.globalAlpha = newAppear;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.shadowColor = 'rgba(56, 189, 248, 0.68)';
          ctx.shadowBlur = 20;
          ctx.fillStyle = '#f0f9ff';
          ctx.font = `900 ${Math.round(titleSize)}px "Noto Serif TC", serif`;
          ctx.fillText('南 昌 新 圖', cx, titleY);

          ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
          ctx.font = `500 ${Math.round(subSize)}px "Noto Serif TC", serif`;
          ctx.fillText('—  贛 江 新 姿  ·  長 天 一 色  —', cx, subY);
          ctx.restore();
        }

        // 3. Luminous wing-dust sparkles at the wipe seam around the bird
        if (p > 0.08 && p < 0.90) {
          ctx.save();
          const sparkAlpha = Math.sin(clamp((p - 0.08) / 0.82, 0, 1) * Math.PI) * 0.85;
          for (let s = 0; s < 10; s++) {
            const ang = s * 0.8 + globalTime * 3.5;
            const dist = 6 + (s % 4) * 7;
            const sx = bx - 8 - Math.abs(Math.cos(ang)) * dist;
            const sy = by + Math.sin(ang) * dist * 1.1;
            ctx.fillStyle = s % 2 === 0
              ? `rgba(254, 240, 138, ${sparkAlpha.toFixed(3)})`
              : `rgba(186, 230, 253, ${sparkAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.3 + (s % 2) * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

function render() {
    if (!ctx || width <= 0 || height <= 0) return
    const horizonY = height * 0.72
    const skyColors = getSkyColors(progress)

    ctx.clearRect(0, 0, width, height)
    drawSky(skyColors, horizonY, progress)
    drawArchitecture(horizonY, progress)
    drawAutumnWater(skyColors, horizonY, progress)
    drawPoeticTextTransition(horizonY, progress)
    drawLoneBird(horizonY, progress)
}

function resize() {
    if (!canvas) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    render()
}

function loop(timestamp) {
    if (!running) return
    if (startTime === null) startTime = timestamp
    const dt = Math.min((timestamp - (loop._last || timestamp)) / 1000, 0.1)
    loop._last = timestamp
    globalTime += dt

    // 總時長 5.2s，播放一次
    progress = Math.min(1, (timestamp - startTime) / 1000 / CYCLE_DURATION)
    if (onProgress) onProgress(progress)

    render()

    if (progress >= 1) {
        running = false
        return
    }
    rafId = requestAnimationFrame(loop)
}

/**
 * 掛載到指定容器並播放
 * @param {HTMLElement} container 容器
 * @param {(p:number)=>void} cb 進度回調
 */
export function mountPavilionMorph(container, cb) {
    // 建立 canvas
    canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;'
    container.appendChild(canvas)
    ctx = canvas.getContext('2d')

    width = 0
    height = 0
    progress = 0
    globalTime = 0
    startTime = null
    loop._last = null
    onProgress = cb || null

    resize()
    running = true
    rafId = requestAnimationFrame(loop)

    window.addEventListener('resize', resize)

    return {
        play() {
            progress = 0
            startTime = null
            loop._last = null
            running = true
            cancelAnimationFrame(rafId)
            rafId = requestAnimationFrame(loop)
        },
        destroy() {
            running = false
            cancelAnimationFrame(rafId)
            window.removeEventListener('resize', resize)
            if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
            canvas = null
            ctx = null
        }
    }
}

export const PAVILION_DURATION = CYCLE_DURATION
