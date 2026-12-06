/* ==========================================================================
   BELLFROST CHRONICLES — CORE ENGINE v2.0 (HƯỚNG A: 160x90 CHUNKY PIXEL)
   Nâng cấp đồ họa & không khí sát chuẩn The Darkside Detective:
   - Lưới Pixel gốc 160x90 (scale 6x lên 960x540) cho đồ vật & nhân vật đầy đặn
   - Ánh sáng có hướng (Light Beams xiên) + Quầng sáng đa sắc không làm bệt màu
   - Hệ thống hạt vi chuyển động (khói/hơi nước, tàn lửa, bụi trăng, hạt ma mị)
   - Đầy đủ: Di chuyển, Tách lớp Hotspot, Hội thoại/Đối chất, Ghép đồ, Save/Load
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});
  BF.chapters = BF.chapters || {};
  BF.scenes = BF.scenes || {};
  BF.sprites = BF.sprites || {};
  BF.portraits = BF.portraits || {};
  BF.itemIcons = BF.itemIcons || {};
  BF.items = BF.items || {};
  BF.recipes = BF.recipes || [];

  // Lưới Chunky Pixel chuẩn 160x90 (16:9) -> phóng 6x lên 960x540
  const PW = 160;
  const PH = 90;
  const LW = 960;
  const LH = 540;
  const SCALE = LW / PW; // 6
  const SAVE_KEY = "bellfrost_pinehill_save_v2";
  const SETTINGS_KEY = "bellfrost_pinehill_settings_v2";

  /* ------------------------------------------------------------------------
     BỘ TIỆN ÍCH VẼ PIXEL ART (Dùng chung cho sprites.js & 14 file scenes/)
     ------------------------------------------------------------------------ */
  BF.drawMatrix = function (ctx, matrix, palette, x, y, flipX = false, scale = 1) {
    if (!matrix || !palette) return;
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rx = Math.round(x);
    const ry = Math.round(y);

    for (let r = 0; r < rows; r++) {
      const row = matrix[r];
      for (let c = 0; c < cols; c++) {
        const ch = row[c];
        if (ch === "." || ch === " ") continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        const dx = flipX ? rx + (cols - 1 - c) * scale : rx + c * scale;
        ctx.fillRect(dx, ry + r * scale, scale, scale);
      }
    }
  };

  // Vẽ khối đồ vật có viền sáng/tối 3 sắc độ (không bao giờ phẳng bệt)
  BF.drawBevelBox = function (ctx, x, y, w, h, base, highlight, shadow) {
    ctx.fillStyle = shadow;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = base;
    ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2));
    ctx.fillStyle = highlight;
    ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), 1);
    ctx.fillRect(x + 1, y + 1, 1, Math.max(1, h - 2));
  };

  // Vẽ giấy dán tường sọc cổ điển
  BF.drawStripedWall = function (ctx, x, y, w, h, c1, c2, stripeW = 3) {
    ctx.fillStyle = c1;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = c2;
    for (let sx = x; sx < x + w; sx += stripeW * 2) {
      ctx.fillRect(sx, y, stripeW, h);
    }
  };

  // Vẽ sàn ván gỗ có đường nối so le
  BF.drawWoodFloor = function (ctx, y, h, c1 = "#2d1d17", c2 = "#241612", seam = "#140c09") {
    ctx.fillStyle = c2;
    ctx.fillRect(0, y, PW, h);
    for (let py = y; py < y + h; py += 4) {
      ctx.fillStyle = ((py - y) / 4) % 2 === 0 ? c1 : c2;
      ctx.fillRect(0, py, PW, 3);
      ctx.fillStyle = seam;
      ctx.fillRect(0, py + 3, PW, 1);
      const offset = ((py - y) / 4) % 2 === 0 ? 12 : 26;
      for (let px = offset; px < PW; px += 28) {
        ctx.fillRect(px, py, 1, 3);
      }
    }
  };

  /* ------------------------------------------------------------------------
     BỘ MÁY GAME CHÍNH (BELLFROST ENGINE v2.0)
     ------------------------------------------------------------------------ */
  class BellfrostEngine {
    constructor() {
      this.stage = document.getElementById("game-stage");

      // Ép kích thước Pixel Canvas về 160x90 (Hướng A)
      this.pCanvas = document.getElementById("pixel-canvas");
      this.pCanvas.width = PW;
      this.pCanvas.height = PH;
      this.pCtx = this.pCanvas.getContext("2d");
      this.pCtx.imageSmoothingEnabled = false;

      this.lCanvas = document.getElementById("light-canvas");
      this.lCanvas.width = LW;
      this.lCanvas.height = LH;
      this.lCtx = this.lCanvas.getContext("2d");

      // DOM UI
      this.el = {
        crt: document.getElementById("crt-overlay"),
        fade: document.getElementById("fade-overlay"),
        hoverLabel: document.getElementById("hover-label"),
        heldWrap: document.getElementById("held-item-indicator"),
        heldCanvas: document.getElementById("held-item-canvas"),
        heldName: document.getElementById("held-item-name"),
        toastWrap: document.getElementById("toast-container"),

        // Dialogue
        dlgBox: document.getElementById("dialogue-box"),
        dlgPortrait: document.getElementById("portrait-canvas"),
        dlgSpeaker: document.getElementById("dialogue-speaker"),
        dlgPrompt: document.getElementById("dialogue-prompt"),
        dlgText: document.getElementById("dialogue-text"),
        dlgChoices: document.getElementById("dialogue-choices"),

        // HUD
        hud: document.getElementById("hud-bar"),
        btnNotebook: document.getElementById("btn-notebook"),
        nbBadge: document.getElementById("notebook-badge"),
        btnMap: document.getElementById("btn-map"),
        chTag: document.getElementById("chapter-tag"),
        sceneTitle: document.getElementById("scene-title"),
        invSlots: document.getElementById("inventory-slots"),
        btnSettings: document.getElementById("btn-settings"),

        // Title & Banner
        titleScreen: document.getElementById("title-screen"),
        btnContinue: document.getElementById("btn-continue"),
        btnNewGame: document.getElementById("btn-new-game"),
        btnCaseBoard: document.getElementById("btn-case-board"),
        btnTitleSettings: document.getElementById("btn-title-settings"),

        banner: document.getElementById("chapter-banner"),
        bannerEyebrow: document.getElementById("banner-eyebrow"),
        bannerTitle: document.getElementById("banner-title"),
        bannerDesc: document.getElementById("banner-desc"),
        btnBannerContinue: document.getElementById("btn-banner-continue"),

        // Modals
        modalCase: document.getElementById("modal-case-board"),
        modalNotebook: document.getElementById("modal-notebook"),
        modalMap: document.getElementById("modal-map"),
        modalSettings: document.getElementById("modal-settings"),

        nbObjList: document.getElementById("nb-objectives-list"),
        nbClueList: document.getElementById("nb-clues-list"),
        nbProfGrid: document.getElementById("nb-profiles-grid"),
        mapChLabel: document.getElementById("map-chapter-label"),
        mapLocs: document.getElementById("map-locations"),

        // Settings Inputs
        setBgm: document.getElementById("set-bgm"),
        valBgm: document.getElementById("val-bgm"),
        setSfx: document.getElementById("set-sfx"),
        valSfx: document.getElementById("val-sfx"),
        setTextSpeed: document.getElementById("set-text-speed"),
        setLighting: document.getElementById("set-lighting"),
        setSnow: document.getElementById("set-snow"),
        setCrt: document.getElementById("set-crt"),
        btnSaveNow: document.getElementById("btn-save-now"),
        btnExport: document.getElementById("btn-export-save"),
        btnImport: document.getElementById("btn-import-save"),
        btnReturnTitle: document.getElementById("btn-return-title"),
        btnReset: document.getElementById("btn-reset-save"),
        importInput: document.getElementById("import-file-input"),

        // 4 nút Chương trong Bảng Vụ Án
        jumpBtns: [
          document.getElementById("btn-jump-ch1"),
          document.getElementById("btn-jump-ch2"),
          document.getElementById("btn-jump-ch3"),
          document.getElementById("btn-jump-ch4")
        ]
      };

      this.settings = this.loadSettings();

      // Trạng thái Runtime
      this.mode = "title"; // 'title' | 'playing' | 'banner'
      this.time = 0;
      this.lastFrame = performance.now();
      this.hoveredHotspot = null;
      this.heldItem = null;
      this.bannerCallback = null;

      // Hiệu ứng động (Dynamic Events)
      this.fx = {
        flickerTimer: 0,
        shakeTimer: 0,
        shakeIntensity: 0,
        shadowPass: null
      };

      // Hạt môi trường (khói, tàn lửa, bụi trăng, hạt sáng)
      this.particles = [];
      this.particleSpawnAcc = 0;

      // Tuyết rơi đa tầng
      this.snowflakes = Array.from({ length: 76 }, () => ({
        x: Math.random() * LW,
        y: Math.random() * LH,
        r: Math.random() < 0.3 ? 4 : 2,
        speedY: 18 + Math.random() * 32,
        speedX: -10 - Math.random() * 16,
        alpha: 0.35 + Math.random() * 0.55
      }));

      // Nhân vật Arthur Vance (tỷ lệ lớn hơn trên lưới 160x90)
      this.player = {
        x: 34,
        y: 78,
        targetX: 34,
        facing: 1,
        walking: false,
        walkTimer: 0,
        stepSoundTimer: 0,
        pendingAction: null
      };

      // Hội thoại
      this.dialogue = {
        active: false,
        queue: [],
        current: null,
        shownChars: 0,
        charTimer: 0,
        onComplete: null
      };

      this.state = this.createFreshState();

      this.bindEvents();
      this.applySettingsToUI();
      this.refreshTitleMenu();
      this.renderInventory();

      requestAnimationFrame((t) => this.loop(t));
    }

    /* ----------------------------------------------------------------------
       TRẠNG THÁI & LƯU TRỮ (SAVE / LOAD / EXPORT / IMPORT)
       ---------------------------------------------------------------------- */
    createFreshState() {
      return {
        chapter: 1,
        unlockedChapters: [1],
        sceneId: "ch1_gate",
        unlockedScenes: ["ch1_gate"],
        inventory: [],
        flags: {},
        objectives: [],
        clues: [],
        profiles: [],
        musicMood: "cozy"
      };
    }

    loadSettings() {
      const defaults = {
        bgm: 65,
        sfx: 80,
        textSpeed: "normal",
        lighting: true,
        snow: true,
        crt: false
      };
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
      } catch {
        return defaults;
      }
    }

    saveSettings() {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      } catch { /* ignore */ }
      if (BF.audio) {
        BF.audio.setVolumes(this.settings.bgm / 100, this.settings.sfx / 100);
      }
      this.el.crt.classList.toggle("hidden", !this.settings.crt);
    }

    applySettingsToUI() {
      this.el.setBgm.value = this.settings.bgm;
      this.el.valBgm.textContent = `${this.settings.bgm}%`;
      this.el.setSfx.value = this.settings.sfx;
      this.el.valSfx.textContent = `${this.settings.sfx}%`;
      this.el.setTextSpeed.value = this.settings.textSpeed;
      this.el.setLighting.checked = this.settings.lighting;
      this.el.setSnow.checked = this.settings.snow;
      this.el.setCrt.checked = this.settings.crt;
      this.el.crt.classList.toggle("hidden", !this.settings.crt);
      if (BF.audio) {
        BF.audio.setVolumes(this.settings.bgm / 100, this.settings.sfx / 100);
      }
    }

    hasSave() {
      try {
        return Boolean(localStorage.getItem(SAVE_KEY));
      } catch {
        return false;
      }
    }

    saveGame(silent = true) {
      try {
        const payload = {
          version: 2,
          savedAt: new Date().toISOString(),
          playerX: Math.round(this.player.x),
          state: this.state
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        if (!silent) this.toast("💾 Đã lưu tiến độ vụ án!");
      } catch {
        if (!silent) this.toast("⚠️ Không thể lưu vào trình duyệt.", "warn");
      }
    }

    loadGame() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw);
        if (!data || !data.state) return false;
        this.state = { ...this.createFreshState(), ...data.state };
        this.startPlaying(this.state.sceneId, data.playerX);
        this.toast("📂 Đã khôi phục tiến độ điều tra.");
        return true;
      } catch {
        this.toast("⚠️ File lưu bị lỗi.", "warn");
        return false;
      }
    }

    exportSave() {
      this.saveGame(true);
      const raw = localStorage.getItem(SAVE_KEY) || JSON.stringify({ state: this.state });
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bellfrost_pinehill_ch${this.state.chapter}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.toast("⬇ Đã xuất file Save (.json)");
    }

    importSave(file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !data.state || !data.state.sceneId) throw new Error();
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
          this.closeAllModals();
          this.loadGame();
        } catch {
          this.toast("⚠️ File Save không hợp lệ!", "warn");
        }
      };
      reader.readAsText(file);
    }

    resetSave() {
      if (!confirm("Bạn có chắc muốn xóa toàn bộ tiến độ và chơi lại từ đầu?")) return;
      localStorage.removeItem(SAVE_KEY);
      this.state = this.createFreshState();
      this.heldItem = null;
      this.updateHeldIndicator();
      this.closeAllModals();
      this.returnToTitle();
      this.toast("🗑 Đã xóa dữ liệu lưu.");
    }

    refreshTitleMenu() {
      this.el.btnContinue.classList.toggle("hidden", !this.hasSave());
      this.el.jumpBtns.forEach((btn, idx) => {
        if (!btn) return;
        const chNum = idx + 1;
        const ch = BF.chapters[chNum];
        const hasScene = ch && BF.scenes[ch.startScene];
        btn.disabled = !hasScene;
      });
    }

    /* ----------------------------------------------------------------------
       ĐIỀU HƯỚNG CHƯƠNG & BỐI CẢNH
       ---------------------------------------------------------------------- */
    startNewGame(chapterNum = 1) {
      this.closeAllModals();
      this.state = this.createFreshState();
      this.heldItem = null;
      this.updateHeldIndicator();
      this.startChapter(chapterNum);
    }

    startChapter(chapterNum) {
      const ch = BF.chapters[chapterNum];
      if (!ch || !BF.scenes[ch.startScene]) {
        this.toast(`Chương ${chapterNum} chưa được nạp file bối cảnh.`, "warn");
        return;
      }

      this.state.chapter = chapterNum;
      if (!this.state.unlockedChapters.includes(chapterNum)) {
        this.state.unlockedChapters.push(chapterNum);
      }
      if (typeof ch.onStart === "function") ch.onStart(this);

      this.showBanner(
        "VỤ ÁN #01 • ĐÊM TRẮNG ĐỒI THÔNG",
        `CHƯƠNG ${chapterNum}: ${ch.title.toUpperCase()}`,
        ch.intro || "",
        () => {
          this.startPlaying(ch.startScene, ch.startX || 32);
          if (ch.openingDialogue) this.say(ch.openingDialogue);
          this.saveGame(true);
        }
      );
    }

    startPlaying(sceneId, spawnX) {
      this.mode = "playing";
      this.el.titleScreen.classList.add("hidden");
      this.el.banner.classList.add("hidden");
      this.el.hud.classList.remove("hidden");
      this.enterScene(sceneId, spawnX, true);
      if (BF.audio) {
        BF.audio.unlock();
        BF.audio.playBGM(this.state.musicMood || "cozy");
      }
    }

    returnToTitle() {
      this.closeAllModals();
      this.cancelDialogue();
      this.heldItem = null;
      this.updateHeldIndicator();
      this.mode = "title";
      this.el.hud.classList.add("hidden");
      this.el.banner.classList.add("hidden");
      this.el.titleScreen.classList.remove("hidden");
      this.el.hoverLabel.classList.add("hidden");
      this.refreshTitleMenu();
      if (BF.audio) BF.audio.playBGM("title");
    }

    showBanner(eyebrow, title, desc, onContinue) {
      this.mode = "banner";
      this.cancelDialogue();
      this.el.titleScreen.classList.add("hidden");
      this.el.hud.classList.add("hidden");
      this.el.bannerEyebrow.textContent = eyebrow;
      this.el.bannerTitle.textContent = title;
      this.el.bannerDesc.textContent = desc;
      this.el.banner.classList.remove("hidden");
      this.bannerCallback = onContinue || null;
    }

    enterScene(sceneId, spawnX = null, instant = false) {
      const scene = BF.scenes[sceneId];
      if (!scene) {
        this.toast(`Bối cảnh "${sceneId}" chưa được tạo.`, "warn");
        return;
      }

      const doSwitch = () => {
        this.state.sceneId = sceneId;
        if (!this.state.unlockedScenes.includes(sceneId)) {
          this.state.unlockedScenes.push(sceneId);
        }

        const bounds = scene.walkBounds || { minX: 14, maxX: 146, y: 78 };
        this.player.x = spawnX !== null ? spawnX : (scene.defaultX ?? 34);
        this.player.x = Math.max(bounds.minX, Math.min(bounds.maxX, this.player.x));
        this.player.targetX = this.player.x;
        this.player.y = bounds.y;
        this.player.walking = false;
        this.player.pendingAction = null;

        // Xóa hạt cũ khi chuyển phòng
        this.particles = [];

        this.el.chTag.textContent = `CH.${scene.chapter || this.state.chapter}`;
        this.el.sceneTitle.textContent = scene.name || sceneId;
        this.hoveredHotspot = null;
        this.el.hoverLabel.classList.add("hidden");

        if (typeof scene.onEnter === "function") scene.onEnter(this);
        this.renderInventory();
        this.saveGame(true);
      };

      if (instant) {
        doSwitch();
      } else {
        this.el.fade.classList.add("active");
        if (BF.audio) BF.audio.playSFX("door");
        setTimeout(() => {
          doSwitch();
          this.el.fade.classList.remove("active");
        }, 280);
      }
    }

    unlockScene(sceneId, notify = true) {
      if (!this.state.unlockedScenes.includes(sceneId)) {
        this.state.unlockedScenes.push(sceneId);
        const sc = BF.scenes[sceneId];
        if (notify && sc) this.toast(`🗺️ Đã mở địa điểm: ${sc.name}`, "clue");
      }
    }

    /* ----------------------------------------------------------------------
       TÚI ĐỒ, GHÉP ĐỒ ĐA TẦNG & SỔ TAY VỤ ÁN
       ---------------------------------------------------------------------- */
    hasItem(itemId) {
      return this.state.inventory.includes(itemId);
    }

    addItem(itemId, silent = false) {
      if (this.hasItem(itemId)) return;
      this.state.inventory.push(itemId);
      this.renderInventory();
      if (!silent) {
        const item = BF.items[itemId];
        this.toast(`🎒 Nhận được: ${item ? item.name : itemId}`);
        if (BF.audio) BF.audio.playSFX("pickup");
      }
      this.saveGame(true);
    }

    removeItem(itemId) {
      const idx = this.state.inventory.indexOf(itemId);
      if (idx !== -1) this.state.inventory.splice(idx, 1);
      if (this.heldItem === itemId) {
        this.heldItem = null;
        this.updateHeldIndicator();
      }
      this.renderInventory();
      this.saveGame(true);
    }

    selectItem(itemId) {
      if (this.dialogue.active) return;
      if (this.heldItem && this.heldItem !== itemId) {
        this.tryCombine(this.heldItem, itemId);
        return;
      }
      this.heldItem = this.heldItem === itemId ? null : itemId;
      if (BF.audio) BF.audio.playSFX("click");
      this.renderInventory();
      this.updateHeldIndicator();
    }

    tryCombine(a, b) {
      const recipe = BF.recipes.find(
        (r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)
      );
      if (recipe) {
        if (recipe.consumeA !== false) this.removeItem(a);
        if (recipe.consumeB !== false) this.removeItem(b);
        this.addItem(recipe.result, true);
        this.heldItem = null;
        this.updateHeldIndicator();
        if (BF.audio) BF.audio.playSFX("craft");
        const resItem = BF.items[recipe.result];
        this.toast(`🔧 Đã ghép thành: ${resItem ? resItem.name : recipe.result}`, "clue");
        if (recipe.dialogue) this.say(recipe.dialogue);
        if (typeof recipe.onCraft === "function") recipe.onCraft(this);
      } else {
        this.heldItem = null;
        this.updateHeldIndicator();
        this.renderInventory();
        const quips = [
          "Tôi là thám tử, không phải nhà giả kim. Hai thứ này chẳng liên quan gì đến nhau.",
          "Ghép hai món này lại chỉ tạo ra một mớ hỗn độn thôi.",
          "Không khớp. Để tôi nghĩ xem chúng dùng vào việc gì khác."
        ];
        this.say([
          {
            speaker: "Detective Arthur Vance",
            portrait: "arthur",
            voice: "arthur",
            text: quips[Math.floor(Math.random() * quips.length)]
          }
        ]);
      }
    }

    renderInventory() {
      const wrap = this.el.invSlots;
      wrap.innerHTML = "";
      const slotCount = Math.max(6, this.state.inventory.length);

      for (let i = 0; i < slotCount; i++) {
        const itemId = this.state.inventory[i];
        const slot = document.createElement("div");
        slot.className = "inv-slot" + (itemId ? " has-item" : "");
        if (itemId && this.heldItem === itemId) slot.classList.add("selected");

        if (itemId) {
          const item = BF.items[itemId] || { name: itemId };
          slot.title = `${item.name}${item.desc ? " — " + item.desc : ""}`;

          const c = document.createElement("canvas");
          c.width = 16;
          c.height = 16;
          const ctx = c.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          this.drawItemIcon(ctx, itemId, 16);
          slot.appendChild(c);

          slot.addEventListener("click", () => this.selectItem(itemId));
          slot.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            this.heldItem = null;
            this.updateHeldIndicator();
            this.renderInventory();
          });
        }
        wrap.appendChild(slot);
      }
    }

    drawItemIcon(ctx, itemId, size = 16) {
      ctx.clearRect(0, 0, size, size);
      const icon = BF.itemIcons[itemId];
      if (icon && icon.matrix && icon.palette) {
        const scale = Math.max(1, Math.floor(size / icon.matrix.length));
        const ox = Math.floor((size - icon.matrix[0].length * scale) / 2);
        const oy = Math.floor((size - icon.matrix.length * scale) / 2);
        BF.drawMatrix(ctx, icon.matrix, icon.palette, ox, oy, false, scale);
      } else {
        ctx.fillStyle = "#e6a94c";
        ctx.fillRect(3, 3, size - 6, size - 6);
      }
    }

    updateHeldIndicator() {
      if (!this.heldItem) {
        this.el.heldWrap.classList.add("hidden");
        return;
      }
      const item = BF.items[this.heldItem] || { name: this.heldItem };
      this.el.heldName.textContent = `Đang cầm: ${item.name}`;
      const ctx = this.el.heldCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      this.drawItemIcon(ctx, this.heldItem, 24);
      this.el.heldWrap.classList.remove("hidden");
    }

    addObjective(id, text) {
      if (this.state.objectives.some((o) => o.id === id)) return;
      this.state.objectives.push({ id, text, done: false });
      this.el.nbBadge.classList.remove("hidden");
      this.saveGame(true);
    }

    completeObjective(id) {
      const obj = this.state.objectives.find((o) => o.id === id);
      if (obj) {
        obj.done = true;
        this.saveGame(true);
      }
    }

    addClue(id, title, text) {
      if (this.state.clues.some((c) => c.id === id)) return;
      this.state.clues.push({ id, title, text });
      this.el.nbBadge.classList.remove("hidden");
      this.toast(`📓 Manh mối mới: ${title}`, "clue");
      this.saveGame(true);
    }

    addProfile(id, name, role, desc) {
      const existing = this.state.profiles.find((p) => p.id === id);
      if (existing) {
        existing.desc = desc;
      } else {
        this.state.profiles.push({ id, name, role, desc });
        this.el.nbBadge.classList.remove("hidden");
      }
      this.saveGame(true);
    }

    /* ----------------------------------------------------------------------
       HỘI THOẠI & ĐỐI CHẤT
       ---------------------------------------------------------------------- */
    say(lines, onComplete = null) {
      if (!Array.isArray(lines) || lines.length === 0) return;
      this.dialogue.active = true;
      this.dialogue.queue = lines.slice();
      this.dialogue.onComplete = onComplete;
      this.el.hoverLabel.classList.add("hidden");
      this.nextDialogueLine();
    }

    nextDialogueLine() {
      if (this.dialogue.queue.length === 0) {
        const cb = this.dialogue.onComplete;
        this.cancelDialogue();
        if (typeof cb === "function") cb();
        return;
      }

      const line = this.dialogue.queue.shift();
      this.dialogue.current = line;
      this.dialogue.shownChars = this.settings.textSpeed === "instant" ? line.text.length : 0;
      this.dialogue.charTimer = 0;

      this.el.dlgSpeaker.textContent = line.speaker || "Detective Arthur Vance";
      this.el.dlgSpeaker.style.color = line.color || "#f5c369";
      this.el.dlgText.textContent = line.text.slice(0, this.dialogue.shownChars);
      this.el.dlgChoices.innerHTML = "";
      this.el.dlgChoices.classList.add("hidden");
      this.el.dlgPrompt.classList.remove("hidden");

      this.drawPortrait(line.portrait || "arthur");
      this.el.dlgBox.classList.remove("hidden");

      if (this.dialogue.shownChars >= line.text.length && line.choices) {
        this.renderChoices(line.choices);
      }
    }

    drawPortrait(portraitKey) {
      const ctx = this.el.dlgPortrait.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 32, 32);

      const p = BF.portraits[portraitKey] || BF.portraits.arthur;
      if (p && p.matrix && p.palette) {
        const scale = Math.max(1, Math.floor(32 / p.matrix.length));
        const ox = Math.floor((32 - p.matrix[0].length * scale) / 2);
        const oy = Math.floor((32 - p.matrix.length * scale) / 2);
        BF.drawMatrix(ctx, p.matrix, p.palette, ox, oy, false, scale);
      }
    }

    renderChoices(choices) {
      this.el.dlgChoices.innerHTML = "";
      this.el.dlgPrompt.classList.add("hidden");
      choices.forEach((ch) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = `▸ ${ch.label}`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (BF.audio) BF.audio.playSFX("click");
          this.el.dlgChoices.classList.add("hidden");
          if (typeof ch.onSelect === "function") {
            const nextCb = this.dialogue.onComplete;
            this.cancelDialogue();
            ch.onSelect(this, nextCb);
          } else {
            this.nextDialogueLine();
          }
        });
        this.el.dlgChoices.appendChild(btn);
      });
      this.el.dlgChoices.classList.remove("hidden");
    }

    advanceDialogue() {
      if (!this.dialogue.active || !this.dialogue.current) return;
      const full = this.dialogue.current.text;
      if (this.dialogue.shownChars < full.length) {
        this.dialogue.shownChars = full.length;
        this.el.dlgText.textContent = full;
        if (this.dialogue.current.choices) this.renderChoices(this.dialogue.current.choices);
        return;
      }
      if (this.dialogue.current.choices && this.dialogue.current.choices.length > 0) return;
      if (BF.audio) BF.audio.playSFX("click");
      this.nextDialogueLine();
    }

    cancelDialogue() {
      this.dialogue.active = false;
      this.dialogue.queue = [];
      this.dialogue.current = null;
      this.dialogue.onComplete = null;
      this.el.dlgBox.classList.add("hidden");
    }

    /* ----------------------------------------------------------------------
       SỰ KIỆN ĐỘNG & TOAST
       ---------------------------------------------------------------------- */
    triggerFlicker(duration = 1.5) {
      this.fx.flickerTimer = duration;
      if (BF.audio) BF.audio.playSFX("flicker");
    }

    triggerShake(duration = 0.4, intensity = 2.5) {
      this.fx.shakeTimer = duration;
      this.fx.shakeIntensity = intensity;
    }

    triggerShadowPass(startX, endX, y, speed = 36) {
      this.fx.shadowPass = { x: startX, endX, y, speed };
    }

    setMusicMood(mood) {
      this.state.musicMood = mood;
      if (BF.audio) BF.audio.playBGM(mood);
    }

    toast(message, type = "") {
      const div = document.createElement("div");
      div.className = "toast" + (type ? ` toast-${type}` : "");
      div.textContent = message;
      this.el.toastWrap.appendChild(div);
      setTimeout(() => div.remove(), 3200);
    }

    /* ----------------------------------------------------------------------
       TƯƠNG TÁC CHUỘT, HOTSPOT TÁCH LỚP & PHÍM TẮT PC
       ---------------------------------------------------------------------- */
    getActiveHotspots() {
      const scene = BF.scenes[this.state.sceneId];
      if (!scene) return [];
      const list = typeof scene.getHotspots === "function"
        ? scene.getHotspots(this.state)
        : (scene.hotspots || []);
      return list.filter((h) => !h.hidden);
    }

    findHotspotAt(px, py) {
      const list = this.getActiveHotspots();
      let best = null;
      for (const h of list) {
        if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) {
          if (!best || (h.z || 0) >= (best.z || 0)) best = h;
        }
      }
      return best;
    }

    screenToPixel(clientX, clientY) {
      const rect = this.pCanvas.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * PW;
      const py = ((clientY - rect.top) / rect.height) * PH;
      return { px, py, relX: clientX - rect.left, relY: clientY - rect.top };
    }

    handleCanvasClick(e) {
      if (this.mode !== "playing" || this.isAnyModalOpen()) return;
      if (BF.audio) BF.audio.unlock();

      if (this.dialogue.active) {
        this.advanceDialogue();
        return;
      }

      const { px, py } = this.screenToPixel(e.clientX, e.clientY);
      const scene = BF.scenes[this.state.sceneId];
      if (!scene) return;

      const bounds = scene.walkBounds || { minX: 14, maxX: 146, y: 78 };
      const hs = this.findHotspotAt(px, py);

      if (hs) {
        const destX = hs.walkTo !== undefined
          ? hs.walkTo
          : Math.max(bounds.minX, Math.min(bounds.maxX, hs.x + hs.w / 2));

        this.walkTo(destX, () => {
          this.player.facing = hs.x + hs.w / 2 >= this.player.x ? 1 : -1;
          if (this.heldItem) {
            const itemId = this.heldItem;
            if (typeof hs.onUseItem === "function") {
              const handled = hs.onUseItem(itemId, this);
              if (handled !== false) return;
            }
            const item = BF.items[itemId] || { name: itemId };
            this.say([
              {
                speaker: "Detective Arthur Vance",
                portrait: "arthur",
                voice: "arthur",
                text: `Dùng "${item.name}" lên ${hs.name} chẳng mang lại kết quả gì.`
              }
            ]);
          } else if (typeof hs.onInteract === "function") {
            hs.onInteract(this);
          }
        });
      } else if (py >= 42 && py <= PH - 8) {
        const destX = Math.max(bounds.minX, Math.min(bounds.maxX, px));
        this.walkTo(destX, null);
      }
    }

    walkTo(targetX, onArrive) {
      this.player.targetX = targetX;
      this.player.pendingAction = onArrive;
      if (Math.abs(targetX - this.player.x) < 2) {
        this.player.walking = false;
        const cb = this.player.pendingAction;
        this.player.pendingAction = null;
        if (cb) cb();
      } else {
        this.player.facing = targetX >= this.player.x ? 1 : -1;
        this.player.walking = true;
      }
    }

    isAnyModalOpen() {
      return (
        !this.el.modalCase.classList.contains("hidden") ||
        !this.el.modalNotebook.classList.contains("hidden") ||
        !this.el.modalMap.classList.contains("hidden") ||
        !this.el.modalSettings.classList.contains("hidden")
      );
    }

    closeAllModals() {
      this.el.modalCase.classList.add("hidden");
      this.el.modalNotebook.classList.add("hidden");
      this.el.modalMap.classList.add("hidden");
      this.el.modalSettings.classList.add("hidden");
    }

    openNotebook() {
      this.closeAllModals();
      this.el.nbBadge.classList.add("hidden");

      this.el.nbObjList.innerHTML = this.state.objectives.length
        ? this.state.objectives
            .map((o) => `<li class="nb-item ${o.done ? "done" : ""}">${o.done ? "✔ " : "▸ "}${o.text}</li>`)
            .join("")
        : `<li class="nb-item">Chưa có mục tiêu nào được ghi nhận.</li>`;

      this.el.nbClueList.innerHTML = this.state.clues.length
        ? this.state.clues
            .map((c) => `<li class="nb-item"><strong>${c.title}</strong>${c.text}</li>`)
            .join("")
        : `<li class="nb-item">Chưa thu thập được manh mối quan trọng nào.</li>`;

      this.el.nbProfGrid.innerHTML = this.state.profiles.length
        ? this.state.profiles
            .map(
              (p) =>
                `<div class="profile-card"><h4>${p.name}</h4><span class="role">${p.role}</span><p>${p.desc}</p></div>`
            )
            .join("")
        : `<div class="profile-card"><h4>Chưa có hồ sơ</h4><p>Hãy trò chuyện với các vị khách trong biệt thự.</p></div>`;

      this.el.modalNotebook.classList.remove("hidden");
      if (BF.audio) BF.audio.playSFX("click");
    }

    openMap() {
      this.closeAllModals();
      const ch = BF.chapters[this.state.chapter];
      this.el.mapChLabel.textContent = `CHƯƠNG ${this.state.chapter}`;
      const sceneIds = ch ? ch.scenes : Object.keys(BF.scenes);

      this.el.mapLocs.innerHTML = "";
      sceneIds.forEach((id) => {
        const sc = BF.scenes[id];
        if (!sc) return;
        const unlocked = this.state.unlockedScenes.includes(id);
        const isCurrent = this.state.sceneId === id;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-card" + (isCurrent ? " current" : "") + (!unlocked ? " locked" : "");
        btn.disabled = !unlocked || isCurrent;
        btn.innerHTML = `<strong>${sc.name}</strong><span>${
          isCurrent ? "Đang đứng tại đây" : unlocked ? (sc.mapDesc || "Bấm để di chuyển") : "🔒 Chưa mở khóa"
        }</span>`;

        btn.addEventListener("click", () => {
          this.closeAllModals();
          this.enterScene(id);
        });
        this.el.mapLocs.appendChild(btn);
      });

      this.el.modalMap.classList.remove("hidden");
      if (BF.audio) BF.audio.playSFX("click");
    }

    bindEvents() {
      this.pCanvas.addEventListener("mousemove", (e) => {
        if (this.mode !== "playing" || this.dialogue.active || this.isAnyModalOpen()) {
          this.el.hoverLabel.classList.add("hidden");
          this.pCanvas.style.cursor = "default";
          return;
        }
        const { px, py, relX, relY } = this.screenToPixel(e.clientX, e.clientY);
        const hs = this.findHotspotAt(px, py);
        this.hoveredHotspot = hs;
        if (hs) {
          this.pCanvas.style.cursor = "pointer";
          const prefix = this.heldItem
            ? `Dùng ${(BF.items[this.heldItem] || {}).name || "đồ"} lên: `
            : "";
          this.el.hoverLabel.textContent = prefix + hs.name;
          this.el.hoverLabel.style.left = `${Math.min(relX, this.stage.clientWidth - 180)}px`;
          this.el.hoverLabel.style.top = `${Math.max(36, relY)}px`;
          this.el.hoverLabel.classList.remove("hidden");
        } else {
          this.pCanvas.style.cursor = "default";
          this.el.hoverLabel.classList.add("hidden");
        }
      });

      this.pCanvas.addEventListener("click", (e) => this.handleCanvasClick(e));

      this.stage.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.heldItem) {
          this.heldItem = null;
          this.updateHeldIndicator();
          this.renderInventory();
          if (BF.audio) BF.audio.playSFX("click");
        }
      });

      this.el.dlgBox.addEventListener("click", () => this.advanceDialogue());
      this.el.btnNotebook.addEventListener("click", () => this.openNotebook());
      this.el.btnMap.addEventListener("click", () => this.openMap());
      this.el.btnSettings.addEventListener("click", () => {
        this.closeAllModals();
        this.el.modalSettings.classList.remove("hidden");
      });

      this.el.btnContinue.addEventListener("click", () => this.loadGame());
      this.el.btnNewGame.addEventListener("click", () => this.startNewGame(1));
      this.el.btnCaseBoard.addEventListener("click", () => {
        this.refreshTitleMenu();
        this.el.modalCase.classList.remove("hidden");
      });
      this.el.btnTitleSettings.addEventListener("click", () => {
        this.el.modalSettings.classList.remove("hidden");
      });

      this.el.btnBannerContinue.addEventListener("click", () => {
        if (BF.audio) BF.audio.playSFX("click");
        const cb = this.bannerCallback;
        this.bannerCallback = null;
        if (cb) cb();
      });

      document.querySelectorAll("[data-start-chapter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chNum = parseInt(btn.getAttribute("data-start-chapter"), 10);
          this.startNewGame(chNum);
        });
      });

      document.querySelectorAll(".modal-close").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.getElementById(btn.getAttribute("data-close")).classList.add("hidden");
        });
      });

      document.querySelectorAll(".nb-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          document.querySelectorAll(".nb-tab").forEach((t) => t.classList.remove("active"));
          document.querySelectorAll(".nb-panel").forEach((p) => p.classList.remove("active"));
          tab.classList.add("active");
          document.getElementById(`nb-panel-${tab.getAttribute("data-nb-tab")}`).classList.add("active");
        });
      });

      this.el.setBgm.addEventListener("input", () => {
        this.settings.bgm = parseInt(this.el.setBgm.value, 10);
        this.el.valBgm.textContent = `${this.settings.bgm}%`;
        this.saveSettings();
      });
      this.el.setSfx.addEventListener("input", () => {
        this.settings.sfx = parseInt(this.el.setSfx.value, 10);
        this.el.valSfx.textContent = `${this.settings.sfx}%`;
        this.saveSettings();
      });
      this.el.setTextSpeed.addEventListener("change", () => {
        this.settings.textSpeed = this.el.setTextSpeed.value;
        this.saveSettings();
      });
      this.el.setLighting.addEventListener("change", () => {
        this.settings.lighting = this.el.setLighting.checked;
        this.saveSettings();
      });
      this.el.setSnow.addEventListener("change", () => {
        this.settings.snow = this.el.setSnow.checked;
        this.saveSettings();
      });
      this.el.setCrt.addEventListener("change", () => {
        this.settings.crt = this.el.setCrt.checked;
        this.saveSettings();
      });

      this.el.btnSaveNow.addEventListener("click", () => this.saveGame(false));
      this.el.btnExport.addEventListener("click", () => this.exportSave());
      this.el.btnImport.addEventListener("click", () => this.el.importInput.click());
      this.el.importInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          this.importSave(e.target.files[0]);
          e.target.value = "";
        }
      });
      this.el.btnReturnTitle.addEventListener("click", () => this.returnToTitle());
      this.el.btnReset.addEventListener("click", () => this.resetSave());

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.isAnyModalOpen()) this.closeAllModals();
          else if (this.mode === "playing") this.el.modalSettings.classList.remove("hidden");
          return;
        }
        if (this.mode !== "playing") return;
        if (e.key === "Tab") {
          e.preventDefault();
          if (this.el.modalNotebook.classList.contains("hidden")) this.openNotebook();
          else this.closeAllModals();
        } else if (e.key.toLowerCase() === "m" && !this.dialogue.active) {
          if (this.el.modalMap.classList.contains("hidden")) this.openMap();
          else this.closeAllModals();
        } else if (e.code === "Space" && this.dialogue.active) {
          e.preventDefault();
          this.advanceDialogue();
        }
      });
    }

    /* ----------------------------------------------------------------------
       HỆ THỐNG HẠT VI CHUYỂN ĐỘNG (KHÓI, TÀN LỬA, BỤI TRĂNG, HẠT MA MỊ)
       ---------------------------------------------------------------------- */
    updateParticles(dt, scene) {
      if (!this.settings.snow || !scene) return;

      const emitters = typeof scene.getEmitters === "function"
        ? scene.getEmitters(this.state, this.time)
        : (scene.emitters || []);

      this.particleSpawnAcc += dt;
      if (this.particleSpawnAcc >= 0.12 && emitters.length > 0) {
        this.particleSpawnAcc = 0;
        for (const em of emitters) {
          if (Math.random() > (em.rate || 0.45)) continue;
          const base = {
            x: (em.x + (Math.random() - 0.5) * (em.spread || 4)) * SCALE,
            y: (em.y + (Math.random() - 0.5) * 2) * SCALE,
            life: 0,
            maxLife: 1.4 + Math.random() * 1.2,
            type: em.type || "steam",
            color: em.color || null
          };

          if (base.type === "steam") {
            base.vx = (Math.random() - 0.5) * 8;
            base.vy = -14 - Math.random() * 10;
            base.size = 4;
          } else if (base.type === "ember") {
            base.vx = (Math.random() - 0.5) * 14;
            base.vy = -22 - Math.random() * 16;
            base.size = 3;
          } else if (base.type === "dust") {
            base.vx = (Math.random() - 0.5) * 6;
            base.vy = -3 + Math.random() * 6;
            base.size = 2;
            base.maxLife = 2.6 + Math.random() * 1.5;
          } else {
            // magic
            base.vx = (Math.random() - 0.5) * 10;
            base.vy = -12 - Math.random() * 12;
            base.size = 3;
          }
          this.particles.push(base);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt + (p.type === "steam" ? Math.sin(this.time * 4 + i) * 0.25 : 0);
        p.y += p.vy * dt;
      }
    }

    renderParticles(ctx) {
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        const alpha = Math.sin(t * Math.PI); // Mờ dần khi xuất hiện & biến mất
        if (p.type === "steam") {
          ctx.fillStyle = p.color || `rgba(226, 232, 240, ${alpha * 0.32})`;
        } else if (p.type === "ember") {
          ctx.fillStyle = p.color || `rgba(253, 186, 116, ${alpha * 0.85})`;
        } else if (p.type === "dust") {
          ctx.fillStyle = p.color || `rgba(186, 230, 253, ${alpha * 0.45})`;
        } else {
          ctx.fillStyle = p.color || `rgba(125, 211, 252, ${alpha * 0.75})`;
        }
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }

    /* ----------------------------------------------------------------------
       VÒNG LẶP CẬP NHẬT & VẼ 2 LỚP CANVAS
       ---------------------------------------------------------------------- */
    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.time += dt;

      this.update(dt);
      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      if (this.settings.snow) {
        for (const f of this.snowflakes) {
          f.x += f.speedX * dt;
          f.y += f.speedY * dt;
          if (f.y > LH) {
            f.y = -4;
            f.x = Math.random() * LW;
          }
          if (f.x < -4) f.x = LW + 4;
        }
      }

      if (this.fx.flickerTimer > 0) this.fx.flickerTimer = Math.max(0, this.fx.flickerTimer - dt);
      if (this.fx.shakeTimer > 0) this.fx.shakeTimer = Math.max(0, this.fx.shakeTimer - dt);
      if (this.fx.shadowPass) {
        const sp = this.fx.shadowPass;
        sp.x += sp.speed * dt;
        if ((sp.speed > 0 && sp.x > sp.endX) || (sp.speed < 0 && sp.x < sp.endX)) {
          this.fx.shadowPass = null;
        }
      }

      if (this.dialogue.active && this.dialogue.current) {
        const full = this.dialogue.current.text;
        if (this.dialogue.shownChars < full.length) {
          const rates = { slow: 26, normal: 48, fast: 85, instant: 9999 };
          const cps = rates[this.settings.textSpeed] || 48;
          this.dialogue.charTimer += dt * cps;
          const prev = this.dialogue.shownChars;
          this.dialogue.shownChars = Math.min(full.length, Math.floor(prev + this.dialogue.charTimer));
          if (this.dialogue.shownChars > prev) {
            this.dialogue.charTimer -= this.dialogue.shownChars - prev;
            this.el.dlgText.textContent = full.slice(0, this.dialogue.shownChars);
            if (BF.audio && this.dialogue.shownChars % 2 === 0) {
              BF.audio.playVoice(this.dialogue.current.voice || "arthur");
            }
            if (this.dialogue.shownChars >= full.length && this.dialogue.current.choices) {
              this.renderChoices(this.dialogue.current.choices);
            }
          }
        }
      }

      if (this.mode === "playing") {
        const sc = BF.scenes[this.state.sceneId];
        this.updateParticles(dt, sc);

        if (this.player.walking) {
          const speed = 38; // pixel gốc 160x90 / giây
          const dx = this.player.targetX - this.player.x;
          const step = speed * dt;

          this.player.walkTimer += dt * 8;
          this.player.stepSoundTimer += dt;
          if (this.player.stepSoundTimer >= 0.32) {
            this.player.stepSoundTimer = 0;
            if (BF.audio) BF.audio.playSFX(sc && sc.surface === "snow" ? "step_snow" : "step_wood");
          }

          if (Math.abs(dx) <= step) {
            this.player.x = this.player.targetX;
            this.player.walking = false;
            const cb = this.player.pendingAction;
            this.player.pendingAction = null;
            if (cb) cb();
          } else {
            this.player.x += Math.sign(dx) * step;
          }
        }
      }
    }

    render() {
      const pCtx = this.pCtx;
      const lCtx = this.lCtx;

      pCtx.save();
      lCtx.clearRect(0, 0, LW, LH);

      if (this.fx.shakeTimer > 0) {
        const sx = (Math.random() - 0.5) * this.fx.shakeIntensity;
        const sy = (Math.random() - 0.5) * this.fx.shakeIntensity;
        pCtx.translate(sx, sy);
      }

      if (this.mode === "title") {
        this.renderTitleBackdrop(pCtx, lCtx);
      } else {
        const scene = BF.scenes[this.state.sceneId];
        if (scene) {
          if (typeof scene.draw === "function") scene.draw(pCtx, this.state, this.time);

          if (this.fx.shadowPass) {
            const sp = this.fx.shadowPass;
            pCtx.fillStyle = "rgba(4, 7, 15, 0.82)";
            pCtx.fillRect(Math.round(sp.x), Math.round(sp.y), 8, 20);
            pCtx.fillRect(Math.round(sp.x) + 1, Math.round(sp.y) - 5, 6, 5);
          }

          this.renderArthur(pCtx);
          this.renderLightingAndAtmosphere(lCtx, scene);
        }
      }

      pCtx.restore();
    }

    renderArthur(ctx) {
      const px = Math.round(this.player.x);
      const py = Math.round(this.player.y);

      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(px - 6, py - 1, 12, 2);

      if (BF.sprites && typeof BF.sprites.drawArthur === "function") {
        BF.sprites.drawArthur(ctx, px, py, {
          facing: this.player.facing,
          walking: this.player.walking,
          walkFrame: Math.floor(this.player.walkTimer) % 4,
          time: this.time
        });
      }
    }

    renderLightingAndAtmosphere(ctx, scene) {
      if (this.settings.lighting) {
        // Phủ tối cực nhẹ (không làm xỉn màu tường) + chớp điện khi có biến cố
        const baseDark = scene.darkness !== undefined ? scene.darkness : 0.16;
        const flicker = this.fx.flickerTimer > 0 && Math.sin(this.time * 52) > 0.2 ? 0.48 : 0;
        if (baseDark + flicker > 0.01) {
          ctx.fillStyle = `rgba(6, 10, 22, ${Math.min(0.82, baseDark + flicker)})`;
          ctx.fillRect(0, 0, LW, LH);
        }

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // 1. Luồng sáng xiên có hướng (Light Beams: ánh trăng cửa sổ, đèn trần)
        const beams = typeof scene.getBeams === "function"
          ? scene.getBeams(this.state, this.time)
          : (scene.beams || []);

        for (const b of beams) {
          // b: { x1, y1, x2, y2, x3, y3, x4, y4, colorTop, colorBottom }
          const grad = ctx.createLinearGradient(
            ((b.x1 + b.x2) / 2) * SCALE, b.y1 * SCALE,
            ((b.x3 + b.x4) / 2) * SCALE, b.y3 * SCALE
          );
          grad.addColorStop(0, b.colorTop || "rgba(147, 197, 253, 0.22)");
          grad.addColorStop(1, b.colorBottom || "rgba(147, 197, 253, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(b.x1 * SCALE, b.y1 * SCALE);
          ctx.lineTo(b.x2 * SCALE, b.y2 * SCALE);
          ctx.lineTo(b.x3 * SCALE, b.y3 * SCALE);
          ctx.lineTo(b.x4 * SCALE, b.y4 * SCALE);
          ctx.closePath();
          ctx.fill();
        }

        // 2. Ánh sáng đèn lồng vàng ấm đi theo Arthur
        const lx = (this.player.x + (this.player.facing > 0 ? 6 : -6)) * SCALE;
        const ly = (this.player.y - 13) * SCALE;
        const lanternR = 115 + Math.sin(this.time * 7) * 5;
        const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, lanternR);
        lg.addColorStop(0, "rgba(255, 206, 110, 0.34)");
        lg.addColorStop(0.5, "rgba(245, 158, 66, 0.12)");
        lg.addColorStop(1, "rgba(245, 158, 66, 0)");
        ctx.fillStyle = lg;
        ctx.fillRect(lx - lanternR, ly - lanternR, lanternR * 2, lanternR * 2);

        // 3. Nguồn sáng đa sắc riêng của từng vật thể trong phòng
        const lights = typeof scene.getLights === "function"
          ? scene.getLights(this.state, this.time)
          : (scene.lights || []);

        for (const lt of lights) {
          const rx = lt.x * SCALE;
          const ry = lt.y * SCALE;
          const rad = (lt.r + (lt.flicker ? Math.sin(this.time * 10 + lt.x) * 2 : 0)) * SCALE;
          const grad = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
          grad.addColorStop(0, lt.color || "rgba(255, 210, 120, 0.35)");
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
        }

        ctx.restore();
      }

      // 4. Hạt vi chuyển động (khói, tàn lửa, bụi trăng, hạt sáng)
      this.renderParticles(ctx);

      // 5. Tuyết rơi ngoài trời
      if (this.settings.snow && scene.outdoor) {
        for (const f of this.snowflakes) {
          ctx.fillStyle = `rgba(226, 240, 255, ${f.alpha})`;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r);
        }
      }

      // 6. Viền tối nhẹ 4 góc (giữ trung tâm phòng trong trẻo như ảnh mẫu)
      const vig = ctx.createRadialGradient(LW / 2, LH / 2, LW * 0.34, LW / 2, LH / 2, LW * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(4,6,14,0.48)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, LW, LH);
    }

    renderTitleBackdrop(pCtx, lCtx) {
      // Màn hình chờ 160x90: Biệt thự Đồi Thông (Pinehill Manor) trong đêm bão tuyết
      pCtx.fillStyle = "#081020";
      pCtx.fillRect(0, 0, PW, PH);
      pCtx.fillStyle = "#0f1c36";
      pCtx.fillRect(0, 28, PW, 44);

      // Mặt trăng lớn sau mây
      pCtx.fillStyle = "#dbeafe";
      pCtx.fillRect(126, 10, 12, 12);
      pCtx.fillStyle = "#93c5fd";
      pCtx.fillRect(128, 12, 8, 8);

      // Đồi thông phủ tuyết
      pCtx.fillStyle = "#111b2e";
      pCtx.fillRect(68, 42, 92, 34);
      // Biệt thự Sterling & Tháp Chuông
      pCtx.fillStyle = "#182238";
      pCtx.fillRect(86, 28, 52, 46);
      pCtx.fillRect(106, 12, 14, 24); // Tháp chuông
      // Mái nhọn & tuyết
      pCtx.fillStyle = "#cbd5e1";
      pCtx.fillRect(84, 26, 56, 3);
      pCtx.fillRect(104, 11, 18, 2);

      // Các ô cửa sổ biệt thự sáng đèn vàng ấm
      pCtx.fillStyle = "#f59e0b";
      pCtx.fillRect(92, 36, 8, 10);
      pCtx.fillRect(108, 36, 10, 12);
      pCtx.fillRect(124, 36, 8, 10);
      pCtx.fillStyle = "#fef08a";
      pCtx.fillRect(94, 38, 4, 6);
      pCtx.fillRect(110, 38, 6, 8);

      // Mặt đất tuyết
      pCtx.fillStyle = "#1e293b";
      pCtx.fillRect(0, 74, PW, 16);
      pCtx.fillStyle = "#cbd5e1";
      pCtx.fillRect(0, 73, PW, 2);

      // Ánh sáng & Tuyết rơi
      if (this.settings.lighting) {
        lCtx.save();
        lCtx.globalCompositeOperation = "lighter";
        const g1 = lCtx.createRadialGradient(113 * SCALE, 42 * SCALE, 10, 113 * SCALE, 42 * SCALE, 190);
        g1.addColorStop(0, "rgba(245, 158, 11, 0.32)");
        g1.addColorStop(1, "rgba(245, 158, 11, 0)");
        lCtx.fillStyle = g1;
        lCtx.fillRect(0, 0, LW, LH);

        const g2 = lCtx.createRadialGradient(132 * SCALE, 16 * SCALE, 8, 132 * SCALE, 16 * SCALE, 150);
        g2.addColorStop(0, "rgba(147, 197, 253, 0.25)");
        g2.addColorStop(1, "rgba(147, 197, 253, 0)");
        lCtx.fillStyle = g2;
        lCtx.fillRect(0, 0, LW, LH);
        lCtx.restore();
      }

      if (this.settings.snow) {
        for (const f of this.snowflakes) {
          lCtx.fillStyle = `rgba(226, 240, 255, ${f.alpha})`;
          lCtx.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r);
        }
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    BF.engine = new BellfrostEngine();
  });
})();