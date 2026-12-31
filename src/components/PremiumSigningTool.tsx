import React, { useRef, useState, useEffect } from "react";
import {
  FileText,
  Trash2,
  Undo,
  Sparkles,
  Check,
  Pen,
  Info,
  Award,
  BookOpen,
  Download,
  Upload,
} from "lucide-react";

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

interface PremiumSigningToolProps {
  itemType:
    "contract" | "shirt" | "signed_ball" | "charity_plaque" | "autograph_card";
  clubName: string;
  playerName: string;
  playerOvr?: number;
  playerPos?: string;
  playerNation?: string;
  fanName: string;
  onSign: (signatureDataUrl: string) => void;
  onCancel?: () => void;
  savedSignature?: string;
  onSaveSignature?: (dataUrl: string) => void;
}

export const PremiumSigningTool: React.FC<PremiumSigningToolProps> = ({
  itemType,
  clubName,
  playerName,
  playerOvr = 82,
  playerPos = "ST",
  playerNation = "England",
  fanName,
  onSign,
  onCancel,
  savedSignature,
  onSaveSignature,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [autoSignText, setAutoSignText] = useState<boolean>(false);
  const [useSaved, setUseSaved] = useState<boolean>(false);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  const [isAutoSigning, setIsAutoSigning] = useState<boolean>(false);
  const [penColor, setPenColor] = useState<string>(
    itemType === "contract" ? "#1e293b" : "#fbbf24", // gold marker for others, navy for contract
  );
  const [penWidth, setPenWidth] = useState<number>(4);

  // Available markers matching the visual style
  const penOptions = [
    {
      name: "Liquid Gold",
      value: "#fbbf24",
      class:
        "bg-amber-400 border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.5)]",
    },
    {
      name: "Silver Spark",
      value: "#e2e8f0",
      class:
        "bg-slate-200 border-[var(--border-color)] shadow-[0_0_8px_rgba(226,232,240,0.5)]",
    },
    {
      name: "Electric Blue",
      value: "#3b82f6",
      class:
        "bg-blue-500 border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]",
    },
    {
      name: "Neon Emerald",
      value: "#10b981",
      class:
        "bg-emerald-500 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
    },
    {
      name: "Ink Black",
      value: "#1e293b",
      class:
        "paper-darker border-[var(--border-color)] shadow-[0_0_8px_rgba(30,41,59,0.4)]",
    },
  ];

  // Map clubName to a primary color theme for the shirt / accessories
  const getClubTheme = () => {
    const name = clubName.toLowerCase();
    if (name.includes("city") || name.includes("sky"))
      return {
        primary: "bg-sky-500",
        text: "text-sky-500",
        border: "border-sky-500/30",
        hex: "#0ea5e9",
        name: "Sky",
      };
    if (
      name.includes("united") ||
      name.includes("red") ||
      name.includes("munich")
    )
      return {
        primary: "bg-red-600",
        text: "text-red-500",
        border: "border-red-600/30",
        hex: "#dc2626",
        name: "Crimson",
      };
    if (name.includes("madrid") || name.includes("white"))
      return {
        primary: "bg-slate-100",
        text: "text-[var(--text-secondary)]",
        border: "border-[var(--border-color)]",
        hex: "#f1f5f9",
        name: "Blancos",
      };
    if (
      name.includes("chelsea") ||
      name.includes("blue") ||
      name.includes("everton")
    )
      return {
        primary: "bg-blue-600",
        text: "text-blue-500",
        border: "border-blue-600/30",
        hex: "#2563eb",
        name: "Royal",
      };
    if (
      name.includes("dortmund") ||
      name.includes("yellow") ||
      name.includes("allies") ||
      name.includes("pirates")
    )
      return {
        primary: "bg-yellow-500",
        text: "text-yellow-600",
        border: "border-yellow-500/30",
        hex: "#eab308",
        name: "Amarelo",
      };
    if (name.includes("milan") || name.includes("devil"))
      return {
        primary: "paper-darker border-l-red-600 border-l-[30px]",
        text: "text-red-500",
        border: "border-red-600/30",
        hex: "#0f172a",
        name: "Rossoneri",
      };
    if (
      name.includes("forest") ||
      name.includes("green") ||
      name.includes(" Sporting")
    )
      return {
        primary: "bg-emerald-600",
        text: "text-emerald-500",
        border: "border-emerald-600/30",
        hex: "#059669",
        name: "Verde",
      };
    return {
      primary: "bg-indigo-600",
      text: "text-indigo-600",
      border: "border-indigo-500/30",
      hex: "#4f46e5",
      name: "Classic",
    };
  };

  const clubTheme = getClubTheme();

  // Draw loop helper
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (useSaved && savedSignature) {
       const img = new Image();
       img.src = savedSignature;
       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
       return;
    }

    if (autoSignText) {
       const rect = canvas.getBoundingClientRect();
       const logicalWidth = rect.width;
       const logicalHeight = rect.height;
       
       let cx = logicalWidth / 2;
       let cy = logicalHeight / 2;
       let maxTextWidth = logicalWidth * 0.8;
       
       if (itemType === "contract") {
         cx = logicalWidth / 2;
         cy = logicalHeight / 2;
         maxTextWidth = logicalWidth * 0.4;
       } else if (itemType === "autograph_card") {
         cy = logicalHeight / 2;
         maxTextWidth = logicalWidth * 0.6;
       } else if (itemType === "charity_plaque") {
         cy = logicalHeight / 2;
         maxTextWidth = logicalWidth * 0.6;
       }

       let fontSize = 48;
       const handFont = getComputedStyle(document.documentElement).getPropertyValue("--font-theme-hand") || "cursive";
           ctx.font = `italic bold ${fontSize}px ${handFont}`;
       let metrics = ctx.measureText(playerName);
       if (metrics.width > maxTextWidth) {
           fontSize = Math.floor(fontSize * (maxTextWidth / metrics.width));
           const handFont = getComputedStyle(document.documentElement).getPropertyValue("--font-theme-hand") || "cursive";
           ctx.font = `italic bold ${fontSize}px ${handFont}`;
           metrics = ctx.measureText(playerName);
       }

       ctx.fillStyle = penColor;
       ctx.save();
       ctx.translate(cx, cy);
       ctx.rotate(-0.1);
       ctx.textAlign = "center";
       ctx.textBaseline = "middle";
       ctx.fillText(playerName, 0, 0);
       
       const textWidth = metrics.width;
       ctx.beginPath();
       ctx.moveTo(-textWidth/2 - 10, fontSize * 0.4);
       ctx.quadraticCurveTo(0, fontSize * 0.8, textWidth/2 + 20, fontSize * 0.2);
       ctx.strokeStyle = penColor;
       ctx.lineWidth = penWidth;
       ctx.stroke();
       ctx.restore();
       return;
    }

    // Helper functions for drawing smooth line
    const drawStroke = (stroke: Stroke) => {
      if (stroke.points.length === 0) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        // Use quadratic curve for perfect high-quality signature lines
        const xc = (stroke.points[i - 1].x + stroke.points[i].x) / 2;
        const yc = (stroke.points[i - 1].y + stroke.points[i].y) / 2;
        ctx.quadraticCurveTo(
          stroke.points[i - 1].x,
          stroke.points[i - 1].y,
          xc,
          yc,
        );
      }
      ctx.stroke();
    };

    // Draw all completed strokes
    strokes.forEach(drawStroke);

    // Draw active stroke
    if (currentStroke.length > 0) {
      drawStroke({ points: currentStroke, color: penColor, width: penWidth });
    }
  };

  // Re-draw whenever strokes change
  useEffect(() => {
    drawCanvas();
  }, [strokes, currentStroke, penColor, penWidth]);

  // Handle resizing or high-DPI mapping
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      // Ensure local coordinate space matches the pixel display ratio
      canvas.width = rect.width * 2;
      canvas.height = rect.height * 2;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(2, 2);
      }
      drawCanvas();
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getCoordinates = (
    e: React.MouseEvent | React.TouchEvent,
  ): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    const pos = getCoordinates(e);
    if (!pos) return;
    setIsDrawing(true);
    setCurrentStroke([pos]);
    if (e.cancelable) e.preventDefault();
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const pos = getCoordinates(e);
    if (!pos) return;
    setCurrentStroke((prev) => [...prev, pos]);
    if (e.cancelable) e.preventDefault();
  };

  const handleEnd = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke.length > 1) {
      setStrokes((prev) => [
        ...prev,
        { points: currentStroke, color: penColor, width: penWidth },
      ]);
    }
    setCurrentStroke([]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
    setCurrentStroke([]);
    setAutoSignText(false);
    setUseSaved(false);
  };

  const handleAutoSign = () => {
    setStrokes([]);
    setCurrentStroke([]);
    setUseSaved(false);
    setAutoSignText(true);
    setIsAutoSigning(true);
    setTimeout(() => {
      setIsAutoSigning(false);
      handleSubmit();
    }, 1500);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (strokes.length === 0 && !autoSignText && !useSaved) return;

    // Crop the canvas to the signature bounds to avoid huge transparent borders
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.getImageData(0, 0, w, h).data;
    
    let minX = w, minY = h, maxX = 0, maxY = 0;
    let hasPixels = false;
    
    for(let y = 0; y < h; y+=2) { // step by 2 for performance
      for(let x = 0; x < w; x+=2) {
        const alpha = imgData[(y * w + x) * 4 + 3];
        if (alpha > 5) {
          hasPixels = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    
    let signatureDataUrl = canvas.toDataURL("image/png");
    
    if (hasPixels) {
      const padding = 20;
      minX = Math.max(0, minX - padding);
      minY = Math.max(0, minY - padding);
      maxX = Math.min(w, maxX + padding);
      maxY = Math.min(h, maxY + padding);
      
      const cropW = maxX - minX;
      const cropH = maxY - minY;
      
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = cropW;
      tempCanvas.height = cropH;
      const tCtx = tempCanvas.getContext('2d');
      tCtx?.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
      signatureDataUrl = tempCanvas.toDataURL("image/png");
    }

    onSign(signatureDataUrl);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto paper-darker border border-[var(--border-color)] p-6 md:p-8 rounded-[2.5rem] shadow-2xl  animate-fadeIn">
      {/* Title Block detailing the special signing item */}
      <div className="w-full text-center mb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 font-mono text-[9px] font-black uppercase tracking-wider mb-2">
          <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
          Authentic Memorabilia Signature
        </div>
        <h3 className="text-xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight">
          {itemType === "contract" && "Official Professional Contract"}
          {itemType === "shirt" && `Match Shirt for ${fanName}`}
          {itemType === "signed_ball" && `Fever Match Ball for ${fanName}`}
          {itemType === "autograph_card" && `Player Trading Card Collection`}
          {itemType === "charity_plaque" && "Honorary Commemorative Plaque"}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto font-sans leading-tight">
          {itemType === "contract" &&
            "Finalize and bind agreements with your signatures."}
          {itemType === "shirt" &&
            `Sign the custom-made matchday jersey to gift to ${fanName}.`}
          {itemType === "signed_ball" &&
            `Affix your signature to the elite game ball thrown by ${fanName}.`}
          {itemType === "autograph_card" &&
            `Sign your limited-edition card for the card collector archive.`}
          {itemType === "charity_plaque" &&
            `Certify your outstanding school and community service efforts.`}
        </p>
      </div>

      {/* Main interactive sign area combining physical card visuals over a drawing canvas layer */}
      <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-[var(--border-color)] shadow-inner group select-none cursor-crosshair">
        {/* Layer 1: Simulated background textures for different elements */}
        {itemType === "contract" && (
          <div className="absolute inset-0 bg-[#faf8f5] flex flex-col justify-between p-6 pointer-events-none transition-all">
            {/* Stamp / seal details */}
            <div className="absolute top-4 right-4 w-12 h-12 rounded-full border-2 border-red-800/20 flex flex-col items-center justify-center rotate-12 opacity-35 select-none text-[#991b1b]">
              <span className="text-[6px] font-serif font-black">LEAGUE</span>
              <span className="text-[10px] font-serif font-bold">SEAL</span>
              <span className="text-[5px] font-mono font-medium">OFFICIAL</span>
            </div>

            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1 w-2/3">
                <span className="text-[10px] font-sans text-[var(--text-faint)] font-bold tracking-widest uppercase">
                  Contract terms & agreement
                </span>
                <span className="text-[13px] font-serif font-bold text-slate-800">
                  MEMORANDUM OF ASSOCIATION
                </span>
              </div>
              <div className="h-6 w-16 bg-slate-200/50 rounded flex items-center justify-center">
                <span className="text-[7px] font-mono text-[var(--text-faint)]">
                  PRO-LEAGUE
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 opacity-65 my-auto max-w-[85%]">
              <div className="h-1.5 w-full bg-slate-300 rounded-sm"></div>
              <div className="h-1.5 w-11/12 bg-slate-300 rounded-sm"></div>
              <div className="h-1.5 w-full bg-slate-300 rounded-sm"></div>
              <div className="h-1.5 w-2/3 bg-slate-300 rounded-sm"></div>
            </div>

            <div className="flex justify-between items-end border-t border-[var(--border-color)] pt-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[6px] font-mono text-[var(--text-faint)] font-bold">
                  EMPLOYEE:
                </span>
                <span className="text-[11px] font-display font-black text-slate-800 uppercase tracking-tight">
                  {playerName}
                </span>
              </div>
              <div className="flex flex-col items-center w-28 border-t border-dashed border-[var(--border-color)] pt-1">
                <span className="text-[6px] font-mono text-[var(--text-muted)] font-bold tracking-widest">
                  SIGN HERE
                </span>
              </div>
            </div>
          </div>
        )}

        {itemType === "shirt" && (
          <div className="absolute inset-0 paper-darker flex flex-col items-center justify-center pointer-events-none transition-all">
            {/* Striking physical shirt overlay */}
            <div className="absolute inset-0  paper-bg   opacity-40"></div>

            {/* The folded shirt fabric mesh using pure css */}
            <div className="w-48 h-56 paper-darker border border-[var(--border-color)] rounded-[2rem] relative flex flex-col justify-between p-4 shadow-xl overflow-hidden">
              <div
                className={`absolute inset-x-0 top-0 h-2/3 ${clubTheme.primary} opacity-20 filter blur-3xl`}
              />
              <div
                className={`absolute inset-0 border-t-[10vh] border-transparent border-t-slate-950/20`}
              ></div>

              <div className="flex justify-between items-start mt-2">
                {/* Logo emblem */}
                <div
                  className={`w-8 h-8 rounded-full ${clubTheme.primary} border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] text-[10px] font-display font-black shadow-lg`}
                >
                  {clubName.substring(0, 3).toUpperCase()}
                </div>
                {/* Badge mark */}
                <div className="w-5 h-5 bg-amber-500/15 rounded-full flex items-center justify-center text-[8px] text-amber-500 border border-amber-500/20">
                  ★
                </div>
              </div>

              {/* Player name & number block */}
              <div className="flex flex-col items-center mb-6">
                <span className="text-[10px] font-sans font-black text-[var(--text-muted)] uppercase tracking-widest leading-none mb-1">
                  {playerName}
                </span>
                <span className="text-6xl font-display font-black text-[var(--text-primary)]/90 select-none tracking-tighter leading-none">
                  {playerName.length % 2 === 0 ? "10" : "9"}
                </span>
              </div>
            </div>

            {/* Instruction layer overlaying the center of drawing */}
            <div className="absolute bottom-4 text-[9px] font-mono text-[var(--text-faint)] paper-darker  border border-[var(--border-color)] px-3 py-1 rounded-full uppercase tracking-widest">
              Fabric Signature Zone
            </div>
          </div>
        )}

        {itemType === "signed_ball" && (
          <div className="absolute inset-0 paper-darker flex flex-col items-center justify-center pointer-events-none transition-all overflow-hidden">
            <div className="absolute inset-0  from-transparent to-black/80"></div>

            {/* Authentic match soccer ball geometry drawing sphere */}
            <div className="w-44 h-44 rounded-full paper-darker border border-[var(--border-color)] shadow-[inset_-15px_-15px_40px_rgba(0,0,0,0.8),0_10px_30px_rgba(0,0,0,0.5)] relative flex items-center justify-center p-2">
              <div className="absolute inset-0 rounded-full border border-white/5 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.08),transparent)]"></div>

              {/* Ball star panel design lines */}
              <div className="absolute w-36 h-36 border border-dashed border-[var(--border-color)] rounded-full"></div>
              <div className="absolute w-24 h-24 border border-[var(--border-color)] rounded-full rotate-45"></div>
              <div className="absolute top-2 w-16 h-10 border-b border-l border-[var(--border-color)] rounded-br-[2rem]"></div>
              <div className="absolute bottom-2 w-16 h-10 border-t border-r border-[var(--border-color)] rounded-tl-[2rem]"></div>

              {/* Premium Gold Emblem printed on ball */}
              <div className="paper-darker border border-[var(--border-color)] rounded-xl p-2.5 flex flex-col items-center gap-0.5 shadow-md">
                <span className="text-[7px] font-black text-amber-500 tracking-widest font-mono">
                  FIFA ALLIES
                </span>
                <span className="text-[9px] font-black text-[var(--text-tertiary)] font-display leading-none">
                  OFFICIAL MATCHBALL
                </span>
              </div>
            </div>

            <div className="absolute bottom-4 text-[9px] font-mono text-[var(--text-faint)] paper-darker  border border-[var(--border-color)] px-3 py-1 rounded-full uppercase tracking-widest">
              Affix signature on center panel
            </div>
          </div>
        )}

        {itemType === "autograph_card" && (
          <div className="absolute inset-0 paper-darker flex flex-col items-center justify-center pointer-events-none transition-all overflow-hidden p-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.15),transparent_60%)]"></div>

            {/* Vintage Holo Trading Card */}
            <div className="w-56 h-72 rounded-2xl  paper-bg   border-2 border-amber-500/40 p-4 relative flex flex-col shadow-2xl relative">
              {/* Holo shining visual glow overlay effect */}
              <div className="absolute inset-0  paper-bg   mix-blend-screen opacity-50 rounded-2xl"></div>

              {/* Card top banner containing stats & rating */}
              <div className="flex justify-between items-start border-b border-indigo-900/60 pb-2 mb-2 relative z-10 font-sans">
                <div className="flex flex-col leading-none">
                  <span className="text-xl font-display font-black text-amber-600 tracking-tight">
                    {playerOvr}
                  </span>
                  <span className="text-[8px] font-black text-[var(--text-muted)] uppercase tracking-widest mt-0.5">
                    {playerPos}
                  </span>
                </div>
                <div className="text-[8px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {playerNation.substring(0, 3).toUpperCase()}
                </div>
              </div>

              {/* Centered avatar holder with stats list */}
              <div className="flex-1 flex gap-3 items-center relative z-10 font-mono">
                {/* Simulated photo slot with a handsome shield design */}
                <div className="w-20 h-24 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center relative shadow-inner">
                  {/* Miniature helmet or visual silhouette */}
                  <div className="absolute w-12 h-12 rounded-full border border-[var(--border-color)] paper-darker flex items-center justify-center text-indigo-500 text-sm">
                    👤
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-1.5">
                  <h4 className="text-[11px] font-sans font-black text-[var(--text-primary)] uppercase tracking-tight truncate leading-none mb-0.5">
                    {playerName}
                  </h4>
                  <div className="h-1  paper-bg to-transparent rounded"></div>

                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[8px] w-full text-[var(--text-muted)] font-mono leading-none">
                    <div className="flex justify-between">
                      <span>PAC</span>
                      <span className="text-[var(--text-primary)] font-bold">88</span>
                    </div>
                    <div className="flex justify-between">
                      <span>DRI</span>
                      <span className="text-[var(--text-primary)] font-bold">85</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SHO</span>
                      <span className="text-[var(--text-primary)] font-bold">84</span>
                    </div>
                    <div className="flex justify-between">
                      <span>DEF</span>
                      <span className="text-[var(--text-primary)] font-bold">54</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PAS</span>
                      <span className="text-[var(--text-primary)] font-bold">82</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PHY</span>
                      <span className="text-[var(--text-primary)] font-bold">78</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD SIGN ZONE */}
              <div className="h-16 w-full paper-darker border border-[var(--border-color)] rounded-lg flex items-center justify-center relative mt-2 relative shadow-inner overflow-hidden">
                <span className="absolute text-[8px] font-mono text-[var(--text-faint)] font-bold tracking-widest uppercase pointer-events-none select-none">
                  AUTOGRAPH STRIP
                </span>
              </div>
            </div>
          </div>
        )}

        {itemType === "charity_plaque" && (
          <div className="absolute inset-0 bg-[#332211] flex flex-col justify-between p-6 pointer-events-none border-8 border-[#221100] transition-all">
            {/* Wooden Plaque texture & shield feel */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_40%,rgba(215,150,80,0.15),transparent_100%)]"></div>

            <div className="flex flex-col items-center w-full relative z-10">
              <Award className="w-10 h-10 text-amber-500 drop-shadow-md mb-2" />
              <h4 className="text-[12px] font-sans font-bold text-amber-600 text-center uppercase tracking-widest">
                COMMUNITY AMBASSADOR SPECIAL AWARD
              </h4>
              <div className="h-[1px] w-1/2 bg-amber-500/30 my-1"></div>
              <p className="text-[8px] text-[var(--text-tertiary)] font-mono text-center max-w-[280px] leading-tight">
                Awarded to soccer star{" "}
                <strong className="text-[var(--text-primary)] uppercase font-sans">
                  {playerName}
                </strong>{" "}
                for outstanding youth training clinic contributions at{" "}
                {clubName}.
              </p>
            </div>

            <div className="w-full flex justify-center items-end relative z-10 mb-2">
              <div className="w-28 border-t border-dashed border-amber-600/60 pt-1 flex flex-col items-center gap-0.5">
                <span className="text-[5px] font-mono text-amber-600/85 font-black uppercase tracking-wider">
                  RECIPIENT ENDORSEMENT
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Layer 2: Main interaction drawing canvas layout */}
        <canvas
          ref={canvasRef}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          style={isAutoSigning ? { animation: "reveal-right 1.5s ease-out forwards" } : {}} className="w-full h-full cursor-crosshair absolute inset-0 z-15 touch-none"
        />
        {isAutoSigning && (
          <div
             className="absolute z-20 pointer-events-none"
             style={{ 

               left: "40%",
               top: "40%", 
               animation: "sign-pen-motion 1.5s ease-out forwards",
             }}
          >
            <Pen className="w-8 h-8 -rotate-45 drop-shadow-md" style={{ color: penColor }} />


          </div>
        )}
        </div>

      
      {/* Action Buttons */}
      <div className="w-full flex items-center justify-center gap-2 mt-4 flex-wrap">
          {onSaveSignature && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const canvas = canvasRef.current;
                if (canvas) {
                  onSaveSignature(canvas.toDataURL("image/png"));
                }
              }}
              disabled={strokes.length === 0 && !autoSignText && !useSaved}
              className="px-3 py-1.5 bg-emerald-600/90 border border-emerald-500 hover:bg-emerald-500 hover:border-emerald-400 text-xs text-[var(--text-primary)] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Save Signature as Default"
            >
              <Download className="w-4 h-4" />
              <span>Save</span>
            </button>
          )}
          {savedSignature && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setStrokes([]);
                setCurrentStroke([]);
                setAutoSignText(false);
                setUseSaved(true);
              }}
              className="px-3 py-1.5 bg-blue-600/90 border border-blue-500 hover:bg-blue-500 hover:border-blue-400 text-xs text-[var(--text-primary)] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-xl active:scale-95"
              title="Use Saved Signature"
            >
              <Upload className="w-4 h-4" />
              <span>Load</span>
            </button>
          )}
          <button
            onClick={handleAutoSign}
            className="px-3 py-1.5 bg-indigo-600/90 border border-indigo-500 hover:bg-indigo-500 hover:border-indigo-400 text-xs text-[var(--text-primary)] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-xl active:scale-95"
            title="Auto-generate signature"
          >
            <Sparkles className="w-4 h-4" />
            <span>Auto-Sign</span>
          </button>
          {strokes.length > 0 && (
            <button
              onClick={handleUndo}
              className="px-3 py-1.5 paper-darker border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--border-color)] text-xs text-[var(--text-tertiary)] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-xl active:scale-95"
              title="Undo Stroke"
            >
              <Undo className="w-4 h-4" />
              <span>Undo</span>
            </button>
          )}
          <button
            onClick={handleClear}
            className="px-3 py-1.5 paper-darker border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--border-color)] text-xs text-[var(--text-tertiary)] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-xl active:scale-95"
            title="Clear and erase drawings"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
      </div>

      {/* Control panel containing Pen Customizers (Colors & Line Widths) */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-4 paper-darker border border-[var(--border-color)] rounded-2xl">
        {/* Pen/Ink color choices */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-mono text-[var(--text-muted)] font-black uppercase tracking-widest flex items-center gap-1">
            <Pen className="w-3.5 h-3.5 text-indigo-600" />
            Marker Ink Color
          </label>
          <div className="flex gap-2.5 flex-wrap items-center mt-1">
            {penOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setPenColor(opt.value)}
                className={`w-6.5 h-6.5 rounded-full border-2 transition-all p-0 flex items-center justify-center cursor-pointer ${
                  opt.class
                } ${
                  penColor === opt.value
                    ? "border-indigo-400 scale-110 shadow-[0_0_12px_rgba(139,92,246,0.3)] ring-2 ring-indigo-500/30"
                    : "border-transparent opacity-75 hover:opacity-100 hover:scale-[1.05]"
                }`}
                title={opt.name}
              >
                {penColor === opt.value && (
                  <Check
                    className={`w-3.5 h-3.5 ${opt.value === "#e2e8f0" ? "text-slate-900" : "text-[var(--text-primary)]"}`}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Thickness choices */}
        <div className="flex flex-col gap-2 justify-center">
          <label className="text-[10px] font-mono text-[var(--text-muted)] font-black uppercase tracking-widest mb-1">
            Line nib size
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Fine", width: 2, dotClass: "w-1 h-1" },
              { label: "Medium", width: 4, dotClass: "w-2 h-2" },
              { label: "Broad", width: 7, dotClass: "w-3 h-3" },
            ].map((opt) => (
              <button
                key={opt.width}
                onClick={() => setPenWidth(opt.width)}
                className={`py-1 px-2 rounded-lg border text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  penWidth === opt.width
                    ? "bg-indigo-600/10 border-indigo-500/80 text-indigo-700"
                    : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--border-color)] hover:text-[var(--text-secondary)]"
                }`}
              >
                <span
                  className={`rounded-full bg-current ${opt.dotClass}`}
                ></span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Actions (Sign / Cancel buttons) */}
      <div className="mt-6 flex gap-3 w-full font-sans">
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex-1 py-3 px-4 rounded-xl border border-[var(--border-color)] hover:border-[var(--border-color)] paper-darker text-[var(--text-muted)] hover:text-[var(--text-secondary)] text-xs sm:text-sm font-bold transition-all cursor-pointer"
          >
            Decline Signing
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={strokes.length === 0 && !autoSignText && !useSaved}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold uppercase tracking-wider text-xs sm:text-sm transition-all shadow-[0_4px_16px_rgba(99,102,241,0.2)] select-none cursor-pointer ${
            (strokes.length > 0 || autoSignText || useSaved) ? "bg-indigo-600 hover:bg-indigo-500 text-[var(--text-primary)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              : "paper-darker text-[var(--text-faint)] border border-[var(--border-color)] cursor-not-allowed opacity-50"
          }`}
        >
          <Check className="w-4 h-4" />
          <span>Affix Signature</span>
        </button>
      </div>
    </div>
  );
};
