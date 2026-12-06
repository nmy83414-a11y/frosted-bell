/* ==========================================================================
   BELLFROST CHRONICLES — CHUNKY PIXEL SPRITES v2.0 (sprites.js)
   Tối ưu cho lưới 160x90 (Hướng A) — Đổ bóng 4–5 sắc độ chuẩn Darkside Detective
   Bao gồm:
   1. Detective Arthur Vance (4 khung bước đi + khăn đỏ phất + đèn lồng đồng)
   2. 7 NPC (Pip, Dr. Evelyn, Old Barnaby, Quản gia, Lady Helena, Luật sư Victor, Bóng mờ)
   3. 9 Chân dung khung thoại 16x16 (phóng 2x lên 32x32)
   4. 12 Icon vật phẩm 16x16 cho cả 4 Chương
   5. Bộ vật thể trang trí 4–5 sắc độ dùng chung cho 14 bối cảnh
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.sprites = BF.sprites || {};
  BF.portraits = BF.portraits || {};
  BF.itemIcons = BF.itemIcons || {};

  /* ========================================================================
     1. NHÂN VẬT CHÍNH: DETECTIVE ARTHUR VANCE (~14x30 px trên lưới 160x90)
     ======================================================================== */
  const ARTHUR_PAL = {
    h: "#120f0d", // Tóc tối nhất
    H: "#2b221c", // Tóc chính
    k: "#42342b", // Highlight tóc
    s: "#c68b5e", // Da bóng
    S: "#eab88d", // Da chính
    f: "#f7d3b2", // Highlight mặt
    r: "#7f1d1d", // Khăn đỏ tối
    R: "#dc2626", // Khăn đỏ chính
    q: "#f87171", // Highlight khăn
    c: "#16261d", // Áo khoác xanh rêu bóng
    C: "#264232", // Áo khoác chính
    g: "#3a614b", // Áo khoác sáng
    t: "#0f172a", // Áo cổ lọ trong
    u: "#1e293b", // Highlight cổ lọ
    p: "#0b1120", // Quần tối
    P: "#1e293b", // Quần sáng
    b: "#05070c", // Giày
    m: "#6b3a12", // Khung đèn lồng tối
    M: "#c27828", // Khung đèn lồng đồng
    l: "#fde047", // Lõi lửa vàng
    L: "#fef9c3"  // Tâm sáng trắng vàng
  };

  // Thân trên Arthur (14x20)
  const ARTHUR_TORSO = [
    "....hhhhhh....",
    "...hHHkkHHh...",
    "...hHSSSShh...",
    "...sSSffSSs...",
    "...sSSffSSs...",
    "....sSSSSs....",
    "...rRRqqRRr...",
    "..cCRRRRRRCc..",
    "..cCgttuuGCc..",
    "..cCgCttCgCc..",
    "..cCgCttCgCc..",
    "..cCgCttCgCmM.",
    "..cCgCttCgMLM.",
    "..cCgCttCgMlM.",
    "..cCgCttCgMmM.",
    "..cCgCCCCgCc..",
    "..cCccccccCc..",
    "...cCCCCCCc...",
    "...cCC..CCc...",
    "...ccc..ccc..."
  ];

  // 4 khung chân bước đi (14x10)
  const ARTHUR_LEGS = [
    // Frame 0: Đứng yên
    [
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....pP..Pp....",
      "....bb..bb....",
      "...bbb..bbb..."
    ],
    // Frame 1: Bước trái lên
    [
      "....pP..Pp....",
      "....pP..Pp....",
      "...pP....Pp...",
      "...pP....Pp...",
      "..pP......Pp..",
      "..pP......Pp..",
      "..pP......Pp..",
      "..bb......bb..",
      ".bbb......bbb.",
      ".............."
    ],
    // Frame 2: Qua giữa
    [
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....pPPp......",
      "....bbbb......",
      "...bbbbbb....."
    ],
    // Frame 3: Bước phải lên
    [
      "....pP..Pp....",
      "....pP..Pp....",
      "...pP....Pp...",
      "..pP.....Pp...",
      "..pP......Pp..",
      "..pP......Pp..",
      "..pP......Pp..",
      "..bb......bb..",
      "..bbb....bbb..",
      ".............."
    ]
  ];

  BF.sprites.drawArthur = function (ctx, px, py, opts = {}) {
    const facing = opts.facing !== undefined ? opts.facing : 1;
    const walking = Boolean(opts.walking);
    const frame = walking ? (opts.walkFrame || 0) % 4 : 0;
    const time = opts.time || 0;
    const flip = facing < 0;

    const bob = walking && (frame === 1 || frame === 3) ? -1 : 0;
    const drawX = Math.round(px - 7);
    const drawY = Math.round(py - 30 + bob);

    // 1. Đuôi khăn len đỏ phất theo chuyển động & gió nhẹ
    const flutter = walking
      ? Math.round(Math.sin(time * 16) * 1.4)
      : Math.round(Math.sin(time * 2.4) * 0.6);
    const sX = flip ? Math.round(px + 3) : Math.round(px - 7);
    const sY = drawY + 7;

    ctx.fillStyle = ARTHUR_PAL.r;
    ctx.fillRect(sX, sY, 4, 2);
    ctx.fillStyle = ARTHUR_PAL.R;
    ctx.fillRect(flip ? sX + 2 : sX - 2, sY + 1 + flutter, 3, 2);
    ctx.fillStyle = ARTHUR_PAL.q;
    ctx.fillRect(flip ? sX + 3 : sX - 2, sY + 1 + flutter, 1, 1);

    // 2. Thân & chân
    BF.drawMatrix(ctx, ARTHUR_TORSO, ARTHUR_PAL, drawX, drawY, flip, 1);
    BF.drawMatrix(ctx, ARTHUR_LEGS[frame], ARTHUR_PAL, drawX, drawY + 20 - bob, flip, 1);

    // 3. Điểm sáng nhấp nháy trong đèn lồng đồng
    if (Math.sin(time * 11) > 0.2) {
      const lx = flip ? drawX + 1 : drawX + 12;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(lx, drawY + 12, 1, 1);
    }
  };

  /* ========================================================================
     2. DÀN NPC (Đổ bóng 4 sắc độ, có nhịp thở & hiệu ứng riêng)
     ======================================================================== */
  const NPC_SPRITES = {
    // Pip: Cậu bé giao báo (Cộng sự Ch.1)
    pip: {
      w: 10, h: 22,
      palette: {
        c: "#172554", C: "#1e3a8a", b: "#3b82f6",
        s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
        j: "#1e293b", J: "#334155", l: "#475569",
        y: "#a16207", Y: "#eab308",
        p: "#0f172a", k: "#05070c"
      },
      matrix: [
        "..cccccc..",
        ".cCCbbCCc.",
        "..sSffSs..",
        "..sSSSSs..",
        "...sSSs...",
        "..yYYYYy..",
        ".jJlJJlJj.",
        ".jJjjjjJj.",
        ".jJjjjjJj.",
        ".jJjjjjJj.",
        ".jJjjjjJj.",
        ".jJjjjjJj.",
        "..jJJJJj..",
        "..pp..pp..",
        "..pp..pp..",
        "..pp..pp..",
        "..pp..pp..",
        "..pp..pp..",
        "..pp..pp..",
        "..pp..pp..",
        "..kk..kk..",
        ".kkk..kkk."
      ]
    },

    // Dr. Evelyn Cross: Bác sĩ pháp y (Cộng sự Ch.2)
    evelyn: {
      w: 12, h: 28,
      palette: {
        h: "#1c1917", H: "#44403c",
        s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
        w: "#cbd5e1", W: "#f1f5f9", g: "#94a3b8",
        t: "#0f766e", T: "#14b8a6",
        p: "#1e293b", k: "#090d16"
      },
      matrix: [
        "....hhhh....",
        "...hHHHHh...",
        "...hSffSh...",
        "...sSSSSs...",
        "...sSSSSs...",
        "....sSSs....",
        "..wWTttTWw..",
        ".wWWtTTtWWw.",
        ".wWWtTTtWWw.",
        ".wWWwTTwWWw.",
        ".wWWwTTwWWw.",
        ".wWWwTTwWWw.",
        ".gWWwTTwWWg.",
        ".gWWwwwwWWg.",
        ".gWWWWWWWWg.",
        ".gWWWWWWWWg.",
        ".gWWWWWWWWg.",
        ".gWWWWWWWWg.",
        "..gWW..WWg..",
        "..gWW..WWg..",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...kk..kk...",
        "..kkk..kkk..",
        "............"
      ]
    },

    // Old Barnaby: Thợ sửa đồng hồ (Cộng sự Ch.3)
    barnaby: {
      w: 12, h: 27,
      palette: {
        h: "#94a3b8", H: "#e2e8f0", w: "#f8fafc",
        s: "#c68b5e", S: "#eab88d",
        g: "#b45309", G: "#fbbf24",
        t: "#334155", T: "#475569",
        a: "#451a03", A: "#78350f", b: "#92400e",
        p: "#0f172a", k: "#05070c"
      },
      matrix: [
        "...hhhhhh...",
        "..hHHwwHHh..",
        "..sSSgGSSs..",
        "..sSSSSSSs..",
        "..hHHwwHHh..",
        "...hHHHHh...",
        "..tTTaaTTt..",
        ".tTTaAAaTTt.",
        ".tTTaAbATTt.",
        ".tTTaAAaTTt.",
        ".tTTaAbATTt.",
        ".tTTaAAaTTt.",
        "..tTaAAaTt..",
        "..tTaAAaTt..",
        "..tTaAAaTt..",
        "..tTaAAaTt..",
        "...aaAAaa...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...kk..kk...",
        "..kkk..kkk..",
        "............"
      ]
    },

    // Quản gia Sebastian: Vest đuôi tôm, tóc bạc, đứng thẳng nghiêm nghị
    butler: {
      w: 12, h: 29,
      palette: {
        h: "#94a3b8", H: "#e2e8f0",
        s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
        c: "#090d16", C: "#1e293b", l: "#334155",
        w: "#f8fafc", r: "#b91c1c",
        k: "#05070c"
      },
      matrix: [
        "...hhhhhh...",
        "..hHHHHHHh..",
        "..hSffffSh..",
        "..sSSSSSSs..",
        "...sSSSSs...",
        "....wrrw....",
        "..cCwwwwCc..",
        ".cClCwwClCc.",
        ".cClCwwClCc.",
        ".cClCCCCClc.",
        ".cClCCCCClc.",
        ".cClCCCCClc.",
        ".cCCCCCCCCc.",
        "..cCCCCCCc..",
        "..cCC..CCc..",
        "..cCC..CCc..",
        "..cCC..CCc..",
        "..cCC..CCc..",
        "..cCC..CCc..",
        "...cc..cc...",
        "...cc..cc...",
        "...cc..cc...",
        "...cc..cc...",
        "...cc..cc...",
        "...cc..cc...",
        "...cc..cc...",
        "...kk..kk...",
        "..kkk..kkk..",
        "............"
      ]
    },

    // Lady Helena Sterling: Váy nhung đỏ tía, khăn lông trắng
    helena: {
      w: 12, h: 28,
      palette: {
        h: "#291811", H: "#5c3317",
        s: "#d49b72", S: "#f0c299", f: "#fce1c8",
        w: "#cbd5e1", W: "#f8fafc",
        d: "#4c0519", D: "#881337", r: "#be123c",
        g: "#fbbf24", k: "#090d16"
      },
      matrix: [
        "...hhhhhh...",
        "..hHHHHHHh..",
        "..hSffffSh..",
        "..sSSSSSSs..",
        "...sSSSSs...",
        "..wWWWWWWw..",
        ".wWWgWWgWWw.",
        "..wWWWWWWw..",
        "..dDrrrrDd..",
        "..dDRRRRDd..",
        "..dDrrrrDd..",
        "..dDDDDDDd..",
        "..dDDDDDDd..",
        ".dDDrrrrDDd.",
        ".dDDDDDDDDd.",
        ".dDDDDDDDDd.",
        ".dDDDDDDDDd.",
        ".dDDrrrrDDd.",
        ".dDDDDDDDDd.",
        ".dDDDDDDDDd.",
        "dDDDDDDDDDDd",
        "dDDDDDDDDDDd",
        "dDDDDDDDDDDd",
        "dDDDDDDDDDDd",
        ".dddddddddd.",
        "...kk..kk...",
        "..kkk..kkk..",
        "............"
      ]
    },

    // Luật sư Victor Thorne: Vest xám, kính mắt, cặp tài liệu
    victor: {
      w: 12, h: 29,
      palette: {
        h: "#1e1b18", H: "#3f3832",
        s: "#c68b5e", S: "#eab88d",
        g: "#94a3b8",
        c: "#334155", C: "#475569", l: "#64748b",
        t: "#1d4ed8", w: "#f1f5f9",
        p: "#1e293b", k: "#090d16"
      },
      matrix: [
        "...hhhhhh...",
        "..hHHHHHHh..",
        "..sSggSSgs..",
        "..sSSSSSSs..",
        "...sSSSSs...",
        "....wttw....",
        "..cCwttwCc..",
        ".cClCwtwClc.",
        ".cClCCCCClc.",
        ".cClCCCCClc.",
        ".cClCCCCClc.",
        ".cClCCCCClc.",
        ".cCCCCCCCCc.",
        "..cCCCCCCc..",
        "..cCC..CCc..",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...pp..pp...",
        "...kk..kk...",
        "..kkk..kkk..",
        "............",
        "............"
      ]
    },

    // Bóng mờ xanh lam lơ lửng (phong cách Darkside Detective)
    ghost: {
      w: 12, h: 26,
      floating: true,
      palette: {
        a: "rgba(56, 189, 248, 0.35)",
        b: "rgba(56, 189, 248, 0.65)",
        c: "rgba(125, 211, 252, 0.85)",
        w: "rgba(224, 242, 254, 0.95)"
      },
      matrix: [
        "....bbbb....",
        "...bccccb...",
        "..bbccccbb..",
        "....cwwc....",
        "...cwwwwc...",
        "...cwwwwc...",
        "....cccc....",
        "..bbccccbb..",
        ".bccwwwwccb.",
        "bc.cwwwwc.cb",
        "b..cwwwwc..b",
        "...bccccb...",
        "...bccccb...",
        "...bccccb...",
        "...bccccb...",
        "...bbccbb...",
        "...abbbba...",
        "...aabbaa...",
        "....aaaa....",
        "....a..a....",
        "............",
        "............",
        "............",
        "............",
        "............",
        "............"
      ]
    }
  };

  BF.sprites.drawNPC = function (ctx, id, px, py, opts = {}) {
    const npc = NPC_SPRITES[id];
    if (!npc) return;
    const flip = opts.facing !== undefined ? opts.facing < 0 : false;
    const time = opts.time || 0;

    if (npc.floating) {
      const hover = Math.round(Math.sin(time * 3) * 2);
      BF.drawMatrix(
        ctx,
        npc.matrix,
        npc.palette,
        Math.round(px - npc.w / 2),
        Math.round(py - npc.h - 4 + hover),
        flip,
        1
      );
      return;
    }

    const breath = Math.sin(time * 2.2 + px) > 0.78 ? -1 : 0;
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(Math.round(px - npc.w / 2), Math.round(py - 1), npc.w, 2);

    BF.drawMatrix(
      ctx,
      npc.matrix,
      npc.palette,
      Math.round(px - npc.w / 2),
      Math.round(py - npc.h + breath),
      flip,
      1
    );
  };

  /* ========================================================================
     3. CHÂN DUNG KHUNG THOẠI 16x16 (Phóng 2x lên 32x32 siêu sắc nét)
     ======================================================================== */
  BF.portraits.arthur = {
    palette: {
      h: "#120f0d", H: "#2b221c", k: "#42342b",
      s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
      r: "#7f1d1d", R: "#dc2626", q: "#f87171",
      c: "#16261d", C: "#264232", g: "#3a614b", t: "#0f172a"
    },
    matrix: [
      "................",
      "....hhhhhhhh....",
      "...hHHkkkkHHh...",
      "...hHHhhhhHHh...",
      "...hSSffffSSh...",
      "...sSSffffSSs...",
      "...sSSSSSSSSs...",
      "...sSSSSSSSSs...",
      "....sSSSSSSs....",
      "....rrrrrrrr....",
      "...rRRqqqqRRr...",
      "..cCRRRRRRRRCc..",
      ".cCCgttttttgCCc.",
      ".cCCgttttttgCCc.",
      ".cCCggCttCggCCc.",
      ".cCCggCttCggCCc."
    ]
  };

  BF.portraits.pip = {
    palette: {
      c: "#172554", C: "#1e3a8a", b: "#3b82f6",
      s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
      y: "#a16207", Y: "#eab308", j: "#1e293b", J: "#334155"
    },
    matrix: [
      "................",
      "................",
      "....cccccccc....",
      "...cCCCCCCCCc...",
      "..cCCbbbbbbCCc..",
      "....sSffffSs....",
      "....sSSSSSSs....",
      "....sSSSSSSs....",
      ".....sSSSSs.....",
      "....yYYYYYYy....",
      "...jJYYYYYYJj...",
      "..jJJJJJJJJJJj..",
      "..jJJJjjjjJJJj..",
      "..jJJJjjjjJJJj..",
      "..jJJJjjjjJJJj..",
      "..jJJJjjjjJJJj.."
    ]
  };

  BF.portraits.evelyn = {
    palette: {
      h: "#1c1917", H: "#44403c",
      s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
      w: "#cbd5e1", W: "#f1f5f9", t: "#0f766e", T: "#14b8a6"
    },
    matrix: [
      ".....hhhhhh.....",
      "....hHHHHHHh....",
      "...hHHHHHHHHh...",
      "...hSSffffSSh...",
      "...sSSffffSSs...",
      "...sSSSSSSSSs...",
      "...sSSSSSSSSs...",
      "....sSSSSSSs....",
      ".....sSSSSs.....",
      "...wWTttttTWw...",
      "..wWWtTTTTtWWw..",
      ".wWWWtTTTTtWWWw.",
      ".wWWWwTTTTwWWWw.",
      ".wWWWwTTTTwWWWw.",
      ".wWWWwTTTTwWWWw.",
      ".wWWWwTTTTwWWWw."
    ]
  };

  BF.portraits.barnaby = {
    palette: {
      h: "#94a3b8", H: "#e2e8f0", w: "#f8fafc",
      s: "#c68b5e", S: "#eab88d", g: "#b45309", G: "#fbbf24",
      t: "#334155", a: "#78350f", A: "#92400e"
    },
    matrix: [
      "................",
      "....hhhhhhhh....",
      "...hHHwwwwHHh...",
      "...hSSSSSSSSh...",
      "...sSSgGGgSSs...",
      "...sSSSSSSSSs...",
      "...hHHwwwwHHh...",
      "...hHHHHHHHHh...",
      "....hHHHHHHh....",
      ".....hHHHHh.....",
      "..tttaAAAAattt..",
      ".ttttaaAAaatttt.",
      ".ttttaAAAAatttt.",
      ".ttttaAAAAatttt.",
      ".ttttaAAAAatttt.",
      ".ttttaAAAAatttt."
    ]
  };

  BF.portraits.butler = {
    palette: {
      h: "#94a3b8", H: "#e2e8f0",
      s: "#c68b5e", S: "#eab88d", f: "#f7d3b2",
      c: "#090d16", C: "#1e293b", w: "#f8fafc", r: "#b91c1c"
    },
    matrix: [
      "................",
      "....hhhhhhhh....",
      "...hHHHHHHHHh...",
      "...hSSffffSSh...",
      "...sSSSSSSSSs...",
      "...sSSSSSSSSs...",
      "...sSSSSSSSSs...",
      "....sSSSSSSs....",
      ".....sSSSSs.....",
      "....wwrrrrww....",
      "..ccCwwwwwwCcc..",
      ".ccCCwCwwCwCCcc.",
      ".ccCCwCwwCwCCcc.",
      ".ccCCCwwwwCCCcc.",
      ".ccCCCCCCCCCCcc.",
      ".ccCCCCCCCCCCcc."
    ]
  };

  BF.portraits.helena = {
    palette: {
      h: "#291811", H: "#5c3317",
      s: "#d49b72", S: "#f0c299", f: "#fce1c8",
      w: "#cbd5e1", W: "#f8fafc", d: "#4c0519", D: "#881337", g: "#fbbf24"
    },
    matrix: [
      "....hhhhhhhh....",
      "...hHHHHHHHHh...",
      "..hHHhhhhhhHHh..",
      "..hHSSffffSSHh..",
      "..hHSSSSSSSShh..",
      "..hHSSSSSSSShh..",
      "...hSSSSSSSSh...",
      "....sSSSSSSs....",
      "...wWWWWWWWWw...",
      "..wWWgWWWWgWWw..",
      ".wWWWWWWWWWWWWw.",
      "..wWWdDDDDdWWw..",
      "..dDDDDDDDDDDd..",
      "..dDDDDDDDDDDd..",
      "..dDDDDDDDDDDd..",
      "..dDDDDDDDDDDd.."
    ]
  };

  BF.portraits.victor = {
    palette: {
      h: "#1e1b18", H: "#3f3832",
      s: "#c68b5e", S: "#eab88d", g: "#94a3b8",
      c: "#334155", C: "#475569", w: "#f1f5f9", t: "#1d4ed8"
    },
    matrix: [
      "................",
      "....hhhhhhhh....",
      "...hHHHHHHHHh...",
      "...hSSSSSSSSh...",
      "...sSggSSggSs...",
      "...sSSSSSSSSs...",
      "...sSSSSSSSSs...",
      "....sSSSSSSs....",
      ".....sSSSSs.....",
      "....wwwttwww....",
      "..ccCwttttwCcc..",
      ".ccCCwCttCwCCcc.",
      ".ccCCwCttCwCCcc.",
      ".ccCCCwttwCCCcc.",
      ".ccCCCCCCCCCCcc.",
      ".ccCCCCCCCCCCcc."
    ]
  };

  BF.portraits.ghost = {
    palette: {
      a: "#0284c7", b: "#38bdf8", c: "#7dd3fc", w: "#e0f2fe"
    },
    matrix: [
      "................",
      ".....bbbbbb.....",
      "....bccccccb....",
      "...bccccccccb...",
      "...bcwwwwwwcb...",
      "...bcwccccwcb...",
      "...bcwwwwwwcb...",
      "....bccccccb....",
      "....bccccccb....",
      "...abccccccba...",
      "..aabccccccbaa..",
      "..aabccccccbaa..",
      "..aaabccccbaaa..",
      "...aaabbbbaaa...",
      "....aaaaaaaa....",
      "................"
    ]
  };

  BF.portraits.narrator = {
    palette: {
      b: "#1e293b", B: "#334155", g: "#b45309", G: "#f59e0b", y: "#fef08a"
    },
    matrix: [
      "................",
      ".....gggggg.....",
      "....gGGGGGGg....",
      "...gGyyyyyyGg...",
      "...gGyGGGGyGg...",
      "...gGyGGGGyGg...",
      "...gGyyyyyyGg...",
      "....gGGGGGGg....",
      ".....gggggg.....",
      "......gGGg......",
      ".....bBBBBb.....",
      "....bBBBBBBb....",
      "....bBBBBBBb....",
      ".....bbbbbb.....",
      "................",
      "................"
    ]
  };

  /* ========================================================================
     4. ICON VẬT PHẨM 16x16 (Đầy đủ cho 4 Chương — Đêm Trắng Đồi Thông)
     ======================================================================== */

  // Mảnh thiên thần sứ vỡ (Ch.1)
  BF.itemIcons.angel_shard = {
    palette: { d: "#64748b", s: "#cbd5e1", w: "#f8fafc", g: "#fbbf24" },
    matrix: [
      "................",
      "......gg........",
      ".....gwwg.......",
      ".....wwww.......",
      "....swwwws......",
      "...swwwwwws.....",
      "..swwswwswws....",
      "..ds..ww..sd....",
      "......wws.......",
      ".....swwws......",
      ".....swwsd......",
      "......ssdd......",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Chìa khóa đồng cổ (Ch.1)
  BF.itemIcons.brass_key = {
    palette: { d: "#451a03", b: "#92400e", g: "#d97706", G: "#fbbf24", y: "#fef08a" },
    matrix: [
      "................",
      "................",
      "....bbbb........",
      "...bGGGGb.......",
      "..bGy..yGb......",
      "..bGy..yGb......",
      "...bGGGGb.......",
      "....bbbbGggggg..",
      ".......bGGyyGGb.",
      ".......dbbGg.Gb.",
      "..........Gg.Gb.",
      "..........dd.dd.",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Chìa khóa vạn năng (Ch.2)
  BF.itemIcons.skeleton_key = {
    palette: { d: "#1e293b", s: "#64748b", S: "#cbd5e1", w: "#f8fafc" },
    matrix: [
      "................",
      "....ssss........",
      "...sSSSSs.......",
      "..sSw..wSs......",
      "...sSSSSs.......",
      ".....sSs........",
      ".....sSs........",
      ".....sSsss......",
      ".....sSSSSs.....",
      ".....sSs.ss.....",
      ".....sSsss......",
      ".....sSSs.......",
      "......dd........",
      "................",
      "................",
      "................"
    ]
  };

  // Bản di chúc niêm phong sáp đỏ (Ch.1 & Ch.4)
  BF.itemIcons.will_letter = {
    palette: { d: "#78350f", p: "#d6c3a5", P: "#f5ebd6", i: "#334155", r: "#dc2626" },
    matrix: [
      "................",
      "...dddddddddd...",
      "...dPPPPPPPPd...",
      "...dPiiiiiiPd...",
      "...dPPPPPPPPd...",
      "...dPiiiiPPPd...",
      "...dPPPPPPPPd...",
      "...dPiiiiiiPd...",
      "...dPPPPPPPPd...",
      "...dPPPrrPPPd...",
      "...dPPPrrPPPd...",
      "...dppppppppd...",
      "...dddddddddd...",
      "................",
      "................",
      "................"
    ]
  };

  // Lọ độc dược phát sáng xanh lục (Ch.2)
  BF.itemIcons.poison_vial = {
    palette: { w: "#78350f", g: "#94a3b8", c: "#15803d", C: "#22c55e", l: "#86efac" },
    matrix: [
      "................",
      "......wwww......",
      "......gwwg......",
      ".....gg..gg.....",
      ".....g....g.....",
      "....ggccccgg....",
      "...gCCllllCCg...",
      "...gCCllllCCg...",
      "...gCCCCCCCCg...",
      "...gCCCCCCCCg...",
      "...gccccccccg...",
      "....gggggggg....",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Tách ca cao nóng (Ch.1 & Ch.2)
  BF.itemIcons.cocoa_mug = {
    palette: { s: "#cbd5e1", d: "#7f1d1d", r: "#b91c1c", R: "#ef4444", c: "#451a03" },
    matrix: [
      "................",
      ".....s..s.......",
      "......s..s......",
      "................",
      "...rrrrrrrr.....",
      "...rccccccrrr...",
      "...rRRRRRRr.r...",
      "...rRRRRRRr.r...",
      "...rRRRRRRrrr...",
      "...rRRRRRRr.....",
      "...rRRRRRRr.....",
      "...dddddddd.....",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Kính lúp đồng (Ch.2)
  BF.itemIcons.magnifying_glass = {
    palette: { d: "#78350f", g: "#d97706", G: "#fbbf24", c: "#38bdf8", l: "#e0f2fe" },
    matrix: [
      "................",
      "....gggggg......",
      "...gGccccGg.....",
      "..gGclllccGg....",
      "..gGclccccGg....",
      "..gGccccccGg....",
      "...gGccccGg.....",
      "....ggggggG.....",
      ".........gGg....",
      "..........gGg...",
      "...........gGg..",
      "............dd..",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Bánh răng tháp chuông (Ch.3)
  BF.itemIcons.clock_gear = {
    palette: { d: "#451a03", b: "#92400e", g: "#d97706", G: "#fbbf24" },
    matrix: [
      "................",
      "......bbbb......",
      "......bGGb......",
      "...bbbGGGGbbb...",
      "...bGGggggGGb...",
      "..bbGg....gGbb..",
      "..bGGg....gGGb..",
      "..bGGg....gGGb..",
      "..bbGg....gGbb..",
      "...bGGggggGGb...",
      "...bbbGGGGbbb...",
      "......bGGb......",
      "......dddd......",
      "................",
      "................",
      "................"
    ]
  };

  // Con dấu sáp đỏ gia tộc Sterling (Ch.3)
  BF.itemIcons.wax_seal = {
    palette: { d: "#450a0a", r: "#991b1b", R: "#dc2626", l: "#f87171", g: "#fde047" },
    matrix: [
      "................",
      ".....rrrrrr.....",
      "...rrRRRRRRrr...",
      "..rRRllllllRRr..",
      "..rRlRRRRRRlRr..",
      "..rRlRRggRRlRr..",
      "..rRlRggggRlRr..",
      "..rRlRRggRRlRr..",
      "..rRlRRRRRRlRr..",
      "..rRRllllllRRr..",
      "...rrRRRRRRrr...",
      ".....dddddd.....",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Sổ sách mật (Ch.2)
  BF.itemIcons.ledger_book = {
    palette: { d: "#3b170b", b: "#78350f", B: "#92400e", g: "#fbbf24", p: "#f5ebd6" },
    matrix: [
      "................",
      "...bbbbbbbb.....",
      "..bBBBBBBBBb....",
      "..bBggggggBb....",
      "..bBBBBBBBBb....",
      "..bBBBBBBBBb....",
      "..bBBggggBBb....",
      "..bBBBBBBBBb....",
      "..bBBBBBBBBb....",
      "..bBBBBBBBBb....",
      "..bppppppppb....",
      "..dddddddddd....",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Quả lắc chuông đồng (Ch.3)
  BF.itemIcons.bell_clapper = {
    palette: { d: "#451a03", b: "#92400e", g: "#d97706", G: "#fbbf24", y: "#fef08a" },
    matrix: [
      "................",
      ".......bb.......",
      ".......bGb......",
      ".......bGb......",
      ".......bGb......",
      ".......bGb......",
      "......bGGb......",
      ".....bGyyGb.....",
      ".....bGyyGb.....",
      ".....bGGGGb.....",
      "......bGGb......",
      ".......dd.......",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // Bức ảnh cũ 20 năm trước (Ch.4)
  BF.itemIcons.secret_photo = {
    palette: { d: "#334155", w: "#e2e8f0", s: "#78716c", S: "#a8a29e", b: "#292524" },
    matrix: [
      "................",
      "..dddddddddddd..",
      "..dwwwwwwwwwwd..",
      "..dwSSSSSSSSwd..",
      "..dwSSbbSSbbwd..",
      "..dwSSbbSSbbwd..",
      "..dwSbbbbbbbwd..",
      "..dwSbbbbbbbwd..",
      "..dwsssssssswd..",
      "..dwwwwwwwwwwd..",
      "..dwwwwwwwwwwd..",
      "..dddddddddddd..",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  /* ========================================================================
     5. KHO ĐỒ VẬT TRANG TRÍ 4–5 SẮC ĐỘ (Dùng chung cho 14 bối cảnh)
     ======================================================================== */

  // Đầu lâu cổ đặt trên kệ (chi tiết giống ảnh mẫu Darkside Detective)
  const SKULL_MAT = [
    "..wwww..",
    ".wWWWWw.",
    "wWdWWdWw",
    "wWdWWdWw",
    "wWWWWWWw",
    ".wWwwWw.",
    "..w.w.w."
  ];
  const SKULL_PAL = { w: "#94a3b8", W: "#e2e8f0", d: "#1e293b" };

  BF.sprites.drawSkull = function (ctx, x, y) {
    BF.drawMatrix(ctx, SKULL_MAT, SKULL_PAL, x, y, false, 1);
  };

  // Bình thuốc phát sáng xanh lục / tím đặt trên kệ
  BF.sprites.drawFlask = function (ctx, x, y, color = "green") {
    const pal = color === "purple"
      ? { g: "#cbd5e1", d: "#581c87", b: "#9333ea", l: "#e879f9" }
      : { g: "#cbd5e1", d: "#14532d", b: "#22c55e", l: "#86efac" };
    const mat = [
      "..gg..",
      "..gg..",
      ".gbbg.",
      "gblbbg",
      "gbbbbg",
      "gddddg",
      ".gggg."
    ];
    BF.drawMatrix(ctx, mat, pal, x, y, false, 1);
  };

  // Quả cầu pha lê / tuyết phát sáng
  BF.sprites.drawGlobe = function (ctx, x, y, color = "cyan") {
    const pal = color === "purple"
      ? { w: "#451a03", g: "#d97706", d: "#6b21a8", b: "#a855f7", l: "#f3e8ff" }
      : { w: "#451a03", g: "#d97706", d: "#0369a1", b: "#38bdf8", l: "#e0f2fe" };
    const mat = [
      "..bbbb..",
      ".bllbbb.",
      "blbbbbbd",
      "bbbbbbdd",
      ".bddddb.",
      "..gggg..",
      ".wwwwww."
    ];
    BF.drawMatrix(ctx, mat, pal, x, y, false, 1);
  };

  // Nến cao chảy sáp với ngọn lửa lập lòe
  BF.sprites.drawCandle = function (ctx, x, y, time, red = false) {
    const flick = Math.sin(time * 13 + x) > 0 ? 1 : 0;
    // Ngọn lửa
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(x + 1, y - 3 - flick, 2, 3 + flick);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(x + 1, y - 2, 1, 2);
    // Thân nến
    ctx.fillStyle = red ? "#991b1b" : "#cbd5e1";
    ctx.fillRect(x, y, 3, 6);
    ctx.fillStyle = red ? "#ef4444" : "#f8fafc";
    ctx.fillRect(x + 1, y, 1, 5);
    // Chân đế đồng
    ctx.fillStyle = "#b45309";
    ctx.fillRect(x - 1, y + 6, 5, 1);
  };

  // Cây thông Giáng sinh nhiều tầng đổ bóng 4 sắc độ
  BF.sprites.drawChristmasTree = function (ctx, x, y, time) {
    // Thân cây
    ctx.fillStyle = "#3b170b";
    ctx.fillRect(x + 9, y + 28, 4, 5);
    ctx.fillStyle = "#78350f";
    ctx.fillRect(x + 10, y + 28, 2, 5);

    const tiers = [
      { dy: 4, w: 6 }, { dy: 7, w: 10 }, { dy: 11, w: 14 },
      { dy: 16, w: 18 }, { dy: 21, w: 20 }, { dy: 25, w: 22 }
    ];
    tiers.forEach((t) => {
      const tx = Math.round(x + 11 - t.w / 2);
      ctx.fillStyle = "#0a2415";
      ctx.fillRect(tx, y + t.dy, t.w, 5);
      ctx.fillStyle = "#144528";
      ctx.fillRect(tx + 1, y + t.dy, t.w - 2, 4);
      ctx.fillStyle = "#1f663b";
      ctx.fillRect(tx + 2, y + t.dy, Math.max(2, t.w - 6), 2);
      ctx.fillStyle = "#2f855a";
      ctx.fillRect(tx + 3, y + t.dy, Math.max(1, t.w - 10), 1);
    });

    // Ngôi sao phát sáng trên đỉnh
    const star = Math.sin(time * 5) > 0 ? "#fef9c3" : "#facc15";
    ctx.fillStyle = star;
    ctx.fillRect(x + 10, y + 1, 2, 3);
    ctx.fillRect(x + 9, y + 2, 4, 1);

    // Đèn dây nhấp nháy
    const bulbs = [
      [10, 9, "#ef4444"], [13, 13, "#38bdf8"], [8, 15, "#facc15"],
      [14, 19, "#ef4444"], [6, 22, "#4ade80"], [11, 24, "#facc15"],
      [16, 26, "#38bdf8"], [5, 27, "#ef4444"]
    ];
    bulbs.forEach(([bx, by, col], i) => {
      ctx.fillStyle = Math.sin(time * 4 + i * 1.4) > -0.25 ? col : "#1e293b";
      ctx.fillRect(x + bx, y + by, 2, 2);
    });
  };
})();