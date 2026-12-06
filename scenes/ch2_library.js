/* ==========================================================================
   BELLFROST CHRONICLES — CHƯƠNG 2, BỐI CẢNH 1: THƯ VIỆN CỔ 2 TẦNG (ch2_library.js)
   Lưới Chunky Pixel 160x90 (Hướng A)
   - 13 điểm tương tác tách lớp riêng biệt (có đồ đánh lạc hướng & manh mối ẩn)
   - Biến cố bất ngờ trên tầng lửng (đèn chớp, bóng đen lướt qua, sách rơi)
   - Thẩm vấn phân nhánh (choices) với Lady Helena Sterling
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.scenes = BF.scenes || {};

  // Vẽ hàng sách nhiều màu có độ cao ngẫu nhiên cố định theo seed
  function drawBookRow(ctx, x, y, w, h, seed) {
    const colors = [
      ["#7f1d1d", "#b91c1c"], // Đỏ rượu
      ["#14532d", "#15803d"], // Xanh rêu
      ["#1e3a8a", "#2563eb"], // Xanh navy
      ["#78350f", "#b45309"], // Nâu da
      ["#4c1d95", "#6d28d9"], // Tím than
      ["#334155", "#475569"]  // Xám đá
    ];
    let cx = x;
    let idx = seed;
    while (cx < x + w - 2) {
      const bw = (idx % 3 === 0) ? 3 : 2;
      const bh = h - (idx % 3);
      const col = colors[idx % colors.length];
      ctx.fillStyle = col[0];
      ctx.fillRect(cx, y + (h - bh), bw, bh);
      ctx.fillStyle = col[1];
      ctx.fillRect(cx, y + (h - bh), Math.max(1, bw - 1), bh - 1);
      // Viền gáy mạ vàng mờ
      if (idx % 2 === 0 && bh >= 5) {
        ctx.fillStyle = "#d97706";
        ctx.fillRect(cx, y + (h - bh) + 2, bw, 1);
      }
      cx += bw + 1;
      idx += 7;
    }
  }

  // Vẽ cửa sổ vòm lớn nhìn ra bão tuyết & Tháp Chuông Đồi Thông
  function drawGrandWindow(ctx, x, y, w, h, time) {
    // Khung gỗ vòm
    BF.drawBevelBox(ctx, x - 2, y - 2, w + 4, h + 4, "#2b1910", "#4d2f22", "#120a06");
    // Trời đêm 2 sắc độ
    ctx.fillStyle = "#060e1f";
    ctx.fillRect(x, y, w, Math.floor(h * 0.55));
    ctx.fillStyle = "#0d1f3d";
    ctx.fillRect(x, y + Math.floor(h * 0.55), w, Math.ceil(h * 0.45));

    // Mặt trăng sáng
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(x + 6, y + 4, 6, 6);
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(x + 7, y + 5, 4, 4);

    // Bóng Tháp Chuông Đồi Thông ở góc phải cửa sổ (có ô cửa chớp hé mở)
    ctx.fillStyle = "#091324";
    ctx.fillRect(x + w - 13, y + 11, 9, h - 11);
    ctx.fillRect(x + w - 15, y + 8, 13, 3);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(x + w - 10, y + 15, 3, 3); // Mặt đồng hồ xa xa

    // Tuyết rơi ngoài kính
    ctx.fillStyle = "#e2e8f0";
    for (let i = 0; i < 16; i++) {
      const sx = x + ((i * 9 + Math.floor(time * 2.8)) % (w - 2)) + 1;
      const sy = y + ((i * 7 + Math.floor(time * 8.5)) % (h - 2)) + 1;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Khung chia ô kính kiểu Gothic
    ctx.fillStyle = "#24140d";
    ctx.fillRect(x + Math.floor(w / 2) - 1, y, 2, h);
    ctx.fillRect(x, y + 13, w, 2);
    ctx.fillRect(x, y + 27, w, 2);

    // Bệ cửa sổ đọng tuyết mờ
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(x, y + h - 2, w, 2);
  }

  // Vẽ Quả địa cầu cổ trên chân đế gỗ (11x16)
  function drawAntiqueGlobe(ctx, x, y, opened) {
    // Chân đế gỗ 3 chân
    ctx.fillStyle = "#2b1910";
    ctx.fillRect(x + 4, y + 11, 3, 5);
    ctx.fillRect(x + 1, y + 15, 9, 2);
    ctx.fillStyle = "#5c3824";
    ctx.fillRect(x + 5, y + 11, 1, 4);

    // Vòng kinh tuyến đồng
    ctx.fillStyle = "#b45309";
    ctx.fillRect(x + 1, y + 1, 9, 10);
    ctx.fillStyle = "#16263a";
    ctx.fillRect(x + 2, y + 2, 7, 8);

    // Quả cầu giấy da cổ
    ctx.fillStyle = "#854d0e";
    ctx.fillRect(x + 2, y + 2, 7, 7);
    ctx.fillStyle = "#ca8a04";
    ctx.fillRect(x + 3, y + 2, 5, 6);
    ctx.fillStyle = "#15803d"; // Lục địa
    ctx.fillRect(x + 3, y + 3, 2, 3);
    ctx.fillRect(x + 6, y + 5, 2, 2);

    // Nếu đã bật chốt mở đôi quả cầu
    if (opened) {
      ctx.fillStyle = "#090d16";
      ctx.fillRect(x + 2, y + 5, 7, 2);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(x + 4, y + 5, 3, 1);
    }
  }

  // Menu thẩm vấn phân nhánh cho Lady Helena Sterling
  function openHelenaInterrogation(eng) {
    const f = eng.state.flags;
    eng.say([
      {
        speaker: "Lady Helena Sterling",
        portrait: "helena",
        voice: "clara",
        color: "#fda4af",
        text: "Anh lại muốn hỏi gì nữa, thám tử? Đêm nay đã đủ mệt mỏi rồi.",
        choices: [
          {
            label: "Hỏi về chứng cứ ngoại phạm lúc nửa đêm",
            onSelect: (e) => {
              f.helena_asked_alibi = true;
              e.addClue(
                "clue_helena_alibi",
                "Lời khai của Lady Helena",
                "Helena khẳng định ở trong Thư Viện đọc sách từ 11h15 đến khi nghe tiếng la hét. Cô ta bảo đã nghe rõ tiếng chuông ngân lúc 12h — nhưng thực tế chuông đã câm bặt!"
              );
              e.say(
                [
                  {
                    speaker: "Lady Helena Sterling",
                    portrait: "helena",
                    voice: "clara",
                    color: "#fda4af",
                    text: "Tôi ngồi ngay dưới ánh đèn xanh này từ 11 giờ 15. Tôi thậm chí còn đếm đủ tiếng chuông nửa đêm trước khi nghe tiếng quản gia gọi."
                  },
                  {
                    speaker: "Detective Arthur Vance",
                    portrait: "arthur",
                    voice: "arthur",
                    text: "(Khoan đã... Cô ta vừa nói mình 'đếm đủ tiếng chuông nửa đêm'? Trong khi Pip và bóng mờ đều xác nhận chuông đã khựng lại ngay tiếng đầu tiên.)"
                  }
                ],
                () => openHelenaInterrogation(e)
              );
            }
          },
          {
            label: "Hỏi về bản di chúc & cuộc cãi vã với Alistair",
            onSelect: (e) => {
              f.helena_asked_will = true;
              e.say(
                [
                  {
                    speaker: "Lady Helena Sterling",
                    portrait: "helena",
                    voice: "clara",
                    color: "#fda4af",
                    text: "Alistair là anh trai tôi, nhưng ông ấy luôn dùng tiền bạc để giam cầm mọi người trong quá khứ. Luật sư Victor mới là kẻ sáng mắt lên mỗi khi nhắc tới di chúc."
                  },
                  {
                    speaker: "Lady Helena Sterling",
                    portrait: "helena",
                    voice: "clara",
                    color: "#fda4af",
                    text: "Nếu anh muốn tìm hiểu xem ai từng xuống Gian Bếp pha đồ uống tối nay, đừng nhìn tôi — tôi không bao giờ đụng vào ca cao nóng."
                  }
                ],
                () => openHelenaInterrogation(e)
              );
            }
          },
          {
            label: "Hỏi về gương mặt bị cào xước trên bức tranh gia đình",
            onSelect: (e) => {
              f.helena_asked_1906 = true;
              e.addClue(
                "clue_1906_fire",
                "Biến cố năm 1906",
                "Lady Helena tái mặt khi nghe nhắc tới bức tranh bị cào xước. Hai mươi năm trước, một vụ hỏa hoạn ở xưởng đồng hồ đã bị gia tộc Sterling bưng bít."
              );
              e.say(
                [
                  {
                    speaker: "Lady Helena Sterling",
                    portrait: "helena",
                    voice: "clara",
                    color: "#fda4af",
                    text: "...Anh tinh mắt đấy. Người bị xóa khỏi bức ảnh đó là thợ chế tác cũ của nhà Sterling. Hai mươi năm trước có một vụ cháy... và Alistair đã trả tiền để mọi hồ sơ biến mất."
                  },
                  {
                    speaker: "Detective Arthur Vance",
                    portrait: "arthur",
                    voice: "arthur",
                    text: "Ra vậy. Mấy vết tro mới dưới gầm bàn đọc sách hẳn không phải từ hai mươi năm trước đâu."
                  }
                ],
                () => openHelenaInterrogation(e)
              );
            }
          },
          {
            label: "Kết thúc trò chuyện",
            onSelect: (e) => {
              e.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Cảm ơn cô, Lady Helena. Tôi sẽ còn quay lại."
                }
              ]);
            }
          }
        ]
      }
    ]);
  }

  BF.scenes.ch2_library = {
    chapter: 2,
    name: "Thư Viện Cổ 2 Tầng",
    mapDesc: "Kho sách cổ hai tầng của gia tộc Sterling, nối liền Gian Bếp và Phòng Làm Việc.",
    outdoor: false,
    surface: "wood",
    darkness: 0.16,
    defaultX: 28,
    walkBounds: { minX: 14, maxX: 146, y: 78 },

    onEnter: function (eng) {
      eng.unlockScene("ch2_library", false);
      eng.unlockScene("ch2_kitchen", false); // Cho phép đi lại tự do sang Gian Bếp
      if (!eng.state.flags.lib_entered) {
        eng.state.flags.lib_entered = true;
        eng.setMusicMood("tense");
        eng.addObjective(
          "ch2_search_library",
          "Khám xét kỹ Thư Viện Cổ và thẩm vấn Lady Helena Sterling."
        );
      }
    },

    draw: function (ctx, state, time) {
      // 1. NỀN TƯỜNG GỖ GỤ TỐI & KỆ SÁCH TẦNG LỬNG (y: 0..29)
      ctx.fillStyle = "#160d0a";
      ctx.fillRect(0, 0, 160, 64);

      // Kệ sách tầng 2 (Trái: x 2..54 | Phải: x 106..158)
      [2, 106].forEach((bx, side) => {
        BF.drawBevelBox(ctx, bx, 3, 52, 23, "#2b1911", "#4a2c1d", "#120a07");
        // 2 hàng sách tầng trên
        ctx.fillStyle = "#140b07";
        ctx.fillRect(bx + 2, 12, 48, 2);
        ctx.fillRect(bx + 2, 22, 48, 2);
        drawBookRow(ctx, bx + 3, 5, 46, 7, side * 13 + 3);
        drawBookRow(ctx, bx + 3, 14, 46, 8, side * 19 + 5);
      });

      // Lan can tầng lửng (Mezzanine railing)
      [0, 104].forEach((rx) => {
        const rw = 56;
        ctx.fillStyle = "#4d2f22";
        ctx.fillRect(rx, 24, rw, 2);
        ctx.fillStyle = "#2b1911";
        ctx.fillRect(rx, 29, rw, 2);
        for (let px = rx + 2; px < rx + rw; px += 4) {
          ctx.fillStyle = "#3b2316";
          ctx.fillRect(px, 26, 2, 3);
        }
      });

      // 2. CỬA SỔ VÒM LỚN Ở GIỮA (x: 60..100, y: 5..43)
      drawGrandWindow(ctx, 60, 5, 40, 38, time);

      // Hai giá nến treo tường hai bên cửa sổ
      BF.sprites.drawCandle(ctx, 54, 24, time, false);
      BF.sprites.drawCandle(ctx, 103, 24, time, false);

      // 3. KỆ SÁCH TẦNG 1 BÊN TRÁI (x: 20..56, y: 32..63)
      BF.drawBevelBox(ctx, 20, 32, 36, 32, "#2b1911", "#4d2f22", "#120a07");
      [41, 50, 59].forEach((sy) => {
        ctx.fillStyle = "#120a07";
        ctx.fillRect(21, sy, 34, 2);
      });
      // Hàng 1: Kệ Thực vật học (Botany — có lọ mẫu nhỏ)
      drawBookRow(ctx, 22, 34, 24, 7, 11);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(48, 36, 4, 5);
      ctx.fillStyle = "#86efac";
      ctx.fillRect(49, 37, 2, 2);
      // Hàng 2: Kệ Lịch sử (Cuốn sách đỏ 1906 nhô ra bất thường)
      drawBookRow(ctx, 22, 43, 32, 7, 23);
      if (!state.flags.lib_book_pulled) {
        // Cuốn sách đỏ nhô hẳn ra ngoài 2px
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(31, 42, 4, 9);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(32, 44, 2, 1);
        ctx.fillRect(32, 48, 2, 1);
      } else {
        // Khe hở tối sâu sau khi kéo sách
        ctx.fillStyle = "#05070c";
        ctx.fillRect(31, 43, 4, 7);
      }
      // Hàng 3: Sách cổ dày
      drawBookRow(ctx, 22, 52, 32, 7, 31);

      // Thang gỗ trượt tựa vào kệ trái (x: 45..52, y: 20..65)
      ctx.fillStyle = "#5c3824";
      ctx.fillRect(46, 22, 1, 43);
      ctx.fillRect(51, 22, 1, 43);
      for (let ry = 26; ry < 64; ry += 5) {
        ctx.fillStyle = "#78482f";
        ctx.fillRect(47, ry, 4, 1);
      }
      // Vết bùn tuyết mờ trên bậc thang dưới
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(48, 56, 2, 1);

      // 4. BÀN ĐỌC SÁCH TRUNG TÂM DƯỚI CỬA SỔ (x: 62..98, y: 52..66)
      // Chân kính thiên văn đồng đặt sát trái bàn (x: 56..62)
      ctx.fillStyle = "#92400e";
      ctx.fillRect(57, 46, 7, 2);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(56, 45, 2, 3);
      ctx.fillStyle = "#3b2316";
      ctx.fillRect(59, 48, 1, 16);
      ctx.fillRect(57, 56, 5, 1);

      // Mặt bàn gỗ sồi & chân bàn
      BF.drawBevelBox(ctx, 62, 53, 36, 4, "#4a2c1d", "#734630", "#1f120b");
      ctx.fillStyle = "#2b1911";
      ctx.fillRect(65, 57, 3, 9);
      ctx.fillRect(92, 57, 3, 9);

      // Đèn bàn chụp thủy tinh xanh lá (Banker's Lamp)
      ctx.fillStyle = "#b45309";
      ctx.fillRect(66, 50, 5, 3);
      ctx.fillRect(68, 47, 1, 3);
      ctx.fillStyle = "#15803d";
      ctx.fillRect(65, 45, 7, 3);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(66, 46, 5, 1);

      // Mảnh giấy cháy dở trên bàn
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(76, 51, 8, 2);
      ctx.fillStyle = "#f5ebd6";
      ctx.fillRect(77, 51, 5, 2);

      // Đồng hồ bàn đồng thau đứng im lúc 11:40
      BF.drawBevelBox(ctx, 88, 47, 7, 6, "#78350f", "#d97706", "#3b170b");
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(90, 48, 3, 3);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(91, 49, 1, 2);

      // 5. KHU VỰC BÊN PHẢI: QUẢ ĐỊA CẦU CỔ & BỨC TRANH GIA ĐÌNH (x: 105..138)
      // Tường ốp gỗ sọc phía sau
      BF.drawStripedWall(ctx, 104, 31, 36, 33, "#1f1410", "#291a15", 4);
      // Bức tranh gia đình Sterling treo tường (1 gương mặt bị cào xước)
      BF.drawBevelBox(ctx, 118, 34, 18, 15, "#1e293b", "#d97706", "#78350f");
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(120, 36, 14, 11);
      // 3 bóng người còn nguyên + 1 mảng bị cào xước đỏ đen
      ctx.fillStyle = "#eab88d";
      ctx.fillRect(122, 39, 2, 3);
      ctx.fillRect(126, 38, 2, 3);
      ctx.fillRect(130, 39, 2, 3);
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(129, 38, 4, 5); // Vết cào xước

      // Quả địa cầu cổ
      drawAntiqueGlobe(ctx, 106, 48, Boolean(state.flags.lib_globe_opened));

      // 6. HAI CÁNH CỬA: TRÁI (GIAN BẾP) & PHẢI (PHÒNG LÀM VIỆC STERLING)
      // Cửa trái -> Gian Bếp Đêm Đông
      BF.drawBevelBox(ctx, 3, 34, 14, 30, "#3b2316", "#5c3824", "#170d09");
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(14, 49, 2, 2);

      // Cửa phải -> Phòng Làm Việc (Cửa gỗ sồi đen có chốt gia huy)
      BF.drawBevelBox(ctx, 142, 32, 16, 32, "#24140e", "#45271b", "#0f0805");
      ctx.fillStyle = state.flags.study_unlocked ? "#4ade80" : "#b45309";
      ctx.fillRect(145, 46, 3, 4); // Ổ khóa gia huy
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(148, 41, 4, 3); // Tấm bảng đồng

      // 7. SÀN GỖ ĐÁNH BÓNG & THẢM XANH RÊU VIỀN VÀNG
      BF.drawWoodFloor(ctx, 64, 26, "#2b1b14", "#21140f", "#120a07");
      ctx.fillStyle = "#0f2e1d";
      ctx.fillRect(24, 74, 112, 9);
      ctx.fillStyle = "#14532d";
      ctx.fillRect(26, 75, 108, 7);
      ctx.fillStyle = "#d97706";
      ctx.fillRect(26, 75, 108, 1);
      ctx.fillRect(26, 81, 108, 1);

      // 8. CUỐN SỔ SÁCH MẬT RƠI TRÊN SÀN (Sau khi kích hoạt biến cố sách 1906)
      if (state.flags.lib_book_pulled && !state.flags.lib_got_ledger) {
        BF.drawBevelBox(ctx, 34, 68, 9, 6, "#78350f", "#b45309", "#3b170b");
        ctx.fillStyle = "#fde047";
        ctx.fillRect(36, 70, 5, 1);
        if (Math.sin(time * 7) > 0.3) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(38, 69, 1, 1);
        }
      }

      // 9. LADY HELENA STERLING ĐỨNG GẦN BỨC TRANH
      BF.sprites.drawNPC(ctx, "helena", 128, 77, { facing: -1, time });
    },

    // LUỒNG ÁNH TRĂNG XIÊN TỪ CỬA SỔ VÒM + NÓN SÁNG ĐÈN BÀN XANH
    getBeams: function () {
      return [
        // Ánh trăng xanh xiên xuống bàn đọc sách
        {
          x1: 60, y1: 6,
          x2: 98, y2: 6,
          x3: 112, y3: 78,
          x4: 54, y4: 78,
          colorTop: "rgba(147, 197, 253, 0.20)",
          colorBottom: "rgba(147, 197, 253, 0.0)"
        },
        // Nón ánh sáng xanh lục từ đèn bàn đọc sách
        {
          x1: 66, y1: 47,
          x2: 71, y2: 47,
          x3: 82, y3: 64,
          x4: 58, y4: 64,
          colorTop: "rgba(74, 222, 128, 0.28)",
          colorBottom: "rgba(74, 222, 128, 0.0)"
        }
      ];
    },

    // NGUỒN SÁNG ĐA SẮC
    getLights: function (state) {
      const list = [
        // Đèn bàn chụp xanh lá
        { x: 68, y: 47, r: 22, color: "rgba(52, 211, 153, 0.36)", flicker: false },
        // Hai giá nến tầng lửng
        { x: 55, y: 22, r: 16, color: "rgba(255, 195, 95, 0.36)", flicker: true },
        { x: 104, y: 22, r: 16, color: "rgba(255, 195, 95, 0.36)", flicker: true },
        // Ánh trăng cửa sổ vòm
        { x: 78, y: 16, r: 26, color: "rgba(147, 197, 253, 0.22)", flicker: false }
      ];
      if (state.flags.lib_book_pulled && !state.flags.lib_got_ledger) {
        list.push({ x: 38, y: 71, r: 10, color: "rgba(253, 224, 71, 0.32)", flicker: true });
      }
      return list;
    },

    // BỤI THƯ VIỆN LƠ LỬNG TRONG TIA TRĂNG
    getEmitters: function () {
      return [
        { x: 78, y: 32, spread: 24, rate: 0.42, type: "dust" }
      ];
    },

    // 13 ĐIỂM TƯƠNG TÁC TÁCH LỚP SÂU (KHÔNG GỢI Ý CẦM TAY CHỈ VIỆC)
    getHotspots: function (state) {
      return [
        {
          id: "lib_exit_kitchen",
          name: "Cửa xuống Gian Bếp Đêm Đông",
          x: 3, y: 34, w: 14, h: 30, z: 3,
          onInteract: (eng) => eng.enterScene("ch2_kitchen", 136)
        },
        {
          id: "lib_botany_shelf",
          name: "Kệ sách Thực vật học",
          x: 21, y: 33, w: 33, h: 9, z: 4,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một hàng dài sách về thảo mộc vùng lạnh. Cuốn 'Độc tố họ Mao lương' được kẹp sẵn mảnh giấy đánh dấu ngay chương viết về cây Ô Đầu — các vết mực ghi chú bên lề vẫn còn mới."
              }
            ]);
          }
        },
        {
          id: "lib_red_book",
          name: state.flags.lib_book_pulled ? "Khe trống trên kệ lịch sử" : "Cuốn 'Biên niên sử 1906' (nhô ra)",
          x: 30, y: 41, w: 7, h: 10, z: 6,
          onInteract: (eng) => {
            if (!eng.state.flags.lib_book_pulled) {
              eng.state.flags.lib_book_pulled = true;
              // BIẾN CỐ BẤT NGỜ: Bóng đen lướt qua lan can tầng lửng + đèn chớp + sách rơi mạnh!
              eng.triggerFlicker(1.5);
              eng.triggerShake(0.45, 3);
              eng.triggerShadowPass(10, 56, 6, 68);
              if (BF.audio) BF.audio.playSFX("slam");

              eng.addClue(
                "clue_mezzanine_shadow",
                "Bóng người trên tầng lửng",
                "Vừa chạm vào cuốn 'Biên niên sử 1906', đèn thư viện chập chờn và một bóng đen vụt qua lan can tầng trên, làm rơi xuống một cuốn sổ bìa da có khóa đồng."
              );

              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Ái chà! Có ai đó vừa đứng ngay trên lan can tầng lửng nhìn xuống — hắn vừa chạy biến rồi!"
                },
                {
                  speaker: "Lady Helena Sterling",
                  portrait: "helena",
                  voice: "clara",
                  color: "#fda4af",
                  text: "Tiếng gì vừa rơi ầm xuống sàn thế?! Anh làm đổ sách của anh trai tôi à?"
                },
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Không phải sách thường đâu. Thứ vừa rơi xuống từ hốc sau kệ có vẻ thú vị hơn nhiều."
                }
              ]);
            } else {
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Khe hở phía sau dãy sách đóng đầy bụi, nhưng vết xước kim loại trên mặt gỗ cho thấy ai đó đã giấu đồ ở đây từ lâu."
                }
              ]);
            }
          }
        },
        {
          id: "lib_dropped_ledger",
          name: "Cuốn sổ bìa da có khóa đồng",
          x: 32, y: 66, w: 13, h: 9, z: 7,
          hidden: !state.flags.lib_book_pulled || Boolean(state.flags.lib_got_ledger),
          onInteract: (eng) => {
            eng.state.flags.lib_got_ledger = true;
            eng.addItem("ledger_book");
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Sổ ghi chép bìa da dày cộp. Gáy sổ bị kẹp chặt bởi một ổ khóa đồng nhỏ chạm khắc hình cành thông — không thể cạy bằng tay không."
              }
            ]);
          }
        },
        {
          id: "lib_ladder",
          name: "Thang gỗ trượt",
          x: 45, y: 22, w: 8, h: 43, z: 5,
          onInteract: (eng) => {
            eng.addClue(
              "clue_ladder_mud",
              "Vết tuyết tan trên bậc thang",
              "Bậc thang gỗ trong Thư Viện còn đọng vết bùn tuyết chưa kịp khô — chứng tỏ kẻ vừa trèo lên tầng lửng đã đi từ ngoài trời vào."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một vết bùn tuyết ẩm dính ngay bậc thứ ba. Kỳ lạ thật — từ lúc bão tuyết nổi lên, ai lại đi giày dính tuyết vào tận Thư Viện rồi trèo lên tầng lửng?"
              }
            ]);
          }
        },
        {
          id: "lib_telescope",
          name: "Ống nhòm đồng cạnh cửa sổ",
          x: 55, y: 44, w: 9, h: 18, z: 5,
          onInteract: (eng) => {
            eng.addClue(
              "clue_belfry_shutter",
              "Cửa chớp Tháp Chuông hé mở",
              "Nhìn qua ống nhòm đồng hướng thẳng sang Tháp Chuông, ô cửa chớp trên đỉnh đang mở toang giữa bão tuyết và có một sợi dây thừng vắt ngang."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Ống nhòm được chỉnh góc chĩa thẳng lên đỉnh Tháp Chuông Đồi Thông. Ô cửa chớp gỗ trên đó đang mở toang mặc kệ gió tuyết — có bóng dây thừng vắt qua thanh xà."
              }
            ]);
          }
        },
        {
          id: "lib_window",
          name: "Cửa sổ vòm nhìn ra Tháp Chuông",
          x: 60, y: 5, w: 40, h: 38, z: 1,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Gió rít qua khe kính. Từ góc này nhìn sang Tháp Chuông rất rõ — ánh trăng chiếu thẳng xuống bàn đọc sách như một sân khấu."
              }
            ]);
          }
        },
        {
          id: "lib_lamp",
          name: "Đèn bàn chụp xanh",
          x: 64, y: 44, w: 9, h: 10, z: 6,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Chụp đèn thủy tinh xanh còn ấm nóng. Người ngồi đọc ở đây hẳn vừa rời đi không lâu."
              }
            ]);
          }
        },
        {
          id: "lib_burned_paper",
          name: "Mảnh giấy cháy dở trên bàn",
          x: 75, y: 49, w: 10, h: 6, z: 6,
          onInteract: (eng) => {
            eng.addClue(
              "clue_scorched_note",
              "Mảnh giấy cháy dở",
              "Chỉ còn sót lại dòng chữ: '...đã tắt lò hơi lúc 11:30, mùi nhựa thông vẫn...' — nét chữ run rẩy, bị đốt vội bằng nến."
            );
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Một góc giấy bị đốt vội còn sót lại vài chữ: '...lò hơi lúc 11:30... mùi nhựa thông...'. Phía sau tờ giấy loang lổ một vết mực chìm rất nhạt."
              }
            ]);
          }
        },
        {
          id: "lib_table_clock",
          name: "Đồng hồ đồng thau trên bàn",
          x: 87, y: 46, w: 9, h: 8, z: 6,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Chiếc đồng hồ nhỏ này dừng lại đúng 11 giờ 40 phút — mặt kính có vết nứt mờ như vừa bị đập nhẹ."
              }
            ]);
          }
        },
        {
          id: "lib_globe",
          name: "Quả địa cầu cổ",
          x: 105, y: 47, w: 12, h: 18, z: 4,
          onInteract: (eng) => {
            if (!eng.state.flags.lib_globe_opened) {
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Quả địa cầu bằng gỗ khảm giấy da. Dọc đường xích đạo có một khe nối rất mảnh, nhưng chốt bấm nhỏ đến mức mắt thường khó nhận ra vị trí."
                }
              ]);
            } else {
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Bên trong quả địa cầu rỗng giờ trống trơn, chỉ còn dòng số khắc chìm ở đáy: 'IV - IX - II'."
                }
              ]);
            }
          },
          onUseItem: (itemId, eng) => {
            if (itemId === "magnifying_glass" && !eng.state.flags.lib_globe_opened) {
              eng.state.flags.lib_globe_opened = true;
              if (BF.audio) BF.audio.playSFX("unlock");
              eng.addClue(
                "clue_globe_code",
                "Mật mã trong Quả địa cầu",
                "Soi khe xích đạo quả địa cầu thấy chốt ẩn ngay tọa độ Bellfrost. Bên trong khắc dãy số La Mã: IV - IX - II."
              );
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "A! Qua thấu kính mới thấy chiếc đinh ghim cực nhỏ ngay vị trí Bellfrost. Ấn nhẹ vào là nửa trên quả cầu bật tách ra... Bên trong khắc dòng số La Mã: 'IV - IX - II'."
                }
              ]);
              return true;
            }
            return false;
          }
        },
        {
          id: "lib_portrait",
          name: "Bức tranh gia đình Sterling",
          x: 118, y: 34, w: 18, h: 15, z: 3,
          onInteract: (eng) => {
            eng.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: "Chân dung bốn người trước Biệt thự Đồi Thông. Ba gương mặt vẫn rõ nét, riêng người đứng bìa phải đã bị ai đó dùng dao rạch nát bằng sơn đỏ sẫm."
              }
            ]);
          }
        },
        {
          id: "lib_helena",
          name: "Lady Helena Sterling",
          x: 121, y: 49, w: 14, h: 29, z: 6,
          onInteract: (eng) => {
            eng.addProfile(
              "helena",
              "Lady Helena Sterling",
              "Em gái Lord Sterling — Nghi phạm",
              "Sắc sảo, lạnh lùng. Khẳng định ở trong Thư Viện suốt đêm và nghe đủ 12 tiếng chuông — một chi tiết đầy mâu thuẫn."
            );
            openHelenaInterrogation(eng);
          },
          onUseItem: (itemId, eng) => {
            if (itemId === "wax_seal") {
              eng.say([
                {
                  speaker: "Lady Helena Sterling",
                  portrait: "helena",
                  voice: "clara",
                  color: "#fda4af",
                  text: "Cái con dấu bị nứt góc đó... Anh tìm thấy nó ở đâu?! Alistair không bao giờ rời nó nửa bước!"
                }
              ]);
              return true;
            }
            if (itemId === "will_letter") {
              eng.say([
                {
                  speaker: "Lady Helena Sterling",
                  portrait: "helena",
                  voice: "clara",
                  color: "#fda4af",
                  text: "Ông ấy thật sự định công khai chuyện năm 1906 sao? Nếu Luật sư Victor biết tờ di chúc này tồn tại, hắn sẽ phát điên mất."
                }
              ]);
              return true;
            }
            return false;
          }
        },
        {
          id: "lib_study_door",
          name: "Cửa Phòng Làm Việc Sterling",
          x: 142, y: 32, w: 16, h: 32, z: 4,
          onInteract: (eng) => {
            if (eng.state.flags.study_unlocked) {
              eng.enterScene("ch2_study", 22);
            } else {
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Cửa gỗ sồi dày khóa chặt. Ngay bên cạnh tay nắm có một hốc tròn lõm sâu in hình gia huy Sterling — thiếu mất vật khớp để xoay chốt."
                }
              ]);
            }
          },
          onUseItem: (itemId, eng) => {
            if (itemId === "wax_seal" && !eng.state.flags.study_unlocked) {
              eng.state.flags.study_unlocked = true;
              if (BF.audio) BF.audio.playSFX("unlock");
              eng.unlockScene("ch2_study", true);
              eng.completeObjective("ch2_search_library");
              eng.say([
                {
                  speaker: "Detective Arthur Vance",
                  portrait: "arthur",
                  voice: "arthur",
                  text: "Vừa khít! Con dấu gia huy Sterling không chỉ để đóng sáp — nó chính là chìa xoay chốt cơ khí của Phòng Làm Việc."
                }
              ]);
              return true;
            }
            return false;
          }
        }
      ];
    }
  };
})();