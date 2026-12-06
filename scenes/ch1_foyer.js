/* ==========================================================================
   BELLFROST CHRONICLES — CHƯƠNG 1, BỐI CẢNH 2: ĐẠI SẢNH LÒ SƯỞI (ch1_foyer.js)
   Lưới Chunky Pixel 160x90 (Hướng A) — Ánh sáng có hướng & Vi chuyển động
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.scenes = BF.scenes || {};

  // Ma trận Chén Thánh vàng đặt trên kệ (6x7)
  const CHALICE_MAT = [
    "gGGGGg",
    ".gGGg.",
    "..gg..",
    "..gG..",
    "..gG..",
    ".gGGg.",
    "dggggd"
  ];
  const CHALICE_PAL = { d: "#78350f", g: "#d97706", G: "#fde047" };

  // Vẽ cửa sổ kính lạnh kiểu Gothic có tuyết rơi bên ngoài
  function drawGothicWindow(ctx, x, y, w, h, time) {
    // Khung gỗ đậm đổ bóng lên tường
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(x - 1, y + 1, w + 4, h + 3);
    BF.drawBevelBox(ctx, x - 2, y - 2, w + 4, h + 4, "#3b2316", "#5c3824", "#1c100a");

    // Nền trời đêm chuyển 2 sắc độ
    ctx.fillStyle = "#081224";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#102342";
    ctx.fillRect(x, y + Math.floor(h * 0.55), w, Math.ceil(h * 0.45));

    // Mặt trăng sáng
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(x + w - 8, y + 3, 5, 5);
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(x + w - 7, y + 4, 3, 3);

    // Tuyết rơi ngoài cửa kính
    ctx.fillStyle = "#e2e8f0";
    for (let i = 0; i < 12; i++) {
      const sx = x + ((i * 7 + Math.floor(time * 2.5)) % (w - 2)) + 1;
      const sy = y + ((i * 11 + Math.floor(time * 8)) % (h - 2)) + 1;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Thanh chia ô cửa sổ
    ctx.fillStyle = "#2b1910";
    ctx.fillRect(x + Math.floor(w / 2) - 1, y, 2, h);
    ctx.fillRect(x, y + Math.floor(h * 0.45), w, 2);

    // Tuyết đọng trên bệ cửa sổ
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(x + 1, y + h - 2, w - 4, 1);
  }

  BF.scenes.ch1_foyer = {
    chapter: 1,
    name: "Đại Sảnh Lò Sưởi",
    mapDesc: "Đại sảnh trung tâm Biệt thự Đồi Thông, nơi tụ tập các vị khách đêm Giáng sinh.",
    outdoor: false,
    surface: "wood",
    darkness: 0.14, // Giữ nền trong trẻo, không bị bệt màu
    defaultX: 74,
    walkBounds: { minX: 14, maxX: 146, y: 78 },

    onEnter: function (eng) {
      eng.unlockScene("ch1_foyer", false);
      if (!eng.state.flags.foyer_entered) {
        eng.state.flags.foyer_entered = true;
        eng.addObjective("ch1_question_butler", "Hỏi chuyện Quản gia Sebastian và tìm manh mối tại Đại Sảnh.");
      }
    },

    draw: function (ctx, state, time) {
      // 1. PHÀO CHỈ TRẦN & GIẤY DÁN TƯỜNG SỌC XANH ĐÊM
      ctx.fillStyle = "#0e1726";
      ctx.fillRect(0, 0, 160, 5);
      for (let mx = 1; mx < 160; mx += 4) {
        ctx.fillStyle = "#1e2e47";
        ctx.fillRect(mx, 1, 2, 3);
      }
      BF.drawStripedWall(ctx, 0, 5, 160, 45, "#15263d", "#1b314f", 3);

      // 2. ỐP GỖ CHÂN TƯỜNG (WAINSCOTING) CÓ ĐỔ BÓNG 3 SẮC ĐỘ
      ctx.fillStyle = "#2b1912";
      ctx.fillRect(0, 50, 160, 14);
      ctx.fillStyle = "#4d2f22";
      ctx.fillRect(0, 50, 160, 2);
      ctx.fillStyle = "#170d09";
      ctx.fillRect(0, 63, 160, 1);
      for (let wx = 4; wx < 160; wx += 13) {
        BF.drawBevelBox(ctx, wx, 53, 10, 9, "#362017", "#4a2d21", "#1d110c");
      }

      // 3. SÀN VÁN GỖ & THẢM NHUNG ĐỎ TRUNG TÂM
      BF.drawWoodFloor(ctx, 64, 26, "#301f18", "#261812", "#140c09");

      // Thảm Ba Tư viền vàng
      ctx.fillStyle = "#4c0519";
      ctx.fillRect(50, 74, 58, 9);
      ctx.fillStyle = "#881337";
      ctx.fillRect(52, 75, 54, 7);
      ctx.fillStyle = "#d97706";
      ctx.fillRect(52, 75, 54, 1);
      ctx.fillRect(52, 81, 54, 1);
      // Tua rua hai đầu thảm
      ctx.fillStyle = "#fbbf24";
      for (let fy = 75; fy <= 81; fy += 2) {
        ctx.fillRect(49, fy, 1, 1);
        ctx.fillRect(108, fy, 1, 1);
      }

      // 4. LÒ SƯỞI ĐÁ CỔ (BÊN TRÁI: x 6..36)
      // Ống khói gạch tối lên tận trần
      ctx.fillStyle = "#1f242d";
      ctx.fillRect(10, 5, 22, 22);
      for (let by = 6; by < 26; by += 4) {
        const off = ((by - 6) / 4) % 2 === 0 ? 0 : 4;
        for (let bx = 10 + off; bx < 30; bx += 8) {
          ctx.fillStyle = "#2d3440";
          ctx.fillRect(bx, by, 6, 3);
        }
      }
      // Khung tranh chân dung Lord Sterling trên lò sưởi
      BF.drawBevelBox(ctx, 15, 9, 12, 14, "#1e293b", "#d97706", "#78350f");
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(17, 11, 8, 10);
      ctx.fillStyle = "#eab88d";
      ctx.fillRect(19, 13, 4, 4);
      ctx.fillStyle = "#475569";
      ctx.fillRect(18, 17, 6, 4);

      // Thân lò sưởi & Bệ gỗ sồi
      BF.drawBevelBox(ctx, 7, 29, 28, 35, "#3a3230", "#544946", "#1f1a19");
      BF.drawBevelBox(ctx, 5, 26, 32, 4, "#4a2c1d", "#6e432d", "#24140d");

      // 2 Cây nến cháy trên bệ lò sưởi
      BF.sprites.drawCandle(ctx, 9, 20, time, false);
      BF.sprites.drawCandle(ctx, 30, 20, time, false);

      // 3 Chiếc tất Giáng sinh (đỏ - xanh - đỏ)
      const socks = [
        [10, "#dc2626"],
        [19, "#15803d"],
        [28, "#dc2626"]
      ];
      socks.forEach(([sx, col]) => {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(sx, 30, 4, 2);
        ctx.fillStyle = col;
        ctx.fillRect(sx, 32, 4, 4);
        ctx.fillRect(sx - 1, 35, 3, 2);
      });

      // Hốc lửa & Ngọn lửa 3 lớp lập lòe
      ctx.fillStyle = "#090707";
      ctx.fillRect(13, 42, 16, 22);
      // Khúc củi cháy
      ctx.fillStyle = "#451a03";
      ctx.fillRect(15, 59, 12, 3);
      const fl = Math.sin(time * 14) > 0 ? 1 : 0;
      ctx.fillStyle = "#c2410c";
      ctx.fillRect(15, 50 - fl, 12, 10 + fl);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(17, 52 - fl, 8, 8 + fl);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(19, 55, 4, 5);

      // 5. CỬA SỔ GOTHIC TUYẾT RƠI (GIỮA-TRÁI: x 42..68)
      drawGothicWindow(ctx, 42, 14, 26, 32, time);

      // Bàn gỗ nhỏ trước cửa sổ & Tách ca cao nóng
      BF.drawBevelBox(ctx, 37, 55, 13, 3, "#4a2c1d", "#6e432d", "#21120b");
      ctx.fillStyle = "#362015";
      ctx.fillRect(39, 58, 2, 8);
      ctx.fillRect(46, 58, 2, 8);
      if (!state.flags.foyer_got_cocoa) {
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(41, 51, 5, 4);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(42, 51, 3, 3);
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(46, 52, 1, 2);
      }

      // 6. HAI TẦNG KỆ ĐỒ CỔ PHÁT SÁNG (GIỮA-PHẢI: x 74..107)
      // Bóng đổ kệ lên tường
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(75, 29, 32, 2);
      ctx.fillRect(75, 44, 32, 2);
      // Ván kệ tầng 1 & tầng 2
      BF.drawBevelBox(ctx, 74, 26, 33, 3, "#4a2c1d", "#734630", "#21120b");
      BF.drawBevelBox(ctx, 74, 41, 33, 3, "#4a2c1d", "#734630", "#21120b");

      // Đồ vật Kệ trên (y: 19..26): Bình thuốc xanh, Sách cổ, Quả cầu tím
      BF.sprites.drawFlask(ctx, 76, 19, "green");
      // Sách cổ 3 cuốn
      ctx.fillStyle = "#1d4ed8"; ctx.fillRect(86, 19, 3, 7);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(89, 20, 3, 6);
      ctx.fillStyle = "#d97706"; ctx.fillRect(92, 18, 3, 8);
      BF.sprites.drawGlobe(ctx, 98, 19, "purple");

      // Đồ vật Kệ dưới (y: 34..41): Đầu lâu cổ, Quả cầu tuyết xanh, Chén Thánh, Chìa khóa đồng
      BF.sprites.drawSkull(ctx, 76, 34);
      BF.sprites.drawGlobe(ctx, 86, 34, "cyan");
      BF.drawMatrix(ctx, CHALICE_MAT, CHALICE_PAL, 96, 34, false, 1);

      // Chìa khóa đồng cổ lấp ló bên cạnh Chén Thánh (nếu chưa nhặt)
      if (!state.flags.foyer_got_key) {
        ctx.fillStyle = "#d97706";
        ctx.fillRect(102, 39, 4, 2);
        if (Math.sin(time * 6) > 0.35) {
          ctx.fillStyle = "#fef9c3";
          ctx.fillRect(103, 39, 1, 1);
        }
      }

      // 7. CÂY THÔNG GIÁNG SINH & HỘP QUÀ (x 109..131)
      BF.sprites.drawChristmasTree(ctx, 109, 31, time);
      // Hộp quà dưới gốc cây
      BF.drawBevelBox(ctx, 107, 58, 7, 6, "#b91c1c", "#ef4444", "#7f1d1d");
      ctx.fillStyle = "#facc15"; ctx.fillRect(110, 58, 1, 6);
      BF.drawBevelBox(ctx, 122, 59, 6, 5, "#1d4ed8", "#3b82f6", "#1e3a8a");
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(124, 59, 2, 5);

      // 8. CỬA GỖ SỒI DẪN SANG NHÀ KÍNH (MÉP PHẢI: x 136..155)
      BF.drawBevelBox(ctx, 136, 26, 19, 38, "#3b2316", "#5c3824", "#1a0f0a");
      BF.drawBevelBox(ctx, 139, 30, 13, 13, "#2b1910", "#4a2c1d", "#140b07");
      BF.drawBevelBox(ctx, 139, 46, 13, 14, "#2b1910", "#4a2c1d", "#140b07");
      // Tay nắm cửa đồng
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(139, 44, 3, 2);

      // 9. NHÂN VẬT TRONG PHÒNG: Bóng mờ xanh lam & Quản gia Sebastian
      BF.sprites.drawNPC(ctx, "ghost", 54, 62, { facing: 1, time });
      BF.sprites.drawNPC(ctx, "butler", 128, 76, { facing: -1, time });
    },

    // LUỒNG ÁNH TRĂNG XIÊN CHÉO TỪ CỬA SỔ (LIGHT BEAMS)
    getBeams: function () {
      return [
        {
          x1: 42, y1: 14,
          x2: 68, y2: 14,
          x3: 82, y3: 78,
          x4: 48, y4: 78,
          colorTop: "rgba(147, 197, 253, 0.20)",
          colorBottom: "rgba(147, 197, 253, 0.0)"
        }
      ];
    },

    // ÁNH SÁNG ĐA SẮC RIÊNG CHO TỪNG VẬT THỂ
    getLights: function () {
      return [
        // Lửa lò sưởi cam ấm
        { x: 21, y: 55, r: 30, color: "rgba(255, 145, 45, 0.42)", flicker: true },
        // 2 cây nến trên lò sưởi
        { x: 10, y: 18, r: 10, color: "rgba(255, 220, 120, 0.30)", flicker: true },
        { x: 31, y: 18, r: 10, color: "rgba(255, 220, 120, 0.30)", flicker: true },
        // Quầng xanh lam quanh bóng mờ
        { x: 54, y: 46, r: 18, color: "rgba(56, 189, 248, 0.30)", flicker: true },
        // Bình thuốc xanh lục trên kệ
        { x: 79, y: 22, r: 12, color: "rgba(34, 197, 94, 0.34)", flicker: false },
        // Quả cầu tím trên kệ
        { x: 101, y: 22, r: 12, color: "rgba(168, 85, 247, 0.34)", flicker: false },
        // Quả cầu tuyết xanh kệ dưới
        { x: 89, y: 37, r: 10, color: "rgba(56, 189, 248, 0.28)", flicker: false },
        // Đèn cây thông & ngôi sao
        { x: 120, y: 34, r: 18, color: "rgba(125, 211, 252, 0.26)", flicker: true }
      ];
    },

    // HẠT VI CHUYỂN ĐỘNG (TÀN LỬA, HƠI CA CAO, BỤI TRĂNG, HẠT MA MỊ)
    getEmitters: function (state) {
      const list = [
        { x: 21, y: 54, spread: 8, rate: 0.45, type: "ember" },
        { x: 56, y: 38, spread: 18, rate: 0.35, type: "dust" },
        { x: 54, y: 52, spread: 6, rate: 0.3, type: "magic" }
      ];
      if (!state.flags.foyer_got_cocoa) {
        list.push({ x: 43, y: 50, spread: 2, rate: 0.5, type: "steam" });
      }
      return list;
    },

    // HOTSPOT TÁCH LỚP THÔNG MINH
    getHotspots: function (state) {
      return [
        {
          id: "foyer_exit_gate",
          name: "Ra Cổng Sắt Đồi Thông",
          x: 0, y: 48, w: 8, h: 32, z: 3,
          walkTo: 14,
          onInteract: (eng) => eng.enterScene("ch1_gate", 136)
        },
        {
          id: "foyer_fireplace",
          name: "Lò sưởi cổ & Chân dung Sterling",
          x: 7, y: 9, w: 28, h: 55, z: 1,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Lửa cháy đượm thế này mà không khí quanh cửa sổ vẫn lạnh toát. Phía trên bệ là chân dung Lord Alistair Sterling — ánh mắt ông ta nhìn chẳng thân thiện chút nào."
              }
            ]);
          }
        },
        {
          id: "foyer_cocoa",
          name: "Tách ca cao nóng",
          x: 39, y: 49, w: 9, h: 8, z: 6,
          hidden: Boolean(state.flags.foyer_got_cocoa),
          onInteract: (eng) => {
            eng.state.flags.foyer_got_cocoa = true;
            eng.addItem("cocoa_mug");
            eng.addClue(
              "clue_cocoa_smell",
              "Tách ca cao mùi hạnh nhân đắng",
              "Tách ca cao đặt trên bàn nhỏ vẫn còn bốc khói, nhưng có mùi hạnh nhân đắng rất lạ — dấu hiệu đặc trưng của độc dược."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Vẫn còn nóng hổi... Khoan đã, mùi hạnh nhân đắng này không phải vị ca cao bình thường. Tôi sẽ giữ lại để Dr. Evelyn kiểm tra."
              }
            ]);
          }
        },
        {
          id: "foyer_ghost",
          name: "Bóng mờ quản gia cũ",
          x: 47, y: 34, w: 14, h: 28, z: 5,
          onInteract: (eng) => {
            eng.addClue(
              "clue_ghost_bell",
              "Lời thì thầm về tiếng chuông",
              "Bóng mờ bên cửa sổ nhắc rằng tiếng chuông đêm nay không tự nhiên ngừng lại — có người đã trèo lên Tháp Chuông trước nửa đêm."
            );
            eng.say([
              {
                speaker: "Bóng mờ Đồi Thông",
                portrait: "ghost",
                voice: "mystery",
                color: "#7dd3fc",
                text: "Lạnh quá... Đêm nay chuông không ngân đủ 12 tiếng... Kẻ mang con dấu sáp đỏ vẫn đang ở ngay trong ngôi nhà này..."
              },
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một bóng ma biết nói về cơ khí tháp chuông. Bellfrost chưa bao giờ làm tôi thất vọng về độ kỳ quái."
              }
            ]);
          }
        },
        {
          id: "foyer_shelves",
          name: "Kệ cổ vật Sterling",
          x: 74, y: 18, w: 33, h: 26, z: 1,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Bình dung dịch xanh phát sáng, cầu pha lê tím, đầu lâu cổ và chén vàng. Lord Sterling rõ ràng có gu sưu tầm rất khác người."
              }
            ]);
          }
        },
        {
          id: "foyer_brass_key",
          name: "Chìa khóa đồng cổ",
          x: 100, y: 36, w: 8, h: 7, z: 6,
          hidden: Boolean(state.flags.foyer_got_key),
          onInteract: (eng) => {
            eng.state.flags.foyer_got_key = true;
            eng.addItem("brass_key");
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một chiếc chìa khóa đồng nhỏ giấu khuất sau chiếc chén vàng trên kệ. Chắc chắn sẽ có ổ khóa cần đến nó."
              }
            ]);
          }
        },
        {
          id: "foyer_butler",
          name: "Quản gia Sebastian",
          x: 121, y: 47, w: 14, h: 30, z: 5,
          onInteract: (eng) => {
            eng.addProfile(
              "butler",
              "Quản gia Sebastian",
              "Quản gia lâu năm — Biệt thự Đồi Thông",
              "Phục vụ gia tộc Sterling suốt 25 năm. Luôn giữ vẻ điềm tĩnh kỳ lạ ngay cả khi chủ nhân vừa tử vong."
            );
            eng.completeObjective("ch1_question_butler");
            eng.addObjective("ch1_enter_conservatory", "Vào Nhà Kính (cửa bên phải) khám nghiệm hiện trường phòng kín.");
            eng.unlockScene("ch1_conservatory", true);
            eng.say([
              {
                speaker: "Quản gia Sebastian",
                portrait: "butler",
                voice: "barnaby",
                color: "#cbd5e1",
                text: "Thám tử Vance. Thi thể ngài Sterling vẫn đang nằm trong Nhà Kính phía sau cánh cửa gỗ bên phải. Tôi đã giữ nguyên hiện trường theo đúng yêu cầu."
              },
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Ông có thấy ai ra vào Nhà Kính từ 11 giờ đến nửa đêm không?"
              },
              {
                speaker: "Quản gia Sebastian",
                portrait: "butler",
                voice: "barnaby",
                color: "#cbd5e1",
                text: "Không một ai, thưa ngài. Tuyết ngoài sân trắng tinh không vết chân, còn cửa Nhà Kính bị khóa trái từ bên trong."
              }
            ]);
          }
        },
        {
          id: "foyer_conservatory_door",
          name: "Cửa vào Nhà Kính",
          x: 136, y: 26, w: 19, h: 38, z: 4,
          onInteract: (eng) => {
            eng.enterScene("ch1_conservatory", 24);
          }
        }
      ];
    }
  };
})();