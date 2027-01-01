/* =====================================================================
   CCNA 200-301 All-in-One — Offline Concept Visuals & Multi-Way Explainer
   - 22 custom theme-aware SVG diagrams covering 100% of 3,278 cards
   - 3 instant ways to understand every question:
       1. 🎨 圖解觀念 (Theme-aware SVG diagram + live card IP/CLI callouts)
       2. 💡 白話比喻 (Everyday analogy + 3 exam memory rules)
       3. 🎯 秒懂拆解 (Card-specific 3-step Question → Answer → Trap walkthrough)
   - Mounts inside Study Solution column & Quick-Peek modal (zero duplication)
   - 100% offline, zero external API calls, uses CSS design tokens only
   ===================================================================== */
window.__CCNA_START_CONCEPT_VISUALS__ = function () {
  "use strict";

  var TAB_PREF_KEY = "ccna_cv_tab_v1";
  var activeTabPref = "SVG"; // "SVG" | "ANALOGY" | "STEPS"
  try {
    var saved = localStorage.getItem(TAB_PREF_KEY);
    if (saved === "SVG" || saved === "ANALOGY" || saved === "STEPS") activeTabPref = saved;
  } catch (e) {}

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clip(s, n) {
    var t = String(s || "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    return t.length > n ? (t.slice(0, n - 1) + "…") : t;
  }

  function stripMd(s) {
    return String(s || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*\n]+)\*/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  function extractDynContext(c) {
    var raw = [c.topic || "", c.core_en || "", c.cli || "", c.en_q || ""].join(" ");
    var cidrs = [];
    var mCidr = raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\/\d{1,2}\b/g) || [];
    for (var i = 0; i < mCidr.length; i++) {
      if (cidrs.indexOf(mCidr[i]) === -1) cidrs.push(mCidr[i]);
      if (cidrs.length >= 2) break;
    }
    var ips = [];
    var mIp = raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [];
    for (var j = 0; j < mIp.length; j++) {
      var ip = mIp[j];
      if (ip === "0.0.0.0" || ip === "255.255.255.255") continue;
      if (ips.indexOf(ip) === -1) ips.push(ip);
      if (ips.length >= 4) break;
    }
    // Prefer a specific host IP (not ending in .0) as the primary target IP
    ips.sort(function (a, b) {
      var aZero = /\.0$/.test(a) ? 1 : 0;
      var bZero = /\.0$/.test(b) ? 1 : 0;
      return aZero - bZero;
    });
    ips = ips.slice(0, 3);
    var prefixMatch = raw.match(/\/([1-3]?\d)\b/);
    var prefix = prefixMatch ? ("/" + prefixMatch[1]) : "";
    var cliLine = "";
    if (c.cli && String(c.cli).trim()) {
      cliLine = clip(String(c.cli).split(/\r?\n/)[0].trim(), 48);
    }
    var v6Match = raw.match(/\b(?:fe80|ff02|fc00|fd00|2001):[0-9a-fA-F:]{0,20}(?:\/\d{1,3})?/i);
    var v6 = v6Match ? clip(v6Match[0], 26) : "";
    var vlanMatch = raw.match(/\bvlan\s+(\d{1,4})\b/i);
    var vlan = vlanMatch ? ("VLAN " + vlanMatch[1]) : "";
    return {
      cidrs: cidrs,
      ips: ips,
      prefix: prefix,
      cli: cliLine,
      v6: v6,
      vlan: vlan
    };
  }

  /* ---------- SVG Helper Primitives (CSS token colors for Light/Dark/Eye-Care) ---------- */
  var FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','PingFang TC','Noto Sans TC',sans-serif";
  var MONO = "'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace";

  function svgOpen(ariaLabel) {
    return '<svg class="cv-svg" viewBox="0 0 640 210" width="640" height="210" role="img" aria-label="' + esc(ariaLabel) + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<marker id="cvArrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/></marker>'
      + '<marker id="cvArrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--green-solid)"/></marker>'
      + '<marker id="cvArrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--amber-solid)"/></marker>'
      + '<marker id="cvArrMuted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--muted)"/></marker>'
      + '</defs>'
      + '<rect x="1" y="1" width="638" height="208" rx="14" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>';
  }

  function box(x, y, w, h, title, sub, tone) {
    var fill = "var(--bg-panel)", stroke = "var(--border-strong)", tCol = "var(--text)", sCol = "var(--muted)";
    if (tone === "accent") { fill = "var(--accent-soft)"; stroke = "var(--accent)"; tCol = "var(--accent-text)"; }
    else if (tone === "green") { fill = "var(--green-bg)"; stroke = "var(--green-solid)"; tCol = "var(--green)"; }
    else if (tone === "amber") { fill = "var(--amber-bg)"; stroke = "var(--amber-solid)"; tCol = "var(--amber)"; }
    else if (tone === "red") { fill = "var(--red-bg)"; stroke = "var(--red-solid)"; tCol = "var(--red)"; }
    else if (tone === "purple") { fill = "var(--purple-bg)"; stroke = "var(--purple)"; tCol = "var(--purple)"; }
    var cy = sub ? (y + h / 2 - 5) : (y + h / 2 + 4);
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>'
      + '<text x="' + (x + w / 2) + '" y="' + cy + '" text-anchor="middle" font-family="' + FONT + '" font-size="12" font-weight="700" fill="' + tCol + '">' + esc(title) + '</text>';
    if (sub) {
      out += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 12) + '" text-anchor="middle" font-family="' + MONO + '" font-size="10" fill="' + sCol + '">' + esc(sub) + '</text>';
    }
    return out;
  }

  function headerTitle(text, rightTag) {
    var out = '<text x="20" y="26" font-family="' + FONT + '" font-size="12" font-weight="800" fill="var(--text)">' + esc(text) + '</text>';
    if (rightTag) {
      out += '<text x="620" y="26" text-anchor="end" font-family="' + MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-text)">' + esc(clip(rightTag, 30)) + '</text>';
    }
    return out;
  }

  function pill(x, y, w, text, tone) {
    var fill = "var(--bg-inset)", tCol = "var(--muted)", stroke = "var(--border)";
    if (tone === "accent") { fill = "var(--accent-soft)"; tCol = "var(--accent-text)"; stroke = "var(--accent-border)"; }
    else if (tone === "green") { fill = "var(--green-bg)"; tCol = "var(--green)"; stroke = "var(--green-border)"; }
    else if (tone === "amber") { fill = "var(--amber-bg)"; tCol = "var(--amber)"; stroke = "var(--amber-border)"; }
    else if (tone === "red") { fill = "var(--red-bg)"; tCol = "var(--red)"; stroke = "var(--red-border)"; }
    else if (tone === "purple") { fill = "var(--purple-bg)"; tCol = "var(--purple)"; stroke = "var(--purple-border)"; }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="22" rx="11" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>'
      + '<text x="' + (x + w / 2) + '" y="' + (y + 15) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="700" fill="' + tCol + '">' + esc(text) + '</text>';
  }

  function arrow(x1, y1, x2, y2, color, marker, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || "var(--accent)") + '" stroke-width="2"'
      + (dashed ? ' stroke-dasharray="5 4"' : '')
      + (marker ? (' marker-end="url(#' + marker + ')"') : '') + '/>';
  }

  function footNote(text) {
    return '<text x="320" y="194" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="600" fill="var(--muted)">' + esc(clip(text, 70)) + '</text>';
  }

  /* ---------- 22 CCNA 200-301 Concept Archetypes ---------- */
  var ARCHETYPES = [
    {
      id: "LPM_ROUTING",
      badge: "路由決策 · 最長前綴比對 / AD",
      re: /\b(longest prefix|routing table|show ip route|administrative distance|\bad\b|static route|floating static|default route|0\.0\.0\.0|next-hop|gateway of last resort|rib|fib|cef|metric)\b/,
      svg: function (c, d) {
        var targetIp = d.ips[0] || "10.10.13.214";
        return svgOpen("路由表最長前綴比對圖解")
          + headerTitle("路由選擇優先序：先看前綴長度 (LPM)，再看 AD，最後看 Metric", targetIp)
          + box(22, 66, 130, 56, "目的 IP 封包", targetIp, "accent")
          + arrow(152, 94, 198, 94, "var(--accent)", "cvArrBlue")
          + '<rect x="200" y="42" width="246" height="122" rx="12" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.2"/>'
          + '<text x="323" y="60" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="700" fill="var(--muted)">路由表候選條目（由精確到寬鬆）</text>'
          + box(214, 68, 218, 26, "1) /28 或 /29（前綴最長 ✓ 勝出）", "", "green")
          + box(214, 100, 218, 24, "2) /25 或 /24（較寬鬆 · 略過）", "", "")
          + box(214, 130, 218, 24, "3) 0.0.0.0/0（預設路由 · 最後保底）", "", "amber")
          + arrow(446, 81, 492, 81, "var(--green-solid)", "cvArrGreen")
          + box(494, 54, 126, 56, "最佳路徑轉發", "查 FIB / CEF", "green")
          + box(494, 122, 126, 40, "AD 越小越可信", "C:0 S:1 O:110", "purple")
          + footNote("鐵律：前綴相同時才比 AD（Static 1 < EIGRP 90 < OSPF 110 < RIP 120）");
      },
      analogyTitle: "📬 寄信寫地址：越精確的門牌，郵差越優先照送",
      analogyStory: "路由器查路由表就像郵差看寄件指示：如果有「台北市信義區松仁路 100 號（/32）」就一定照這條走，不會去理會「台北市（/16）」或「其他全部寄總局（0.0.0.0/0）」。就算小路比較遠，只要地址寫得更精確（遮罩數字越大）就絕對勝出！",
      takeaways: [
        "轉發封包永遠先比「最長前綴匹配 LPM」（/29 贏 /25 贏 /24 贏 /0）。",
        "只有「完全相同的網段＋遮罩」同時存在，才比較 AD（越小越優先）。",
        "Floating Static Route 靠調高 AD（如 AD 5 > OSPF 110）平時待命、斷線接手。"
      ]
    },
    {
      id: "OSPF",
      badge: "動態路由 · OSPF 鄰居與 DR/BDR",
      re: /\b(ospf|lsa|lsdb|dr\/bdr|\bdr\b|\bbdr\b|area 0|hello|dead timer|reference-bandwidth|router-id|point-to-point|broadcast network|spf|dijkstra)\b/,
      svg: function (c, d) {
        return svgOpen("OSPF 鄰居狀態機與 DR/BDR 圖解")
          + headerTitle("OSPF 狀態機：Down → Full（Area 0 骨幹區 · AD 110）", d.cli || "show ip ospf neighbor")
          + box(18, 52, 78, 40, "Down", "", "")
          + arrow(96, 72, 114, 72, "var(--accent)", "cvArrBlue")
          + box(116, 52, 78, 40, "Init", "收到 Hello", "")
          + arrow(194, 72, 212, 72, "var(--accent)", "cvArrBlue")
          + box(214, 52, 86, 40, "2-Way", "選 DR/BDR", "amber")
          + arrow(300, 72, 318, 72, "var(--accent)", "cvArrBlue")
          + box(320, 52, 92, 40, "ExStart/Ex", "比 MTU/DBD", "purple")
          + arrow(412, 72, 430, 72, "var(--accent)", "cvArrBlue")
          + box(432, 52, 86, 40, "Loading", "LSR/LSU", "")
          + arrow(518, 72, 536, 72, "var(--green-solid)", "cvArrGreen")
          + box(538, 52, 84, 40, "FULL ✓", "LSDB 同步", "green")
          + pill(24, 118, 186, "Hello 10s / Dead 40s (LAN)", "accent")
          + pill(224, 118, 192, "Cost = 參考頻寬 ÷ 介面頻寬", "purple")
          + pill(430, 118, 186, "多播 224.0.0.5 / .6", "green")
          + footNote("DR 選舉：Priority 最大（0=不參與）→ Router-ID 最大（不搶佔！）");
      },
      analogyTitle: "🗣️ 班級點名與班長：先對齊暗號，再跟班長同步筆記",
      analogyStory: "兩台 OSPF 路由器就像同班同學：每 10 秒互相揮手（Hello）確認「Area、Hello/Dead 計時器、子網遮罩、認證」全部一致才當朋友（2-Way）；接著由班長（DR）與副班長（BDR）統一收發筆記（LSA），避免所有人吵成一團，最後大家筆記本（LSDB）一模一樣（Full）。",
      takeaways: [
        "Broadcast 網路上，DROther 之間只停在 2-Way，這是完全正常的！",
        "卡在 ExStart/Exchange 通常是介面 MTU 不一致；卡在 Init/Down 先查 Hello/Area/遮罩。",
        "DR 選舉不會搶佔（Non-preemptive），且 Router-ID 優先順序：手動 > 最高 Loopback > 最高實體 IP。"
      ]
    },
    {
      id: "EIGRP_RIP_BGP",
      badge: "動態路由 · EIGRP / RIP / BGP",
      re: /\b(eigrp|feasible|successor|reported distance|dual|\brip\b|hop count|bgp|autonomous system|distance vector|link-state)\b/,
      svg: function (c, d) {
        return svgOpen("路由協定 AD 與特性比較圖解")
          + headerTitle("常見動態路由協定對照（AD 越小越優先）", d.cli || "show ip protocols")
          + box(24, 52, 182, 108, "EIGRP（混合型）", "AD 90 · 224.0.0.10", "accent")
          + pill(42, 114, 146, "DUAL · Successor 主路", "green")
          + box(229, 52, 182, 108, "RIPv2（距離向量）", "AD 120 · Hop ≤ 15", "amber")
          + pill(247, 114, 146, "16 Hop 視為不可達", "red")
          + box(434, 52, 182, 108, "BGP（路徑向量）", "eBGP 20 / iBGP 200", "purple")
          + pill(452, 114, 146, "跨 AS 網際網路骨幹", "purple")
          + footNote("備援判定：EIGRP 的 Feasible Successor 必須滿足 AD(RD) < FD（主路總距離）");
      },
      analogyTitle: "🚗 導航 App 三種模式：算路程、數紅綠燈、還是跨國轉機",
      analogyStory: "RIP 只傻傻數「經過幾站（Hop）」，最多 15 站；EIGRP 會算頻寬加延遲，而且隨時備好一條無迴圈的備胎路（Feasible Successor）；BGP 則像跨國航空聯盟，負責在不同公司／國家（AS）之間決定怎麼轉機。",
      takeaways: [
        "記熟 AD 排行榜：Connected 0 < Static 1 < eBGP 20 < EIGRP 90 < OSPF 110 < RIP 120 < iBGP 200。",
        "EIGRP 備援條件：鄰居回報距離（RD/AD）必須「嚴格小於」目前最佳距離（FD）。",
        "RIP 最大可用跳數為 15，第 16 跳代表 Unreachable。"
      ]
    },
    {
      id: "SUBNET_IPV4",
      badge: "IPv4 子網切分與定址",
      re: /\b(subnet|vlsm|cidr|broadcast address|network address|usable host|rfc 1918|private ip|class [abc]|\/2[0-9]|\/30|\/31|\/1[6-9]|ipv4 header|ttl|fragmentation|checksum|binary)\b/,
      svg: function (c, d) {
        var focus = d.cidrs[0] || d.prefix || "/26 (255.255.255.192)";
        return svgOpen("IPv4 子網與區塊切分圖解")
          + headerTitle("IPv4 32-bit 結構與區塊大小（Magic Number = 256 − 遮罩）", focus)
          + '<rect x="30" y="52" width="380" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>'
          + '<text x="220" y="72" text-anchor="middle" font-family="' + FONT + '" font-size="12" font-weight="800" fill="var(--accent-text)">網路位元 (Network Prefix · 1 的部分)</text>'
          + '<text x="220" y="88" text-anchor="middle" font-family="' + MONO + '" font-size="10" fill="var(--muted)">區分「你在哪一條街區」</text>'
          + '<rect x="416" y="52" width="194" height="44" rx="10" fill="var(--green-bg)" stroke="var(--green-solid)" stroke-width="1.5"/>'
          + '<text x="513" y="72" text-anchor="middle" font-family="' + FONT + '" font-size="12" font-weight="800" fill="var(--green)">主機位元 (Host · 0)</text>'
          + '<text x="513" y="88" text-anchor="middle" font-family="' + MONO + '" font-size="10" fill="var(--muted)">可用 IP = 2^h − 2</text>'
          + box(30, 114, 146, 52, "Network ID", "主機位全 0（不可指派）", "amber")
          + box(186, 114, 268, 52, "可用主機範圍 (Usable Hosts)", "第一筆 (+1) ～ 最後一筆 (−1)", "green")
          + box(464, 114, 146, 52, "Broadcast ID", "主機位全 1（廣播專用）", "red")
          + footNote("RFC 1918 私有位址：10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16");
      },
      analogyTitle: "🍰 把一條長吐司切成等長小塊，每塊頭尾不能給客人坐",
      analogyStory: "子網遮罩決定「一塊蛋糕有多寬（256 − 遮罩值）」。比如 /26（192）區塊大小是 64，所以網段就是 0、64、128、192。每一塊的第一格是「門牌總稱（Network）」、最後一格是「大聲公（Broadcast）」，中間全部才是能分給電腦的 IP！",
      takeaways: [
        "Block Size 快速口訣：/25→128 · /26→64 · /27→32 · /28→16 · /29→8 · /30→4。",
        "點對點專線最省 IP 用 /30（4 格扣掉頭尾剩 2 個可用 IP）。",
        "判斷是否同網段：看兩台 IP 是否落在同一個 Block Size 區間內。"
      ]
    },
    {
      id: "IPV6",
      badge: "IPv6 位址架構與 NDP",
      re: /\b(ipv6|eui-64|slaac|fe80|ff02|fc00|fd00|2001:|link-local|unique local|global unicast|anycast|solicited-node|ndp|neighbor discovery|\bra\b|\brs\b|dual stack)\b/,
      svg: function (c, d) {
        return svgOpen("IPv6 128-bit 結構與特殊前綴圖解")
          + headerTitle("IPv6 128-bit（8 組 16 進位）· 無廣播、改用 Multicast", d.v6 || "FE80::/10")
          + box(26, 52, 232, 46, "Global Prefix (48 bits)", "ISP 分配前綴 (2000::/3)", "accent")
          + box(264, 52, 108, 46, "Subnet (16)", "公司內部切網", "purple")
          + box(378, 52, 236, 46, "Interface ID (64 bits)", "主機位（SLAAC / EUI-64）", "green")
          + pill(26, 118, 138, "2000::/3 公網單播", "accent")
          + pill(172, 118, 138, "FC00::/7 私有 ULA", "purple")
          + pill(318, 118, 146, "FE80::/10 鏈路本地", "amber")
          + pill(472, 118, 142, "FF00::/8 群播", "green")
          + footNote("EUI-64 三步：MAC 拆半 → 中間塞 FF:FE → 第 7 個 bit（U/L）反轉");
      },
      analogyTitle: "📱 128 位元超長電話號碼：每條巷子還自帶一組免洗對講機",
      analogyStory: "IPv6 空間大到每粒沙都能分 IP，所以不再需要 NAT 或廣播！每張網卡一開啟就會自動給自己配一組只在同條網路有效的「鏈路本地對講機（FE80::）」，要找路由器或鄰居則改用群播（FF02::1 全節點、FF02::2 全路由器）。",
      takeaways: [
        "縮寫規則：每組前導 0 可刪；連續全 0 可寫成「::」，但整個位址只能出現一次！",
        "FF02::1 = 所有節點 · FF02::2 = 所有路由器 · FF02::5/6 = OSPF。",
        "EUI-64 記口訣：對半切、塞 FFFE、第 7 位元（從左數）0↔1 反轉。"
      ]
    },
    {
      id: "VLAN_TRUNK",
      badge: "VLAN 隔離與 802.1Q Trunk",
      re: /\b(vlan|trunk|802\.1q|dot1q|native vlan|access port|voice vlan|dtp|vtp|inter-vlan|router-on-a-stick|roas|svi|subinterface|encapsulation|tagged|untagged)\b/,
      svg: function (c, d) {
        return svgOpen("VLAN Access 與 802.1Q Trunk 標籤圖解")
          + headerTitle("VLAN 切廣播域 · 802.1Q Trunk 靠 4-Byte Tag 傳多 VLAN", d.vlan || "dot1Q Trunk")
          + box(22, 48, 118, 44, "PC-A (Access)", "VLAN 10 · 無標籤", "accent")
          + box(22, 112, 118, 44, "PC-B (Access)", "VLAN 20 · 無標籤", "purple")
          + arrow(140, 70, 186, 86, "var(--accent)", "cvArrBlue")
          + arrow(140, 134, 186, 118, "var(--purple)", "cvArrMuted")
          + box(188, 66, 98, 72, "SW1", "Access → 貼標", "")
          + arrow(286, 102, 412, 102, "var(--green-solid)", "cvArrGreen")
          + pill(296, 72, 108, "802.1Q 貼 4B 標籤", "green")
          + pill(296, 112, 108, "Native VLAN 無標", "amber")
          + box(414, 66, 98, 72, "SW2", "讀標 → 撕標送出", "")
          + arrow(512, 86, 540, 72, "var(--accent)", "cvArrBlue")
          + arrow(512, 118, 540, 132, "var(--purple)", "cvArrMuted")
          + box(542, 48, 80, 44, "VLAN 10", "無標籤", "accent")
          + box(542, 112, 80, 44, "VLAN 20", "無標籤", "purple")
          + footNote("跨 VLAN 通訊必須經過 Layer 3（Router 子介面 ROAS 或 L3 Switch SVI）");
      },
      analogyTitle: "🏷️ 行李箱轉運：同一輛貨車載多組貨物，全靠顏色貼紙分流",
      analogyStory: "Access 孔接電腦，電腦不懂 VLAN，所以進交換器前不貼標籤；Trunk 孔是交換器之間的「共用高速公路」，同時載運 VLAN 10、20 的封包，所以必須在影格中間貼上 4-Byte 的顏色貼紙（802.1Q Tag）。只有 Native VLAN 例外，過橋不貼紙！",
      takeaways: [
        "兩端 Trunk 的 Native VLAN 必須一致，否則會產生流量錯流與安全風險。",
        "DTP 協商結果：Dynamic Auto + Dynamic Auto = 不會成 Trunk（至少一邊要 Desirable 或 On）。",
        "不同 VLAN 之間無法直接 L2 互通，必須靠 L3（ROAS `encapsulation dot1Q` 或 SVI）。"
      ]
    },
    {
      id: "STP",
      badge: "STP / RSTP 防迴圈與角色選舉",
      re: /\b(stp|rstp|pvst|spanning-tree|root bridge|root port|designated port|blocking|discarding|forwarding|listening|learning|bpdu|portfast|bpdu guard|root guard|bridge id)\b/,
      svg: function (c, d) {
        return svgOpen("STP Root Bridge 與端口角色三角形圖解")
          + headerTitle("STP 防 L2 迴圈：選 Root Bridge → RP → DP → Blocking", d.cli || "show spanning-tree")
          + box(245, 42, 150, 46, "👑 Root Bridge", "最低 Pri + MAC", "green")
          + arrow(270, 88, 165, 126, "var(--green-solid)", "cvArrGreen")
          + arrow(370, 88, 475, 126, "var(--green-solid)", "cvArrGreen")
          + pill(150, 96, 56, "DP", "accent")
          + pill(434, 96, 56, "DP", "accent")
          + box(78, 126, 140, 44, "SW2 (Non-Root)", "上連埠 = RP", "accent")
          + box(422, 126, 140, 44, "SW3 (Non-Root)", "上連埠 = RP", "accent")
          + arrow(218, 148, 422, 148, "var(--amber-solid)", "", true)
          + pill(268, 136, 104, "✗ Blocked / Altn", "red")
          + pill(212, 110, 46, "DP", "accent")
          + pill(382, 110, 46, "AP", "red")
          + footNote("RSTP (802.1w) 三狀態：Discarding → Learning → Forwarding（秒級收斂）");
      },
      analogyTitle: "🌳 公園步道防繞圈：先選總站，再暫時封閉多餘的那條捷徑",
      analogyStory: "乙太網路封包沒有 TTL，一旦形成三角形就會永遠打轉塞爆網路。STP 先選出總指揮（Root Bridge，Priority+MAC 最小），其他交換器只保留最快回到總指揮的唯一入口（RP），最後把多餘的那一段暫時拉上封鎖線（Blocking），等主路斷了再立刻開門！",
      takeaways: [
        "Root Bridge 的所有端口永遠都是 Designated Port（DP · Forwarding）。",
        "每台 Non-Root 交換器只會有「1 個」Root Port（RP）；每條鏈路只會有「1 個」DP。",
        "接終端 PC 必開 PortFast 跳過等待，並搭配 BPDU Guard 防止有人亂插交換器。"
      ]
    },
    {
      id: "ETHERCHANNEL",
      badge: "EtherChannel 鏈路聚合",
      re: /\b(etherchannel|lacp|pagp|port-channel|desirable|load-balanc|bundle)\b/,
      svg: function (c, d) {
        return svgOpen("EtherChannel 聚合多條實體線圖解")
          + headerTitle("EtherChannel：多條實體線捆成 1 條邏輯 Port-Channel（免被 STP 鎖）", d.cli || "show etherchannel summary")
          + box(30, 62, 120, 84, "SW1", "Gi0/1–Gi0/4", "accent")
          + arrow(150, 74, 488, 74, "var(--accent)", "cvArrBlue")
          + arrow(150, 94, 488, 94, "var(--accent)", "cvArrBlue")
          + arrow(150, 114, 488, 114, "var(--accent)", "cvArrBlue")
          + arrow(150, 134, 488, 134, "var(--accent)", "cvArrBlue")
          + '<rect x="220" y="60" width="200" height="88" rx="44" fill="none" stroke="var(--green-solid)" stroke-width="2.2" stroke-dasharray="6 4"/>'
          + pill(252, 44, 136, "邏輯 Port-Channel 1", "green")
          + box(490, 62, 120, 84, "SW2", "Gi0/1–Gi0/4", "accent")
          + pill(40, 160, 175, "LACP (802.3ad)：Active / Passive", "accent")
          + pill(230, 160, 185, "PAgP (Cisco)：Desirable / Auto", "purple")
          + pill(430, 160, 170, "靜態 On：不協商易出錯", "amber")
          + footNote("捆綁必備條件：Speed、Duplex、VLAN/Allowed VLAN、Native VLAN 必須兩端一致");
      },
      analogyTitle: "🛣️ 四線道合併成同一條高架橋，不再被當成四條繞路封鎖",
      analogyStory: "如果直接在兩台交換器之間插 4 條線，STP 會以為有迴圈直接擋掉 3 條；EtherChannel 把 4 條線綁成「1 條四線道邏輯高速公路」，既提升頻寬、斷一條也不會中斷，而且 STP 只看到 1 條路！",
      takeaways: [
        "LACP 組合：Active+Active ✓、Active+Passive ✓、Passive+Passive ✗（沒人主動喊話）。",
        "PAgP 組合：Desirable+Desirable ✓、Desirable+Auto ✓、Auto+Auto ✗。",
        "不可混用 LACP 與 PAgP；兩端速率、雙工與 Trunk/VLAN 設定必須完全一致。"
      ]
    },
    {
      id: "SWITCH_ETH",
      badge: "L2 交換、MAC 學習與 ARP",
      re: /\b(mac address|cam table|flood|unknown unicast|broadcast|collision domain|broadcast domain|half-duplex|full-duplex|csma\/cd|fcs|crc|runt|giant|ethernet|arp|preamble|sfd|\bhub\b)\b/,
      svg: function (c, d) {
        return svgOpen("交換器 MAC 學習與轉發流程圖解")
          + headerTitle("L2 交換器鐵律：看「來源 MAC」學習，看「目的 MAC」轉發／氾濫", d.cli || "show mac address-table")
          + box(22, 60, 128, 72, "收到 Ethernet 影格", "Src → Dst MAC", "accent")
          + arrow(150, 96, 186, 96, "var(--accent)", "cvArrBlue")
          + box(188, 48, 160, 44, "① 記下 Src MAC", "寫入 CAM 表＋埠號", "green")
          + box(188, 102, 160, 44, "② 查詢 Dst MAC", "比對表內是否存在", "purple")
          + arrow(348, 114, 398, 76, "var(--green-solid)", "cvArrGreen")
          + arrow(348, 134, 398, 134, "var(--amber-solid)", "cvArrAmber")
          + box(400, 50, 218, 44, "表內有紀錄 → 單播轉發", "只從該對應埠送出 (Forward)", "green")
          + box(400, 110, 218, 44, "查無紀錄 / FF:FF → 氾濫", "除來源埠外全部複製 (Flood)", "amber")
          + footNote("碰撞域：Switch 每埠獨立切開｜廣播域：只有 Router / VLAN 才會切開");
      },
      analogyTitle: "🏨 櫃台接待：進門先記名字與房號，轉交信件找不到人就大聲廣播",
      analogyStory: "交換器就像飯店櫃台：每次有人從 1 號門進來送信，它先偷偷把「寄件人住在 1 號門」抄進名冊（MAC 表學習）；再看收件人是誰，如果名冊上有就直接送到他門口，如果還不知道（Unknown Unicast）或寫著全員公告（Broadcast），就除了寄件人門口以外全部喊一聲！",
      takeaways: [
        "未知單播（Unknown Unicast）與廣播（FF:FF:FF:FF:FF:FF）都會從「所有其他埠」氾濫送出。",
        "ARP 請求用廣播找目的 IP 的 MAC，ARP 回應用單播回傳。",
        "Switch 預設隔離碰撞域（Collision Domain），但不隔離廣播域（Broadcast Domain）。"
      ]
    },
    {
      id: "OSI_TCP_UDP",
      badge: "OSI 七層封裝與 TCP / UDP",
      re: /\b(osi|tcp\/ip|three-way handshake|\bsyn\b|\back\b|\bfin\b|windowing|flow control|segment|encapsulation|de-encapsulation|\btcp\b|\budp\b|port \d+|layer [1-7]|pdu|transport layer|session|presentation)\b/,
      svg: function (c, d) {
        return svgOpen("OSI 封裝與 TCP 三向交握圖解")
          + headerTitle("OSI 封裝方向（上 → 下打包 PDU）與 TCP vs. UDP 核心差異", "L7→L4→L3→L2→L1")
          + box(22, 48, 86, 48, "L7–L5", "Data", "")
          + arrow(108, 72, 126, 72, "var(--accent)", "cvArrBlue")
          + box(128, 48, 92, 48, "L4 傳輸", "Segment", "accent")
          + arrow(220, 72, 238, 72, "var(--accent)", "cvArrBlue")
          + box(240, 48, 88, 48, "L3 網路", "Packet (IP)", "purple")
          + arrow(328, 72, 346, 72, "var(--accent)", "cvArrBlue")
          + box(348, 48, 98, 48, "L2 連結", "Frame (MAC)", "amber")
          + arrow(446, 72, 464, 72, "var(--accent)", "cvArrBlue")
          + box(466, 48, 80, 48, "L1 實體", "Bits (0/1)", "green")
          + box(22, 114, 286, 52, "TCP（可靠 · 連線導向）", "SYN → SYN-ACK → ACK · 滑動視窗", "accent")
          + box(332, 114, 286, 52, "UDP（快速 · 無連線盡力傳送）", "DNS 53 · DHCP 67/68 · TFTP 69 · NTP 123", "amber")
          + footNote("必背 TCP 埠：SSH 22 · Telnet 23 · FTP 20/21 · HTTP 80 · HTTPS 443");
      },
      analogyTitle: "📦 寄國際包裹：一層層裝箱貼單，TCP 像掛號信、UDP 像明信片",
      analogyStory: "資料從電腦送出前要像俄羅斯娃娃一層層裝箱：L4 寫分機（Port）、L3 寫城市地址（IP）、L2 寫下個路口接駁車牌（MAC）。TCP 是「要簽收的掛號包裹」，寄之前先電話確認（SYN/SYN-ACK/ACK），漏件會重寄；UDP 是「直接丟郵筒的直播語音」，追求最快、不重傳。",
      takeaways: [
        "PDU 口訣：Data (L7-5) → Segment (L4) → Packet (L3) → Frame (L2) → Bits (L1)。",
        "TCP 三向交握：SYN → SYN+ACK → ACK；可靠重傳與流量控制（Windowing）。",
        "即時語音／視訊與簡單查詢（DNS、DHCP、TFTP、SNMP、Syslog）通常走 UDP。"
      ]
    },
    {
      id: "CABLES_PHY_POE",
      badge: "線材、光纖與 PoE 供電",
      re: /\b(fiber|single-mode|multimode|utp|straight-through|crossover|rollover|rj45|sfp|poe|802\.3af|802\.3at|802\.3bt|1000base|10gbase|attenuation|crosstalk|pinout|console|cable)\b/,
      svg: function (c, d) {
        return svgOpen("網路線材、光纖與 PoE 供電等級圖解")
          + headerTitle("實體層選材指南：同類設備 Crossover vs 異類 Straight-Through", "Copper / Fiber / PoE")
          + box(22, 48, 186, 62, "銅線 UTP (Cat5e/6)", "最長 100 公尺 · 怕干擾", "amber")
          + box(227, 48, 186, 62, "MMF 多模光纖", "LED · 橘/水藍 · 短距機房", "accent")
          + box(432, 48, 186, 62, "SMF 單模光纖", "雷射 · 黃線 · 數公里遠距", "purple")
          + box(22, 124, 186, 44, "PoE 802.3af", "15.4W（Type 1）", "green")
          + box(227, 124, 186, 44, "PoE+ 802.3at", "30W（Type 2）", "green")
          + box(432, 124, 186, 44, "PoE++ 802.3bt", "60W / 90–100W", "green")
          + footNote("傳統線序：PC↔Switch 用直通線｜Switch↔Switch / Router↔PC 用跳線（現代支援 Auto-MDIX）");
      },
      analogyTitle: "🔦 光纖就像手電筒隧道，PoE 就是把電線藏進網路線裡",
      analogyStory: "多模光纖（MMF）管道粗、用便宜 LED 跑幾百公尺機房；單模光纖（SMF）細如髮絲、用雷射光筆直射數公里不失真。而 PoE 就像一條線同時送「網路＋電源」，直接餵飽天花板上的 AP 與電話機，不用再拉插座。",
      takeaways: [
        "UTP 最大有效距離固定 100 公尺；超過就要改上光纖或中繼器。",
        "PoE 數字由小到大：802.3af (15.4W) → at (30W) → bt (60W / 100W)。",
        "Router 與 PC 同屬 DTE 端點類型，傳統接法需用 Crossover 跳線。"
      ]
    },
    {
      id: "NAT_PAT",
      badge: "NAT / PAT 位址轉換",
      re: /\b(\bnat\b|\bpat\b|overload|inside local|inside global|outside local|outside global|static nat|dynamic nat)\b/,
      svg: function (c, d) {
        return svgOpen("NAT 與 PAT 四種位址視角圖解")
          + headerTitle("NAT / PAT 位址轉換流程（記住：Local＝私網／原貌，Global＝公網）", d.cli || "show ip nat translations")
          + box(20, 62, 138, 68, "Inside Local", "私網 IP (192.168.1.10)", "accent")
          + arrow(158, 96, 210, 96, "var(--accent)", "cvArrBlue")
          + box(212, 46, 214, 100, "NAT / PAT 路由器", "替換來源 IP (+ Port)", "purple")
          + pill(242, 114, 154, "PAT overload 靠 Port 區分", "green")
          + arrow(426, 96, 478, 96, "var(--green-solid)", "cvArrGreen")
          + box(480, 62, 140, 68, "Inside Global", "公網 IP (203.0.113.5)", "green")
          + footNote("Outside Global = 外部伺服器真實公網 IP（如 8.8.8.8）｜必設 ip nat inside / outside");
      },
      analogyTitle: "🏢 公司總機轉分機：全體員工對外共用同一個代表號",
      analogyStory: "公司裡 100 位員工都有自己的內線分機（Inside Local），但打外線時電話機只顯示公司的唯一總機號碼（Inside Global），PAT（Overload）就像在總機後面貼上不同的「回撥 Port 號碼紙條」，讓回來的包裹能準確轉回對應的員工座位。",
      takeaways: [
        "口訣：Inside = 我方主機、Outside = 對方主機；Local = 轉換前、Global = 轉換後。",
        "PAT（Port Address Translation）指令尾端一定要加關鍵字 `overload`。",
        "別忘記在內網介面下 `ip nat inside`、外網介面下 `ip nat outside`。"
      ]
    },
    {
      id: "DHCP_DNS",
      badge: "DHCP DORA 與 DNS 解析",
      re: /\b(dhcp|dora|discover|offer|request|ip helper-address|relay agent|snooping|dns|aaaa|cname|mx record|lease)\b/,
      svg: function (c, d) {
        return svgOpen("DHCP DORA 四步驟與中繼圖解")
          + headerTitle("DHCP DORA 四步驟（Client UDP 68 ↔ Server UDP 67）", d.cli || "ip helper-address")
          + box(22, 54, 128, 52, "1. Discover", "Client 廣播找人", "accent")
          + arrow(150, 80, 174, 80, "var(--accent)", "cvArrBlue")
          + box(176, 54, 128, 52, "2. Offer", "Server 提議 IP", "purple")
          + arrow(304, 80, 328, 80, "var(--accent)", "cvArrBlue")
          + box(330, 54, 128, 52, "3. Request", "Client 廣播確認", "amber")
          + arrow(458, 80, 482, 80, "var(--green-solid)", "cvArrGreen")
          + box(484, 54, 134, 52, "4. ACK ✓", "Server 正式核發", "green")
          + pill(24, 124, 290, "跨網段中繼：Router 內網介面上 ip helper-address", "accent")
          + pill(326, 124, 290, "防假 Server：DHCP Snooping（只信任接 Server 的埠）", "red")
          + footNote("DNS（UDP/TCP 53）：A→IPv4｜AAAA→IPv6｜CNAME→別名｜MX→郵件主機");
      },
      analogyTitle: "🏨 辦理入住 DORA：喊一聲有空房嗎 → 櫃台報價 → 選房 → 給房卡",
      analogyStory: "新電腦開機還沒 IP，就像剛走進大廳的旅客大喊「誰能給我房間（Discover）」；櫃台回「101 號要嗎（Offer）」；旅客大聲說「我要 101 號（Request，順便通知其他櫃台不用留房）」；最後櫃台簽發房卡（ACK）。如果櫃台在隔壁棟，就要靠門口接待員（`ip helper-address`）幫你轉達！",
      takeaways: [
        "DORA 順序背熟：Discover → Offer → Request → Acknowledge。",
        "跨網段 DHCP 必須在「面向客戶端的那個 Router 介面」設定 `ip helper-address`。",
        "DHCP Snooping 預設所有孔皆為 Untrusted，只將接合法 Server/Uplink 的孔設 Trusted。"
      ]
    },
    {
      id: "SERVICES_MGMT",
      badge: "IOS CLI、NTP、Syslog 與管理協定",
      re: /\b(ntp|stratum|syslog|severity|snmp|mib|oid|trap|inform|cdp|lldp|ftp|tftp|ssh|telnet|vty|line con|banner|running-config|startup-config|nvram|flash|rom|boot)\b/,
      svg: function (c, d) {
        return svgOpen("Cisco IOS CLI 模式與記憶體階層圖解")
          + headerTitle("Cisco IOS 設定模式階梯與常見管理服務", d.cli || "copy run start")
          + box(22, 52, 126, 48, "User EXEC", "Router>", "")
          + arrow(148, 76, 174, 76, "var(--accent)", "cvArrBlue")
          + box(176, 52, 134, 48, "Privileged", "Router# (show)", "accent")
          + arrow(310, 76, 336, 76, "var(--accent)", "cvArrBlue")
          + box(338, 52, 136, 48, "Global Config", "(config)#", "purple")
          + arrow(474, 76, 500, 76, "var(--green-solid)", "cvArrGreen")
          + box(502, 52, 118, 48, "Interface", "(config-if)#", "green")
          + pill(22, 122, 142, "RAM：running-config", "amber")
          + pill(174, 122, 146, "NVRAM：startup-config", "green")
          + pill(330, 122, 140, "Syslog 0 緊急→7 除錯", "red")
          + pill(480, 122, 138, "NTP UDP 123 (Stratum)", "accent")
          + footNote("CDP (Cisco 專用) vs LLDP (跨廠牌標準)｜SSH (TCP 22 加密) 取代 Telnet (TCP 23 明碼)");
      },
      analogyTitle: "📓 廚房點餐白板（RAM）vs 永久食譜本（NVRAM）",
      analogyStory: "你打的每條設定會立刻寫進白板（`running-config`）生效，但一停電白板就擦光了；只有下 `copy run start` 或 `write` 才會抄進永久筆記本（`startup-config`）。管理網路設備時，記得 Syslog 等級數字越小越嚴重（0=火災警報、7=瑣碎除錯日誌）。",
      takeaways: [
        "Syslog 嚴重度口訣（0→7）：Every Awesome Cisco Engineer Will Need Icecream Daily。",
        "NTP Stratum 0 為原子鐘參考源，Stratum 1 直接連原子鐘，數字越小越準確。",
        "SNMP Trap 不要求對方確認；Inform 會要求 Manager 回覆 ACK（更可靠）。"
      ]
    },
    {
      id: "QOS",
      badge: "QoS 服務品質與流量整形",
      re: /\b(qos|dscp|\bef\b|af\d+|\bcos\b|marking|classification|queuing|cbwfq|llq|policing|shaping|congestion|wred|tail drop|trust boundary|phb)\b/,
      svg: function (c, d) {
        return svgOpen("QoS 分類標記與 Policing vs Shaping 圖解")
          + headerTitle("QoS 管線：分類與標記 (DSCP/CoS) → 排隊優先 (LLQ) → 限速控管", "EF = DSCP 46 (語音)")
          + box(22, 56, 132, 62, "1. 分類與標記", "信任邊界貼 DSCP", "accent")
          + arrow(154, 87, 190, 87, "var(--accent)", "cvArrBlue")
          + box(192, 56, 146, 62, "2. 佇列排隊", "LLQ 語音最優先插隊", "purple")
          + arrow(338, 72, 390, 66, "var(--red-solid)", "cvArrMuted")
          + arrow(338, 102, 390, 118, "var(--amber-solid)", "cvArrAmber")
          + box(392, 42, 226, 44, "Policing（管制）→ 直接丟包", "超標立刻 Drop · 鋸齒狀延遲低", "red")
          + box(392, 100, 226, 44, "Shaping（整形）→ 進緩衝排隊", "超標暫存 Buffer · 平滑不掉包", "amber")
          + footNote("語音黃金指標：延遲 < 150ms · 抖動 Jitter < 30ms · 掉包率 < 1%");
      },
      analogyTitle: "🚑 救護車專用道（LLQ）：Policing 直接攔車、Shaping 排隊放行",
      analogyStory: "網路塞車時，語音通話就像救護車不能等，所以會貼上 DSCP EF（46）最高優先貼紙走專用道（LLQ）。超過限速的一般流量有兩種管法：Policing 是警察直接把超速車輛轟出場（丟包）；Shaping 是匝道紅綠燈，先讓你排在緩衝車道慢慢放行（平滑但多一點延遲）。",
      takeaways: [
        "L2 802.1p CoS 只有 3 bits（0–7）放在 VLAN Tag；L3 IP DSCP 有 6 bits（0–63）。",
        "EF（DSCP 46）固定給語音 Voice；AF 給保證頻寬的重要資料。",
        "Policing（丟包、不緩衝）多用在入口/ISP；Shaping（緩衝、平滑）多用在出口。"
      ]
    },
    {
      id: "FHRP",
      badge: "FHRP 閘道冗餘 (HSRP / VRRP)",
      re: /\b(hsrp|vrrp|glbp|fhrp|virtual ip|virtual mac|active router|standby router|preempt|\bavg\b|\bavf\b)\b/,
      svg: function (c, d) {
        return svgOpen("HSRP 虛擬預設閘道備援圖解")
          + headerTitle("FHRP：兩台實體路由器共用 1 個虛擬 IP / MAC 當預設閘道", "HSRP / VRRP / GLBP")
          + box(22, 76, 126, 56, "內網 PC", "GW → 虛擬 IP", "")
          + arrow(148, 104, 214, 104, "var(--accent)", "cvArrBlue")
          + box(216, 68, 152, 72, "虛擬閘道 (VIP)", "例 10.1.1.254", "purple")
          + arrow(368, 86, 444, 66, "var(--green-solid)", "cvArrGreen")
          + arrow(368, 122, 444, 142, "var(--amber-solid)", "cvArrAmber", true)
          + box(446, 42, 170, 48, "R1 · Active（現役）", "預設 Pri 100（高者勝）", "green")
          + box(446, 118, 170, 48, "R2 · Standby（熱備援）", "斷線秒接手 · Preempt", "amber")
          + footNote("HSRP v2 群播 224.0.0.102｜VRRP 開放標準 224.0.0.18｜GLBP 支援主動負載平衡");
      },
      analogyTitle: "📞 雙機總機專線：員工永遠撥同一個號碼，主機掛了備機無縫接聽",
      analogyStory: "每台 PC 只能填一個預設閘道 IP。HSRP / VRRP 讓兩台路由器合體假裝成「同一台虛擬路由器」，平常由現役（Active）接電話；萬一它突然當機，備援（Standby）在幾秒內自動搶過同一個虛擬 IP 和 MAC，員工根本感覺不到斷線！",
      takeaways: [
        "HSRP（Cisco）狀態：Active / Standby；VRRP（標準）狀態：Master / Backup。",
        "Priority 預設 100，數值越高越優先當 Active；需開啟 `preempt` 才會在復原後搶回主控權。",
        "GLBP 是唯一原生提供「多台路由器同時負載平衡轉發」的 FHRP。"
      ]
    },
    {
      id: "ACL",
      badge: "ACL 存取控制清單",
      re: /\b(\bacl\b|access-list|wildcard|implicit deny|standard acl|extended acl|inbound|outbound|access-group)\b/,
      svg: function (c, d) {
        return svgOpen("ACL 由上而下比對與隱含拒絕圖解")
          + headerTitle("ACL 兩大鐵律：由上而下「命中即停」，底部永遠有 Implicit deny any", d.cli || "show access-lists")
          + box(22, 74, 118, 56, "進入流量", "Src/Dst IP+Port", "accent")
          + arrow(140, 102, 180, 102, "var(--accent)", "cvArrBlue")
          + '<rect x="182" y="42" width="276" height="126" rx="12" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.2"/>'
          + box(198, 52, 244, 28, "10  permit tcp ... eq 443", "", "green")
          + box(198, 86, 244, 28, "20  deny   ip  10.1.2.0 0.0.0.255 any", "", "amber")
          + box(198, 120, 244, 34, "隱含最後一行：deny any（全部擋掉！）", "", "red")
          + arrow(458, 66, 500, 66, "var(--green-solid)", "cvArrGreen")
          + arrow(458, 136, 500, 136, "var(--muted)", "cvArrMuted")
          + box(502, 46, 116, 40, "放行通過", "Permit", "green")
          + box(502, 116, 116, 40, "丟棄封包", "Drop", "red")
          + footNote("擺放原則：Standard ACL (1–99) 放靠近目的端｜Extended ACL (100–199) 放靠近來源端");
      },
      analogyTitle: "💂 夜店保鑣查名單：從第 1 行往下對，最後一條永遠寫「其餘謝絕」",
      analogyStory: "ACL 就像門口保鑣手上那張紙：進來的客人從第 1 行往下核對，只要對中其中一行就立刻決定「放行或轟走」，不再往下看；要是整張表都對不到，就自動觸發隱藏的最後一行「Implicit deny any（沒寫上名單的一律禁止）」！",
      takeaways: [
        "Wildcard Mask 是子網遮罩的反面：`0` = 必須完全相同、`1` = 不在乎（任意）。",
        "Standard 只檢查「來源 IP」，放太近來源容易誤擋其他目的地，故放「靠近目的地」。",
        "Extended 可細看來源/目的 IP 與協定/Port，放「靠近來源」省下無效頻寬。"
      ]
    },
    {
      id: "SECURITY",
      badge: "資安防禦、AAA 與 VPN",
      re: /\b(port security|sticky|violation|err-disable|\bdai\b|arp inspection|\baaa\b|radius|tacacs|802\.1x|wpa|wpa2|wpa3|aes|tkip|ipsec|vpn|gre|firewall|\bips\b|\bids\b|phishing|malware|ddos|brute|social engineering|privilege|enable secret|password|md5|sha)\b/,
      svg: function (c, d) {
        return svgOpen("L2 安全與 AAA 認證架構圖解")
          + headerTitle("CCNA 安全核心：L2 端口防禦 ＋ AAA (TACACS+ vs RADIUS) ＋ 加密", d.cli || "show port-security")
          + box(22, 48, 184, 58, "Port Security", "違規預設 Shutdown", "red")
          + pill(34, 116, 160, "Protect / Restrict / Err-dis", "amber")
          + box(228, 48, 184, 58, "TACACS+ (Cisco)", "TCP 49 · 全封包加密", "accent")
          + pill(240, 116, 160, "AAA 三權分開控管指令", "accent")
          + box(434, 48, 184, 58, "RADIUS (開放標準)", "UDP 1812 · 僅密碼加密", "purple")
          + pill(446, 116, 160, "802.1X / Wi-Fi 認證", "purple")
          + footNote("DAI 防 ARP 欺騙（需先開 DHCP Snooping）｜SSH/HTTPS/IPsec/WPA3 保護資料機密");
      },
      analogyTitle: "🛡️ 大樓門禁三道關：刷卡認人、查權限、違規直接鎖門斷電",
      analogyStory: "Port Security 像座位限綁你的門禁卡（MAC），陌生人亂插線就立刻觸發保護（預設 Shutdown 把孔鎖死進入 err-disable）；而 AAA 伺服器決定「你是誰（Authentication）、你能碰哪些指令（Authorization）、留下操作紀錄（Accounting）」。",
      takeaways: [
        "Port Security 三種違規：Protect（靜默丟棄）、Restrict（丟棄＋計數＋Syslog）、Shutdown（預設・斷埠）。",
        "TACACS+ 用 TCP 49 全加密且細控 CLI 命令；RADIUS 用 UDP 1812/1813 僅加密密碼，適合無線/802.1X。",
        "enable secret 使用強雜湊加密，優先度高於明碼/弱加密的 enable password。"
      ]
    },
    {
      id: "WIRELESS",
      badge: "無線網路、WLC 與 CAPWAP",
      re: /\b(wireless|wlan|wlc|capwap|lightweight|autonomous|flexconnect|ssid|bssid|essid|802\.11|2\.4 ghz|5 ghz|roaming|association|beacon|probe|access point|\bap\b|dbm|mimo|omni|directional)\b/,
      svg: function (c, d) {
        return svgOpen("WLC 與 Lightweight AP 的 CAPWAP 隧道圖解")
          + headerTitle("Split-MAC 架構：AP 管無線即時動作，WLC 集中管理與轉發", "CAPWAP 5246 / 5247")
          + box(22, 66, 112, 60, "Wi-Fi 終端", "2.4 / 5 GHz", "")
          + arrow(134, 96, 178, 96, "var(--accent)", "cvArrBlue", true)
          + box(180, 62, 134, 68, "Lightweight AP", "收發射頻 / Beacon", "accent")
          + arrow(314, 82, 434, 82, "var(--purple)", "cvArrMuted")
          + arrow(314, 110, 434, 110, "var(--green-solid)", "cvArrGreen", true)
          + pill(322, 54, 104, "控制 UDP 5246", "purple")
          + pill(322, 118, 104, "資料 UDP 5247", "green")
          + box(436, 62, 182, 68, "WLC 控制器", "集中配頻道/安全/漫遊", "purple")
          + footNote("2.4 GHz 互不重疊頻道固定只有：1、6、11｜FlexConnect 分點斷線仍可本地交換");
      },
      analogyTitle: "🎧 無線基地台是「前線耳麥」，WLC 才是「後台總控室」",
      analogyStory: "以前 Autonomous AP 像每間店各自開會、很難管；現代 Split-MAC 架構把 AP 變成聽指令的輕量天線，透過 CAPWAP 隧道把「管理控制（5246）」和「用戶流量（5247）」集中拉回總控室（WLC），一次設定全公司上百台 AP！",
      takeaways: [
        "CAPWAP 控制平面 UDP 5246（預設 DTLS 加密）；資料平面 UDP 5247（預設不加密）。",
        "2.4 GHz 唯一不互相干擾的三個頻道是 1、6、11；5 GHz 不重疊頻道多很多。",
        "FlexConnect（原 H-REAP）專給分公司使用：WAN 斷線時仍可讓本地員工繼續存取內網。"
      ]
    },
    {
      id: "SDN_AUTO",
      badge: "SDN 控制器、REST API 與自動化",
      re: /\b(sdn|dna center|catalyst center|controller|northbound|southbound|openflow|\brest\b|\bapi\b|crud|http|\bget\b|\bpost\b|\bput\b|\bpatch\b|\bdelete\b|json|xml|yaml|ansible|puppet|chef|terraform|agentless|playbook|manifest|cookbook|underlay|overlay|fabric|spine|leaf|virtual machine|hypervisor|container|cloud)\b/,
      svg: function (c, d) {
        return svgOpen("SDN 南北向 API 與自動化工具圖解")
          + headerTitle("SDN 集中控制架構：上接 App（Northbound），下管設備（Southbound）", "REST / JSON / YAML")
          + box(180, 40, 280, 36, "應用程式 / Python / 自動化腳本", "REST API (JSON / CRUD)", "purple")
          + arrow(320, 76, 320, 96, "var(--purple)", "cvArrMuted")
          + pill(334, 76, 138, "Northbound API (北向)", "purple")
          + box(150, 98, 340, 40, "SDN 控制器（DNA / Catalyst Center）", "集中下發策略與拓樸", "accent")
          + arrow(240, 138, 160, 158, "var(--accent)", "cvArrBlue")
          + arrow(400, 138, 480, 158, "var(--accent)", "cvArrBlue")
          + pill(255, 140, 130, "Southbound (南向)", "accent")
          + box(40, 154, 180, 28, "NETCONF / RESTCONF / OpenFlow", "", "green")
          + box(420, 154, 180, 28, "Router / Switch 網元", "", "green")
          + footNote("Ansible（Agentless・Push・YAML）｜Puppet（Pull・Manifest）｜Chef（Pull・Ruby Cookbook）");
      },
      analogyTitle: "🎼 樂團指揮家：透過北向看樂譜、南向統一指揮所有樂器",
      analogyStory: "傳統網管要一台台登入 Router 敲指令（像去每個人座位耳語）；SDN 把大腦抽出來交給控制器（指揮家），你想改規則只要透過北向 REST API 告訴指揮家，它就會用南向協定（NETCONF/OpenFlow）一次同步通知底下所有設備！",
      takeaways: [
        "CRUD 對應 HTTP：Create=POST、Read=GET、Update=PUT/PATCH、Delete=DELETE。",
        "Ansible 免裝 Agent（走 SSH、用 YAML 寫 Playbook、Push 推播）；Puppet/Chef 需裝 Agent（Pull 拉取）。",
        "JSON 用 `{}` 物件、`[]` 陣列與 `\"key\": value` 雙引號；YAML 靠縮排且不需大括號。"
      ]
    },
    {
      id: "WAN_ARCH",
      badge: "園區網路階層與 WAN 架構",
      re: /\b(wan|mpls|leased line|pppoe|metro ethernet|spine-and-leaf|three-tier|two-tier|collapsed core|access layer|distribution layer|core layer|soho|branch|campus)\b/,
      svg: function (c, d) {
        return svgOpen("園區三層架構與 Spine-Leaf 對照圖解")
          + headerTitle("網路拓樸對比：傳統三層園區架構 vs. 資料中心 Spine-and-Leaf", "Equal-Cost ECMP")
          + box(26, 48, 260, 32, "Core（高速骨幹轉發）", "", "purple")
          + box(26, 88, 260, 32, "Distribution（路由/ACL/彙整）", "", "accent")
          + box(26, 128, 260, 32, "Access（終端接入/PoE/VLAN）", "", "green")
          + pill(100, 166, 112, "傳統三層園區", "")
          + box(350, 52, 118, 36, "Spine 1", "", "purple")
          + box(490, 52, 118, 36, "Spine 2", "", "purple")
          + arrow(380, 88, 376, 124, "var(--accent)", "cvArrBlue")
          + arrow(430, 88, 480, 124, "var(--accent)", "cvArrBlue")
          + arrow(520, 88, 392, 124, "var(--accent)", "cvArrBlue")
          + arrow(570, 88, 578, 124, "var(--accent)", "cvArrBlue")
          + box(344, 126, 86, 34, "Leaf 1", "", "green")
          + box(440, 126, 86, 34, "Leaf 2", "", "green")
          + box(536, 126, 86, 34, "Leaf 3", "", "green")
          + pill(410, 166, 150, "每片 Leaf 連所有 Spine", "accent")
          + footNote("要擴充接入埠就加 Leaf（連到全部 Spine）；要擴頻寬就加 Spine");
      },
      analogyTitle: "🏙️ 百貨公司樓層（三層）vs. 對稱立交橋（Spine-Leaf）",
      analogyStory: "傳統辦公室多用「接入→彙整→核心」像公司科層；資料中心伺服器之間橫向流量（East-West）超大，所以改用 Spine-and-Leaf：每台 Leaf 都直連每台 Spine，任兩台伺服器之間永遠固定只需跳相同步數！",
      takeaways: [
        "Spine-and-Leaf 兩大鐵律：Leaf 之間不直連、Spine 之間不直連。",
        "要增加更多伺服器接口（Access Ports）→ 新增一台 Leaf 並連到每台 Spine。",
        "小型園區常將 Core 與 Distribution 合併稱為 Two-Tier（Collapsed Core）。"
      ]
    },
    {
      id: "NET_DEVICES_GEN",
      badge: "網路基礎與設備角色",
      re: /.*/,
      svg: function (c, d) {
        return svgOpen("基礎網路設備與資料流向圖解")
          + headerTitle("核心網路設備分工：從終端一路連向網際網路", d.cli || "L2 vs L3")
          + box(18, 66, 104, 62, "PC / Host", "產生資料", "")
          + arrow(122, 97, 148, 97, "var(--accent)", "cvArrBlue")
          + box(150, 66, 114, 62, "L2 Switch", "依 MAC 內網轉發", "accent")
          + arrow(264, 97, 290, 97, "var(--accent)", "cvArrBlue")
          + box(292, 66, 114, 62, "L3 Router", "依 IP 跨網段路由", "purple")
          + arrow(406, 97, 432, 97, "var(--accent)", "cvArrBlue")
          + box(434, 66, 98, 62, "Firewall", "安全過濾", "red")
          + arrow(532, 97, 558, 97, "var(--green-solid)", "cvArrGreen")
          + box(560, 66, 62, 62, "WAN", "雲端", "green")
          + footNote("記法：Switch 串起同區裝置（MAC）｜Router 連接不同網段（IP）｜Firewall 守門過濾");
      },
      analogyTitle: "🏘️ 社區小路（Switch）→ 跨城交流道（Router）→ 海關安檢（Firewall）",
      analogyStory: "同一棟辦公室電腦要互傳檔案只要靠 L2 交換器（像社區內部送快遞）；要連到別的城市或網站就必須經過 L3 路由器（交流道看 IP）；進出公司大門前再由防火牆（海關）把關哪些流量能過！",
      takeaways: [
        "L2 交換器看 MAC 位址工作，隔離碰撞域但不隔離廣播域。",
        "L3 路由器看 IP 位址工作，決定最佳路徑並切開廣播域。",
        "做 CLI 題時先確認提示字元位置：`>`（使用者）→ `#`（特權）→ `(config)#`（全域）。"
      ]
    }
  ];

  function classifyCard(c) {
    if (!c) return ARCHETYPES[ARCHETYPES.length - 1];
    var blob = [c.topic || "", c.deckLabel || "", c.en_q || "", c.core_en || "", c.cli || ""].join(" ").toLowerCase();
    for (var i = 0; i < ARCHETYPES.length - 1; i++) {
      if (ARCHETYPES[i].re.test(blob)) return ARCHETYPES[i];
    }
    return ARCHETYPES[ARCHETYPES.length - 1];
  }

  function resolveAnswerSummary(c, optOrder) {
    var LETTERS = ["A", "B", "C", "D", "E", "F"];
    if (c.options && c.options.length && c.answer && c.answer.length) {
      var ord = (optOrder && optOrder.length === c.options.length)
        ? optOrder
        : c.options.map(function (_, i) { return i; });
      return c.answer.map(function (oi) {
        var dp = ord.indexOf(oi);
        var opt = c.options[oi];
        var txt = opt ? stripMd(opt.zh || opt.en || "") : "";
        return (dp !== -1 ? (LETTERS[dp] + ". ") : "") + clip(txt, 72);
      }).join(" ／ ");
    }
    if (c.is_dd && c.dd_visual) {
      var v = c.dd_visual;
      if (v.mode === "pairs" && v.pairs && v.pairs.length) {
        return v.pairs.slice(0, 3).map(function (p) { return p.left + " → " + p.right; }).join(" ； ") + (v.pairs.length > 3 ? " …" : "");
      }
      if (v.mode === "buckets" && v.buckets && v.buckets.length) {
        return v.buckets.map(function (b) { return "[" + b.title + "] " + ((b.items || []).length) + " 項"; }).join(" · ");
      }
      if (v.mode === "steps" && v.steps && v.steps.length) {
        return "共 " + v.steps.length + " 步：" + clip(v.steps.map(function (st) { return st.en || st.zh || ""; }).join(" → "), 70);
      }
    }
    return clip(stripMd(c.ans_zh || c.ans_en || c.core_zh || c.core_en || ""), 96);
  }

  function buildStepBreakdown(c, optOrder) {
    var qExcerpt = clip(stripMd(c.zh_q || c.en_q || ""), 95);
    var ansSum = resolveAnswerSummary(c, optOrder);
    var coreTxt = clip(stripMd(c.core_zh || c.core_en || ""), 130);

    var trapParts = [];
    if (c.trap_zh && String(c.trap_zh).trim()) {
      trapParts.push(clip(stripMd(c.trap_zh), 115));
    }
    if (c.opt_notes && c.opt_notes.length && c.answer && c.answer.length) {
      var wrongNote = "";
      for (var i = 0; i < c.opt_notes.length; i++) {
        if (c.answer.indexOf(i) === -1 && c.opt_notes[i]) {
          var nt = typeof c.opt_notes[i] === "string" ? c.opt_notes[i] : (c.opt_notes[i].zh || c.opt_notes[i].en || "");
          if (nt && nt.trim()) { wrongNote = clip(stripMd(nt), 90); break; }
        }
      }
      if (wrongNote) trapParts.push("干擾項排除：" + wrongNote);
    }
    if (c.cli && String(c.cli).trim()) {
      trapParts.push("關鍵指令：" + clip(String(c.cli).split(/\r?\n/)[0].trim(), 52));
    }
    if (!trapParts.length) {
      trapParts.push("先把本題對應的觀念圖解記熟，考場看到同類關鍵字即可快速刪去不合層級或功能的選項。");
    }

    return [
      { cls: "s1", lbl: "1 · 🔍 題目真正問什麼", body: (c.topic ? ("<b>" + esc(clip(c.topic, 52)) + "</b> — ") : "") + esc(qExcerpt || "請回顧左側題幹與關鍵字。") },
      { cls: "s2", lbl: "2 · ✅ 為什麼是這個正解", body: (ansSum ? ("<b>正解：" + esc(ansSum) + "</b><br>") : "") + esc(coreTxt || "請對照上方圖解掌握核心原因。") },
      { cls: "s3", lbl: "3 · 🛡️ 排除干擾與考場避坑", body: trapParts.map(function (p) { return esc(p); }).join("<br>") }
    ];
  }

  function renderCardHTML(c, selOrig, optOrder) {
    var arch = classifyCard(c);
    var dyn = extractDynContext(c);
    var steps = buildStepBreakdown(c, optOrder);

    var dynPills = [];
    if (dyn.cidrs.length) dynPills.push("本題網段：" + dyn.cidrs.join(" / "));
    else if (dyn.ips.length) dynPills.push("本題 IP：" + dyn.ips.slice(0, 2).join(" · "));
    if (dyn.v6) dynPills.push("IPv6：" + dyn.v6);
    if (dyn.vlan) dynPills.push(dyn.vlan);
    if (dyn.cli) dynPills.push("指令：" + dyn.cli);

    var svgPane =
      '<div class="cv-pane' + (activeTabPref === "SVG" ? " active" : "") + '" data-cv-pane="SVG">'
      + '<div class="cv-svg-wrap">' + arch.svg(c, dyn) + '</div>'
      + (dynPills.length
          ? '<div class="cv-dyn-bar">' + dynPills.map(function (t) { return '<span class="cv-dyn-pill">' + esc(t) + '</span>'; }).join("") + '</div>'
          : '')
      + '</div>';

    var analogyPane =
      '<div class="cv-pane' + (activeTabPref === "ANALOGY" ? " active" : "") + '" data-cv-pane="ANALOGY">'
      + '<div class="cv-analogy-box">'
      + '<div class="cv-analogy-title">' + esc(arch.analogyTitle) + '</div>'
      + '<div class="cv-analogy-story">' + esc(arch.analogyStory) + '</div>'
      + '</div>'
      + '<ul class="cv-takeaways">'
      + arch.takeaways.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("")
      + '</ul>'
      + '</div>';

    var stepsPane =
      '<div class="cv-pane' + (activeTabPref === "STEPS" ? " active" : "") + '" data-cv-pane="STEPS">'
      + '<div class="cv-steps">'
      + steps.map(function (st) {
          return '<div class="cv-step ' + st.cls + '">'
            + '<div class="cv-step-lbl">' + st.lbl + '</div>'
            + '<div class="cv-step-body">' + st.body + '</div>'
            + '</div>';
        }).join("")
      + '</div>'
      + '</div>';

    return '<section class="cv-card" data-cv-card-id="' + esc(c.id || "") + '">'
      + '<div class="cv-head">'
      + '<div class="cv-title-wrap">'
      + '<span class="cv-title">💡 換個方式看懂這題</span>'
      + '<span class="cv-arch-badge">' + esc(arch.badge) + '</span>'
      + '</div>'
      + '<div class="cv-tabs" role="tablist" aria-label="Explanation View Mode">'
      + '<button type="button" class="cv-tab' + (activeTabPref === "SVG" ? " active" : "") + '" data-cv-tab="SVG">🎨 圖解觀念</button>'
      + '<button type="button" class="cv-tab' + (activeTabPref === "ANALOGY" ? " active" : "") + '" data-cv-tab="ANALOGY">💡 白話比喻</button>'
      + '<button type="button" class="cv-tab' + (activeTabPref === "STEPS" ? " active" : "") + '" data-cv-tab="STEPS">🎯 秒懂拆解</button>'
      + '</div>'
      + '</div>'
      + svgPane + analogyPane + stepsPane
      + '<div class="cv-foot">'
      + '<span class="cv-foot-hint">離線內建圖解 · 可隨時切換「圖解／比喻／拆解」三種角度</span>'
      + '<button type="button" class="cv-ai-link" data-cv-copy-ai="1">📋 複製圖解提問稿去問 AI (G)</button>'
      + '</div>'
      + '</section>';
  }

  function wireCard(cardEl, c, selOrig, optOrder) {
    if (!cardEl) return;
    cardEl.querySelectorAll("[data-cv-tab]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var nextTab = this.getAttribute("data-cv-tab") || "SVG";
        activeTabPref = nextTab;
        try { localStorage.setItem(TAB_PREF_KEY, nextTab); } catch (err) {}
        cardEl.querySelectorAll("[data-cv-tab]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-cv-tab") === nextTab);
        });
        cardEl.querySelectorAll("[data-cv-pane]").forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-cv-pane") === nextTab);
        });
      });
    });

    var aiLink = cardEl.querySelector("[data-cv-copy-ai]");
    if (aiLink) {
      aiLink.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (window.__CCNA_BRIDGE__ && typeof window.__CCNA_BRIDGE__.openCopyAiPrompt === "function") {
          window.__CCNA_BRIDGE__.openCopyAiPrompt(c, selOrig || [], optOrder || null, "VISUAL");
        }
      });
    }
  }

  function mountInContainer(container, c, selOrig, optOrder, anchorMode) {
    if (!container || !c) return;
    var existing = container.querySelector(".cv-card");
    if (existing) existing.remove();

    var wrap = document.createElement("div");
    wrap.innerHTML = renderCardHTML(c, selOrig, optOrder);
    var node = wrap.firstElementChild;
    if (!node) return;

    if (anchorMode === "study") {
      // Place right after Core Explanation section (before option breakdown / trap / bridge)
      var coreSec = null;
      var sections = container.querySelectorAll(".sol-section");
      for (var i = 0; i < sections.length; i++) {
        var lbl = sections[i].querySelector(".sol-label");
        if (lbl && /Core Explanation|核心原理解析|完整白話詳解/.test(lbl.textContent || "")) {
          coreSec = sections[i];
          break;
        }
      }
      if (coreSec && coreSec.nextSibling) {
        container.insertBefore(node, coreSec.nextSibling);
      } else if (coreSec) {
        container.appendChild(node);
      } else {
        var aiCta = container.querySelector(".ai-sol-cta");
        if (aiCta && aiCta.parentNode === container) container.insertBefore(node, aiCta);
        else container.appendChild(node);
      }
    } else {
      // Quick-Peek modal: insert inside .rp-sol-stack (after Core Explanation if present)
      var solWrap = container.querySelector(".rp-sol-stack");
      if (solWrap) {
        var peekCore = null;
        var pSecs = solWrap.querySelectorAll(".sol-section");
        for (var j = 0; j < pSecs.length; j++) {
          var pLbl = pSecs[j].querySelector(".sol-label");
          if (pLbl && /Core Explanation|核心原理解析|完整白話詳解/.test(pLbl.textContent || "")) {
            peekCore = pSecs[j];
            break;
          }
        }
        if (peekCore && peekCore.nextSibling) solWrap.insertBefore(node, peekCore.nextSibling);
        else if (peekCore) solWrap.appendChild(node);
        else {
          var peekBridge = solWrap.querySelector(".rel-bridge-card");
          if (peekBridge && peekBridge.parentNode === solWrap) solWrap.insertBefore(node, peekBridge);
          else solWrap.appendChild(node);
        }
      } else {
        container.appendChild(node);
      }
    }

    wireCard(node, c, selOrig, optOrder);
  }

  window.__CCNA_CONCEPT_VISUALS__ = {
    classifyCard: classifyCard,
    buildStepBreakdown: buildStepBreakdown,
    renderCardHTML: renderCardHTML,
    mountInStudy: function (colRight, c, selOrig, optOrder) {
      mountInContainer(colRight, c, selOrig, optOrder, "study");
    },
    mountInPeek: function (peekBody, c, selOrig, optOrder) {
      mountInContainer(peekBody, c, selOrig, optOrder, "peek");
    },
    archetypeCount: ARCHETYPES.length
  };
};
