/* ==========================================================================
   BELLFROST CHRONICLES — CHƯƠNG 1, BỐI CẢNH 3: NHÀ KÍNH PHÒNG KÍN (ch1_conservatory.js)
   Lưới Chunky Pixel 160x90 (Hướng A) — Mái vòm kính tuyết, Cây ô đầu & Cao trào Ch.1
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.scenes = BF.scenes || {};

  // Vẽ cây ô đầu độc (Aconite) trong chậu đá với hoa tím phát sáng nhẹ
  function drawAconitePot(ctx, x, y, time) {
    // Chậu đất nung đổ bóng 3 sắc độ
    BF.drawBevelBox(ctx, x, y + 8, 12, 8, "#5c2d16", "#8c4a27", "#2b1308");
    BF.drawBevelBox(ctx, x - 1, y + 6, 14, 3, "#78350f", "#b45309", "#3b170b");

    // Tán lá xanh đậm
    ctx.fillStyle = "#0a291a";
    ctx.fillRect(x + 1, y + 1, 10, 6);
    ctx.fillStyle = "#14532d";
    ctx.fillRect(x + 2, y, 8, 5);
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(x + 3, y + 1, 2, 2);
    ctx.fillRect(x + 7, y + 2, 2, 2);

    // Hoa ô đầu tím nhấp nháy nhẹ
    const pulse = Math.sin(time * 3.5 + x) > 0 ? "#e879f9" : "#a855f7";
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(x + 2, y - 3, 2, 4);
    ctx.fillRect(x + 6, y - 4, 2, 5);
    ctx.fillRect(x + 9, y - 2, 2, 3);
    ctx.fillStyle = pulse;
    ctx.fillRect(x + 2, y - 3, 1, 2);
    ctx.fillRect(x + 6, y - 4, 2, 2);
    ctx.fillRect(x + 9, y - 2, 1, 1);
  }

  // Vẽ nền gạch đá ca-rô cổ điển của Nhà Kính
  function drawCheckeredFloor(ctx, y, h) {
    ctx.fillStyle = "#141b26";
    ctx.fillRect(0, y, 160, h);
    for (let row = 0; row < Math.ceil(h / 5); row++) {
      const py = y + row * 5;
      for (let col = 0; col < 16; col++) {
        const px = col * 10;
        const isLight = (row + col) % 2 === 0;
        ctx.fillStyle = isLight ? "#243044" : "#161f2e";
        ctx.fillRect(px, py, 10, 4);
        ctx.fillStyle = "#0c121c";
        ctx.fillRect(px, py + 4, 10, 1);
      }
    }
  }

  BF.scenes.ch1_conservatory = {
    chapter: 1,
    name: "Nhà Kính Phòng Kín",
    mapDesc: "Hiện trường vụ án mạng của Lord Alistair Sterling — khóa trái hoàn toàn từ bên trong.",
    outdoor: false,
    surface: "wood",
    darkness: 0.16,
    defaultX: 24,
    walkBounds: { minX: 14, maxX: 146, y: 78 },

    onEnter: function (eng) {
      eng.unlockScene("ch1_conservatory", false);
      eng.completeObjective("ch1_enter_conservatory");
      if (!eng.state.flags.cons_entered) {
        eng.state.flags.cons_entered = true;
        eng.setMusicMood("tense");
        eng.addObjective(
          "ch1_inspect_scene",
          "Khám nghiệm hiện trường Nhà Kính: kiểm tra cửa khóa trái, nhặt vật chứng và nói chuyện với Dr. Evelyn."
        );
      }
    },

    draw: function (ctx, state, time) {
      // 1. NỀN TRỜI ĐÊM & RỪNG THÔNG PHÍA SAU VÁCH KÍNH
      ctx.fillStyle = "#070f1f";
      ctx.fillRect(0, 0, 160, 26);
      ctx.fillStyle = "#0e1d38";
      ctx.fillRect(0, 26, 160, 38);

      // Mặt trăng sáng chiếu thẳng qua mái vòm kính
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(102, 7, 10, 10);
      ctx.fillStyle = "#93c5fd";
      ctx.fillRect(104, 9, 6, 6);

      // Bóng thông phủ tuyết ngoài kính
      ctx.fillStyle = "#091524";
      for (let tx = 8; tx < 156; tx += 22) {
        ctx.fillRect(tx, 34, 12, 26);
        ctx.fillRect(tx + 2, 26, 8, 10);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(tx + 2, 26, 8, 1);
        ctx.fillStyle = "#091524";
      }

      // Tuyết rơi dày phía sau vách kính
      ctx.fillStyle = "#cbd5e1";
      for (let i = 0; i < 24; i++) {
        const sx = (i * 13 + Math.floor(time * 3)) % 156 + 2;
        const sy = (i * 9 + Math.floor(time * 9)) % 56 + 4;
        ctx.fillRect(sx, sy, 1, 1);
      }

      // 2. KHUNG SẮT RÈN MÁI VÒM NHÀ KÍNH
      ctx.fillStyle = "#182230";
      ctx.fillRect(0, 0, 160, 4);
      ctx.fillRect(0, 20, 160, 2);
      ctx.fillRect(0, 42, 160, 2);
      // Cột sắt dọc chia ô kính
      for (let gx = 0; gx <= 160; gx += 20) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(gx, 0, 3, 56);
        ctx.fillStyle = "#2d3b4e";
        ctx.fillRect(gx + 1, 0, 1, 56);
      }
      // Bờ tường gạch thấp chân kính
      BF.drawBevelBox(ctx, 0, 54, 160, 10, "#242c38", "#3b4759", "#11161f");

      // 3. NỀN GẠCH ĐÁ CA-RÔ
      drawCheckeredFloor(ctx, 64, 26);

      // 4. CỬA GỖ QUAY LẠI ĐẠI SẢNH (MÉP TRÁI: x 4..18)
      BF.drawBevelBox(ctx, 4, 26, 15, 38, "#3b2316", "#5c3824", "#1a0f0a");
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(15, 44, 2, 2);

      // Đèn tường đồng gần cửa trái
      ctx.fillStyle = "#78350f";
      ctx.fillRect(22, 28, 3, 6);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(22, 26, 3, 3);

      // 5. GIÀN CÂY Ô ĐẦU ĐỘC (Aconite) BÊN TRÁI-GIỮA (x 28..58)
      drawAconitePot(ctx, 28, 48, time);
      drawAconitePot(ctx, 44, 48, time);

      // 6. HIỆN TRƯỜNG TRUNG TÂM: BÀN SẮT, THI THỂ PHỦ NHUNG & MẢNH SỨ VỠ (x 64..116)
      // Bàn tròn sắt rèn cổ
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(66, 52, 22, 3);
      ctx.fillStyle = "#475569";
      ctx.fillRect(67, 52, 20, 1);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(76, 55, 2, 12);
      ctx.fillRect(71, 66, 12, 2);
      // Tách trà đổ & Tờ di chúc đặt trên bàn
      ctx.fillStyle = "#f5ebd6";
      ctx.fillRect(70, 50, 7, 2);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(74, 50, 2, 1);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(81, 50, 4, 2);

      // Ghế dài nhung đỏ & Thi thể Lord Sterling phủ vải trắng gọn gàng
      BF.drawBevelBox(ctx, 88, 56, 32, 11, "#4c0519", "#881337", "#26030d");
      // Tấm vải phủ trắng có nếp gấp đổ bóng
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(91, 51, 26, 7);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(93, 51, 22, 4);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(96, 55, 16, 2);

      // Mảnh thiên thần sứ vỡ nằm trên sàn đá trước ghế (nếu chưa nhặt)
      if (!state.flags.cons_got_shard) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(94, 70, 6, 3);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(95, 70, 3, 2);
        if (Math.sin(time * 6) > 0.3) {
          ctx.fillStyle = "#fde047";
          ctx.fillRect(96, 69, 1, 1);
        }
      }

      // 7. CỬA KÍNH KHÓA TRÁI RA SÂN TUYẾT (MÉP PHẢI: x 134..156)
      BF.drawBevelBox(ctx, 134, 24, 22, 40, "#1e293b", "#475569", "#0f172a");
      // Mặt kính nhìn thẳng ra khoảng tuyết trắng tinh không dấu chân
      ctx.fillStyle = "#0c1a30";
      ctx.fillRect(137, 27, 16, 22);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(137, 49, 16, 12);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(137, 49, 16, 3);
      // Chốt khóa đồng gài chặt từ bên trong
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(136, 44, 4, 2);

      // 8. DR. EVELYN CROSS ĐỨNG KHÁM NGHIỆM CẠNH HIỆN TRƯỜNG
      BF.sprites.drawNPC(ctx, "evelyn", 118, 76, { facing: -1, time });
    },

    // LUỒNG ÁNH TRĂNG XIÊN TỪ MÁI VÒM KÍNH
    getBeams: function () {
      return [
        {
          x1: 92, y1: 4,
          x2: 122, y2: 4,
          x3: 108, y3: 78,
          x4: 64, y4: 78,
          colorTop: "rgba(147, 197, 253, 0.22)",
          colorBottom: "rgba(147, 197, 253, 0.0)"
        }
      ];
    },

    // ÁNH SÁNG ĐA SẮC
    getLights: function (state) {
      const list = [
        // Đèn tường đồng ấm gần cửa trái
        { x: 23, y: 27, r: 22, color: "rgba(255, 200, 100, 0.36)", flicker: true },
        // Quầng tím-xanh ma mị quanh giàn cây ô đầu độc
        { x: 42, y: 48, r: 22, color: "rgba(168, 85, 247, 0.28)", flicker: false },
        // Ánh trăng lạnh từ mái vòm
        { x: 107, y: 14, r: 26, color: "rgba(147, 197, 253, 0.28)", flicker: false },
        // Ánh tuyết phản chiếu qua cửa kính khóa trái
        { x: 145, y: 48, r: 20, color: "rgba(125, 211, 252, 0.22)", flicker: false }
      ];
      if (!state.flags.cons_got_shard) {
        list.push({ x: 97, y: 71, r: 9, color: "rgba(254, 240, 138, 0.30)", flicker: true });
      }
      return list;
    },

    // HẠT VI CHUYỂN ĐỘNG (Bụi trong tia trăng + Phấn hoa độc lơ lửng)
    getEmitters: function () {
      return [
        { x: 96, y: 36, spread: 24, rate: 0.4, type: "dust" },
        { x: 42, y: 45, spread: 14, rate: 0.35, type: "magic", color: "rgba(192, 132, 252, 0.65)" }
      ];
    },

    // HOTSPOT TƯƠNG TÁC
    getHotspots: function (state) {
      return [
        {
          id: "cons_exit_foyer",
          name: "Về Đại Sảnh Lò Sưởi",
          x: 4, y: 26, w: 15, h: 38, z: 3,
          onInteract: (eng) => eng.enterScene("ch1_foyer", 134)
        },
        {
          id: "cons_aconite",
          name: "Giàn cây Ô Đầu (Aconite)",
          x: 26, y: 42, w: 32, h: 22, z: 2,
          onInteract: (eng) => {
            eng.state.flags.cons_checked_plants = true;
            eng.addClue(
              "clue_aconite",
              "Cây Ô Đầu bị cắt ngọn",
              "Vài cành ô đầu tím trong Nhà Kính vừa bị cắt bằng dao sắc. Nhựa loài cây này là chất độc cực mạnh có mùi hơi đắng."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Hoa ô đầu tím — một trong những loài thực vật kịch độc nhất. Vài nhánh non vừa bị cắt sạch bằng dao sắc không lâu trước nửa đêm."
              }
            ]);
          }
        },
        {
          id: "cons_table",
          name: "Bàn sắt & Tờ di chúc",
          x: 66, y: 48, w: 22, h: 20, z: 2,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một tờ giấy ghi di chúc để lại gia sản cho 'vị khách dám thú nhận tội lỗi trước bình minh'. Nhưng dấu sáp đỏ trên đó trông hơi mờ — có gì đó không ổn."
              }
            ]);
          }
        },
        {
          id: "cons_body",
          name: "Thi thể Lord Alistair Sterling",
          x: 88, y: 50, w: 32, h: 18, z: 2,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Không có vết thương ngoài da, không dấu hiệu giằng co. Ông ta ngã gục rất nhanh ngay khi chiếc chuông trên tháp ngừng ngân."
              }
            ]);
          }
        },
        {
          id: "cons_angel_shard",
          name: "Mảnh thiên thần sứ vỡ",
          x: 91, y: 67, w: 12, h: 9, z: 6,
          hidden: Boolean(state.flags.cons_got_shard),
          onInteract: (eng) => {
            eng.state.flags.cons_got_shard = true;
            eng.addItem("angel_shard");
            eng.addClue(
              "clue_angel_shard",
              "Mảnh thiên thần sứ vỡ",
              "Rơi ngay cạnh tay nạn nhân. Lắc nhẹ nghe tiếng lạch cạch bên trong phần đế rỗng — cần kính lúp để kiểm tra kỹ."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Mảnh tượng thiên thần sứ vỡ từ tay Lord Sterling. Khoan đã... lắc nhẹ thấy có thứ gì đó kêu lạch cạch bên trong phần đế rỗng!"
              }
            ]);
          }
        },
        {
          id: "cons_locked_door",
          name: "Cửa kính khóa trái ra sân tuyết",
          x: 134, y: 24, w: 22, h: 40, z: 3,
          onInteract: (eng) => {
            eng.state.flags.cons_checked_door = true;
            eng.addClue(
              "clue_locked_room",
              "Bí ẩn phòng kín hoàn hảo",
              "Chốt đồng gài chặt từ bên trong, mặt tuyết ngoài sân trắng tinh không dấu chân. Hung thủ không hề trốn ra ngoài qua cửa này."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Chốt đồng gài chặt bên trong, tuyết ngoài sân phẳng lì không một dấu chân. Một vụ án phòng kín đúng nghĩa... hoặc hung thủ đã rời đi trước khi nạn nhân chết."
              }
            ]);
          }
        },
        {
          id: "cons_evelyn",
          name: "Dr. Evelyn Cross",
          x: 112, y: 47, w: 13, h: 30, z: 5,
          onUseItem: (itemId, eng) => {
            if (itemId === "cocoa_mug") {
              eng.state.flags.evelyn_checked_cocoa = true;
              eng.say([
                {
                  speaker: "Dr. Evelyn Cross",
                  portrait: "evelyn",
                  voice: "clara",
                  color: "#5eead4",
                  text: "Mùi hạnh nhân đắng pha nhựa ô đầu! Nếu tách ca cao này đặt ở Đại Sảnh, nghĩa là kẻ đầu độc đã pha chế ngay trong Gian Bếp của biệt thự."
                }
              ]);
              return true;
            }
            return false;
          },
          onInteract: (eng) => {
            eng.addProfile(
              "evelyn",
              "Dr. Evelyn Cross",
              "Bác sĩ pháp y — Cộng sự Chương 2",
              "Khách mời của biệt thự Đồi Thông, sắc sảo và thực tế. Người phát hiện dấu hiệu trúng độc trên thi thể Lord Sterling."
            );

            // Chưa thu thập đủ 2 manh mối cốt lõi (Mảnh sứ vỡ + Cửa khóa trái)
            if (!eng.state.flags.cons_got_shard || !eng.state.flags.cons_checked_door) {
              eng.say([
                {
                  speaker: "Dr. Evelyn Cross",
                  portrait: "evelyn",
                  voice: "clara",
                  color: "#5eead4",
                  text: "Thám tử Vance. Tôi vừa kiểm tra sơ bộ: Lord Sterling không chết vì cảm lạnh — môi ông ta tím tái do trúng độc thần kinh tác dụng chậm."
                },
                {
                  speaker: "Dr. Evelyn Cross",
                  portrait: "evelyn",
                  voice: "clara",
                  color: "#5eead4",
                  text: "Anh hãy kiểm tra kỹ Cửa kính khóa trái bên phải và nhặt Mảnh tượng sứ vỡ dưới sàn trước đi, rồi ta sẽ tổng hợp lại."
                }
              ]);
              return;
            }

            // Đủ điều kiện -> Tặng Kính lúp đồng & Kết thúc Chương 1!
            eng.completeObjective("ch1_inspect_scene");
            if (!eng.hasItem("magnifying_glass")) {
              eng.addItem("magnifying_glass");
            }
            if (BF.audio) BF.audio.playSFX("clock");

            eng.say(
              [
                {
                  speaker: "Dr. Evelyn Cross",
                  portrait: "evelyn",
                  voice: "clara",
                  color: "#5eead4",
                  text: "Khớp rồi! Độc tố ô đầu cần khoảng 20 phút mới phát tác. Hung thủ không cần ở trong phòng kín lúc nửa đêm — hắn chỉ cần hạ độc trước rồi dụ ông Sterling tự khóa cửa!"
                },
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Và tiếng chuông ngừng ngân lúc 12 giờ chính là màn kịch tạo chứng cứ ngoại phạm... Cô có dụng cụ gì để soi Mảnh thiên thần sứ vỡ này không?"
                },
                {
                  speaker: "Dr. Evelyn Cross",
                  portrait: "evelyn",
                  voice: "clara",
                  color: "#5eead4",
                  text: "Cầm lấy Kính lúp đồng của tôi đi (anh có thể ghép nó với Mảnh sứ ngay trong túi đồ). Nào, chúng ta lên Thư Viện Cổ kiểm tra sổ sách của ông Sterling ngay!"
                }
              ],
              () => {
                if (BF.scenes.ch2_library) {
                  eng.startChapter(2);
                } else {
                  eng.showBanner(
                    "HOÀN THÀNH CHƯƠNG 1",
                    "TUYẾT ĐỎ ĐỒI THÔNG — KẾT THÚC",
                    "Bạn đã phá giải bí ẩn phòng kín đầu tiên và nhận được Kính lúp đồng từ Dr. Evelyn! Hãy tiếp tục nạp các bối cảnh Chương 2 (Thư Viện Cổ, Gian Bếp, Hầm Rượu, Phòng Làm Việc) để truy tìm hung thủ.",
                    () => eng.returnToTitle()
                  );
                }
              }
            );
          }
        }
      ];
    }
  };
})();