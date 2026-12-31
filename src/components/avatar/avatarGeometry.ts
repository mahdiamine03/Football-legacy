// Mathematical geometry and landmark generators for realistic anatomical fitting
// of facial planes, eyes, nose, beards, tattoos, hair, ears, and accessories.

export interface FaceLandmarks {
  leftCheek: [number, number];
  rightCheek: [number, number];
  leftJawAngle: [number, number];
  rightJawAngle: [number, number];
  chinLeft: [number, number];
  chinRight: [number, number];
  chinApex: [number, number];
  chinDepth: number;
  jawWidth: number;
  cheekWidth: number;
  leftEarAttachment: [number, number];
  rightEarAttachment: [number, number];
}

export interface FaceFitGeometry {
  shape: string;
  templeLeftX: number;
  templeRightX: number;
  templeY: number;
  crownCtrlY: number;
  crownTopY: number;
  templeHalfWidth: number;
  cheekLeftX: number;
  cheekRightX: number;
  cheekY: number;
  cheekHalfWidth: number;
  jawLeftX: number;
  jawRightX: number;
  jawY: number;
  chinHalfWidth: number;
  chinY: number;
  hairScaleX: number;
  hairScaleY: number;
  backHairScaleX: number;
  leftEarX: number;
  rightEarX: number;
  earY: number;
  earScale: number;
  leftEarlobe: [number, number];
  rightEarlobe: [number, number];
  neckLeftX: number;
  neckRightX: number;
  chainDropY: number;
  noseTip: [number, number];
  noseBridgeY: number;
}

export interface EyeGeometry {
  style: string;
  leftCenterX: number;
  rightCenterX: number;
  eyeY: number;
  irisRadius: number;
  pupilRadius: number;
  irisOffsetY: number;
  leftAperturePath: string;
  rightAperturePath: string;
  leftUpperLidPath: string;
  rightUpperLidPath: string;
  leftLowerLidPath: string;
  rightLowerLidPath: string;
  leftCreasePath: string;
  rightCreasePath: string;
  leftUnderEyePath: string;
  rightUnderEyePath: string;
  upperLidShadowDepth: number;
  leftInnerCorner: [number, number];
  rightInnerCorner: [number, number];
  leftOuterCorner: [number, number];
  rightOuterCorner: [number, number];
}

export interface NoseGeometry {
  bridgePath: string;
  leftWallShadowPath: string;
  rightWallShadowPath: string;
  dorsalHighlightPath: string;
  subTipShadowPath: string;
  columellaPath: string;
  tipCx: number;
  tipCy: number;
  tipRx: number;
  tipRy: number;
  leftAlar: string;
  rightAlar: string;
  leftNostril: { cx: number; cy: number; rx: number; ry: number; rot: number };
  rightNostril: { cx: number; cy: number; rx: number; ry: number; rot: number };
  alarWidth: number;
}

interface RawFaceProfile {
  shape: string;
  templeHalfW: number;
  templeY: number;
  crownCtrlY: number;
  cheekHalfW: number;
  cheekY: number;
  jawHalfW: number;
  jawY: number;
  chinHalfW: number;
  chinY: number;
  earAttachHalfW: number;
}

function getRawFaceProfile(
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
): RawFaceProfile {
  const normShape = (faceShape || "oval").toLowerCase().trim();

  let base: RawFaceProfile;
  switch (normShape) {
    case "chiseled":
    case "sharp-jaw":
      base = {
        shape: "chiseled",
        templeHalfW: 35.5,
        templeY: 67,
        crownCtrlY: 33,
        cheekHalfW: 39,
        cheekY: 85,
        jawHalfW: 25,
        jawY: 121,
        chinHalfW: 7.5,
        chinY: 138.5,
        earAttachHalfW: 36,
      };
      break;
    case "athletic-taper":
      base = {
        shape: "chiseled",
        templeHalfW: 36.2,
        templeY: 66.5,
        crownCtrlY: 32,
        cheekHalfW: 38.2,
        cheekY: 84,
        jawHalfW: 24.4,
        jawY: 122,
        chinHalfW: 7.8,
        chinY: 139.2,
        earAttachHalfW: 36.2,
      };
      break;
    case "rugged":
      base = {
        shape: "square",
        templeHalfW: 36.8,
        templeY: 67.5,
        crownCtrlY: 33,
        cheekHalfW: 38.8,
        cheekY: 86,
        jawHalfW: 30.8,
        jawY: 124,
        chinHalfW: 12.8,
        chinY: 138.2,
        earAttachHalfW: 37,
      };
      break;
    case "square":
      base = {
        shape: "square",
        templeHalfW: 36,
        templeY: 67,
        crownCtrlY: 33,
        cheekHalfW: 37.5,
        cheekY: 85,
        jawHalfW: 28.5,
        jawY: 123,
        chinHalfW: 12.5,
        chinY: 137,
        earAttachHalfW: 36.2,
      };
      break;
    case "rectangle":
      base = {
        shape: "rectangle",
        templeHalfW: 34.5,
        templeY: 65,
        crownCtrlY: 30,
        cheekHalfW: 36,
        cheekY: 86,
        jawHalfW: 27.5,
        jawY: 126,
        chinHalfW: 11,
        chinY: 140,
        earAttachHalfW: 35,
      };
      break;
    case "diamond":
      base = {
        shape: "diamond",
        templeHalfW: 33.5,
        templeY: 66,
        crownCtrlY: 32,
        cheekHalfW: 40.5,
        cheekY: 82,
        jawHalfW: 24,
        jawY: 120,
        chinHalfW: 6,
        chinY: 139.5,
        earAttachHalfW: 37.2,
      };
      break;
    case "round":
      base = {
        shape: "round",
        templeHalfW: 38.5,
        templeY: 69,
        crownCtrlY: 33,
        cheekHalfW: 40,
        cheekY: 85,
        jawHalfW: 28.5,
        jawY: 118,
        chinHalfW: 10.5,
        chinY: 136.5,
        earAttachHalfW: 38.5,
      };
      break;
    case "heart":
      base = {
        shape: "heart",
        templeHalfW: 37.5,
        templeY: 66,
        crownCtrlY: 30,
        cheekHalfW: 37.5,
        cheekY: 81,
        jawHalfW: 22,
        jawY: 121,
        chinHalfW: 6,
        chinY: 138.5,
        earAttachHalfW: 36.5,
      };
      break;
    case "broad":
    case "athletic-broad":
      base = {
        shape: "broad",
        templeHalfW: 38,
        templeY: 67,
        crownCtrlY: 32,
        cheekHalfW: 40.5,
        cheekY: 86,
        jawHalfW: 31,
        jawY: 123,
        chinHalfW: 13,
        chinY: 138,
        earAttachHalfW: 38.5,
      };
      break;
    case "narrow":
    case "long":
      base = {
        shape: "narrow",
        templeHalfW: 32.5,
        templeY: 65,
        crownCtrlY: 30,
        cheekHalfW: 33.8,
        cheekY: 85,
        jawHalfW: 23.2,
        jawY: 125,
        chinHalfW: 8,
        chinY: 141,
        earAttachHalfW: 33,
      };
      break;
    case "triangle":
    case "strong-jaw":
      base = {
        shape: "triangle",
        templeHalfW: 33.8,
        templeY: 67,
        crownCtrlY: 33,
        cheekHalfW: 36.2,
        cheekY: 87,
        jawHalfW: 30.5,
        jawY: 124,
        chinHalfW: 11.5,
        chinY: 138.5,
        earAttachHalfW: 34.8,
      };
      break;
    case "oval":
    default:
      base = {
        shape: "oval",
        templeHalfW: 35,
        templeY: 67,
        crownCtrlY: 33,
        cheekHalfW: 36,
        cheekY: 83,
        jawHalfW: 26,
        jawY: 120,
        chinHalfW: 9,
        chinY: 138,
        earAttachHalfW: 35,
      };
      break;
  }

  // Sculptural Jawline & Cheekbone fine-tuning
  const jawMod = (jawDefinition || "natural").toLowerCase().trim();
  if (jawMod === "soft") {
    base = { ...base, jawHalfW: Math.max(20, base.jawHalfW - 1.4), chinHalfW: Math.max(5.5, base.chinHalfW - 0.8), jawY: base.jawY - 1.0 };
  } else if (jawMod === "defined") {
    base = { ...base, jawHalfW: base.jawHalfW + 1.5, chinHalfW: base.chinHalfW + 0.9, jawY: base.jawY + 1.2 };
  } else if (jawMod === "razor") {
    base = { ...base, jawHalfW: base.jawHalfW + 2.5, chinHalfW: base.chinHalfW + 1.6, jawY: base.jawY + 2.2, chinY: base.chinY + 0.6 };
  }

  const cheekMod = (cheekStructure || "balanced").toLowerCase().trim();
  if (cheekMod === "soft") {
    base = { ...base, cheekHalfW: base.cheekHalfW - 1.1, cheekY: base.cheekY + 1.2 };
  } else if (cheekMod === "high") {
    base = { ...base, cheekHalfW: base.cheekHalfW + 1.1, cheekY: base.cheekY - 2.0 };
  } else if (cheekMod === "sculpted") {
    base = { ...base, cheekHalfW: base.cheekHalfW + 1.9, cheekY: base.cheekY - 2.6, templeHalfW: base.templeHalfW + 0.4 };
  }

  // Natural anatomical aging modulation (softer youthful cheeks, firmer veteran mandibular mass)
  if (ageStage === "youth") {
    return {
      ...base,
      templeHalfW: base.templeHalfW + 0.4,
      cheekHalfW: base.cheekHalfW + 0.5,
      jawHalfW: Math.max(19.5, base.jawHalfW - 1.1),
      chinY: base.chinY - 1.8,
      jawY: base.jawY - 1.8,
      earAttachHalfW: base.earAttachHalfW + 0.4,
    };
  }
  if (ageStage === "veteran" || ageStage === "legend") {
    return {
      ...base,
      cheekHalfW: base.cheekHalfW + 0.4,
      jawHalfW: base.jawHalfW + 0.9,
      chinY: base.chinY + 1,
    };
  }
  return base;
}

export function getFaceLandmarks(
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
): FaceLandmarks {
  const p = getRawFaceProfile(faceShape, ageStage, jawDefinition, cheekStructure);
  return {
    leftCheek: [100 - p.cheekHalfW, p.cheekY],
    rightCheek: [100 + p.cheekHalfW, p.cheekY],
    leftJawAngle: [100 - p.jawHalfW, p.jawY],
    rightJawAngle: [100 + p.jawHalfW, p.jawY],
    chinLeft: [100 - p.chinHalfW, p.chinY - 1],
    chinRight: [100 + p.chinHalfW, p.chinY - 1],
    chinApex: [100, p.chinY],
    chinDepth: p.chinY,
    jawWidth: p.jawHalfW * 2,
    cheekWidth: p.cheekHalfW * 2,
    leftEarAttachment: [100 - p.earAttachHalfW, 81],
    rightEarAttachment: [100 + p.earAttachHalfW, 81],
  };
}

/**
 * Returns the EXACT lower-face contour segments from right temple (tR, templeY)
 * down around the chin and back up to left temple (tL, templeY) — identical to
 * the lower half of getFaceMeshPath so chin straps, stubble, and jaw beards
 * trace every single face shape with 0px detachment.
 */
function buildLowerFaceSegments(p: RawFaceProfile, expandOut = 0, chinDrop = 0) {
  const tL = 100 - p.templeHalfW - expandOut;
  const tR = 100 + p.templeHalfW + expandOut;
  const cL = 100 - p.cheekHalfW - expandOut;
  const cR = 100 + p.cheekHalfW + expandOut;
  const jL = 100 - p.jawHalfW - expandOut;
  const jR = 100 + p.jawHalfW + expandOut;
  const chinY = p.chinY + chinDrop;

  switch (p.shape) {
    case "chiseled":
      return `C ${cR + 0.5} ${p.cheekY + 4}, ${jR + 7} 109, ${jR} ${p.jawY + chinDrop * 0.35} C ${100 + p.chinHalfW + 9 + expandOut * 0.6} ${chinY - 6}, ${100 + p.chinHalfW + 1.5 + expandOut * 0.4} ${chinY - 0.5}, 100 ${chinY} C ${100 - p.chinHalfW - 1.5 - expandOut * 0.4} ${chinY - 0.5}, ${100 - p.chinHalfW - 9 - expandOut * 0.6} ${chinY - 6}, ${jL} ${p.jawY + chinDrop * 0.35} C ${jL - 7} 109, ${cL - 0.5} ${p.cheekY + 4}, ${tL} ${p.templeY}`;

    case "square":
    case "broad":
    case "triangle":
      return `C ${cR} 96, ${jR + 5} 113, ${jR} ${p.jawY + chinDrop * 0.35} C ${jR - 2.5} ${chinY - 3}, ${100 + p.chinHalfW + 4.5 + expandOut * 0.5} ${chinY + 0.5}, 100 ${chinY} C ${100 - p.chinHalfW - 4.5 - expandOut * 0.5} ${chinY + 0.5}, ${jL + 2.5} ${chinY - 3}, ${jL} ${p.jawY + chinDrop * 0.35} C ${jL - 5} 113, ${cL} 96, ${tL} ${p.templeY}`;

    case "rectangle":
    case "narrow":
      return `C ${cR} 97, ${jR + 3.5} 116, ${jR} ${p.jawY + chinDrop * 0.35} C ${jR - 3.5} ${chinY - 3.5}, ${100 + p.chinHalfW + 4 + expandOut * 0.5} ${chinY + 0.5}, 100 ${chinY} C ${100 - p.chinHalfW - 4 - expandOut * 0.5} ${chinY + 0.5}, ${jL + 3.5} ${chinY - 3.5}, ${jL} ${p.jawY + chinDrop * 0.35} C ${jL - 3.5} 116, ${cL} 97, ${tL} ${p.templeY}`;

    case "diamond":
      return `C ${cR} ${p.cheekY + 1}, ${100 + p.cheekHalfW - 5 + expandOut} 108, ${jR} ${p.jawY + chinDrop * 0.35} C ${100 + p.chinHalfW + 9 + expandOut * 0.6} ${chinY - 6}, ${100 + p.chinHalfW + 1.5 + expandOut * 0.4} ${chinY - 0.5}, 100 ${chinY} C ${100 - p.chinHalfW - 1.5 - expandOut * 0.4} ${chinY - 0.5}, ${100 - p.chinHalfW - 9 - expandOut * 0.6} ${chinY - 6}, ${jL} ${p.jawY + chinDrop * 0.35} C ${100 - p.cheekHalfW + 5 - expandOut} 108, ${cL} ${p.cheekY + 1}, ${tL} ${p.templeY}`;

    case "round":
      return `C ${cR + 0.5} 104, ${jR + 1.5} ${chinY - 3}, 100 ${chinY} C ${jL - 1.5} ${chinY - 3}, ${cL - 0.5} 104, ${tL} ${p.templeY}`;

    case "heart":
      return `C ${cR} 89, ${jR + 8} 112, ${jR} ${p.jawY + chinDrop * 0.35} C ${100 + p.chinHalfW + 7 + expandOut * 0.5} ${chinY - 6}, ${100 + p.chinHalfW + 1 + expandOut * 0.3} ${chinY - 0.5}, 100 ${chinY} C ${100 - p.chinHalfW - 1 - expandOut * 0.3} ${chinY - 0.5}, ${100 - p.chinHalfW - 7 - expandOut * 0.5} ${chinY - 6}, ${jL} ${p.jawY + chinDrop * 0.35} C ${jL - 8} 112, ${cL} 89, ${tL} ${p.templeY}`;

    case "oval":
    default:
      return `C ${cR} 101, ${jR + 2} 126, ${100 + p.chinHalfW + 1 + expandOut * 0.5} ${chinY - 2} C ${100 + 5.5 + expandOut * 0.3} ${chinY}, ${100 - 5.5 - expandOut * 0.3} ${chinY}, ${100 - p.chinHalfW - 1 - expandOut * 0.5} ${chinY - 2} C ${jL - 2} 126, ${cL} 101, ${tL} ${p.templeY}`;
  }
}

export function getFaceMeshPath(
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
): string {
  const p = getRawFaceProfile(faceShape, ageStage, jawDefinition, cheekStructure);
  const tL = 100 - p.templeHalfW;
  const tR = 100 + p.templeHalfW;
  const lower = buildLowerFaceSegments(p, 0, 0);
  return `M ${tL} ${p.templeY} C ${tL} ${p.crownCtrlY}, ${tR} ${p.crownCtrlY}, ${tR} ${p.templeY} ${lower} Z`;
}

/**
 * Exact open stroke path tracing the active face's jaw & cheek perimeter
 * (right temple -> right cheek -> right jaw -> chin -> left jaw -> left cheek -> left temple).
 * When rendered inside clipPath="url(#head-mesh-clip-${uid})", it creates a mathematically
 * seamless jawline beard / chin strap with ZERO gap or overhang on every face shape!
 */
export function getExactJawPerimeterPath(
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
): string {
  const p = getRawFaceProfile(faceShape, ageStage, jawDefinition, cheekStructure);
  const tR = 100 + p.templeHalfW;
  return `M ${tR} ${p.templeY} ${buildLowerFaceSegments(p, 0, 0)}`;
}

export function getFaceFitGeometry(
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  earShape: string = "normal",
  bodyShape: string = "athletic",
  noseShape: string = "straight",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
): FaceFitGeometry {
  const p = getRawFaceProfile(faceShape, ageStage, jawDefinition, cheekStructure);
  // Cubic Bezier vertical apex at t=0.5 between templeY and crownCtrlY
  const crownTopY = 0.75 * p.crownCtrlY + 0.25 * p.templeY;
  const crownHeight = p.templeY - crownTopY;

  // Baseline hairline in SVG coordinates spans x ≈ 64..136 (halfW=36), templeY=68, apex=42.5 (crownHeight=25.5)
  const hairScaleX = Number(((p.templeHalfW + 0.6) / 36).toFixed(4));
  const hairScaleY = Number((crownHeight / 25.5).toFixed(4));
  // Ensure back/side hair clears wide cheekbones cleanly
  const backHairScaleX = Number(Math.max(hairScaleX, (p.cheekHalfW + 4.8) / 42).toFixed(4));

  const normEar = (earShape || "normal").toLowerCase().trim();
  const earScale =
    normEar === "small" ? 0.84 :
    normEar === "large" ? 1.16 :
    normEar === "pointed" ? 1.02 :
    normEar === "cauliflower" ? 1.04 :
    1.0;

  const leftEarX = Number((100 - p.earAttachHalfW).toFixed(2));
  const rightEarX = Number((100 + p.earAttachHalfW).toFixed(2));
  const earY = 86;

  // Unscaled left earlobe is (-6.5, +9.5) relative to attachment (65, 86)
  const leftEarlobe: [number, number] = [
    Number((leftEarX - 6.5 * earScale).toFixed(2)),
    Number((earY + 9.5 * earScale).toFixed(2)),
  ];
  const rightEarlobe: [number, number] = [
    Number((rightEarX + 6.5 * earScale).toFixed(2)),
    Number((earY + 9.5 * earScale).toFixed(2)),
  ];

  const isHeavyNeck = bodyShape === "muscular" || ageStage === "prime" || ageStage === "veteran";
  const isYouthNeck = ageStage === "youth" && bodyShape !== "muscular";
  const neckLeftX = isHeavyNeck ? 78 : isYouthNeck ? 84 : 82;
  const neckRightX = isHeavyNeck ? 122 : isYouthNeck ? 116 : 118;
  const chainDropY = isHeavyNeck ? 148 : 146;

  const nose = getNoseGeometry(noseShape);

  return {
    shape: p.shape,
    templeLeftX: 100 - p.templeHalfW,
    templeRightX: 100 + p.templeHalfW,
    templeY: p.templeY,
    crownCtrlY: p.crownCtrlY,
    crownTopY: Number(crownTopY.toFixed(2)),
    templeHalfWidth: p.templeHalfW,
    cheekLeftX: 100 - p.cheekHalfW,
    cheekRightX: 100 + p.cheekHalfW,
    cheekY: p.cheekY,
    cheekHalfWidth: p.cheekHalfW,
    jawLeftX: 100 - p.jawHalfW,
    jawRightX: 100 + p.jawHalfW,
    jawY: p.jawY,
    chinHalfWidth: p.chinHalfW,
    chinY: p.chinY,
    hairScaleX,
    hairScaleY,
    backHairScaleX,
    leftEarX,
    rightEarX,
    earY,
    earScale,
    leftEarlobe,
    rightEarlobe,
    neckLeftX,
    neckRightX,
    chainDropY,
    noseTip: [nose.tipCx, nose.tipCy],
    noseBridgeY: 84,
  };
}

// Anatomically proportioned eye curves honoring every `opts.eyes` style
export function getEyeGeometry(eyesStyle: string = "normal"): EyeGeometry {
  const norm = (eyesStyle || "normal").toLowerCase().trim();

  // Base 5-eye-width human proportion: centers at 81.2 / 118.8 (spacing ~37.6 on ~72px face)
  const leftCenterX = 81.2;
  const rightCenterX = 118.8;
  const eyeY = 85.6;

  let halfW = 8.4;
  let upperArch = 4.1;
  let lowerDepth = 2.9;
  let outerTilt = -0.6;
  let innerDrop = 0.6;
  let creaseLift = 2.6;
  let irisRadius = 3.65;
  let irisOffsetY = -0.2;
  let upperLidShadowDepth = 2.0;

  if (norm === "focused" || norm === "intense" || norm === "determined") {
    halfW = 8.7;
    upperArch = 3.1;
    lowerDepth = 2.3;
    outerTilt = -1.0;
    innerDrop = 0.9;
    creaseLift = 2.0;
    irisRadius = 3.55;
    irisOffsetY = 0.0;
    upperLidShadowDepth = 2.35;
  } else if (norm === "fierce" || norm === "predator") {
    halfW = 8.8;
    upperArch = 2.6;
    lowerDepth = 2.2;
    outerTilt = -1.6;
    innerDrop = 1.25;
    creaseLift = 1.65;
    irisRadius = 3.45;
    irisOffsetY = 0.05;
    upperLidShadowDepth = 2.55;
  } else if (norm === "narrow" || norm === "sharp" || norm === "hunter") {
    halfW = 8.9;
    upperArch = 2.7;
    lowerDepth = 2.1;
    outerTilt = -1.2;
    innerDrop = 0.8;
    creaseLift = 1.7;
    irisRadius = 3.45;
    irisOffsetY = 0.0;
    upperLidShadowDepth = 2.4;
  } else if (norm === "almond") {
    halfW = 8.6;
    upperArch = 3.9;
    lowerDepth = 2.7;
    outerTilt = -1.3;
    innerDrop = 0.8;
    creaseLift = 2.5;
    irisRadius = 3.65;
    irisOffsetY = -0.15;
    upperLidShadowDepth = 2.0;
  } else if (norm === "wide" || norm === "open" || norm === "bright") {
    halfW = 8.4;
    upperArch = 4.9;
    lowerDepth = 3.4;
    outerTilt = -0.3;
    innerDrop = 0.5;
    creaseLift = 3.2;
    irisRadius = 3.8;
    irisOffsetY = -0.25;
    upperLidShadowDepth = 1.65;
  } else if (norm === "hooded" || norm === "heavy") {
    halfW = 8.5;
    upperArch = 3.2;
    lowerDepth = 2.8;
    outerTilt = 0.4;
    innerDrop = 0.5;
    creaseLift = 1.4;
    irisRadius = 3.6;
    irisOffsetY = 0.15;
    upperLidShadowDepth = 2.5;
  } else if (norm === "relaxed" || norm === "calm") {
    halfW = 8.3;
    upperArch = 3.5;
    lowerDepth = 2.9;
    outerTilt = 0.55;
    innerDrop = 0.45;
    creaseLift = 2.2;
    irisRadius = 3.65;
    irisOffsetY = 0.05;
    upperLidShadowDepth = 2.1;
  }

  const lOutX = Number((leftCenterX - halfW).toFixed(2));
  const lOutY = Number((eyeY + outerTilt).toFixed(2));
  const lInX = Number((leftCenterX + halfW).toFixed(2));
  const lInY = Number((eyeY + innerDrop).toFixed(2));

  const rInX = Number((rightCenterX - halfW).toFixed(2));
  const rInY = Number((eyeY + innerDrop).toFixed(2));
  const rOutX = Number((rightCenterX + halfW).toFixed(2));
  const rOutY = Number((eyeY + outerTilt).toFixed(2));

  const lPeakX = Number((leftCenterX + 0.8).toFixed(2));
  const rPeakX = Number((rightCenterX - 0.8).toFixed(2));
  const upperCtrlY = Number((eyeY - upperArch * 1.45).toFixed(2));
  const lowerCtrlY = Number((eyeY + lowerDepth * 1.4).toFixed(2));

  const leftAperturePath = `M ${lOutX} ${lOutY} C ${leftCenterX - halfW * 0.45} ${upperCtrlY}, ${lPeakX + 2.4} ${upperCtrlY + 0.2}, ${lInX} ${lInY} C ${lPeakX + 2} ${lowerCtrlY}, ${leftCenterX - halfW * 0.35} ${lowerCtrlY + 0.2}, ${lOutX} ${lOutY} Z`;
  const rightAperturePath = `M ${rInX} ${rInY} C ${rPeakX - 2.4} ${upperCtrlY + 0.2}, ${rightCenterX + halfW * 0.45} ${upperCtrlY}, ${rOutX} ${rOutY} C ${rightCenterX + halfW * 0.35} ${lowerCtrlY + 0.2}, ${rPeakX - 2} ${lowerCtrlY}, ${rInX} ${rInY} Z`;

  const leftUpperLidPath = `M ${lOutX - 0.5} ${lOutY + 0.2} C ${leftCenterX - halfW * 0.45} ${upperCtrlY - 0.3}, ${lPeakX + 2.4} ${upperCtrlY}, ${lInX} ${lInY}`;
  const rightUpperLidPath = `M ${rInX} ${rInY} C ${rPeakX - 2.4} ${upperCtrlY}, ${rightCenterX + halfW * 0.45} ${upperCtrlY - 0.3}, ${rOutX + 0.5} ${rOutY + 0.2}`;

  const leftLowerLidPath = `M ${lOutX + 0.4} ${lOutY + 0.4} C ${leftCenterX - halfW * 0.3} ${lowerCtrlY + 0.1}, ${lPeakX + 1.8} ${lowerCtrlY}, ${lInX - 0.6} ${lInY + 0.2}`;
  const rightLowerLidPath = `M ${rInX + 0.6} ${rInY + 0.2} C ${rPeakX - 1.8} ${lowerCtrlY}, ${rightCenterX + halfW * 0.3} ${lowerCtrlY + 0.1}, ${rOutX - 0.4} ${rOutY + 0.4}`;

  const leftCreasePath = `M ${lOutX - 0.8} ${lOutY - 1.4} C ${leftCenterX - 3} ${eyeY - upperArch - creaseLift}, ${lPeakX + 3} ${eyeY - upperArch - creaseLift + 0.5}, ${lInX + 0.3} ${lInY - 2.3}`;
  const rightCreasePath = `M ${rInX - 0.3} ${rInY - 2.3} C ${rPeakX - 3} ${eyeY - upperArch - creaseLift + 0.5}, ${rightCenterX + 3} ${eyeY - upperArch - creaseLift}, ${rOutX + 0.8} ${rOutY - 1.4}`;

  const leftUnderEyePath = `M ${lOutX + 0.5} ${lOutY + 2.8} Q ${leftCenterX + 0.4} ${eyeY + lowerDepth + 3.0} ${lInX - 0.4} ${lInY + 1.9}`;
  const rightUnderEyePath = `M ${rInX + 0.4} ${rInY + 1.9} Q ${rightCenterX - 0.4} ${eyeY + lowerDepth + 3.0} ${rOutX - 0.5} ${rOutY + 2.8}`;

  return {
    style: norm,
    leftCenterX,
    rightCenterX,
    eyeY,
    irisRadius,
    pupilRadius: Number((irisRadius * 0.45).toFixed(2)),
    irisOffsetY,
    leftAperturePath,
    rightAperturePath,
    leftUpperLidPath,
    rightUpperLidPath,
    leftLowerLidPath,
    rightLowerLidPath,
    leftCreasePath,
    rightCreasePath,
    leftUnderEyePath,
    rightUnderEyePath,
    upperLidShadowDepth,
    leftInnerCorner: [lInX, lInY],
    rightInnerCorner: [rInX, rInY],
    leftOuterCorner: [lOutX, lOutY],
    rightOuterCorner: [rOutX, rOutY],
  };
}

/**
 * Generates anatomically contoured beard outer & inner paths mathematically derived
 * from the EXACT active faceShape cubic bezier contour — zero floating, zero clipping,
 * 100% locked to oval, round, square, chiseled, diamond, heart, rectangle, broad, narrow, triangle!
 */
export function getBeardGeometry(
  facialHair: string,
  faceShape: string = "oval",
  ageStage: string = "young-adult",
  jawDefinition: string = "natural",
  cheekStructure: string = "balanced"
) {
  const p = getRawFaceProfile(faceShape, ageStage, jawDefinition, cheekStructure);
  const lm = getFaceLandmarks(faceShape, ageStage, jawDefinition, cheekStructure);
  const tL = 100 - p.templeHalfW;
  const tR = 100 + p.templeHalfW;
  const chinY = p.chinY;
  const chinW = Math.max(6.5, p.chinHalfW);
  const cheekL = 100 - p.cheekHalfW;
  const cheekR = 100 + p.cheekHalfW;
  const jawL = 100 - p.jawHalfW;
  const jawR = 100 + p.jawHalfW;

  // Inner cheek beard cutout (graceful natural barber cheek line from sideburns to mouth corners)
  const cheekCutTopLeftX = Number((tL + 3.2).toFixed(2));
  const cheekCutTopRightX = Number((tR - 3.2).toFixed(2));
  const cheekCutMidLeftX = Number((cheekL + 10.5).toFixed(2));
  const cheekCutMidRightX = Number((cheekR - 10.5).toFixed(2));

  // Reusable upper cheekline (from left temple -> down cheek curve -> under mouth -> right cheek -> right temple)
  const buildCheekLine = (cheekDip = 104, mouthLineY = 117.2) =>
    `L ${cheekCutTopLeftX} ${p.templeY + 13} C ${cheekCutMidLeftX - 1.5} ${cheekDip}, 83 109.5, 87.5 113.5 C 91.5 116.5, 95.5 ${mouthLineY}, 100 ${mouthLineY} C 104.5 ${mouthLineY}, 108.5 116.5, 112.5 113.5 C 117 109.5, ${cheekCutMidRightX + 1.5} ${cheekDip}, ${cheekCutTopRightX} ${p.templeY + 13} Z`;

  // 1. Flush Stubble / Designer Stubble (clipped strictly inside head-mesh-clip!)
  const stubbleOuter = `M ${tR + 1.5} ${p.templeY + 11} ${buildLowerFaceSegments(p, 1.5, 1.2)}`;
  const stubblePath = `${stubbleOuter} ${buildCheekLine(105, 117.8)}`;

  // 2. Trimmed / Groomed Boxed Beard (follows exact face contour with realistic +1.0px hair thickness)
  const trimmedOuter = `M ${tR + 0.8} ${p.templeY + 12} ${buildLowerFaceSegments(p, 0.8, 2.0)}`;
  const trimmedPath = `${trimmedOuter} ${buildCheekLine(103.5, 117.4)}`;

  // 3. Short Boxed / Sharp Fade Beard (tight crisp line, +0.6px contour)
  const shortBoxedOuter = `M ${tR + 0.5} ${p.templeY + 14} ${buildLowerFaceSegments(p, 0.5, 1.2)}`;
  const shortBoxedPath = `${shortBoxedOuter} ${buildCheekLine(107, 118.2)}`;

  // 4. Full Dense Beard (extends organically +2.2px width & +5.5px below active chin)
  const fullExtY =
    facialHair === "heavy-beard" ? 13.5 :
    facialHair === "garibaldi" ? 10.5 :
    facialHair === "verdi" ? 7.5 :
    5.2;
  const fullExtX =
    facialHair === "heavy-beard" ? 3.2 :
    facialHair === "garibaldi" ? 3.6 :
    2.1;
  const fullBeardOuter = `M ${tR + fullExtX * 0.35} ${p.templeY + 12} ${buildLowerFaceSegments(p, fullExtX, fullExtY)}`;
  const fullBeardPath = `${fullBeardOuter} ${buildCheekLine(102, 117.2)}`;

  // 5. Exact Jawline Perimeter Path (used inside head-mesh-clip for Razor Chin Strap & Jaw Fade!)
  const chinStrapPath = getExactJawPerimeterPath(faceShape, ageStage, jawDefinition, cheekStructure);

  // 6. Goatee (strictly scaled to active chin width & depth with clean inner mouth aperture)
  const gHalfW = Math.min(13.2, Math.max(10.5, chinW + 2.2));
  const goateeOuter = `M ${100 - gHalfW} 107.2 Q 100 104.8 ${100 + gHalfW} 107.2 C ${100 + gHalfW + 0.4} 115.5, ${100 + chinW + 0.8} ${chinY - 4}, ${100 + chinW * 0.65} ${chinY + 0.4} Q 100 ${chinY + 1.8} ${100 - chinW * 0.65} ${chinY + 0.4} C ${100 - chinW - 0.8} ${chinY - 4}, ${100 - gHalfW - 0.4} 115.5, ${100 - gHalfW} 107.2 Z`;
  const goateeInnerMouth = `M 88.2 108.5 Q 100 107.2 111.8 108.5 C 111.5 113.8, 107.2 116.8, 100 116.8 C 92.8 116.8, 88.5 113.8, 88.2 108.5 Z`;
  const goateePath = `${goateeOuter} ${goateeInnerMouth}`;

  // 7. Extended Goatee / Hollywoodian
  const extJawW = Math.min(p.jawHalfW - 1.5, chinW + 10.5);
  const extendedGoateePath = `M ${100 - extJawW} 116 C ${100 - extJawW + 1} ${chinY - 4}, ${100 - chinW - 1} ${chinY + 1}, 100 ${chinY + 2.2} C ${100 + chinW + 1} ${chinY + 1}, ${100 + extJawW - 1} ${chinY - 4}, ${100 + extJawW} 116 C 113 119.5, 108 117.5, 100 117.8 C 92 117.5, 87 119.5, ${100 - extJawW} 116 Z`;

  // 8. Anchor / Balbo / Van Dyke Chin Sculpt
  const aHalfW = Math.min(11.5, Math.max(7.5, chinW + 0.8));
  const anchorPath = `M ${100 - aHalfW} 119.5 Q 100 117.5 ${100 + aHalfW} 119.5 C ${100 + aHalfW + 1} ${chinY - 4}, ${100 + chinW * 0.7} ${chinY + 0.8}, 100 ${chinY + 1.6} C ${100 - chinW * 0.7} ${chinY + 0.8}, ${100 - aHalfW - 1} ${chinY - 4}, ${100 - aHalfW} 119.5 Z`;

  const vanDykePath = `M ${100 - Math.min(8.5, chinW)} 120.5 Q 100 118.2 ${100 + Math.min(8.5, chinW)} 120.5 C ${100 + Math.min(7.5, chinW)} ${chinY - 3}, 104 ${chinY + 2.5}, 100 ${chinY + 3.6} C 96 ${chinY + 2.5}, ${100 - Math.min(7.5, chinW)} ${chinY - 3}, ${100 - Math.min(8.5, chinW)} 120.5 Z`;

  // 9. Circle Beard (connected mustache + chin loop with open mouth aperture)
  const cHalfW = Math.min(14.5, Math.max(11.8, chinW + 3.2));
  const circleBeardOuter = `M ${100 - cHalfW} 106.5 Q 100 103.5 ${100 + cHalfW} 106.5 C ${100 + cHalfW + 0.6} 116, ${100 + chinW + 1.6} ${chinY - 3}, ${100 + chinW * 0.7} ${chinY + 0.5} Q 100 ${chinY + 1.7} ${100 - chinW * 0.7} ${chinY + 0.5} C ${100 - chinW - 1.6} ${chinY - 3}, ${100 - cHalfW - 0.6} 116, ${100 - cHalfW} 106.5 Z`;
  const circleBeardPath = `${circleBeardOuter} ${goateeInnerMouth}`;

  // 10. Mutton Chops (rendered inside head-mesh-clip so outer edge hugs exact cheek/jaw!)
  const muttonChopsLeft = `M ${tL - 2} ${p.templeY + 6} L ${tL + 8} ${p.templeY + 8} C ${cheekL + 11} 96, ${jawL + 12} 112, ${jawL + 9} ${p.jawY + 4} C ${jawL + 3} ${p.jawY + 7}, ${cheekL - 4} 114, ${tL - 4} ${p.templeY + 10} Z`;
  const muttonChopsRight = `M ${tR + 2} ${p.templeY + 6} L ${tR - 8} ${p.templeY + 8} C ${cheekR - 11} 96, ${jawR - 12} 112, ${jawR - 9} ${p.jawY + 4} C ${jawR - 3} ${p.jawY + 7}, ${cheekR + 4} 114, ${tR + 4} ${p.templeY + 10} Z`;

  // 11. Clean Tapered Sideburns (clipped inside head-mesh-clip)
  const sideburnsLeft = `M ${tL - 2} ${p.templeY + 2} L ${tL + 5.8} ${p.templeY + 4} C ${cheekL + 6.5} 86, ${cheekL + 5.8} 96, ${cheekL + 4.2} 103 L ${cheekL - 3} 104 Z`;
  const sideburnsRight = `M ${tR + 2} ${p.templeY + 2} L ${tR - 5.8} ${p.templeY + 4} C ${cheekR - 6.5} 86, ${cheekR - 5.8} 96, ${cheekR - 4.2} 103 L ${cheekR + 3} 104 Z`;

  return {
    landmarks: lm,
    profile: p,
    fullBeardPath,
    trimmedPath,
    shortBoxedPath,
    stubblePath,
    goateePath,
    extendedGoateePath,
    anchorPath,
    vanDykePath,
    circleBeardPath,
    chinStrapPath,
    muttonChopsLeft,
    muttonChopsRight,
    sideburnsLeft,
    sideburnsRight,
  };
}

export function getNoseGeometry(noseShape: string = "straight"): NoseGeometry {
  const norm = (noseShape || "straight").toLowerCase().trim();
  switch (norm) {
    case "aquiline":
      return {
        bridgePath: "M 100 76 L 96.5 88 L 96.8 96 L 100 100.5 L 103.2 96 L 103.5 88 Z",
        leftWallShadowPath: "M 95.8 78 C 94.2 86, 93.8 92, 92.2 96.5 C 94.5 96.5, 96 95.5, 97 94 C 96.8 88, 97 82, 97.6 78 Z",
        rightWallShadowPath: "M 102.4 78 C 103 82, 103.2 88, 103 94 C 104 95.5, 105.5 96.5, 107.8 96.5 C 106.2 92, 105.8 86, 104.2 78 Z",
        dorsalHighlightPath: "M 99.3 79 C 98.8 85, 98.7 90.5, 99.4 96.2",
        subTipShadowPath: "M 92.2 97.8 Q 96.2 101.5 100 101.8 Q 103.8 101.5 107.8 97.8 Q 104 100 100 100.3 Q 96 100 92.2 97.8 Z",
        columellaPath: "M 98.6 99.6 Q 100 101.2 101.4 99.6",
        tipCx: 100,
        tipCy: 97.6,
        tipRx: 4.1,
        tipRy: 3.1,
        leftAlar: "M 91.2 96.8 C 91.5 94.3, 93.8 93.8, 96.2 95.8",
        rightAlar: "M 108.8 96.8 C 108.5 94.3, 106.2 93.8, 103.8 95.8",
        leftNostril: { cx: 95.6, cy: 99.0, rx: 1.9, ry: 0.95, rot: -14 },
        rightNostril: { cx: 104.4, cy: 99.0, rx: 1.9, ry: 0.95, rot: 14 },
        alarWidth: 17.6,
      };
    case "roman":
      return {
        bridgePath: "M 100 75.5 L 96.2 87 L 96.6 96.2 L 100 101.2 L 103.4 96.2 L 103.8 87 Z",
        leftWallShadowPath: "M 95.4 77.5 C 93.8 85.5, 93.4 92.5, 91.8 97 C 94.2 97.2, 95.8 96, 97 94.2 C 96.8 87.5, 97 81.5, 97.6 77.5 Z",
        rightWallShadowPath: "M 102.4 77.5 C 103 81.5, 103.2 87.5, 103 94.2 C 104.2 96, 105.8 97.2, 108.2 97 C 106.6 92.5, 106.2 85.5, 104.6 77.5 Z",
        dorsalHighlightPath: "M 99.3 78.5 C 98.4 84.5, 98.5 91, 99.4 96.8",
        subTipShadowPath: "M 91.8 98.2 Q 96 102.2 100 102.6 Q 104 102.2 108.2 98.2 Q 104 100.5 100 100.8 Q 96 100.5 91.8 98.2 Z",
        columellaPath: "M 98.5 100.2 Q 100 101.8 101.5 100.2",
        tipCx: 100,
        tipCy: 98.1,
        tipRx: 4.3,
        tipRy: 3.2,
        leftAlar: "M 91.0 97.2 C 91.4 94.4, 93.8 93.8, 96.2 96.0",
        rightAlar: "M 109.0 97.2 C 108.6 94.4, 106.2 93.8, 103.8 96.0",
        leftNostril: { cx: 95.4, cy: 99.5, rx: 1.95, ry: 0.92, rot: -16 },
        rightNostril: { cx: 104.6, cy: 99.5, rx: 1.95, ry: 0.92, rot: 16 },
        alarWidth: 18.0,
      };
    case "button":
      return {
        bridgePath: "M 100 79 L 97.6 93.5 L 100 97.5 L 102.4 93.5 Z",
        leftWallShadowPath: "M 96.6 80 C 95.6 87, 95 91.5, 93.5 95.2 C 95.5 95.5, 96.8 94.5, 97.5 93.2 C 97.4 88, 97.4 83, 97.8 80 Z",
        rightWallShadowPath: "M 102.2 80 C 102.6 83, 102.6 88, 102.5 93.2 C 103.2 94.5, 104.5 95.5, 106.5 95.2 C 105 91.5, 104.4 87, 103.4 80 Z",
        dorsalHighlightPath: "M 99.4 81.5 C 99.2 86.5, 99.2 90.5, 99.6 94.6",
        subTipShadowPath: "M 93.4 96.4 Q 96.8 99.2 100 99.4 Q 103.2 99.2 106.6 96.4 Q 103.4 98 100 98.2 Q 96.6 98 93.4 96.4 Z",
        columellaPath: "M 98.8 97.6 Q 100 98.8 101.2 97.6",
        tipCx: 100,
        tipCy: 95.8,
        tipRx: 3.6,
        tipRy: 2.7,
        leftAlar: "M 92.6 95.8 C 92.9 93.8, 94.8 93.4, 96.8 95.0",
        rightAlar: "M 107.4 95.8 C 107.1 93.8, 105.2 93.4, 103.2 95.0",
        leftNostril: { cx: 96.0, cy: 97.4, rx: 1.7, ry: 0.9, rot: -10 },
        rightNostril: { cx: 104.0, cy: 97.4, rx: 1.7, ry: 0.9, rot: 10 },
        alarWidth: 14.8,
      };
    case "upturned":
      return {
        bridgePath: "M 100 78.5 L 97.4 92.2 L 100 96.2 L 102.6 92.2 Z",
        leftWallShadowPath: "M 96.5 79.5 C 95.6 86, 94.8 90.5, 93.2 94.2 C 95.2 94.6, 96.6 93.6, 97.4 92.2 C 97.3 87, 97.4 82.5, 97.8 79.5 Z",
        rightWallShadowPath: "M 102.2 79.5 C 102.6 82.5, 102.7 87, 102.6 92.2 C 103.4 93.6, 104.8 94.6, 106.8 94.2 C 105.2 90.5, 104.4 86, 103.5 79.5 Z",
        dorsalHighlightPath: "M 99.4 81 C 99.3 85.8, 99.3 89.5, 99.6 93.4",
        subTipShadowPath: "M 93.2 95.4 Q 96.8 98.2 100 98.4 Q 103.2 98.2 106.8 95.4 Q 103.4 97 100 97.2 Q 96.6 97 93.2 95.4 Z",
        columellaPath: "M 98.7 96.4 Q 100 97.6 101.3 96.4",
        tipCx: 100,
        tipCy: 94.6,
        tipRx: 3.4,
        tipRy: 2.5,
        leftAlar: "M 92.5 94.8 C 92.8 92.8, 94.8 92.4, 96.8 94.0",
        rightAlar: "M 107.5 94.8 C 107.2 92.8, 105.2 92.4, 103.2 94.0",
        leftNostril: { cx: 95.9, cy: 96.5, rx: 1.75, ry: 1.0, rot: -8 },
        rightNostril: { cx: 104.1, cy: 96.5, rx: 1.75, ry: 1.0, rot: 8 },
        alarWidth: 15.0,
      };
    case "wide":
    case "broad":
      return {
        bridgePath: "M 100 77 L 95.8 94 L 100 99.5 L 104.2 94 Z",
        leftWallShadowPath: "M 95.5 79 C 94.2 86.5, 93 91.5, 90.4 96.6 C 93.2 96.8, 95 95.8, 96.4 94.2 C 96.5 88, 96.8 83, 97.2 79 Z",
        rightWallShadowPath: "M 102.8 79 C 103.2 83, 103.5 88, 103.6 94.2 C 105 95.8, 106.8 96.8, 109.6 96.6 C 107 91.5, 105.8 86.5, 104.5 79 Z",
        dorsalHighlightPath: "M 99.3 80 C 99.1 86, 99.1 91, 99.5 95.6",
        subTipShadowPath: "M 90.4 97.5 Q 95.2 100.8 100 101 Q 104.8 100.8 109.6 97.5 Q 105 99.4 100 99.6 Q 95 99.4 90.4 97.5 Z",
        columellaPath: "M 98.4 98.9 Q 100 100.3 101.6 98.9",
        tipCx: 100,
        tipCy: 96.9,
        tipRx: 4.8,
        tipRy: 3.1,
        leftAlar: "M 89.8 96.8 C 90.2 93.8, 93 93.2, 95.8 95.2",
        rightAlar: "M 110.2 96.8 C 109.8 93.8, 107 93.2, 104.2 95.2",
        leftNostril: { cx: 94.6, cy: 98.5, rx: 2.2, ry: 0.95, rot: -10 },
        rightNostril: { cx: 105.4, cy: 98.5, rx: 2.2, ry: 0.95, rot: 10 },
        alarWidth: 20.4,
      };
    case "pointed":
      return {
        bridgePath: "M 100 76.5 L 97.5 94.5 L 100 100 L 102.5 94.5 Z",
        leftWallShadowPath: "M 96.6 78.5 C 95.7 86.5, 94.8 92, 93 96.2 C 95 96.3, 96.4 95.4, 97.4 94 C 97.4 88, 97.6 82.5, 98 78.5 Z",
        rightWallShadowPath: "M 102 78.5 C 102.4 82.5, 102.6 88, 102.6 94 C 103.6 95.4, 105 96.3, 107 96.2 C 105.2 92, 104.3 86.5, 103.4 78.5 Z",
        dorsalHighlightPath: "M 99.5 79.5 C 99.4 86, 99.4 91.5, 99.6 96.6",
        subTipShadowPath: "M 93 97.2 Q 96.6 100.6 100 101 Q 103.4 100.6 107 97.2 Q 103.6 99.2 100 99.6 Q 96.4 99.2 93 97.2 Z",
        columellaPath: "M 98.8 99.0 Q 100 100.5 101.2 99.0",
        tipCx: 100,
        tipCy: 97.2,
        tipRx: 3.1,
        tipRy: 2.8,
        leftAlar: "M 92.2 96.4 C 92.6 94.2, 94.4 93.8, 96.6 95.6",
        rightAlar: "M 107.8 96.4 C 107.4 94.2, 105.6 93.8, 103.4 95.6",
        leftNostril: { cx: 95.9, cy: 98.4, rx: 1.75, ry: 0.85, rot: -15 },
        rightNostril: { cx: 104.1, cy: 98.4, rx: 1.75, ry: 0.85, rot: 15 },
        alarWidth: 15.6,
      };
    case "straight":
    default:
      return {
        bridgePath: "M 100 77 L 97 94.5 L 100 99.2 L 103 94.5 Z",
        leftWallShadowPath: "M 96.2 79 C 95.2 86.5, 94.3 91.8, 92.2 96.2 C 94.6 96.3, 96.2 95.3, 97.2 93.8 C 97.2 88, 97.4 83, 97.8 79 Z",
        rightWallShadowPath: "M 102.2 79 C 102.6 83, 102.8 88, 102.8 93.8 C 103.8 95.3, 105.4 96.3, 107.8 96.2 C 105.7 91.8, 104.8 86.5, 103.8 79 Z",
        dorsalHighlightPath: "M 99.3 80 C 99.2 86, 99.2 91, 99.5 95.8",
        subTipShadowPath: "M 92.2 97.2 Q 96.2 100.4 100 100.7 Q 103.8 100.4 107.8 97.2 Q 104 99 100 99.3 Q 96 99 92.2 97.2 Z",
        columellaPath: "M 98.6 98.6 Q 100 100 101.4 98.6",
        tipCx: 100,
        tipCy: 96.8,
        tipRx: 3.9,
        tipRy: 2.9,
        leftAlar: "M 91.6 96.5 C 92 94.1, 94.2 93.6, 96.6 95.4",
        rightAlar: "M 108.4 96.5 C 108 94.1, 105.8 93.6, 103.4 95.4",
        leftNostril: { cx: 95.5, cy: 98.3, rx: 1.85, ry: 0.9, rot: -13 },
        rightNostril: { cx: 104.5, cy: 98.3, rx: 1.85, ry: 0.9, rot: 13 },
        alarWidth: 16.8,
      };
  }
}
