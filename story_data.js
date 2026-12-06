/* ==========================================================================
   BELLFROST CHRONICLES — STORY DATA & RECIPES (story_data.js)
   Vụ án #01: Đêm Trắng Đồi Thông (The Pinehill Nocturne)
   Quản lý: 4 Chương (14 Bối cảnh), 12 Vật phẩm, Công thức ghép đồ & Hồ sơ gốc
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.chapters = BF.chapters || {};
  BF.items = BF.items || {};
  BF.recipes = BF.recipes || [];

  /* ========================================================================
     1. DANH SÁCH 12 VẬT PHẨM (Khớp 100% với BF.itemIcons trong sprites.js)
     ======================================================================== */
  Object.assign(BF.items, {
    angel_shard: {
      name: "Mảnh thiên thần sứ vỡ",
      desc: "Mảnh tượng sứ nắm chặt trong tay Lord Sterling. Phần đế rỗng có tiếng lạch cạch nhỏ bên trong."
    },
    brass_key: {
      name: "Chìa khóa đồng cổ",
      desc: "Chìa khóa chạm khắc hình cành thông, mở được các ổ khóa cổ của gia tộc Sterling."
    },
    cocoa_mug: {
      name: "Tách ca cao nóng",
      desc: "Tách ca cao còn bốc khói nghi ngút — có mùi hạnh nhân đắng thoang thoảng rất lạ."
    },
    will_letter: {
      name: "Bản di chúc niêm phong",
      desc: "Di chúc viết tay của Alistair Sterling: để lại gia sản cho 'kẻ dám thú nhận tội lỗi trước bình minh'."
    },
    magnifying_glass: {
      name: "Kính lúp đồng",
      desc: "Kính lúp viền đồng của Dr. Evelyn, dùng để soi dấu vết siêu nhỏ và các khe hở bị giấu."
    },
    poison_vial: {
      name: "Lọ độc dược xanh lục",
      desc: "Lọ thủy tinh chứa dung dịch xanh phát sáng nhẹ, chiết xuất từ cây ô đầu trồng trong Nhà Kính."
    },
    ledger_book: {
      name: "Sổ sách mật Sterling",
      desc: "Cuốn sổ bìa da có ổ khóa đồng nhỏ ở gáy, ghi chép các khoản giao dịch mờ ám suốt 20 năm."
    },
    skeleton_key: {
      name: "Chìa khóa vạn năng",
      desc: "Chìa khóa sắt cũ của quản gia Sebastian, mở được cửa Gác Mái và lối lên Tháp Chuông."
    },
    clock_gear: {
      name: "Bánh răng tháp chuông",
      desc: "Bánh răng đồng nặng trịch bị cố tình tháo ra khỏi bộ máy để chuông ngừng ngân lúc nửa đêm."
    },
    wax_seal: {
      name: "Con dấu sáp đỏ",
      desc: "Con dấu gia huy Sterling bị nứt một góc — dấu ấn trùng khớp với vết sáp trên bản di chúc."
    },
    bell_clapper: {
      name: "Quả lắc chuông đồng",
      desc: "Quả lắc nặng bị buộc chặt bằng dây thừng tẩm nhựa thông để bóp nghẹt tiếng chuông nửa đêm."
    },
    secret_photo: {
      name: "Bức ảnh 20 năm trước",
      desc: "Ảnh chụp 4 người đứng trước Biệt thự Đồi Thông đêm Giáng sinh 1906 — một gương mặt bị cào xước."
    }
  });

  /* ========================================================================
     2. CÔNG THỨC GHÉP ĐỒ ĐA TẦNG (MULTI-STEP CRAFTING)
     ======================================================================== */
  BF.recipes.push(
    // Công thức 1: Soi Mảnh thiên thần sứ vỡ bằng Kính lúp đồng -> Lấy ra Con dấu sáp đỏ giấu bên trong
    {
      a: "angel_shard",
      b: "magnifying_glass",
      result: "wax_seal",
      consumeA: true,
      consumeB: false,
      dialogue: [
        {
          speaker: "Detective Arthur Vance",
          portrait: "arthur",
          voice: "arthur",
          text: "Biết ngay mà! Soi qua kính lúp mới thấy phần đế tượng sứ có khe gài bí mật. Bên trong là Con dấu sáp đỏ bị nứt một góc của gia tộc Sterling."
        }
      ],
      onCraft: (eng) => {
        eng.addClue(
          "clue_hidden_seal",
          "Con dấu trong tượng sứ",
          "Lord Sterling đã giấu con dấu gia huy vào trong mảnh tượng sứ ngay trước khi chết — chứng tỏ kẻ giết ông ta rất muốn chiếm lấy nó."
        );
      }
    },

    // Công thức 2: Dùng Chìa khóa đồng cổ mở Sổ sách mật -> Lấy ra Bản di chúc niêm phong
    {
      a: "ledger_book",
      b: "brass_key",
      result: "will_letter",
      consumeA: true,
      consumeB: true,
      dialogue: [
        {
          speaker: "Detective Arthur Vance",
          portrait: "arthur",
          voice: "arthur",
          text: "Cạch! Ổ khóa ở gáy cuốn sổ mật đã bật mở. Giấu kẹp giữa trang bìa kép là Bản di chúc thật của Alistair Sterling — vẫn còn nguyên dấu sáp đỏ!"
        }
      ],
      onCraft: (eng) => {
        eng.addClue(
          "clue_real_will",
          "Bản di chúc thật",
          "Di chúc thật hoàn toàn khác với tờ giấy Luật sư Victor công bố. Sterling tuyên bố sẽ công khai tội ác năm 1906 trước bình minh."
        );
      }
    }
  );

  /* ========================================================================
     3. ĐĂNG KÝ CẤU TRÚC 4 CHƯƠNG — 14 BỐI CẢNH
     ======================================================================== */

  // CHƯƠNG 1: TUYẾT ĐỎ ĐỒI THÔNG
  BF.chapters[1] = {
    title: "Tuyết Đỏ Đồi Thông",
    intro:
      "23 giờ 45 phút đêm Giáng sinh. Bão tuyết cô lập hoàn toàn Biệt thự Đồi Thông. Khi chiếc chuông đồng trên tháp bất ngờ câm bặt vào nửa đêm, Lord Alistair Sterling được phát hiện tử vong trong Nhà Kính khóa trái.",
    startScene: "ch1_gate",
    startX: 28,
    scenes: ["ch1_gate", "ch1_foyer", "ch1_conservatory"],
    onStart: (eng) => {
      eng.state.musicMood = "cozy";
      eng.addObjective("ch1_enter_manor", "Cùng Pip vượt qua Cổng Sắt Đồi Thông để vào Đại Sảnh Biệt thự.");
      eng.addProfile(
        "arthur",
        "Detective Arthur Vance",
        "Thám tử tư — Bellfrost City",
        "Thám tử độc lập, điềm tĩnh, luôn mang theo chiếc đèn lồng đồng và một thái độ tỉnh bơ trước mọi hiện tượng kỳ bí."
      );
      eng.addProfile(
        "pip",
        "Pip",
        "Cậu bé giao báo — Cộng sự Chương 1",
        "Người đưa thư khẩn của biệt thự Đồi Thông, bị kẹt lại cùng Arthur vì bão tuyết."
      );
    },
    openingDialogue: [
      {
        speaker: "Detective Arthur Vance",
        portrait: "arthur",
        voice: "arthur",
        text: "Bão tuyết kiểu này mà vẫn có người gửi thư mời lúc nửa đêm... Đồi Thông chưa bao giờ mang lại điềm lành."
      },
      {
        speaker: "Pip",
        portrait: "pip",
        voice: "pip",
        color: "#7dd3fc",
        text: "Chú Arthur! Cánh cổng sắt mở hé kìa, nhưng quản gia Sebastian bảo tuyệt đối không ai được rời khỏi biệt thự đêm nay!"
      }
    ]
  };

  // CHƯƠNG 2: BÓNG MA TRONG SỔ SÁCH
  BF.chapters[2] = {
    title: "Bóng Ma Trong Sổ Sách",
    intro:
      "Hiện trường phòng kín trong Nhà Kính cho thấy nạn nhân không chết vì cảm lạnh. Cùng bác sĩ pháp y Dr. Evelyn Cross, Arthur bắt đầu lục soát Thư Viện, Gian Bếp và Hầm Rượu để lần theo dấu vết độc dược và sổ sách mờ ám.",
    startScene: "ch2_library",
    startX: 30,
    scenes: ["ch2_library", "ch2_kitchen", "ch2_cellar", "ch2_study"],
    onStart: (eng) => {
      eng.state.musicMood = "tense";
      eng.unlockScene("ch2_library", false);
      eng.addObjective("ch2_find_poison", "Cùng Dr. Evelyn truy tìm nguồn gốc độc dược và cuốn Sổ sách mật.");
      eng.addProfile(
        "evelyn",
        "Dr. Evelyn Cross",
        "Bác sĩ pháp y — Cộng sự Chương 2",
        "Khách mời bất đắc dĩ của biệt thự, sắc sảo, chỉ tin vào bằng chứng khoa học."
      );
    }
  };

  // CHƯƠNG 3: LỜI NÓI DỐI DƯỚI THÁP CHUÔNG
  BF.chapters[3] = {
    title: "Lời Nói Dối Dưới Tháp Chuông",
    intro:
      "Mọi nhân chứng đều lấy tiếng chuông nửa đêm làm chứng cứ ngoại phạm — nhưng chiếc chuông đã bị cố tình phá hỏng. Thợ đồng hồ già Old Barnaby giúp Arthur leo lên Tháp Chuông để giải mã cơ cấu cơ khí.",
    startScene: "ch3_courtyard",
    startX: 28,
    scenes: ["ch3_courtyard", "ch3_attic", "ch3_clockroom", "ch3_belfry"],
    onStart: (eng) => {
      eng.state.musicMood = "tense";
      eng.unlockScene("ch3_courtyard", false);
      eng.addObjective("ch3_fix_clock", "Kiểm tra Sân Sau, Gác Mái và Phòng Máy Tháp Chuông để tìm cách làm chuông ngân trở lại.");
      eng.addProfile(
        "barnaby",
        "Old Barnaby",
        "Thợ sửa đồng hồ — Cộng sự Chương 3",
        "Người duy nhất hiểu rõ từng bánh răng của Tháp Chuông Đồi Thông từ 20 năm trước."
      );
    }
  };

  // CHƯƠNG 4: PHIÊN TÒA TRƯỚC BÌNH MINH
  BF.chapters[4] = {
    title: "Phiên Tòa Trước Bình Minh",
    intro:
      "Bình minh sắp ló dạng trên đỉnh Đồi Thông. Hành lang bí mật đã mở, bức ảnh 20 năm trước đã lộ diện. Đã đến lúc tập hợp toàn bộ khách mời tại Phòng Khách để phản biện từng lời nói dối và chỉ mặt hung thủ.",
    startScene: "ch4_passage",
    startX: 26,
    scenes: ["ch4_passage", "ch4_dining", "ch4_parlor"],
    onStart: (eng) => {
      eng.state.musicMood = "confrontation";
      eng.unlockScene("ch4_passage", false);
      eng.addObjective("ch4_solve_case", "Thu thập bằng chứng cuối cùng và vạch trần hung thủ tại Phòng Khách.");
    }
  };
})();