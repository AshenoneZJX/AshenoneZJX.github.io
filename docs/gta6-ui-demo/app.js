/* =========================================================
   GTA 6 风格单页 Demo · 改车行配置器
   纯静态，无依赖。所有金额、状态与车辆预览均由本文件驱动。
   ========================================================= */

(function () {
  "use strict";

  /* ---------------- 数据 ---------------- */

  const BASE_STATS = {
    speed: 4.7,
    accel: 5.3,
    grip: 3.6,
    offroad: 4.5,
    stiffness: 3.0,
    rating: 330,
    delta: 0,
  };

  const STAT_ROWS = [
    ["speed", "速度"],
    ["accel", "加速"],
    ["grip", "柏油路操控性"],
    ["offroad", "越野操控性"],
    ["stiffness", "刚度"],
  ];

  const STAT_MAX = 6;

  const CATEGORIES = {
    pro: {
      label: "专业改装套组",
      items: [
        {
          id: "full-kit",
          name: "Full Kit 专业套组",
          price: 18500,
          desc: "一次性安装悬挂、传动、制动与轻量化车身。",
          stats: { speed: 5.2, accel: 5.4, grip: 4.7, offroad: 4.1, stiffness: 4.3 },
          rating: 486,
          delta: 156,
        },
        {
          id: "retro-build",
          name: "复古改装套组",
          price: 2730,
          desc: "化油器、复古轮毂与旧化内饰的组合。",
          stats: { speed: 4.8, accel: 4.6, grip: 3.9, offroad: 3.4, stiffness: 3.6 },
          rating: 384,
          delta: 54,
        },
        {
          id: "muscle-build",
          name: "肌肉车改装套组",
          price: 2480,
          desc: "强化后桥与大排量引擎，起步更凶。",
          stats: { speed: 4.9, accel: 5.5, grip: 3.7, offroad: 3.2, stiffness: 3.9 },
          rating: 396,
          delta: 66,
        },
      ],
    },

    look: {
      label: "外观",
      items: [
        { id: "respray", name: "重新喷漆", price: 0, paint: true },
        {
          id: "custom-livery",
          name: "可定制涂装",
          price: 425,
          desc: "自由组合底色、条纹与贴花。",
        },
        {
          id: "premium-livery",
          name: "精选涂装",
          price: 1450,
          desc: "由本地艺术家设计的限量涂装。",
        },
        {
          id: "plate",
          name: "车牌",
          price: 600,
          desc: "自定义车牌字母与底色。",
        },
      ],
    },

    body: {
      label: "车身",
      items: [
        {
          id: "front-bumper",
          name: "前保险杠 / 挡块",
          price: 390,
          desc: "轻量化前杠，减少车头重量。",
          stats: { speed: 4.7, accel: 5.4, grip: 3.7, offroad: 4.5, stiffness: 3.1 },
          rating: 338,
          delta: 8,
        },
        {
          id: "carbon-hood",
          name: "碳纤维引擎盖",
          price: 1150,
          desc: "降低车头重量并改善散热。",
          stats: { speed: 4.8, accel: 5.4, grip: 3.8, offroad: 4.5, stiffness: 3.2 },
          rating: 352,
          delta: 22,
        },
        {
          id: "widebody",
          name: "宽体套件",
          price: 1860,
          desc: "加宽轮距，提升高速稳定性。",
          stats: { speed: 4.9, accel: 5.5, grip: 4.2, offroad: 4.4, stiffness: 4.0 },
          rating: 378,
          delta: 48,
        },
      ],
    },

    performance: {
      label: "性能",
      items: [
        {
          id: "engine-tune",
          name: "引擎调校",
          price: 900,
          desc: "重写点火与喷油曲线，提升高转输出。",
          stats: { speed: 5.2, accel: 5.6, grip: 3.7, offroad: 4.5, stiffness: 3.1 },
          rating: 372,
          delta: 42,
        },
        {
          id: "race-brakes",
          name: "竞技制动",
          price: 780,
          desc: "六活塞卡钳与耐高温刹车片。",
          stats: { speed: 4.7, accel: 5.3, grip: 4.1, offroad: 4.6, stiffness: 3.2 },
          rating: 356,
          delta: 26,
        },
        {
          id: "street-suspension",
          name: "街道悬挂",
          price: 1320,
          desc: "降低车身高度，减少过弯侧倾。",
          stats: { speed: 4.8, accel: 5.4, grip: 4.4, offroad: 4.8, stiffness: 3.6 },
          rating: 366,
          delta: 36,
        },
      ],
    },

    wheels: {
      label: "车轮",
      items: [
        {
          id: "sport-rims",
          name: "运动轮毂",
          price: 640,
          desc: "轻量五辐设计，减少簧下质量。",
          stats: { speed: 4.7, accel: 5.3, grip: 3.8, offroad: 4.5, stiffness: 3.0 },
          rating: 334,
          delta: 4,
        },
        {
          id: "chrome-rims",
          name: "镀铬五辐",
          price: 720,
          desc: "经典镀铬表面，夜间反光更强。",
          stats: { speed: 4.7, accel: 5.3, grip: 3.7, offroad: 4.5, stiffness: 3.1 },
          rating: 332,
          delta: 2,
        },
        {
          id: "offroad-rims",
          name: "越野轮毂",
          price: 980,
          desc: "加厚胎壁，适合碎石与泥地。",
          stats: { speed: 4.7, accel: 5.2, grip: 3.5, offroad: 4.9, stiffness: 3.2 },
          rating: 340,
          delta: 10,
        },
      ],
    },

    interior: {
      label: "内饰",
      items: [
        {
          id: "bucket-seats",
          name: "桶形座椅",
          price: 680,
          desc: "更强的侧向支撑，长时间驾驶更稳。",
          stats: { speed: 4.7, accel: 5.3, grip: 3.6, offroad: 4.5, stiffness: 3.3 },
          rating: 336,
          delta: 6,
        },
        {
          id: "carbon-trim",
          name: "碳纤维内饰",
          price: 1240,
          desc: "仪表台、门板与中控的碳纤维饰板。",
          stats: { speed: 4.7, accel: 5.3, grip: 3.6, offroad: 4.5, stiffness: 3.4 },
          rating: 340,
          delta: 10,
        },
        {
          id: "audio-upgrade",
          name: "音响升级",
          price: 420,
          desc: "增加低音单元与隔音材料。",
          stats: { speed: 4.7, accel: 5.3, grip: 3.6, offroad: 4.5, stiffness: 3.0 },
          rating: 330,
          delta: 0,
        },
      ],
    },
  };

  const PAINTS = [
    { id: "vice-red", name: "罪恶红", hex: "#a83228", family: "red", price: 0, original: 400, finish: "亮光" },
    { id: "ocean-teal", name: "海洋青", hex: "#2b6d6b", family: "blue", price: 0, original: 400, finish: "亮光" },
    { id: "sand-beige", name: "沙丘米", hex: "#d8c48a", family: "white", price: 0, original: 400, finish: "哑光" },
    { id: "pearl-white", name: "珍珠白", hex: "#e6e2d6", family: "white", price: 780, finish: "亮光" },
    { id: "midnight-blue", name: "午夜蓝", hex: "#223a5e", family: "blue", price: 1150, finish: "亮光" },
    { id: "obsidian", name: "曜石黑", hex: "#1b1d22", family: "black", price: 0, original: 400, finish: "哑光" },
    { id: "graphite", name: "石墨灰", hex: "#5a5f66", family: "gray", price: 0, original: 400, finish: "亮光" },
    { id: "mint-green", name: "薄荷绿", hex: "#7fae83", family: "green", price: 0, original: 400, finish: "亮光" },
  ];

  /* ---------------- 状态 ---------------- */

  const state = {
    cat: "look",
    item: "respray",
    paint: "vice-red",
    appliedPaint: "vice-red",
    family: "all",
    balance: 1442,
    owned: new Set(["respray", "plate"]),
    equipped: new Set(["respray"]),
  };

  PAINTS.forEach(function (p) {
    if (p.price === 0) state.owned.add(p.id);
  });

  /* ---------------- DOM ---------------- */

  const el = {
    balance: document.getElementById("balance"),
    railTitle: document.getElementById("railTitle"),
    railList: document.getElementById("railList"),
    railPage: document.getElementById("railPage"),
    stats: document.getElementById("stats"),
    rating: document.getElementById("rating"),
    ratingDelta: document.getElementById("ratingDelta"),
    priceBadge: document.getElementById("priceBadge"),
    priceMoney: document.getElementById("priceMoney"),
    partName: document.getElementById("partName"),
    partFinish: document.getElementById("partFinish"),
    partFinishText: document.getElementById("partFinishText"),
    partDesc: document.getElementById("partDesc"),
    paintOnly: document.getElementById("paintOnly"),
    paintCount: document.getElementById("paintCount"),
    swatches: document.getElementById("swatches"),
    swatchProgress: document.getElementById("swatchProgress"),
    swatchNext: document.getElementById("swatchNext"),
    families: document.getElementById("families"),
    stateTag: document.getElementById("stateTag"),
    buyBtn: document.getElementById("buyBtn"),
    buyLabel: document.getElementById("buyLabel"),
    backBtn: document.getElementById("backBtn"),
    toast: document.getElementById("toast"),
    carStage: document.getElementById("carStage"),
    tabs: Array.prototype.slice.call(document.querySelectorAll(".tab")),
  };

  /* ---------------- 工具 ---------------- */

  function formatMoney(n) {
    return "$" + n.toLocaleString("en-US");
  }

  function catKeys() {
    return Object.keys(CATEGORIES);
  }

  function currentCat() {
    return CATEGORIES[state.cat];
  }

  function currentItem() {
    return currentCat().items.find(function (i) {
      return i.id === state.item;
    });
  }

  function currentPaint() {
    return PAINTS.find(function (p) {
      return p.id === state.paint;
    });
  }

  function appliedPaint() {
    return PAINTS.find(function (p) {
      return p.id === state.appliedPaint;
    }) || PAINTS[0];
  }

  function isPaintMode() {
    var item = currentItem();
    return !!(item && item.paint);
  }

  function paintTarget() {
    var paint = isPaintMode() ? currentPaint() : appliedPaint();
    var price = isPaintMode() ? paint.price : 0;
    return { paint: paint, price: price };
  }

  function isOwned(id) {
    return state.owned.has(id);
  }

  function isApplied(id) {
    return isPaintMode() ? state.appliedPaint === id : state.equipped.has(id);
  }

  var toastTimer = 0;

  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove("is-visible");
    }, 1900);
  }

  function applyCarPaint(hex) {
    document.documentElement.style.setProperty("--paint", hex);
  }

  /* ---------------- 渲染 ---------------- */

  function renderWallet() {
    el.balance.textContent = formatMoney(state.balance);
  }

  function renderTabs() {
    el.tabs.forEach(function (tab) {
      var active = tab.dataset.cat === state.cat;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function renderRail() {
    var cat = currentCat();
    var keys = Object.keys(CATEGORIES);

    el.railTitle.textContent = cat.label;
    el.railPage.textContent = keys.indexOf(state.cat) + 1 + " / " + keys.length;

    el.railList.innerHTML = "";
    cat.items.forEach(function (item, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rail__item" + (item.id === state.item ? " is-active" : "");
      btn.dataset.id = item.id;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", item.id === state.item ? "true" : "false");
      btn.style.animationDelay = index * 28 + "ms";

      var label = document.createElement("span");
      label.textContent = item.name;
      btn.appendChild(label);

      var meta = document.createElement("em");
      var numericMeta = false;
      if (item.paint) {
        meta.textContent = "色板";
      } else if (isOwned(item.id)) {
        meta.textContent = "已拥有";
      } else {
        meta.textContent = formatMoney(item.price);
        numericMeta = true;
      }
      if (numericMeta) meta.classList.add("is-num");
      btn.appendChild(meta);

      el.railList.appendChild(btn);
    });
  }

  function renderStats() {
    var item = currentItem();
    var stats = (item && item.stats) || BASE_STATS;
    var rating = item && typeof item.rating === "number" ? item.rating : BASE_STATS.rating;
    var delta = item && typeof item.delta === "number" ? item.delta : BASE_STATS.delta;

    el.stats.innerHTML = "";

    STAT_ROWS.forEach(function (row) {
      var key = row[0];
      var value = stats[key];
      var pct = Math.max(0, Math.min(100, (value / STAT_MAX) * 100));

      var wrap = document.createElement("div");
      wrap.className = "stat";

      var label = document.createElement("span");
      label.className = "stat__label";
      label.textContent = row[1];

      var track = document.createElement("span");
      track.className = "stat__track";

      var fill = document.createElement("i");
      fill.className = "stat__fill";
      fill.style.width = pct + "%";

      var thumb = document.createElement("i");
      thumb.className = "stat__thumb";
      thumb.style.left = pct + "%";

      track.appendChild(fill);
      track.appendChild(thumb);

      var num = document.createElement("span");
      num.className = "stat__value";
      num.textContent = value.toFixed(1);

      wrap.appendChild(label);
      wrap.appendChild(track);
      wrap.appendChild(num);
      el.stats.appendChild(wrap);
    });

    el.rating.textContent = rating;
    el.ratingDelta.textContent = delta > 0 ? "+" + delta : "";
  }

  function renderSwatches() {
    var list =
      state.family === "all"
        ? PAINTS
        : PAINTS.filter(function (p) {
            return p.family === state.family;
          });

    if (isPaintMode() && !list.some(function (p) { return p.id === state.paint; }) && list.length) {
      state.paint = list[0].id;
    }

    el.swatches.innerHTML = "";

    list.forEach(function (paint, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.dataset.id = paint.id;
      btn.style.setProperty("--c", paint.hex);
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-label", paint.name);
      btn.title = paint.name + (paint.price > 0 ? " · " + formatMoney(paint.price) : " · 免费");
      if (paint.id === state.paint) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
      }
      if (isOwned(paint.id)) btn.classList.add("is-owned");
      btn.dataset.index = index;
      el.swatches.appendChild(btn);
    });

    var current = list.findIndex(function (p) {
      return p.id === state.paint;
    });
    var shown = current < 0 ? 0 : current + 1;
    el.paintCount.textContent = shown + " / " + list.length;
    el.swatchProgress.style.width =
      (list.length ? (shown / list.length) * 100 : 0) + "%";

    Array.prototype.forEach.call(el.families.querySelectorAll("button"), function (chip) {
      var active = chip.dataset.family === state.family;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });

    window.requestAnimationFrame(function () {
      var active = el.swatches.querySelector(".swatch.is-active");
      if (!active) return;
      var target = active.offsetLeft - (el.swatches.clientWidth - active.offsetWidth) / 2;
      el.swatches.scrollLeft = Math.max(0, target);
    });
  }

  function renderPart() {
    var paintMode = isPaintMode();
    var item = currentItem();
    var paint = currentPaint();

    var target = paintMode ? paint : item;
    var price = paintMode ? paint.price : item.price;
    var name = paintMode ? paint.name : item.name;
    var desc = paintMode ? "" : item.desc || "";
    var finish = paintMode ? paint.finish || "亮光" : "";

    var owned = isOwned(target.id);
    var applied = isApplied(target.id);

    /* 徽章与价格 */
    el.priceBadge.hidden = price !== 0;
    if (price === 0) {
      el.priceMoney.innerHTML = "<s>" + formatMoney((paintMode && paint.original) || 400) + "</s>";
    } else {
      el.priceMoney.textContent = formatMoney(price);
    }

    /* 标题与说明 */
    el.partName.textContent = name;

    el.partFinish.hidden = !paintMode;
    if (paintMode) {
      el.partFinishText.textContent = finish;
    }

    el.partDesc.hidden = paintMode || !desc;
    el.partDesc.textContent = desc;

    /* 色板区 */
    el.paintOnly.hidden = !paintMode;
    if (paintMode) renderSwatches();

    /* 状态标签 */
    var tagText;
    var tagClass = "";
    if (owned && applied) {
      tagText = "已装备";
      tagClass = "tag--owned";
    } else if (owned) {
      tagText = paintMode ? "已拥有" : "已购买";
      tagClass = "tag--owned";
    } else if (price > state.balance) {
      tagText = "现金不足";
      tagClass = "tag--insufficient";
    } else {
      tagText = "未拥有";
    }
    el.stateTag.textContent = tagText;
    el.stateTag.className = "tag" + (tagClass ? " " + tagClass : "");

    /* 购买按钮 */
    var label;
    var disabled = false;
    var ariaDisabled = false;

    if (owned && applied) {
      label = "已装备";
      disabled = true;
      ariaDisabled = true;
    } else if (owned) {
      label = paintMode ? "应用" : "装备";
    } else if (price > state.balance) {
      label = "购买";
      ariaDisabled = true;
    } else {
      label = "购买";
    }

    el.buyLabel.textContent = label;
    el.buyBtn.disabled = disabled;
    el.buyBtn.setAttribute("aria-disabled", ariaDisabled ? "true" : "false");

    /* 车辆预览 */
    applyCarPaint(paintMode ? paint.hex : appliedPaint().hex);
  }

  function render() {
    renderTabs();
    renderRail();
    renderStats();
    renderPart();
    renderWallet();
  }

  /* ---------------- 交互 ---------------- */

  function selectItem(id) {
    state.item = id;
    render();
  }

  function stepItem(dir) {
    var list = currentCat().items;
    var index = list.findIndex(function (i) {
      return i.id === state.item;
    });
    var next = (index + dir + list.length) % list.length;
    state.item = list[next].id;
    render();
  }

  function stepCategory(dir) {
    var keys = catKeys();
    var index = keys.indexOf(state.cat);
    var next = (index + dir + keys.length) % keys.length;
    switchCategory(keys[next]);
  }

  function switchCategory(key) {
    if (!CATEGORIES[key]) return;
    state.cat = key;
    state.item = CATEGORIES[key].items[0].id;
    state.family = "all";
    render();
  }

  function selectPaint(id) {
    if (!isPaintMode()) return;
    if (!isOwned(id)) {
      var paint = PAINTS.find(function (p) { return p.id === id; });
      if (paint && paint.price > state.balance) {
        state.paint = id;
        renderPart();
        toast("现金不足 · " + formatMoney(paint.price) + "（余额 " + formatMoney(state.balance) + "）");
        return;
      }
    }
    state.paint = id;
    renderPart();
    renderSwatches();
  }

  function buy() {
    var paintMode = isPaintMode();
    var item = currentItem();
    var paint = currentPaint();
    var target = paintMode ? paint : item;
    var price = paintMode ? paint.price : item.price;
    var owned = isOwned(target.id);
    var applied = isApplied(target.id);

    if (owned && applied) {
      toast("「" + target.name + "」已装备");
      return;
    }

    if (!owned && price > state.balance) {
      toast("现金不足 · 还差 " + formatMoney(price - state.balance));
      return;
    }

    if (owned) {
      equip(target.id);
      toast("已装备「" + target.name + "」");
    } else {
      state.balance -= price;
      state.owned.add(target.id);
      equip(target.id);
      toast("已购买并装备「" + target.name + "」· " + formatMoney(price));
    }

    render();
  }

  function equip(id) {
    if (isPaintMode()) {
      state.appliedPaint = id;
    } else {
      state.equipped.add(id);
    }
  }

  /* 事件委托 */
  el.tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchCategory(tab.dataset.cat);
    });
  });

  el.railList.addEventListener("click", function (event) {
    var btn = event.target.closest(".rail__item");
    if (!btn) return;
    selectItem(btn.dataset.id);
  });

  el.swatches.addEventListener("click", function (event) {
    var btn = event.target.closest(".swatch");
    if (!btn) return;
    selectPaint(btn.dataset.id);
  });

  el.swatchNext.addEventListener("click", function () {
    el.swatches.scrollBy({ left: el.swatches.clientWidth * 0.8, behavior: "smooth" });
  });

  el.families.addEventListener("click", function (event) {
    var chip = event.target.closest("button[data-family]");
    if (!chip) return;
    state.family = chip.dataset.family;
    renderSwatches();
    if (isPaintMode()) renderPart();
  });

  el.buyBtn.addEventListener("click", buy);

  el.backBtn.addEventListener("click", function () {
    toast("这是单界面风格展示，返回仅作示意");
  });

  window.addEventListener("keydown", function (event) {
    var tag = (event.target && event.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        stepItem(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        stepItem(-1);
        break;
      case "ArrowRight":
        event.preventDefault();
        stepCategory(1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        stepCategory(-1);
        break;
      case "Enter":
        event.preventDefault();
        buy();
        break;
      case "Escape":
        toast("这是单界面风格展示");
        break;
      default:
        if (/^[1-8]$/.test(event.key) && isPaintMode()) {
          var visible = Array.prototype.slice.call(el.swatches.querySelectorAll(".swatch"));
          var target = visible[Number(event.key) - 1];
          if (target) selectPaint(target.dataset.id);
        }
    }
  });

  /* ---------------- 启动 ---------------- */

  applyCarPaint(appliedPaint().hex);
  render();
})();
