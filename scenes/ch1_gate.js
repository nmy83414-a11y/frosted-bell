/* ==========================================================================
   BELLFROST CHRONICLES — CHƯƠNG 1, BỐI CẢNH 1: CỔNG SẮT ĐỒI THÔNG (ch1_gate.js)
   Lưới Chunky Pixel 160x90 (Hướng A) — Đèn pha xiên, Tuyết rơi & Khói ống xả
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.scenes = BF.scenes || {};

  // Vẽ cây thông phủ tuyết nền trung cảnh
  function drawSnowPine(ctx, x, y, h) {
    const tiers = Math.floor(h / 5);
    for (let i = 0; i < tiers; i++) {
      const w = 4 + i * 3;
      const ty = y + i * 4;
      const tx = Math.round(x - w / 2);
      ctx.fillStyle = "#0b1a24";
      ctx.fillRect(tx, ty, w, 5);
      ctx.fillStyle = "#132c38";
      ctx.fillRect(tx + 1, ty, Math.max(2, w - 3), 4);
      // Tuyết bám trên tán lá
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(tx + 1, ty, Math.max(2, w - 2), 1);
      if (i % 2 === 0) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(tx + 2, ty, Math.max(1, w - 5), 1);
      }
    }
  }

  // Vẽ trụ đá cổng có gạch nổi & tuyết phủ đỉnh
  function drawStonePillar(ctx, x, y, w, h, time) {
    BF.drawBevelBox(ctx, x, y, w, h, "#2d3748", "#4a5568", "#1a202c");
    // Các khối đá xếp chồng
    for (let py = y + 5; py < y + h - 3; py += 6) {
      ctx.fillStyle = "#1a202c";
      ctx.fillRect(x + 1, py, w - 2, 1);
      ctx.fillStyle = "#3b475c";
      ctx.fillRect(x + 2, py + 1, w - 4, 2);
    }
    // Mũ trụ đá & tuyết dày
    BF.drawBevelBox(ctx, x - 2, y - 3, w + 4, 4, "#334155", "#64748b", "#0f172a");
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(x - 2, y - 4, w + 4, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 1, y - 4, w, 1);

    // Đèn lồng đồng gắn trên đỉnh trụ
    const lx = Math.round(x + w / 2 - 3);
    const ly = y - 10;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(lx + 1, ly - 1, 4, 1);
    ctx.fillRect(lx, ly, 6, 6);
    const glow = Math.sin(time * 9 + x) > -0.2 ? "#fef08a" : "#facc15";
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(lx + 1, ly + 1, 4, 4);
    ctx.fillStyle = glow;
    ctx.fillRect(lx + 2, ly + 2, 2, 2);
  }

  // Vẽ chiếc xe hơi cổ của Arthur (bên trái đường, đèn pha bật sáng)
  function drawDetectiveCar(ctx, x, y, time) {
    // Bóng đổ dưới gầm xe
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(x - 2, y + 16, 44, 3);

    // Nóc xe & cửa kính phủ sương
    BF.drawBevelBox(ctx, x + 6, y, 22, 8, "#1e3a5f", "#3b82f6", "#0f172a");
    ctx.fillStyle = "#0b1526";
    ctx.fillRect(x + 9, y + 2, 7, 5);
    ctx.fillRect(x + 18, y + 2, 8, 5);
    ctx.fillStyle = "#60a5fa";
    ctx.fillRect(x + 10, y + 3, 2, 2);
    ctx.fillRect(x + 19, y + 3, 2, 2);
    // Tuyết bám trên nóc xe
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(x + 7, y - 1, 20, 2);

    // Thân xe dài kiểu cổ điển
    BF.drawBevelBox(ctx, x, y + 7, 40, 8, "#172e4d", "#2563eb", "#091322");
    // Đường viền crôm chạy dọc thân xe
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(x + 2, y + 10, 36, 1);

    // Đèn hậu đỏ (bên trái)
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(x, y + 9, 2, 3);
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(x, y + 10, 1, 1);

    // Đèn pha vàng sáng (bên phải)
    const headGlow = Math.sin(time * 20) > -0.8 ? "#fef9c3" : "#fde047";
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(x + 38, y + 8, 3, 4);
    ctx.fillStyle = headGlow;
    ctx.fillRect(x + 39, y + 9, 2, 2);

    // Hai bánh xe có vành bạc
    [x + 6, x + 28].forEach((wx) => {
      ctx.fillStyle = "#05070c";
      ctx.fillRect(wx, y + 12, 7, 6);
      ctx.fillStyle = "#334155";
      ctx.fillRect(wx + 1, y + 13, 5, 4);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(wx + 2, y + 14, 3, 2);
    });
  }

  BF.scenes.ch1_gate = {
    chapter: 1,
    name: "Cổng Sắt Đồi Thông",
    mapDesc: "Cổng chính dẫn vào Biệt thự Sterling giữa trận bão tuyết đêm Giáng sinh.",
    outdoor: true,
    surface: "snow",
    darkness: 0.22,
    defaultX: 28,
    walkBounds: { minX: 12, maxX: 146, y: 80 },

    draw: function (ctx, state, time) {
      // 1. BẦU TRỜI ĐÊM BÃO TUYẾT CHUYỂN 3 SẮC ĐỘ
      ctx.fillStyle = "#060c1a";
      ctx.fillRect(0, 0, 160, 22);
      ctx.fillStyle = "#0b162c";
      ctx.fillRect(0, 22, 160, 22);
      ctx.fillStyle = "#12223d";
      ctx.fillRect(0, 44, 160, 20);

      // Ngôi sao mờ sau mây
      const stars = [[14, 7], [38, 12], [64, 5], [96, 10], [148, 8]];
      stars.forEach(([sx, sy], i) => {
        ctx.fillStyle = Math.sin(time * 2.5 + i) > 0 ? "#cbd5e1" : "#475569";
        ctx.fillRect(sx, sy, 1, 1);
      });

      // Mặt trăng tròn góc phải trên
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(126, 7, 11, 11);
      ctx.fillStyle = "#93c5fd";
      ctx.fillRect(128, 9, 7, 7);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(128, 9, 3, 3);

      // 2. BIỆT THỰ ĐỒI THÔNG & THÁP CHUÔNG PHÍA XA (Đỉnh đồi)
      ctx.fillStyle = "#0d1626";
      ctx.fillRect(58, 34, 62, 30);
      // Bóng Biệt thự
      ctx.fillStyle = "#152036";
      ctx.fillRect(68, 22, 42, 30);
      // Tháp Chuông đứng giữa
      ctx.fillStyle = "#1b2842";
      ctx.fillRect(84, 8, 12, 24);
      // Mái nhọn & tuyết phủ
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(66, 20, 46, 2);
      ctx.fillRect(82, 7, 16, 2);
      // Mặt đồng hồ tháp sáng mờ (kim đứng im 12h)
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(88, 12, 4, 4);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(89, 12, 1, 2);
      // Các ô cửa sổ biệt thự sáng đèn vàng ấm
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(73, 28, 5, 7);
      ctx.fillRect(87, 28, 6, 8);
      ctx.fillRect(100, 28, 5, 7);

      // 3. HÀNG THÔNG PHỦ TUYẾT TRUNG CẢNH
      drawSnowPine(ctx, 16, 28, 34);
      drawSnowPine(ctx, 36, 34, 28);
      drawSnowPine(ctx, 56, 38, 24);
      drawSnowPine(ctx, 124, 34, 28);
      drawSnowPine(ctx, 146, 26, 36);

      // 4. TƯỜNG RÀO SẮT RÈN & CỔNG CHÍNH BIỆT THỰ (x 66..140)
      // Hàng rào sắt hai bên
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 52, 160, 2);
      ctx.fillRect(0, 62, 160, 2);
      for (let rx = 4; rx < 160; rx += 5) {
        // Chừa khoảng trống giữa cổng chính (x 98..128)
        if (rx > 94 && rx < 130) continue;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(rx, 46, 2, 19);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(rx, 45, 1, 2);
      }

      // Cánh cổng sắt mở hé (với hoa văn vòm cong)
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(98, 40, 11, 26); // Cánh trái
      ctx.fillRect(118, 40, 10, 26); // Cánh phải mở hé
      for (let gx = 100; gx < 108; gx += 3) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(gx, 41, 1, 24);
      }
      for (let gx = 120; gx < 127; gx += 3) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(gx, 41, 1, 24);
      }
      // Khoảng trống lối vào tối mờ dẫn lên sảnh
      ctx.fillStyle = "#080f1d";
      ctx.fillRect(109, 44, 9, 22);

      // Hai trụ đá lớn kèm đèn lồng đồng
      drawStonePillar(ctx, 86, 36, 12, 30, time);
      drawStonePillar(ctx, 128, 36, 12, 30, time);

      // Tấm bia đá "STERLING" gắn trên trụ trái
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(88, 50, 8, 5);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(89, 52, 6, 1);

      // 5. MẶT ĐƯỜNG TUYẾT & ĐÁ LÁT DẪN VÀO CỔNG
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, 65, 160, 4);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 69, 160, 6);
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, 75, 160, 15);

      // Vết bánh xe mờ & lối đá lát vào cổng
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 81, 160, 2);
      ctx.fillRect(0, 86, 160, 2);
      // Gò tuyết dày trắng tinh hai bên cổng
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(62, 63, 22, 4);
      ctx.fillRect(140, 63, 18, 4);

      // 6. XE CỔ CỦA ARTHUR (BÊN TRÁI) & PIP ĐỨNG CHỜ CẠNH TRỤ CỔNG
      drawDetectiveCar(ctx, 2, 57, time);
      BF.sprites.drawNPC(ctx, "pip", 78, 78, { facing: -1, time });
    },

    // LUỒNG ĐÈN PHA XE CỔ CHIẾU XIÊN + ÁNH TRĂNG
    getBeams: function () {
      return [
        // Đèn pha xe cổ quét dài trên đường tuyết
        {
          x1: 42, y1: 65,
          x2: 42, y2: 69,
          x3: 92, y3: 82,
          x4: 92, y4: 60,
          colorTop: "rgba(254, 240, 138, 0.24)",
          colorBottom: "rgba(254, 240, 138, 0.0)"
        },
        // Luồng ánh trăng lạnh chiếu xiên xuống cổng sắt
        {
          x1: 120, y1: 10,
          x2: 142, y2: 10,
          x3: 126, y3: 76,
          x4: 96, y4: 76,
          colorTop: "rgba(147, 197, 253, 0.16)",
          colorBottom: "rgba(147, 197, 253, 0.0)"
        }
      ];
    },

    // NGUỒN SÁNG ĐA SẮC
    getLights: function () {
      return [
        // Đèn lồng đồng trụ trái & trụ phải
        { x: 92, y: 29, r: 24, color: "rgba(255, 200, 90, 0.42)", flicker: true },
        { x: 134, y: 29, r: 24, color: "rgba(255, 200, 90, 0.42)", flicker: true },
        // Đèn pha & đèn hậu xe cổ
        { x: 42, y: 67, r: 16, color: "rgba(254, 240, 138, 0.36)", flicker: false },
        { x: 2, y: 67, r: 10, color: "rgba(239, 68, 68, 0.32)", flicker: false },
        // Ánh sáng ấm từ biệt thự phía xa
        { x: 89, y: 31, r: 22, color: "rgba(245, 158, 11, 0.24)", flicker: false },
        // Quầng trăng
        { x: 131, y: 12, r: 20, color: "rgba(147, 197, 253, 0.26)", flicker: false }
      ];
    },

    // HẠT VI CHUYỂN ĐỘNG (Khói ống xả xe cổ + Hơi thở lạnh của Pip)
    getEmitters: function () {
      return [
        { x: 2, y: 71, spread: 2, rate: 0.55, type: "steam" },
        { x: 76, y: 60, spread: 1, rate: 0.25, type: "steam" }
      ];
    },

    // HOTSPOT TƯƠNG TÁC
    getHotspots: function () {
      return [
        {
          id: "gate_car",
          name: "Xe cổ của Arthur",
          x: 2, y: 56, w: 41, h: 20, z: 2,
          walkTo: 46,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Động cơ vẫn còn ấm, nhưng đường xuống đồi đã bị tuyết phủ kín mít rồi. Đêm nay muốn hay không tôi cũng phải ở lại Đồi Thông tới sáng."
              }
            ]);
          }
        },
        {
          id: "gate_pip",
          name: "Pip (Cậu bé giao báo)",
          x: 72, y: 55, w: 12, h: 24, z: 5,
          onInteract: (eng) => {
            eng.addClue(
              "clue_bell_stopped",
              "Tiếng chuông câm bặt",
              "Pip xác nhận chiếc chuông đồng trên Tháp Chuông Đồi Thông đã đột ngột ngừng ngân đúng khoảnh khắc nửa đêm — khác hẳn mọi năm."
            );
            eng.say([
              {
                speaker: "Pip",
                portrait: "pip",
                voice: "pip",
                color: "#7dd3fc",
                text: "Chú Arthur nghe này! Cháu đưa bức thư khẩn của ông Sterling lên đây lúc 11 rưỡi. Đúng 12 giờ, chuông trên tháp mới đánh được một tiếng thì khựng lại im bặt!"
              },
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Đúng lúc chuông ngừng ngân thì chủ nhân biệt thự tử vong trong phòng kín... Cháu đứng tránh gió đi, chú vào Đại Sảnh gặp quản gia Sebastian ngay."
              }
            ]);
          }
        },
        {
          id: "gate_plaque",
          name: "Bia đá Sterling Manor",
          x: 86, y: 36, w: 12, h: 30, z: 2,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "'BIỆT THỰ STERLING — XÂY DỰNG NĂM 1888'. Trên mặt đá vẫn còn hằn sâu gia huy hình cành thông và chiếc chuông đồng."
              }
            ]);
          }
        },
        {
          id: "gate_entrance",
          name: "Vào Đại Sảnh Biệt thự",
          x: 98, y: 38, w: 30, h: 30, z: 4,
          onInteract: (eng) => {
            eng.completeObjective("ch1_enter_manor");
            eng.unlockScene("ch1_foyer", false);
            eng.enterScene("ch1_foyer", 18);
          }
        },
        {
          id: "gate_snowbank",
          name: "Mảng tuyết dày ven cổng",
          x: 140, y: 60, w: 18, h: 12, z: 2,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Tuyết dày gần đến đầu gối, trắng tinh không một dấu chân người đi ra. Nghĩa là hung thủ chắc chắn vẫn đang kẹt bên trong biệt thự cùng chúng ta."
              }
            ]);
          }
        }
      ];
    }
  };
})();