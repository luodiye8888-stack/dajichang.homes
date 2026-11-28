/* 大机场 · 机械翻页航班大屏与触感交互引擎 (无外部依赖) */
(function () {
  "use strict";

  // 1. 移动端导航开关
  var menuBtn = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 2. 顶部大屏实时时钟
  var clockEl = document.getElementById("boardClock");
  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    var h = String(now.getHours()).padStart(2, "0");
    var m = String(now.getMinutes()).padStart(2, "0");
    var s = String(now.getSeconds()).padStart(2, "0");
    clockEl.textContent = "系统时刻 " + h + ":" + m + ":" + s;
  }
  if (clockEl) {
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 通用机械翻页辅助函数：快速翻动后定格目标值
  var scramblePool = "0123456789专线直连极速畅通稳低";
  function flipTile(el, targetText, delayMs) {
    if (!el) return;
    setTimeout(function () {
      el.classList.remove("is-flipping");
      void el.offsetWidth;
      el.classList.add("is-flipping");

      var ticks = 0;
      var maxTicks = 4;
      var timer = setInterval(function () {
        ticks++;
        if (ticks < maxTicks) {
          var dummy = "";
          var len = Math.min(targetText.length, 6);
          for (var i = 0; i < len; i++) {
            dummy += scramblePool.charAt(Math.floor(Math.random() * scramblePool.length));
          }
          el.textContent = dummy;
        } else {
          clearInterval(timer);
          el.textContent = targetText;
        }
      }, 42);
    }, delayMs || 0);
  }

  // 3. 首屏机械翻页航班大屏数据与切换
  var boardData = {
    asia: [
      { dest: "中国香港 · 专线一", proto: "双层加密专线", ping: "18 毫秒", speed: "980 兆/秒", status: "准点直达", tone: "green" },
      { dest: "新加坡 · 极速枢纽", proto: "低延迟直连", ping: "34 毫秒", speed: "920 兆/秒", status: "准点直达", tone: "green" },
      { dest: "日本东京 · 骨干节点", proto: "智能加速通道", ping: "41 毫秒", speed: "890 兆/秒", status: "极速秒开", tone: "green" },
      { dest: "中国台湾 · 影音专线", proto: "双层加密专线", ping: "26 毫秒", speed: "940 兆/秒", status: "准点直达", tone: "green" },
      { dest: "韩国首尔 · 电竞直连", proto: "电竞低抖动线", ping: "38 毫秒", speed: "860 兆/秒", status: "低延迟稳", tone: "amber" }
    ],
    west: [
      { dest: "美国洛杉矶 · 精品入口", proto: "跨境精品中转", ping: "128 毫秒", speed: "810 兆/秒", status: "准点直达", tone: "green" },
      { dest: "美国圣何塞 · 科研专线", proto: "双层加密专线", ping: "132 毫秒", speed: "790 兆/秒", status: "极速秒开", tone: "green" },
      { dest: "英国伦敦 · 欧洲枢纽", proto: "智能加速通道", ping: "154 毫秒", speed: "720 兆/秒", status: "稳定运行", tone: "amber" },
      { dest: "德国法兰克福 · 商旅线", proto: "跨境精品中转", ping: "148 毫秒", speed: "750 兆/秒", status: "准点直达", tone: "green" },
      { dest: "加拿大温哥华 · 北美线", proto: "低延迟直连", ping: "136 毫秒", speed: "760 兆/秒", status: "稳定运行", tone: "amber" }
    ],
    media: [
      { dest: "香港影音 · 超清解锁", proto: "原生住宅出口", ping: "21 毫秒", speed: "950 兆/秒", status: "全片库通", tone: "green" },
      { dest: "日本影音 · 动画专线", proto: "原生住宅出口", ping: "43 毫秒", speed: "880 兆/秒", status: "超清无缓冲", tone: "green" },
      { dest: "新加坡智能 · 对话专线", proto: "高纯净度出口", ping: "35 毫秒", speed: "910 兆/秒", status: "直连响应", tone: "green" },
      { dest: "美西影音 · 直播推流", proto: "大带宽上行线", ping: "129 毫秒", speed: "840 兆/秒", status: "满速解锁", tone: "amber" },
      { dest: "台湾影音 · 剧集专线", proto: "原生住宅出口", ping: "28 毫秒", speed: "930 兆/秒", status: "全片库通", tone: "green" }
    ]
  };

  var rowsContainer = document.getElementById("boardRows");
  var tabButtons = document.querySelectorAll(".board-tab");

  function renderBoard(regionKey) {
    if (!rowsContainer) return;
    var items = boardData[regionKey] || boardData.asia;
    rowsContainer.innerHTML = "";

    items.forEach(function (item, idx) {
      var row = document.createElement("div");
      row.className = "board-row";
      row.setAttribute("tabindex", "0");
      row.innerHTML =
        '<div class="flap-cell"><span class="flap-tile dest" data-target="' + item.dest + '">' + item.dest + '</span></div>' +
        '<div class="flap-cell"><span class="flap-tile" data-target="' + item.proto + '">' + item.proto + '</span></div>' +
        '<div class="flap-cell"><span class="flap-tile amber" data-target="' + item.ping + '">' + item.ping + '</span></div>' +
        '<div class="flap-cell"><span class="flap-tile" data-target="' + item.speed + '">' + item.speed + '</span></div>' +
        '<div class="flap-cell"><span class="flap-tile ' + item.tone + '" data-target="' + item.status + '">' + item.status + '</span></div>';

      rowsContainer.appendChild(row);

      var tiles = row.querySelectorAll(".flap-tile");
      tiles.forEach(function (tile, colIdx) {
        flipTile(tile, tile.getAttribute("data-target"), idx * 55 + colIdx * 32);
      });

      function triggerRowFlip() {
        var rTiles = row.querySelectorAll(".flap-tile");
        rTiles.forEach(function (tile, colIdx) {
          flipTile(tile, tile.getAttribute("data-target"), colIdx * 28);
        });
      }

      row.addEventListener("mouseenter", triggerRowFlip);
      row.addEventListener("click", triggerRowFlip);
    });
  }

  if (rowsContainer && tabButtons.length) {
    renderBoard("asia");
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tabButtons.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        renderBoard(btn.getAttribute("data-region"));
      });
    });
  }

  // 4. 套餐区物理拨动开关与翻页价格联动
  var rocker = document.getElementById("billingRocker");
  var labelMonthly = document.getElementById("labelMonthly");
  var labelAnnual = document.getElementById("labelAnnual");
  var priceContainers = document.querySelectorAll(".price-flaps");

  function renderPriceDigits(container, priceStr, animate) {
    var chars = String(priceStr).split("");
    container.innerHTML = "";
    chars.forEach(function (ch, idx) {
      var span = document.createElement("span");
      span.className = "price-digit";
      span.textContent = ch;
      container.appendChild(span);
      if (animate) {
        flipTile(span, ch, idx * 45);
      }
    });
  }

  function applyBillingMode(isAnnual, animate) {
    if (!rocker) return;
    rocker.setAttribute("aria-checked", String(isAnnual));
    if (labelMonthly) labelMonthly.classList.toggle("active", !isAnnual);
    if (labelAnnual) labelAnnual.classList.toggle("active", isAnnual);

    priceContainers.forEach(function (box) {
      var val = isAnnual ? box.getAttribute("data-annual") : box.getAttribute("data-monthly");
      renderPriceDigits(box, val, animate);
      var card = box.closest(".plan-card");
      if (card) {
        var sub = card.querySelector(".plan-subnote");
        if (sub) {
          sub.textContent = isAnnual
            ? sub.getAttribute("data-annual-note")
            : sub.getAttribute("data-monthly-note");
        }
      }
    });
  }

  if (rocker && priceContainers.length) {
    applyBillingMode(false, false);
    rocker.addEventListener("click", function () {
      var current = rocker.getAttribute("aria-checked") === "true";
      applyBillingMode(!current, true);
    });
    if (labelMonthly) {
      labelMonthly.addEventListener("click", function () {
        applyBillingMode(false, true);
      });
    }
    if (labelAnnual) {
      labelAnnual.addEventListener("click", function () {
        applyBillingMode(true, true);
      });
    }
  }

  // 5. 常见问题手风琴
  var faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      if (!item) return;
      var opened = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(opened));
    });
  });

  // 6. 独立地区可用性检测页交互引擎 (xianlu-zhenduan.html)
  var diagForm = document.getElementById("diagEngine");
  if (diagForm) {
    var state = {
      env: "home",
      symptom: "gfw_block",
      region: "cn_mainland"
    };

    var optionButtons = diagForm.querySelectorAll(".diag-opt");
    optionButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.getAttribute("data-group");
        var val = btn.getAttribute("data-val");
        state[group] = val;
        diagForm.querySelectorAll('.diag-opt[data-group="' + group + '"]').forEach(function (b) {
          b.classList.remove("selected");
        });
        btn.classList.add("selected");
      });
    });

    var runBtn = document.getElementById("runDiagBtn");
    var resType = document.getElementById("diagTypeFlap");
    var resSuit = document.getElementById("diagSuitFlap");
    var resProto = document.getElementById("diagProtoFlap");
    var resExplain = document.getElementById("diagExplain");

    function evaluateDiagnosis() {
      var typeText = "";
      var typeTone = "amber";
      var suitText = "";
      var suitTone = "green";
      var protoText = "";
      var html = "";

      var isManagedLan = state.env === "corp" || state.env === "campus" || state.env === "hotel";
      var isLanSymptom = state.symptom === "lan_reject" || state.symptom === "port_drop";

      if (isManagedLan && isLanSymptom) {
        typeText = "网络管理员主动禁止代理连接";
        typeTone = "alert";
        suitText = "需谨慎合规确认";
        suitTone = "amber";
        protoText = "建议切换蜂窝或合规审批";
        html =
          "<p><strong>核心判定：当前属于「网络管理员主动禁止代理连接」场景。</strong></p>" +
          "<p>特征解析：企业内网防火墙、高校校园网认证网关或商旅酒店路由器通常会开启深度行为审计、拦截常见代理端口或直接封禁客户端握手。这属于本地局域网管理策略限制，与跨国链路本身无关。</p>" +
          "<p><strong>实操建议：</strong>请先遵守所在单位或学校的网络管理规定；若为个人合法移动办公，可先切换至手机个人热点或家庭宽带复测。如果切换个人网络后立刻恢复秒开，即可 100% 确认是局域网网关限制。</p>";
      } else if (state.region === "overseas") {
        typeText = "常规国际直连网络";
        typeTone = "green";
        suitText = "适合按需加速";
        suitTone = "green";
        protoText = "区域影音与游戏优化";
        html =
          "<p><strong>核心判定：您当前处于海外常规网络环境，未检测到跨境防火墙阻断。</strong></p>" +
          "<p>特征解析：若在海外仍遇到特定站点打不开，多数为目标平台地区版权限制，或本地公共无线网络设置了端口策略。</p>" +
          "<p><strong>实操建议：</strong>如需解锁特定地区流媒体、降低跨洲游戏延迟或保护公共无线网隐私，可选择大机场原生住宅节点进行定向加速。</p>";
      } else {
        typeText = "受到中国防火长城跨境连接限制";
        typeTone = "amber";
        suitText = "高度适合开启专线代理";
        suitTone = "green";
        protoText = "推荐双层加密跨境专线";
        html =
          "<p><strong>核心判定：当前属于「受到中国防火长城跨境连接限制」场景。</strong></p>" +
          "<p>特征解析：在家庭宽带或个人移动数据下，出现海外站点连接超时、域名解析被污染、晚高峰跨海出口丢包限速等现象，属于典型的跨境网络出口限制，并非本地路由器管理员拦截。</p>" +
          "<p><strong>实操建议：</strong>此类环境非常适合使用具备国内精品入口中转与双层加密隧道的大机场专线服务，可有效规避公网国际出口拥堵，实现亚太节点低延迟直达与超清影音秒开。</p>";
      }

      if (resType) {
        resType.className = "flap-tile " + typeTone;
        flipTile(resType, typeText, 40);
      }
      if (resSuit) {
        resSuit.className = "flap-tile " + suitTone;
        flipTile(resSuit, suitText, 120);
      }
      if (resProto) {
        resProto.className = "flap-tile amber";
        flipTile(resProto, protoText, 200);
      }
      if (resExplain) {
        resExplain.innerHTML = html;
      }
    }

    if (runBtn) {
      runBtn.addEventListener("click", evaluateDiagnosis);
    }
    evaluateDiagnosis();
  }
})();
