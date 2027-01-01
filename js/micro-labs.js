/* =====================================================================
   CCNA 200-301 All-in-One — Interactive 5-Second Micro-Labs (v2)
   18 genuine domain-specific networking simulators (paired with the 6
   core math/bit labs in concept-visuals.js = 24 total labs).
   - 100% offline, 100% bilingual (zh | en, 0 CJK leakage in EN mode)
   - Uses CSS design tokens only (Light / Dark / 7 Eye-Care Themes)
   - Never forced on pure prose/MCQ/Drag-and-Drop cards
   ===================================================================== */
(function (global) {
  "use strict";

  function ansEn(c) {
    if (!c) return "";
    if (c.options && c.options.length && c.answer && c.answer.length) {
      return c.answer.map(function (oi) {
        var o = c.options[oi];
        return typeof o === "string" ? o : ((o && (o.en || o.zh)) || "");
      }).join(" ").toLowerCase();
    }
    return String(c.ans_en || "").toLowerCase();
  }

  function probeOf(c, vis) {
    return (
      String((c && c.en_q) || "") + " " +
      String(ansEn(c)) + " " +
      String((vis && vis.badge) || "")
    ).toLowerCase();
  }

  function wrapLab(type, attrs, title, hint, bodyHTML, outAttr) {
    var attrStr = "";
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        attrStr += ' ' + k + '="' + String(attrs[k]).replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"';
      });
    }
    return '<div class="cv-lab" data-cv-lab="' + type + '"' + attrStr + '>'
      + '<div class="cv-lab-head"><span>' + title + '</span><span class="cv-lab-hint">' + hint + '</span></div>'
      + bodyHTML
      + '<div class="cv-lab-out" ' + outAttr + '></div>'
      + '</div>';
  }

  function chipsHTML(items, attrName, activeVal) {
    return items.map(function (it) {
      var val = typeof it === "string" ? it : it.v;
      var lbl = typeof it === "string" ? it : it.l;
      return '<button type="button" class="cv-lab-chip' + (String(val) === String(activeVal) ? " active" : "") + '" ' + attrName + '="' + String(val).replace(/"/g, "&quot;") + '">' + lbl + "</button>";
    }).join("");
  }

  /* ---------- Cisco CLI Abbreviation Helper ---------- */
  function abbreviateIosCmd(cmd) {
    var pairs = [
      [/\bconfigure terminal\b/gi, "conf t"],
      [/\bshow ip interface brief\b/gi, "sh ip int br"],
      [/\bshow interfaces?\b/gi, "sh int"],
      [/\bshow ip route\b/gi, "sh ip ro"],
      [/\bshow running-config\b/gi, "sh run"],
      [/\bshow startup-config\b/gi, "sh start"],
      [/\bshow vlan brief\b/gi, "sh vl br"],
      [/\bshow spanning-tree\b/gi, "sh span"],
      [/\bshow mac address-table\b/gi, "sh mac add"],
      [/\bshow cdp neighbors detail\b/gi, "sh cdp nei det"],
      [/\bshow cdp neighbors\b/gi, "sh cdp nei"],
      [/\bshow lldp neighbors\b/gi, "sh lldp nei"],
      [/\bshow etherchannel summary\b/gi, "sh eth sum"],
      [/\bswitchport mode trunk\b/gi, "sw mo tr"],
      [/\bswitchport mode access\b/gi, "sw mo acc"],
      [/\bswitchport access vlan\b/gi, "sw acc vl"],
      [/\bswitchport trunk native vlan\b/gi, "sw tr na vl"],
      [/\bswitchport trunk allowed vlan\b/gi, "sw tr al vl"],
      [/\bswitchport port-security\b/gi, "sw port-sec"],
      [/\bswitchport nonegotiate\b/gi, "sw non"],
      [/\bencapsulation dot1q\b/gi, "enc dot1q"],
      [/\bno shutdown\b/gi, "no shut"],
      [/\bshutdown\b/gi, "shut"],
      [/\bip address\b/gi, "ip add"],
      [/\bip default-gateway\b/gi, "ip def"],
      [/\binterface range\b/gi, "int ra"],
      [/\binterface\b/gi, "int"],
      [/\bGigabitEthernet/gi, "g"],
      [/\bFastEthernet/gi, "f"],
      [/\bdescription\b/gi, "desc"],
      [/\bspanning-tree\b/gi, "span"],
      [/\bchannel-group\b/gi, "ch-g"],
      [/\bneighbor\b/gi, "nei"],
      [/\bdefault-information originate\b/gi, "def org"],
      [/\bauto-cost reference-bandwidth\b/gi, "auto ref"],
      [/\btransport input\b/gi, "tran in"]
    ];
    var out = String(cmd || "");
    for (var i = 0; i < pairs.length; i++) out = out.replace(pairs[i][0], pairs[i][1]);
    return out;
  }

  function classifyPromptMode(promptStr) {
    var p = String(promptStr || "");
    if (/\(config-[^)]+\)#|\(dhcp-config\)#/i.test(p)) return "SUB";
    if (/\(config\)#/i.test(p)) return "GLOBAL";
    if (/#\s*$/.test(p)) return "PRIV";
    if (/>\s*$/.test(p)) return "USER";
    return "GLOBAL";
  }

  function modeEntryPath(modeKey, subPrompt, L) {
    if (modeKey === "USER") return L("登入後預設即在 User EXEC (>)", "Default mode upon login (>)");
    if (modeKey === "PRIV") return L("User > 輸入 enable → Privileged #", "From > type enable -> #");
    if (modeKey === "GLOBAL") return L("enable → configure terminal (conf t)", "enable -> configure terminal (conf t)");
    var sp = String(subPrompt || "");
    if (/subif/i.test(sp)) return "conf t -> interface g0/0.10";
    if (/config-if/i.test(sp)) return "conf t -> interface <id>";
    if (/config-router/i.test(sp)) return "conf t -> router ospf 1";
    if (/config-line/i.test(sp)) return "conf t -> line vty 0 4";
    if (/config-vlan/i.test(sp)) return "conf t -> vlan <id>";
    if (/ext-nacl/i.test(sp)) return "conf t -> ip access-list extended <name>";
    if (/std-nacl/i.test(sp)) return "conf t -> ip access-list standard <name>";
    if (/dhcp-config/i.test(sp)) return "conf t -> ip dhcp pool <name>";
    return L("conf t → 進入對應子模式", "conf t -> enter target submode");
  }

  /* =====================================================================
     buildHTML(c, vis, h)
     ===================================================================== */
  function buildHTML(c, vis, h) {
    if (!c || !vis) return "";
    var L = h.L, esc = h.esc;
    var id = vis.id || "";
    var p = probeOf(c, vis);

    /* 1. CLI_MODE_SANDBOX (CLI_DISSECTOR) */
    if (id === "CLI_DISSECTOR") {
      var meta = vis.meta || {};
      var promptStr = meta.promptStr || "Router(config)#";
      var rawCmd = h.stripMd(meta.primaryCmd || String(c.ans_en || "").split(/\r?\n/)[0] || "show ip route");
      rawCmd = rawCmd.replace(/^[A-Za-z0-9_.-]+(?:\([a-z0-9_-]+\))?[>#]\s*/, "").trim();
      var reqMode = classifyPromptMode(promptStr);
      var subTagMatch = promptStr.match(/(\([^)]+\)#)/);
      var subPrompt = subTagMatch ? subTagMatch[1] : "(config-if)#";
      var hostBase = (promptStr.match(/^([A-Za-z0-9_.-]+)/) || ["", "R1"])[1];
      return wrapLab(
        "CLI_MODE_SANDBOX",
        {
          "data-req": reqMode,
          "data-cur": reqMode,
          "data-host": hostBase,
          "data-sub": subPrompt,
          "data-cmd": rawCmd,
          "data-abbr": "0"
        },
        L("⌨️ 5 秒實測：點選 IOS 模式測試指令會不會報錯", "⌨️ CLI Mode Sandbox: Test Where This Command Works"),
        L("點模式切換 + 縮寫預覽", "Test modes & abbreviation"),
        '<div class="cv-lab-ctrls">'
          + chipsHTML([
            { v: "USER", l: "User >" },
            { v: "PRIV", l: "Priv #" },
            { v: "GLOBAL", l: "(config)#" },
            { v: "SUB", l: esc(subPrompt) }
          ], "data-cli-m", reqMode)
          + '<button type="button" class="cv-lab-btn" data-cli-abbr="1">' + esc(L("⚡ 縮寫", "⚡ Abbrev")) + "</button>"
          + "</div>",
        "data-cli-out"
      );
    }

    /* 2. DTP_SIM */
    if (id === "DTP_NEGOTIATION") {
      var d1 = /auto.*auto|passively/.test(p) ? "auto" : (/trunk/.test(ansEn(c)) ? "trunk" : "desirable");
      var d2 = /access/.test(ansEn(c)) && !/trunk/.test(ansEn(c)) ? "access" : "auto";
      return wrapLab(
        "DTP_SIM",
        { "data-s1": d1, "data-s2": d2 },
        L("🤝 5 秒實測：DTP 4×4 協商模擬器", "🤝 DTP 4×4 Negotiation Simulator"),
        L("選兩端模式看會變 Trunk 還是 Access", "Pick both sides to see outcome"),
        '<div class="cv-lab-row"><span class="cv-lab-row-lbl">SW1</span>' + chipsHTML(["access", "auto", "desirable", "trunk"], "data-dtp-1", d1) + "</div>"
          + '<div class="cv-lab-row"><span class="cv-lab-row-lbl">SW2</span>' + chipsHTML(["access", "auto", "desirable", "trunk"], "data-dtp-2", d2) + "</div>",
        "data-dtp-out"
      );
    }

    /* 3. ETHERCHANNEL_SIM */
    if (id === "ETHERCHANNEL_MATRIX") {
      var isPagp = /pagp|desirable|\bauto\b/.test(p) && !/lacp|active/.test(p);
      var e1 = isPagp ? "desirable" : (/\bon\b/.test(ansEn(c)) && !/active|passive/.test(p) ? "on" : "active");
      var e2 = isPagp ? "auto" : (e1 === "on" ? "on" : "passive");
      return wrapLab(
        "ETHERCHANNEL_SIM",
        { "data-s1": e1, "data-s2": e2 },
        L("🔗 5 秒實測：EtherChannel 5×5 捆綁模擬器", "🔗 EtherChannel 5×5 Bundle Simulator"),
        L("LACP 不可混搭 PAgP", "Never mix LACP & PAgP"),
        '<div class="cv-lab-row"><span class="cv-lab-row-lbl">SW1</span>' + chipsHTML(["active", "passive", "desirable", "auto", "on"], "data-ec-1", e1) + "</div>"
          + '<div class="cv-lab-row"><span class="cv-lab-row-lbl">SW2</span>' + chipsHTML(["active", "passive", "desirable", "auto", "on"], "data-ec-2", e2) + "</div>",
        "data-ec-out"
      );
    }

    /* 4. STP_SIM */
    if (/^STP_(PORT_STATES|PORT_COST|PVST_ROOT_RSTP|PORTFAST_GUARDS|DP_PER_SEGMENT|RP_TIEBREAKER|ROOT_LIVE_ELECTION|BROADCAST_STORM|MAC_FLAPPING)$/.test(id)) {
      if (id === "STP_PORT_COST" || id === "STP_RP_TIEBREAKER") {
        var initStd = /rstp|802\.1w|2,?000/.test(p) ? "8021w" : "8021d";
        var initSpd = /10\s*gbps/.test(p) ? "10G" : (/1\s*gbps/.test(p) ? "1G" : (/100\s*mbps/.test(p) ? "100M" : "10M"));
        return wrapLab(
          "STP_SIM",
          { "data-mode": "cost", "data-std": initStd, "data-spd": initSpd, "data-hops": "1" },
          L("🛣️ 5 秒實測：STP / RSTP 路徑成本累計器", "🛣️ STP / RSTP Path Cost Accumulator"),
          L("比較 1 跳 vs 2 跳總成本", "Compare 1-hop vs 2-hop cost"),
          '<div class="cv-lab-row">'
            + chipsHTML([{ v: "8021d", l: "802.1D (16b)" }, { v: "8021w", l: "RSTP 802.1w (32b)" }], "data-stp-std", initStd)
            + chipsHTML(["10M", "100M", "1G", "10G"], "data-stp-spd", initSpd)
            + '<button type="button" class="cv-lab-btn" data-stp-hop="1">' + esc(L("+ 加 1 跳", "+1 Hop")) + "</button>"
            + "</div>",
          "data-stp-sim-out"
        );
      }
      var stStd = /rstp|802\.1w|discarding/.test(p) ? "8021w" : "8021d";
      var stInit = /blocking|discarding/.test(p) ? "BLK" : (/listening/.test(p) ? "LIS" : (/learning/.test(p) ? "LRN" : "FWD"));
      var pfInit = /portfast|bpdu ?guard/.test(p) ? "1" : "0";
      return wrapLab(
        "STP_SIM",
        { "data-mode": "state", "data-std": stStd, "data-st": stInit, "data-pf": pfInit, "data-rogue": "0" },
        L("🌳 5 秒實測：STP 狀態機 ＋ PortFast / BPDU Guard", "🌳 STP State & PortFast / BPDU Guard Lab"),
        L("切換狀態或接上私接交換器測試", "Test states or plug a rogue switch"),
        '<div class="cv-lab-row">'
          + chipsHTML([{ v: "8021d", l: "802.1D" }, { v: "8021w", l: "RSTP" }], "data-stp-std", stStd)
          + chipsHTML([
            { v: "BLK", l: stStd === "8021w" ? "Discarding" : "Blocking" },
            { v: "LIS", l: "Listening" },
            { v: "LRN", l: "Learning" },
            { v: "FWD", l: "Forwarding" }
          ], "data-stp-st", stInit)
          + "</div>"
          + '<div class="cv-lab-ctrls">'
          + '<button type="button" class="cv-lab-btn' + (pfInit === "1" ? " active" : "") + '" data-stp-pf="1">' + esc(L("⚡ PortFast + BPDU Guard", "⚡ PortFast + BPDU Guard")) + "</button>"
          + '<button type="button" class="cv-lab-btn" data-stp-rogue="1">' + esc(L("⚠️ 模擬私接交換器(送 BPDU)", "⚠️ Plug Rogue Switch (BPDU)")) + "</button>"
          + "</div>",
        "data-stp-sim-out"
      );
    }

    /* 5. OSPF_SIM */
    if (/^OSPF_(STATES|PACKET_TYPES|LSDB_FLOW|RID_DR|COST_TIMERS|AREA_ROLES)$/.test(id)) {
      if (id === "OSPF_COST_TIMERS") {
        return wrapLab(
          "OSPF_SIM",
          { "data-mode": "cost", "data-ref": "100", "data-int": "1000" },
          L("⏱️ 5 秒實測：OSPF Cost 計算與 100M 預設陷阱", "⏱️ OSPF Cost Calculator & Default 100M Trap"),
          L("Cost = Ref BW ÷ Int BW (min 1)", "Cost = Ref BW / Int BW (min 1)"),
          '<div class="cv-lab-row"><span class="cv-lab-row-lbl">' + esc(L("參考頻寬", "Ref BW")) + "</span>"
            + chipsHTML([{ v: "100", l: L("100M 預設", "100M def") }, { v: "1000", l: "1000M (1G)" }, { v: "10000", l: "10000M (10G)" }, { v: "100000", l: "100G" }], "data-ospf-ref", "100")
            + "</div>"
            + '<div class="cv-lab-row"><span class="cv-lab-row-lbl">' + esc(L("介面頻寬", "Int BW")) + "</span>"
            + chipsHTML([{ v: "10", l: "10M" }, { v: "100", l: "100M" }, { v: "1000", l: "1G" }, { v: "10000", l: "10G" }], "data-ospf-int", "1000")
            + "</div>",
          "data-ospf-out"
        );
      }
      if (id === "OSPF_RID_DR") {
        return wrapLab(
          "OSPF_SIM",
          { "data-mode": "dr", "data-r1": "1", "data-r2": "1", "data-r3": "0" },
          L("👑 5 秒實測：OSPF DR/BDR 選舉與不搶佔規則", "👑 OSPF DR/BDR Election & Non-Preemption Lab"),
          L("Priority 0 = 永不參選", "Priority 0 = never DR/BDR"),
          '<div class="cv-lab-row"><span class="cv-lab-row-lbl">R1 Pri</span>' + chipsHTML(["0", "1", "100"], "data-ospf-r1", "1")
            + '<span class="cv-lab-row-lbl" style="margin-left:8px;">R2 Pri</span>' + chipsHTML(["0", "1", "200"], "data-ospf-r2", "1") + "</div>"
          + '<div class="cv-lab-ctrls"><button type="button" class="cv-lab-btn" data-ospf-r3="1">' + esc(L("+ 新加入 R3 (Pri 255)", "+ Add Late R3 (Pri 255)")) + "</button></div>",
          "data-ospf-out"
        );
      }
      var initStep = /\bdown\b/.test(p) ? "1" : (/\binit\b/.test(p) ? "2" : (/2-way/.test(p) ? "3" : (/exstart/.test(p) ? "4" : (/\bdbd\b|exchange|database description/.test(p) ? "5" : (/\blsr\b|\blsu\b|\blsack\b|loading/.test(p) ? "6" : "7")))));
      return wrapLab(
        "OSPF_SIM",
        { "data-mode": "fsm", "data-step": initStep, "data-mtu": "0" },
        L("🔄 5 秒實測：OSPF 鄰居狀態與 5 封包單步模擬", "🔄 OSPF 7-State & 5-Packet Step Simulator"),
        L("可模擬兩端 MTU 不一致", "Toggle MTU mismatch to debug"),
        '<div class="cv-lab-ctrls">'
          + chipsHTML([
            { v: "1", l: "1.Down" }, { v: "2", l: "2.Init" }, { v: "3", l: "3.2-Way" },
            { v: "4", l: "4.ExStart" }, { v: "5", l: "5.DBD" }, { v: "6", l: "6.LSR/U/Ack" }, { v: "7", l: "7.Full" }
          ], "data-ospf-step", initStep)
          + '<button type="button" class="cv-lab-btn" data-ospf-mtu="1">' + esc(L("⚠️ 模擬 MTU 不一致", "⚠️ MTU Mismatch")) + "</button>"
          + "</div>",
        "data-ospf-out"
      );
    }

    /* 6. ROUTING_JUDGE_SIM */
    if (id === "AD_LADDER" || id === "ROUTING_TAXONOMY" || id === "CIDR_CONCEPT") {
      var initSc = /ecmp|equal[- ]cost/.test(p) ? "ecmp" : (/floating/.test(p) ? "float" : (/longest prefix|lpm/.test(p) ? "lpm" : "ad"));
      return wrapLab(
        "ROUTING_JUDGE_SIM",
        { "data-sc": initSc, "data-down": "0" },
        L("⚖️ 5 秒實測：路由器選路裁判（LPM > AD > Metric）", "⚖️ Route Selection Judge (LPM > AD > Metric)"),
        L("點 4 大經典考場情境", "Test 4 classic CCNA scenarios"),
        '<div class="cv-lab-ctrls">'
          + chipsHTML([
            { v: "lpm", l: "LPM > AD" },
            { v: "ad", l: L("同前綴比 AD", "Same Prefix AD") },
            { v: "float", l: "Floating Static" },
            { v: "ecmp", l: "ECMP" }
          ], "data-rj-sc", initSc)
          + '<button type="button" class="cv-lab-btn" data-rj-down="1">' + esc(L("⚡ 模擬 OSPF 斷線", "⚡ Fail OSPF Link")) + "</button>"
          + "</div>",
        "data-rj-out"
      );
    }

    /* 7. HEADER_EXPLORER_SIM */
    if (id === "ETH_FRAME_FIELDS" || id === "IPV4_HEADER_FIELD" || id === "IP_PROTO_NUM" || id === "IPV4_CLASS_BITS") {
      if (id === "IPV4_CLASS_BITS") {
        var initOct = /class\s+b/.test(p) ? "172" : (/class\s+c/.test(p) ? "192" : (/class\s+d/.test(p) ? "224" : (/class\s+e/.test(p) ? "240" : (/127/.test(p) ? "127" : "10"))));
        return wrapLab(
          "HEADER_EXPLORER_SIM",
          { "data-mode": "class", "data-oct": initOct },
          L("🔢 5 秒實測：IPv4 首組二進位 → Class A–E 解碼器", "🔢 First-Octet Binary Class A–E Decoder"),
          L("看「0」每次右移一格", "Watch leading '0' shift right"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["10", "127", "172", "192", "224", "240"], "data-hd-oct", initOct) + "</div>",
          "data-hd-out"
        );
      }
      if (id === "ETH_FRAME_FIELDS") {
        var isMacCard = /\b(uaa|laa|oui|burned-in|mac address)\b/.test(p) && !/\b(fcs|preamble|sfd|type\/length)\b/.test(p);
        if (isMacCard) {
          var initUl = /\blaa\b|locally/.test(p) ? "1" : "0";
          return wrapLab(
            "HEADER_EXPLORER_SIM",
            { "data-mode": "macul", "data-ul": initUl },
            L("🪪 5 秒實測：MAC 第 7 位 U/L bit 翻轉器 (UAA ↔ LAA)", "🪪 48-bit MAC U/L Bit Flipper (UAA <-> LAA)"),
            L("觀察首字元 0x00 ↔ 0x02", "Watch byte 1: 0x00 <-> 0x02"),
            '<div class="cv-lab-ctrls">'
              + chipsHTML([{ v: "0", l: L("U/L = 0 (UAA 出廠全球)", "U/L = 0 (UAA Burned-in)") }, { v: "1", l: L("U/L = 1 (LAA 本機自訂)", "U/L = 1 (LAA Local)") }], "data-hd-ul", initUl)
              + "</div>",
            "data-hd-out"
          );
        }
        var initEf = /preamble/.test(p) ? "PRE" : (/\bsfd\b/.test(p) ? "SFD" : (/type\/length|0x0800|0x86dd/.test(p) ? "TYPE" : (/fcs|crc/.test(p) ? "FCS" : "MAC")));
        return wrapLab(
          "HEADER_EXPLORER_SIM",
          { "data-mode": "eth", "data-f": initEf },
          L("📦 5 秒實測：點選 Ethernet II 欄位看真實位元值", "📦 Ethernet II Frame Field & Bit-Pattern Inspector"),
          L("表頭 22B + 表尾 4B = 26B", "Hdr 22B + Trl 4B = 26B"),
          '<div class="cv-lab-ctrls">'
            + chipsHTML([
              { v: "PRE", l: "Preamble (7B)" }, { v: "SFD", l: "SFD (1B)" },
              { v: "MAC", l: "MAC (6B+6B)" }, { v: "TYPE", l: "Type/Len (2B)" }, { v: "FCS", l: "FCS (4B)" }
            ], "data-hd-ef", initEf)
            + "</div>",
          "data-hd-out"
        );
      }
      var initProto = /icmp/.test(p) ? "1" : (/udp|\b17\b/.test(p) ? "17" : (/eigrp|\b88\b/.test(p) ? "88" : (/ospf|\b89\b/.test(p) ? "89" : "6")));
      return wrapLab(
        "HEADER_EXPLORER_SIM",
        { "data-mode": "ipv4", "data-ttl": "3", "data-proto": initProto },
        L("🧭 5 秒實測：IPv4 TTL 逐跳減 1 ＋ Protocol 編號切換", "🧭 IPv4 Hop-by-Hop TTL & Protocol Inspector"),
        L("L2 MAC 每跳改寫、L3 IP 不變", "L2 MAC rewrites; L3 IP stays"),
        '<div class="cv-lab-ctrls">'
          + '<button type="button" class="cv-lab-btn" data-hd-hop="1">' + esc(L("➡️ 經過下一台 Router", "➡️ Next Router Hop")) + "</button>"
          + '<button type="button" class="cv-lab-btn" data-hd-rst="1">' + esc(L("↺ 重置 TTL=3", "↺ Reset TTL=3")) + "</button>"
          + chipsHTML([
            { v: "1", l: "1:ICMP" }, { v: "6", l: "6:TCP" }, { v: "17", l: "17:UDP" }, { v: "88", l: "88:EIGRP" }, { v: "89", l: "89:OSPF" }
          ], "data-hd-pr", initProto)
          + "</div>",
        "data-hd-out"
      );
    }

    /* 8. WLAN_SIM */
    if (/^WLAN_(SECURITY_EAP|CAPWAP_MODES|FRAMES|CHANNELS_RF|TOPOLOGIES)$/.test(id)) {
      if (id === "WLAN_SECURITY_EAP") {
        var isEap = /\b(802\.1x|supplicant|authenticator|eap|leap|peap|pac)\b/.test(p) && !/\b(wpa2|wpa3|tkip|ccmp|gcmp|sae|wep)\b/.test(p);
        if (isEap) {
          var initEap = /eap-tls/.test(p) ? "EAP-TLS" : (/eap-fast|pac/.test(p) ? "EAP-FAST" : (/leap/.test(p) ? "LEAP" : "PEAP"));
          return wrapLab(
            "WLAN_SIM",
            { "data-mode": "eap", "data-val": initEap },
            L("🔐 5 秒實測：EAP 認證方法與憑證比較器", "🔐 EAP Method & Certificate Comparator"),
            L("看哪個需要雙向憑證", "Compare cert requirements"),
            '<div class="cv-lab-ctrls">' + chipsHTML(["LEAP", "EAP-FAST", "PEAP", "EAP-TLS"], "data-wl-val", initEap) + "</div>",
            "data-wl-out"
          );
        }
        var initSec = /wep|rc4/.test(p) ? "WEP" : (/tkip|\bwpa\b/.test(p) ? "WPA" : (/wpa3|gcmp|sae|pmf/.test(p) ? "WPA3" : "WPA2"));
        return wrapLab(
          "WLAN_SIM",
          { "data-mode": "sec", "data-val": initSec },
          L("🛡️ 5 秒實測：Wi-Fi 安全套件演進對比 (WEP → WPA3)", "🛡️ Wi-Fi Security Evolution (WEP -> WPA3)"),
          L("點世代看加密與 MIC", "Click standard for cipher & auth"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["WEP", "WPA", "WPA2", "WPA3"], "data-wl-val", initSec) + "</div>",
          "data-wl-out"
        );
      }
      if (id === "WLAN_TOPOLOGIES") {
        var initTp = /ibss|ad-hoc/.test(p) ? "IBSS" : (/mbss|mesh|\brap\b|\bmap\b/.test(p) ? "MBSS" : (/\bess\b/.test(p) ? "ESS" : "BSS"));
        return wrapLab(
          "WLAN_SIM",
          { "data-mode": "topo", "data-val": initTp },
          L("🗺️ 5 秒實測：802.11 服務集拓撲切換器", "🗺️ 802.11 Service Set Explorer"),
          L("分清 SSID / BSSID / BSA", "Distinguish SSID / BSSID / BSA"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["IBSS", "BSS", "ESS", "MBSS"], "data-wl-val", initTp) + "</div>",
          "data-wl-out"
        );
      }
      if (id === "WLAN_CAPWAP_MODES") {
        var initAp = /autonomous/.test(p) ? "AUTO" : (/flexconnect/.test(p) ? "FLEX" : (/cloud/.test(p) ? "CLOUD" : "LW"));
        return wrapLab(
          "WLAN_SIM",
          { "data-mode": "ap", "data-val": initAp, "data-wan": "0" },
          L("📶 5 秒實測：AP 部署架構 ＋ WAN 斷線生存測試", "📶 AP Deployment Mode + WAN Outage Test"),
          L("看誰在斷網後還能本地轉發", "See which survives WAN drop"),
          '<div class="cv-lab-ctrls">'
            + chipsHTML([{ v: "AUTO", l: "Autonomous" }, { v: "LW", l: "Lightweight" }, { v: "FLEX", l: "FlexConnect" }, { v: "CLOUD", l: "Cloud AP" }], "data-wl-val", initAp)
            + '<button type="button" class="cv-lab-btn" data-wl-wan="1">' + esc(L("⚡ 模擬 WAN 中斷", "⚡ Drop WAN Link")) + "</button>"
            + "</div>",
          "data-wl-out"
        );
      }
      if (id === "WLAN_FRAMES") {
        var initFr = /\brts\b|\bcts\b/.test(p) ? "RTS" : (/\back\b/.test(p) ? "ACK" : (/probe/.test(p) ? "PROBE" : (/data/.test(p) ? "DATA" : "BEACON")));
        return wrapLab(
          "WLAN_SIM",
          { "data-mode": "frame", "data-val": initFr },
          L("📡 5 秒實測：802.11 訊框分類器 (Mgmt / Ctrl / Data)", "📡 802.11 Frame Classifier (Mgmt / Ctrl / Data)"),
          L("主動 vs 被動掃描一眼懂", "Passive vs Active scanning"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["BEACON", "PROBE", "AUTH", "RTS", "ACK", "DATA"], "data-wl-val", initFr) + "</div>",
          "data-wl-out"
        );
      }
      return wrapLab(
        "WLAN_SIM",
        { "data-mode": "chan", "data-val": "6" },
        L("📻 5 秒實測：2.4 GHz 頻道重疊幹擾測試", "📻 2.4 GHz Channel Overlap Tester"),
        L("只有 1 / 6 / 11 完全不重疊", "Only 1 / 6 / 11 don't overlap"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "1", l: "Ch 1" }, { v: "3", l: "Ch 3" }, { v: "6", l: "Ch 6" },
          { v: "9", l: "Ch 9" }, { v: "11", l: "Ch 11" }, { v: "5G", l: "5 GHz" }
        ], "data-wl-val", "6") + "</div>",
        "data-wl-out"
      );
    }

    /* 9. SECURITY_SIM */
    if (/^(SECURITY_VISUAL|AAA_COMPARE|PORT_SEC_VIOLATIONS|L2_DEFENSE_CHAIN)$/.test(id)) {
      if (/\b(mfa|multi[- ]?factor)\b/.test(p)) {
        return wrapLab(
          "SECURITY_SIM",
          { "data-mode": "mfa", "data-sel": "pw,app" },
          L("🔐 5 秒實測：勾選 2+ 項目驗證是不是合法 MFA", "🔐 MFA Combination Tester (Pick 2+ Factors)"),
          L("需跨至少 2 種不同類別", "Must span >= 2 distinct categories"),
          '<div class="cv-lab-ctrls">'
            + [
              { k: "pw", l: L("密碼 (Know)", "Password (Know)") },
              { k: "pin", l: "PIN (Know)" },
              { k: "app", l: L("手機 App (Have)", "Auth App (Have)") },
              { k: "tok", l: L("實體 Token (Have)", "Token (Have)") },
              { k: "bio", l: L("指紋 (Are)", "Fingerprint (Are)") }
            ].map(function (it) {
              var on = (it.k === "pw" || it.k === "app");
              return '<button type="button" class="cv-lab-chip' + (on ? " active" : "") + '" data-mfa-k="' + it.k + '">' + esc(it.l) + "</button>";
            }).join("")
            + "</div>",
          "data-sec-out"
        );
      }
      if (id === "PORT_SEC_VIOLATIONS") {
        var initPs = /protect/.test(p) ? "protect" : (/restrict/.test(p) ? "restrict" : "shutdown");
        return wrapLab(
          "SECURITY_SIM",
          { "data-mode": "portsec", "data-val": initPs },
          L("🔒 5 秒實測：Port Security 三模式違規行為矩陣", "🔒 Port Security Violation Behavior Matrix"),
          L("預設為 Shutdown (err-disable)", "Default mode: Shutdown"),
          '<div class="cv-lab-ctrls">' + chipsHTML([
            { v: "protect", l: "Protect" }, { v: "restrict", l: "Restrict" }, { v: "shutdown", l: "Shutdown" }
          ], "data-sec-val", initPs) + "</div>",
          "data-sec-out"
        );
      }
      if (id === "L2_DEFENSE_CHAIN") {
        return wrapLab(
          "SECURITY_SIM",
          { "data-mode": "l2def", "data-trust": "untrusted", "data-atk": "dhcp" },
          L("🛡️ 5 秒實測：DHCP Snooping / DAI 攻防模擬", "🛡️ DHCP Snooping & DAI Attack Simulator"),
          L("切換 Trusted 與攻擊封包", "Toggle port trust & attack type"),
          '<div class="cv-lab-ctrls">'
            + chipsHTML([{ v: "untrusted", l: "Untrusted Port" }, { v: "trusted", l: "Trusted Port" }], "data-l2-tr", "untrusted")
            + chipsHTML([{ v: "dhcp", l: L("假 DHCP Offer", "Rogue DHCP") }, { v: "arp", l: L("假 ARP Reply", "Spoofed ARP") }], "data-l2-ak", "dhcp")
            + "</div>",
          "data-sec-out"
        );
      }
      if (id === "AAA_COMPARE") {
        var initAa = /radius/.test(p) && !/tacacs/.test(p) ? "RADIUS" : "TACACS";
        return wrapLab(
          "SECURITY_SIM",
          { "data-mode": "aaa", "data-val": initAa },
          L("🪪 5 秒實測：TACACS+ vs RADIUS 差異對比器", "🪪 TACACS+ vs RADIUS Comparator"),
          L("TCP 49 vs UDP 1812/1813", "Compare port & encryption"),
          '<div class="cv-lab-ctrls">' + chipsHTML([
            { v: "TACACS", l: "TACACS+" }, { v: "RADIUS", l: "RADIUS" }, { v: "3A", l: "AuthN / AuthZ / Acct" }
          ], "data-sec-val", initAa) + "</div>",
          "data-sec-out"
        );
      }
      var initSecSub = /password-encryption|type 7|enable secret|type [0589]/.test(p) ? "T7"
        : (/ssh|rsa|k9|telnet/.test(p) ? "SSH"
        : (/gre|dmvpn/.test(p) ? "GRE"
        : (/ipsec|vpn|tls|ssl/.test(p) ? "VPN"
        : (/virus|worm|trojan|phish|dos|syn/.test(p) ? "ATK" : "CIA"))));
      return wrapLab(
        "SECURITY_SIM",
        { "data-mode": "general", "data-val": initSecSub },
        L("🛡️ 5 秒實測：資安機制快速對照表", "🛡️ Security Mechanism Quick Explorer"),
        L("比較強度、協定與防禦重點", "Compare strength & defense"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "CIA", l: "CIA" }, { v: "T7", l: "Pwd Type 0/7/5" }, { v: "SSH", l: "SSH 4-Step" },
          { v: "VPN", l: "IPsec/TLS" }, { v: "GRE", l: "GRE/DMVPN" }, { v: "ATK", l: "Attacks/Malware" }
        ], "data-sec-val", initSecSub) + "</div>",
        "data-sec-out"
      );
    }

    /* 10. DATA_FORMAT_SIM */
    if (id === "DATA_FORMATS") {
      var initDf = /\b(primitive|structured|string|number|boolean|null|object|array)\b/.test(p) && /json/.test(p) ? "TYPES"
        : (/\byaml\b/.test(p) ? "YAML" : (/\bxml\b/.test(p) ? "XML" : "JSON"));
      return wrapLab(
        "DATA_FORMAT_SIM",
        { "data-fmt": initDf },
        L("📄 5 秒實測：同一筆路由器資料三種格式即時切換", "📄 Live Same-Data Format Switcher (JSON / XML / YAML)"),
        L("注意誰的空白縮排會影響語法", "Check whose whitespace matters"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "JSON", l: "JSON" }, { v: "XML", l: "XML" }, { v: "YAML", l: "YAML" }, { v: "TYPES", l: "JSON 6 Types" }
        ], "data-df-fmt", initDf) + "</div>",
        "data-df-out"
      );
    }

    /* 11. NAT_RFC1918_SIM */
    if (/^(NAT_4_TERMS|NAT_PACKET_FLOW|NAT_3_MODES|RFC1918_PRIVATE)$/.test(id)) {
      if (id === "RFC1918_PRIVATE") {
        return wrapLab(
          "NAT_RFC1918_SIM",
          { "data-mode": "rfc", "data-ip": "172.16.0.1" },
          L("🏠 5 秒實測：私網 / 公網邊界陷阱檢測器", "🏠 RFC 1918 Private vs Public Boundary Tester"),
          L("特別留意 172.15 vs 172.16 與 172.32", "Watch the 172.16–172.31 edges!"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["10.0.5.1", "172.15.1.1", "172.16.0.1", "172.31.255.1", "172.32.0.1", "192.168.1.1"], "data-nat-ip", "172.16.0.1") + "</div>",
          "data-nat-out"
        );
      }
      var initNm = /static/.test(p) ? "STATIC" : (/dynamic/.test(p) ? "DYNAMIC" : "PAT");
      return wrapLab(
        "NAT_RFC1918_SIM",
        { "data-mode": "nat", "data-nm": initNm },
        L("🔄 5 秒實測：NAT 轉換表與四大術語模擬", "🔄 NAT Translation Table & 4-Term Simulator"),
        L("看 Local 與 Global 怎麼對應", "See Local <-> Global mapping"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "STATIC", l: "Static 1:1" }, { v: "DYNAMIC", l: "Dynamic N:M" }, { v: "PAT", l: "PAT (Overload)" }
        ], "data-nat-nm", initNm) + "</div>",
        "data-nat-out"
      );
    }

    /* 12. QOS_SIM */
    if (id === "QOS_QUEUE_DSCP") {
      if (/polic|shap/.test(p)) {
        var initQs = /polic/.test(p) ? "POLICE" : "SHAPE";
        return wrapLab(
          "QOS_SIM",
          { "data-mode": "rate", "data-val": initQs },
          L("🚦 5 秒實測：150 Mbps 突發流量撞上 100 Mbps 限速", "🚦 QoS Rate Control: 150 Mbps Burst vs 100 Mbps Limit"),
          L("超速要丟包還是排隊平滑？", "Drop excess or queue & smooth?"),
          '<div class="cv-lab-ctrls">' + chipsHTML([
            { v: "POLICE", l: "Policing" }, { v: "SHAPE", l: "Shaping" }
          ], "data-qos-val", initQs) + "</div>",
          "data-qos-out"
        );
      }
      var initDscp = /\bef\b|voice|llq/.test(p) ? "EF" : (/af43/.test(p) ? "AF43" : (/af/.test(p) ? "AF41" : (/cs|ipp/.test(p) ? "CS3" : "DF")));
      return wrapLab(
        "QOS_SIM",
        { "data-mode": "dscp", "data-val": initDscp },
        L("🎧 5 秒實測：DSCP 6-bit 值與佇列優先級檢視", "🎧 DSCP 6-bit Value & Queue Priority Explorer"),
        L("EF (46) = 語音最低延遲", "EF (46) = Strict Priority Voice"),
        '<div class="cv-lab-ctrls">' + chipsHTML(["EF", "AF41", "AF43", "CS3", "DF"], "data-qos-val", initDscp) + "</div>",
        "data-qos-out"
      );
    }

    /* 13. ACL_SIM */
    if (id === "ACL_PLACEMENT_FLOW") {
      return wrapLab(
        "ACL_SIM",
        { "data-pkt": "http" },
        L("🚧 5 秒實測：ACL 由上往下「首條命中即停」測試", "🚧 ACL Top-Down First-Match Packet Tester"),
        L("最後隱含 implicit deny any", "Hidden implicit deny any at end"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "http", l: "HTTP 10.1.1.5 → Web" },
          { v: "ssh", l: "SSH 10.1.1.5 → Web" },
          { v: "icmp", l: "ICMP 10.2.2.9 → Web" }
        ], "data-acl-pkt", "http") + "</div>",
        "data-acl-out"
      );
    }

    /* 14. DHCP_DORA_SIM */
    if (id === "DHCP_DORA") {
      var initDs = /offer/.test(p) ? "O" : (/request/.test(p) ? "R" : (/\back\b/.test(p) ? "A" : "D"));
      return wrapLab(
        "DHCP_DORA_SIM",
        { "data-st": initDs, "data-rel": "0" },
        L("🏨 5 秒實測：DHCP DORA 封包標頭與 Relay 模擬", "🏨 DHCP DORA Packet Header & Relay Lab"),
        L("D/R 廣播 · O/A 單或廣播", "D/R = Bcast · O/A = Uni/Bcast"),
        '<div class="cv-lab-ctrls">'
          + chipsHTML([{ v: "D", l: "1.Discover" }, { v: "O", l: "2.Offer" }, { v: "R", l: "3.Request" }, { v: "A", l: "4.ACK" }], "data-dora-st", initDs)
          + '<button type="button" class="cv-lab-btn" data-dora-rel="1">' + esc(L("🌐 跨網段 Relay", "🌐 Cross-Subnet Relay")) + "</button>"
          + "</div>",
        "data-dora-out"
      );
    }

    /* 15. TRANSPORT_SERVICES_SIM */
    if (/^(TCP_VS_UDP_FLOW|L4_PORT_NUM|IANA_PORT_RANGE|FTP_VS_TFTP|DNS_RECORDS|SNMP_ARCH)$/.test(id)) {
      if (id === "TCP_VS_UDP_FLOW") {
        return wrapLab(
          "TRANSPORT_SERVICES_SIM",
          { "data-mode": "tcp", "data-step": "1", "data-loss": "0" },
          L("📮 5 秒實測：TCP 三向交握 ＋ 掉包重傳對比 UDP", "📮 TCP 3-Way Handshake + Packet Loss vs UDP"),
          L("點步驟走完 SYN → SYN-ACK → ACK", "Step SYN -> SYN-ACK -> ACK"),
          '<div class="cv-lab-ctrls">'
            + chipsHTML([{ v: "1", l: "1. SYN" }, { v: "2", l: "2. SYN-ACK" }, { v: "3", l: "3. ACK" }], "data-ts-step", "1")
            + '<button type="button" class="cv-lab-btn" data-ts-loss="1">' + esc(L("⚡ 模擬封包遺失", "⚡ Drop Packet")) + "</button>"
            + "</div>",
          "data-ts-out"
        );
      }
      if (id === "DNS_RECORDS") {
        var initDr = /\baaaa\b/.test(p) ? "AAAA" : (/\bcname\b/.test(p) ? "CNAME" : (/\bmx\b/.test(p) ? "MX" : (/\bptr\b/.test(p) ? "PTR" : "A")));
        return wrapLab(
          "TRANSPORT_SERVICES_SIM",
          { "data-mode": "dns", "data-rec": initDr, "data-big": /512|tcp/.test(p) ? "1" : "0" },
          L("🌐 5 秒實測：DNS 紀錄查詢 ＋ >512B 切 TCP 53", "🌐 DNS Record Lookup & >512B TCP 53 Switch"),
          L("標準查詢 UDP 53", "Standard queries use UDP 53"),
          '<div class="cv-lab-ctrls">'
            + chipsHTML(["A", "AAAA", "CNAME", "MX", "PTR"], "data-ts-rec", initDr)
            + '<button type="button" class="cv-lab-btn' + (/512|tcp/.test(p) ? " active" : "") + '" data-ts-big="1">' + esc(L("> 512 Bytes", "> 512 Bytes")) + "</button>"
            + "</div>",
          "data-ts-out"
        );
      }
      if (id === "SNMP_ARCH") {
        var initSn = /inform/.test(p) ? "INF" : (/trap/.test(p) ? "TRAP" : (/v3|authpriv/.test(p) ? "V3" : "GET"));
        return wrapLab(
          "TRANSPORT_SERVICES_SIM",
          { "data-mode": "snmp", "data-val": initSn },
          L("📡 5 秒實測：SNMP 161 輪詢 / Trap / Inform / v3", "📡 SNMP 161 Poll / Trap / Inform / v3 Lab"),
          L("Inform 會回 ACK，Trap 不會", "Inform = ACKed · Trap = No ACK"),
          '<div class="cv-lab-ctrls">' + chipsHTML([
            { v: "GET", l: "Get/Set (161)" }, { v: "TRAP", l: "Trap (162)" }, { v: "INF", l: "Inform (162)" }, { v: "V3", l: "v3 authPriv" }
          ], "data-ts-val", initSn) + "</div>",
          "data-ts-out"
        );
      }
      var initPt = /tftp|69/.test(p) ? "69" : (/ssh|22/.test(p) ? "22" : (/telnet|23/.test(p) ? "23" : (/dns|53/.test(p) ? "53" : (/dhcp|67|68/.test(p) ? "67" : (/ntp|123/.test(p) ? "123" : (/snmp|161|162/.test(p) ? "161" : (/syslog|514/.test(p) ? "514" : "21")))))));
      return wrapLab(
        "TRANSPORT_SERVICES_SIM",
        { "data-mode": "port", "data-val": initPt },
        L("☎️ 5 秒實測：常用 Port 傳輸層與 IANA 範圍速查", "☎️ Service Port, Protocol & IANA Tier Lookup"),
        L("0–1023 系統埠 / 1024–49151 註冊埠", "Well-Known 0–1023 · Reg 1024–49151"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "21", l: "FTP 20/21" }, { v: "22", l: "SSH 22" }, { v: "23", l: "Telnet 23" },
          { v: "53", l: "DNS 53" }, { v: "67", l: "DHCP 67/68" }, { v: "69", l: "TFTP 69" },
          { v: "123", l: "NTP 123" }, { v: "161", l: "SNMP 161/162" }, { v: "514", l: "Syslog 514" }
        ], "data-ts-val", initPt) + "</div>",
        "data-ts-out"
      );
    }

    /* 16. SYSLOG_FILTER_SIM */
    if (id === "SYSLOG_SEVERITY" || id === "SYSLOG_FORMAT") {
      var lvInit = "4";
      var lm = p.match(/\b([0-7])\b/);
      if (lm) lvInit = lm[1];
      else if (/emerg/.test(p)) lvInit = "0";
      else if (/alert/.test(p)) lvInit = "1";
      else if (/crit/.test(p)) lvInit = "2";
      else if (/error/.test(p)) lvInit = "3";
      else if (/notif|notice/.test(p)) lvInit = "5";
      else if (/info/.test(p)) lvInit = "6";
      else if (/debug/.test(p)) lvInit = "7";
      return wrapLab(
        "SYSLOG_FILTER_SIM",
        { "data-lv": lvInit },
        L("🚨 5 秒實測：logging trap <0–7> 即時過濾器", "🚨 Live `logging trap <0–7>` Severity Filter"),
        L("會送出所有 ≤ 設定值的訊息", "Sends all levels <= threshold"),
        '<div class="cv-lab-ctrls">' + chipsHTML(["0", "1", "2", "3", "4", "5", "6", "7"], "data-sy-lv", lvInit) + "</div>",
        "data-sy-out"
      );
    }

    /* 17. FHRP_SIM */
    if (id === "FHRP_VIRTUAL_GW") {
      var initFp = /hsrp.*v2|0c9f/.test(p) ? "HSRPv2" : (/vrrp/.test(p) ? "VRRP" : (/glbp/.test(p) ? "GLBP" : "HSRPv1"));
      return wrapLab(
        "FHRP_SIM",
        { "data-pr": initFp, "data-grp": "10", "data-fail": "0" },
        L("🛟 5 秒實測：FHRP Virtual MAC 產生器 ＋ 故障切換", "🛟 FHRP Virtual MAC Calculator & Failover Lab"),
        L("xx = Group 編號轉 16 進位", "Group ID converts to hex"),
        '<div class="cv-lab-row">'
          + chipsHTML(["HSRPv1", "HSRPv2", "VRRP", "GLBP"], "data-fh-pr", initFp)
          + '<button type="button" class="cv-lab-btn" data-fh-fail="1">' + esc(L("⚡ 模擬 Active 故障", "⚡ Fail Active Router")) + "</button>"
          + "</div>"
          + '<div class="cv-lab-row"><span class="cv-lab-row-lbl">' + esc(L("群組 ID", "Group ID")) + "</span>"
          + chipsHTML(["1", "10", "16", "255"], "data-fh-grp", "10") + "</div>",
        "data-fh-out"
      );
    }

    /* 18. SWITCH_MEDIA_SDN_OSI_SIM (remaining structured visualizers) */
    if (id === "SWITCH_L2_FLOW") {
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "cam", "data-val": "unk" },
        L("🏨 5 秒實測：交換器收到 3 種訊框會怎麼轉發？", "🏨 Switch Forwarding: Known vs Unknown vs Broadcast"),
        L("看來源學習、看目的轉發", "Learn Src, Fwd/Flood Dst"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "known", l: L("已知單播", "Known Unicast") },
          { v: "unk", l: L("未知單播", "Unknown Unicast") },
          { v: "bcast", l: L("廣播 FF..FF", "Broadcast") }
        ], "data-sm-val", "unk") + "</div>",
        "data-sm-out"
      );
    }
    if (id === "VTP_MODES") {
      var initVm = /client/.test(p) ? "CLIENT" : (/transparent/.test(p) ? "TRANS" : "SERVER");
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "vtp", "data-val": initVm, "data-rev": "0" },
        L("🔁 5 秒實測：VTP 模式權限 ＋ 高 Revision 覆蓋警告", "🔁 VTP Mode & High Revision Overwrite Risk"),
        L("新設備接上前記得先歸零", "Reset revision before joining"),
        '<div class="cv-lab-ctrls">'
          + chipsHTML([{ v: "SERVER", l: "Server" }, { v: "CLIENT", l: "Client" }, { v: "TRANS", l: "Transparent" }], "data-sm-val", initVm)
          + '<button type="button" class="cv-lab-btn" data-sm-rev="1">' + esc(L("⚠️ 接入高 Revision 交換器", "⚠️ Plug Higher-Revision SW")) + "</button>"
          + "</div>",
        "data-sm-out"
      );
    }
    if (id === "SVI_VS_ROAS" || id === "VLAN_8021Q_FLOW") {
      var initVr = id === "SVI_VS_ROAS" ? (/roas|subinterface/.test(p) ? "ROAS" : "SVI") : (/native|trunk/.test(p) ? "TRUNK" : "ACCESS");
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "vlan", "data-val": initVr },
        L("🔀 5 秒實測：Access / Trunk / ROAS / L3 SVI 路徑切換", "🔀 Access vs Trunk vs ROAS vs L3 SVI Explorer"),
        L("點模式看是否貼標與跨網段", "Check tagging & routing"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "ACCESS", l: "Access" }, { v: "TRUNK", l: "Trunk 802.1Q" }, { v: "ROAS", l: "ROAS Subif" }, { v: "SVI", l: "L3 SVI" }
        ], "data-sm-val", initVr) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "DUPLEX_CSMA_ERRORS") {
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "duplex", "data-val": /csma\/ca/.test(p) ? "WIFI" : (/mismatch|late collision|crc/.test(p) ? "MIS" : (/half|csma\/cd/.test(p) ? "HH" : "FF")) },
        L("↔️ 5 秒實測：雙工匹配與錯誤計數器診斷", "↔️ Duplex Match & Error Counter Diagnostics"),
        L("Full+Half 會爆發 Late Collisions / CRC", "Mismatch causes CRC & late collisions"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "FF", l: "Full + Full" }, { v: "HH", l: "Half (CSMA/CD)" }, { v: "MIS", l: "Full + Half ✗" }, { v: "WIFI", l: "Wi-Fi (CSMA/CA)" }
        ], "data-sm-val", /csma\/ca/.test(p) ? "WIFI" : (/mismatch|late collision|crc/.test(p) ? "MIS" : (/half|csma\/cd/.test(p) ? "HH" : "FF"))) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "ETHERNET_STANDARDS" || id === "CABLE_FIBER_SPEC") {
      var initMd = /smf|single-mode|1000base-lx/.test(p) ? "SMF" : (/mmf|multimode|1000base-sx|gbic|sfp/.test(p) ? "MMF" : (/10g|802\.3an/.test(p) ? "10G" : (/1g|802\.3ab/.test(p) ? "1G" : "100M")));
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "media", "data-val": initMd },
        L("🔌 5 秒實測：銅纜速率 / 多模 / 單模光纖規格對照", "🔌 Copper & Fiber Media Specs Quick Lookup"),
        L("記住 100m / 2對 vs 4對 / LED vs 雷射", "100m · 2 vs 4 pairs · LED vs Laser"),
        '<div class="cv-lab-ctrls">' + chipsHTML(["100M", "1G", "10G", "MMF", "SMF"], "data-sm-val", initMd) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "POE_STANDARDS") {
      var initPw = /802\.3at|30\s*w|type\s*2/.test(p) ? "at" : (/type\s*4|90|100/.test(p) ? "bt4" : (/802\.3bt|60\s*w|type\s*3/.test(p) ? "bt3" : "af"));
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "poe", "data-val": initPw },
        L("⚡ 5 秒實測：PoE 瓦數與 PSE → PD 供電規格", "⚡ PoE Wattage & PSE -> PD Spec Picker"),
        L("PSE 供電端 / PD 受電端", "PSE = Switch · PD = AP/Phone"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "af", l: "802.3af (15.4W)" }, { v: "at", l: "802.3at (30W)" }, { v: "bt3", l: "802.3bt T3 (60W)" }, { v: "bt4", l: "802.3bt T4 (90–100W)" }
        ], "data-sm-val", initPw) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "SDN_VISUAL" || id === "SDN_ARCH_LAYERS") {
      var isCrud = id === "SDN_VISUAL" || /\b(post|get|put|patch|delete|crud)\b/.test(p);
      var isTool = /ansible|puppet|chef/.test(p);
      if (isCrud) {
        var initC = /post|create/.test(p) ? "POST" : (/put|patch|update/.test(p) ? "PUT" : (/delete/.test(p) ? "DELETE" : "GET"));
        return wrapLab(
          "SWITCH_MEDIA_SDN_OSI_SIM",
          { "data-mode": "crud", "data-val": initC },
          L("🔌 5 秒實測：REST API CRUD ↔ HTTP 動作模擬", "🔌 REST API CRUD <-> HTTP Action Simulator"),
          L("PUT 整筆覆蓋 / PATCH 局部更新", "PUT = full · PATCH = partial"),
          '<div class="cv-lab-ctrls">' + chipsHTML(["POST", "GET", "PUT", "PATCH", "DELETE"], "data-sm-val", initC) + "</div>",
          "data-sm-out"
        );
      }
      if (isTool) {
        var initTl = /puppet/.test(p) ? "PUPPET" : (/chef/.test(p) ? "CHEF" : "ANSIBLE");
        return wrapLab(
          "SWITCH_MEDIA_SDN_OSI_SIM",
          { "data-mode": "iac", "data-val": initTl },
          L("⚙️ 5 秒實測：Ansible vs Puppet vs Chef 差異比較", "⚙️ Ansible vs Puppet vs Chef Comparator"),
          L("誰免裝 Agent？Ansible！", "Agentless = Ansible (SSH + YAML)"),
          '<div class="cv-lab-ctrls">' + chipsHTML([{ v: "ANSIBLE", l: "Ansible" }, { v: "PUPPET", l: "Puppet" }, { v: "CHEF", l: "Chef" }], "data-sm-val", initTl) + "</div>",
          "data-sm-out"
        );
      }
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "sdn", "data-val": /southbound|\bsbi\b|openflow/.test(p) ? "SBI" : (/vxlan|lisp|cts|sda/.test(p) ? "SDA" : "NBI") },
        L("🎼 5 秒實測：SDN 南北向介面與 SDA 疊層切換", "🎼 SDN Northbound / Southbound & SDA Layers"),
        L("上北 REST · 下南 NETCONF", "Up = NBI (REST) · Down = SBI"),
        '<div class="cv-lab-ctrls">' + chipsHTML([{ v: "NBI", l: "Northbound" }, { v: "SBI", l: "Southbound" }, { v: "SDA", l: "SDA Overlay" }], "data-sm-val", /southbound|\bsbi\b|openflow/.test(p) ? "SBI" : (/vxlan|lisp|cts|sda/.test(p) ? "SDA" : "NBI")) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "OSI_LAYER_PDU") {
      var initLy = /layer\s*7|application/.test(p) ? "L7" : (/layer\s*4|segment|transport/.test(p) ? "L4" : (/layer\s*3|packet|network/.test(p) ? "L3" : (/layer\s*2|frame|data link/.test(p) ? "L2" : (/layer\s*1|bit|physical/.test(p) ? "L1" : "L3"))));
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "osi", "data-val": initLy },
        L("📚 5 秒實測：OSI 封裝層層打包演示", "📚 OSI Encapsulation Header Stack Explorer"),
        L("由上而下越包越厚", "Headers wrap top -> bottom"),
        '<div class="cv-lab-ctrls">' + chipsHTML(["L7", "L4", "L3", "L2", "L1"], "data-sm-val", initLy) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "CDP_LLDP_NTP") {
      if (/ntp|stratum|jitter/.test(p)) {
        return wrapLab(
          "SWITCH_MEDIA_SDN_OSI_SIM",
          { "data-mode": "ntp", "data-val": "2" },
          L("⏱️ 5 秒實測：NTP Server Stratum → 你的 Stratum", "⏱️ NTP Server Stratum -> Your Client Stratum"),
          L("上限 15（16 代表未同步！）", "Max 15 (16 = unsynchronized)"),
          '<div class="cv-lab-ctrls">' + chipsHTML([
            { v: "0", l: "Srv 0 (GPS)" }, { v: "1", l: "Srv 1" }, { v: "2", l: "Srv 2" }, { v: "14", l: "Srv 14" }, { v: "15", l: "Srv 15" }
          ], "data-sm-val", "2") + "</div>",
          "data-sm-out"
        );
      }
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "cdp", "data-val": /lldp/.test(p) ? "LLDP" : "CDP" },
        L("🔍 5 秒實測：CDP (Cisco) vs LLDP (開放) 比較", "🔍 CDP (Cisco) vs LLDP (IEEE 802.1AB)"),
        L("皆僅看得到直連鄰居", "Direct L2 neighbors only"),
        '<div class="cv-lab-ctrls">' + chipsHTML(["CDP", "LLDP"], "data-sm-val", /lldp/.test(p) ? "LLDP" : "CDP") + "</div>",
        "data-sm-out"
      );
    }
    if (id === "CLOUD_VM_STACK" || id === "ARCH_TOPOLOGY") {
      if (id === "ARCH_TOPOLOGY") {
        var initAr = /spine|leaf/.test(p) ? "SL" : "3T";
        return wrapLab(
          "SWITCH_MEDIA_SDN_OSI_SIM",
          { "data-mode": "arch", "data-val": initAr },
          L("🏢 5 秒實測：三層園區 vs Spine-and-Leaf 路徑", "🏢 3-Tier Campus vs Spine-and-Leaf Hops"),
          L("Leaf 不互連、Spine 不互連", "No Leaf-Leaf or Spine-Spine links"),
          '<div class="cv-lab-ctrls">' + chipsHTML([{ v: "3T", l: "3-Tier Campus" }, { v: "SL", l: "Spine-and-Leaf" }], "data-sm-val", initAr) + "</div>",
          "data-sm-out"
        );
      }
      var initCl = /saas/.test(p) ? "SAAS" : (/paas/.test(p) ? "PAAS" : (/iaas/.test(p) ? "IAAS" : "ONPREM"));
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": "cloud", "data-val": initCl },
        L("☁️ 5 秒實測：誰管 OS、誰管硬體？(雲端責任分界)", "☁️ Cloud Responsibility Split (You vs Provider)"),
        L("越往右自管越少", "Less to manage moving right"),
        '<div class="cv-lab-ctrls">' + chipsHTML([
          { v: "ONPREM", l: "On-Prem" }, { v: "IAAS", l: "IaaS" }, { v: "PAAS", l: "PaaS" }, { v: "SAAS", l: "SaaS" }
        ], "data-sm-val", initCl) + "</div>",
        "data-sm-out"
      );
    }
    if (id === "IPV6_NDP_TYPES" || id === "IPV6_MULTICAST" || id === "IPV6_PREFIX_SCOPE") {
      var initV6 = id === "IPV6_NDP_TYPES" ? (/134|\bra\b/.test(p) ? "134" : (/135|\bns\b|dad/.test(p) ? "135" : (/136|\bna\b/.test(p) ? "136" : "133")))
        : (/ff02::2/.test(p) ? "FF02::2" : (/ff02::1/.test(p) ? "FF02::1" : (/fc00|fd00|ula/.test(p) ? "FC00::1" : (/fe80|link-local/.test(p) ? "FE80::1" : "2001:DB8::1"))));
      var v6Items = id === "IPV6_NDP_TYPES"
        ? [{ v: "133", l: "133 RS" }, { v: "134", l: "134 RA" }, { v: "135", l: "135 NS" }, { v: "136", l: "136 NA" }]
        : ["2001:DB8::1", "FC00::1", "FE80::1", "FF02::1", "FF02::2"];
      return wrapLab(
        "SWITCH_MEDIA_SDN_OSI_SIM",
        { "data-mode": id === "IPV6_NDP_TYPES" ? "ndp" : "v6scope", "data-val": initV6 },
        L(id === "IPV6_NDP_TYPES" ? "📡 5 秒實測：NDP ICMPv6 133–136 角色檢視" : "🌐 5 秒實測：IPv6 前綴範圍辨識器",
          id === "IPV6_NDP_TYPES" ? "📡 IPv6 NDP ICMPv6 Types 133–136 Explorer" : "🌐 IPv6 Prefix & Scope Identifier"),
        L(id === "IPV6_NDP_TYPES" ? "RS/RA 找路由 · NS/NA 取代 ARP" : "點位址立即判斷公網/私網/群播",
          id === "IPV6_NDP_TYPES" ? "RS/RA = Router · NS/NA = ARP" : "Identify Global / ULA / LL / Mcast"),
        '<div class="cv-lab-ctrls">' + chipsHTML(v6Items, "data-sm-val", initV6) + "</div>",
        "data-sm-out"
      );
    }

    return "";
  }

  /* =====================================================================
     wire(cardEl, h)
     ===================================================================== */
  function wire(cardEl, h) {
    var lab = cardEl && cardEl.querySelector("[data-cv-lab]");
    if (!lab) return;
    var L = h.L, esc = h.esc;
    var type = lab.getAttribute("data-cv-lab");

    function setActive(selector, attr, val) {
      lab.querySelectorAll(selector).forEach(function (b) {
        b.classList.toggle("active", b.getAttribute(attr) === String(val));
      });
    }

    if (type === "CLI_MODE_SANDBOX") {
      var renderCli = function () {
        var req = lab.getAttribute("data-req") || "GLOBAL";
        var cur = lab.getAttribute("data-cur") || req;
        var host = lab.getAttribute("data-host") || "R1";
        var sub = lab.getAttribute("data-sub") || "(config-if)#";
        var cmd = lab.getAttribute("data-cmd") || "";
        var useAbbr = lab.getAttribute("data-abbr") === "1";
        setActive("[data-cli-m]", "data-cli-m", cur);
        var abBtn = lab.querySelector("[data-cli-abbr]");
        if (abBtn) {
          abBtn.classList.toggle("active", useAbbr);
          abBtn.textContent = useAbbr ? L("↩ 完整指令", "↩ Full Cmd") : L("⚡ 縮寫", "⚡ Abbrev");
        }
        var dispPrompt = cur === "USER" ? (host + ">") : (cur === "PRIV" ? (host + "#") : (cur === "GLOBAL" ? (host + "(config)#") : (host + sub)));
        var dispCmd = useAbbr ? abbreviateIosCmd(cmd) : cmd;
        var ok = (cur === req);
        var out = lab.querySelector("[data-cli-out]");
        if (!out) return;
        out.innerHTML =
          '<div class="cv-lab-cli"><strong>' + esc(dispPrompt + " " + dispCmd) + "</strong></div>"
          + '<div style="margin-top:4px;">'
          + (ok
            ? '<span class="cv-lab-tag is-ok">✓ ' + esc(L("模式正確 · Accepted", "Accepted (Valid Mode)")) + "</span> "
              + '<span class="cv-lab-hint">' + esc(L("進入路徑：", "Path: ") + modeEntryPath(req, sub, L)) + "</span>"
            : '<span class="cv-lab-tag is-bad">✗ % Invalid input detected at \'^\'</span> '
              + '<span class="cv-lab-hint">' + esc(L("需先切換到正確層級：", "Move to required mode: ") + modeEntryPath(req, sub, L)) + "</span>")
          + "</div>";
      };
      lab.querySelectorAll("[data-cli-m]").forEach(function (b) {
        b.addEventListener("click", function () { lab.setAttribute("data-cur", this.getAttribute("data-cli-m")); renderCli(); });
      });
      var ab = lab.querySelector("[data-cli-abbr]");
      if (ab) ab.addEventListener("click", function () { lab.setAttribute("data-abbr", lab.getAttribute("data-abbr") === "1" ? "0" : "1"); renderCli(); });
      renderCli();
      return;
    }

    if (type === "DTP_SIM") {
      var renderDtp = function () {
        var s1 = lab.getAttribute("data-s1"), s2 = lab.getAttribute("data-s2");
        setActive("[data-dtp-1]", "data-dtp-1", s1);
        setActive("[data-dtp-2]", "data-dtp-2", s2);
        var pair = [s1, s2].sort().join("+");
        var tag = "", cls = "is-ok", msg = "";
        if (pair === "access+trunk") {
          tag = L("⚠️ 不匹配 (Mismatch)", "⚠️ Mismatch!"); cls = "is-bad";
          msg = L("一端硬設 Trunk、一端硬設 Access → 連線異常／VLAN 不通", "Static Trunk vs Static Access breaks link connectivity");
        } else if (s1 === "trunk" || s2 === "trunk" || pair === "desirable+desirable" || pair === "auto+desirable") {
          tag = L("✓ 結果：Trunk", "✓ Result: Trunk"); cls = "is-ok";
          msg = L("至少一邊主動 (desirable / trunk) → 成功協商為 802.1Q Trunk", "At least one active side negotiates an 802.1Q Trunk");
        } else if (pair === "auto+auto") {
          tag = L("Access（兩邊都等）", "Access (Both Wait!)"); cls = "is-warn";
          msg = L("兩端皆為被動 auto → 不會主動送 DTP，維持 Access！", "Both sides stay passive — link remains an Access port");
        } else {
          tag = L("結果：Access", "Result: Access"); cls = "is-info";
          msg = L("維持單一 VLAN 的 Access 連接埠", "Operates as an untagged Access port");
        }
        lab.querySelector("[data-dtp-out]").innerHTML = '<span class="cv-lab-tag ' + cls + '">' + esc(tag) + '</span> <span class="cv-lab-cli">' + esc(msg) + "</span>";
      };
      lab.querySelectorAll("[data-dtp-1]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-s1", this.getAttribute("data-dtp-1")); renderDtp(); }); });
      lab.querySelectorAll("[data-dtp-2]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-s2", this.getAttribute("data-dtp-2")); renderDtp(); }); });
      renderDtp();
      return;
    }

    if (type === "ETHERCHANNEL_SIM") {
      var renderEc = function () {
        var s1 = lab.getAttribute("data-s1"), s2 = lab.getAttribute("data-s2");
        setActive("[data-ec-1]", "data-ec-1", s1);
        setActive("[data-ec-2]", "data-ec-2", s2);
        var pair = [s1, s2].sort().join("+");
        var tag = "", cls = "is-ok", msg = "";
        if (pair === "active+active" || pair === "active+passive") {
          tag = "✓ LACP Bundle UP"; cls = "is-ok";
          msg = L("IEEE 802.3ad 開放標準成功捆綁！", "IEEE 802.3ad LACP EtherChannel formed");
        } else if (pair === "auto+desirable" || pair === "desirable+desirable") {
          tag = "✓ PAgP Bundle UP"; cls = "is-ok";
          msg = L("Cisco 專有 PAgP 成功捆綁！", "Cisco PAgP EtherChannel formed");
        } else if (pair === "on+on") {
          tag = L("✓ Static UP（無協商）", "✓ Static UP (No Neg)"); cls = "is-ok";
          msg = L("強制捆綁不做協商（WLC LAG 必用 mode on）", "Forced static bundle without negotiation (required for WLC LAG)");
        } else if (pair === "passive+passive" || pair === "auto+auto") {
          tag = L("✗ 失敗（兩邊都被動）", "✗ Down (Both Passive)"); cls = "is-warn";
          msg = L("兩端都只等待不主動發送 → 無法組成 Port-Channel", "Both sides wait passively — bundle will NOT form");
        } else {
          tag = L("✗ 失敗（協定不相容）", "✗ Incompatible!"); cls = "is-bad";
          msg = L("不可混搭 LACP、PAgP 與靜態 mode on！", "Cannot mix LACP, PAgP, or static `on` modes");
        }
        lab.querySelector("[data-ec-out]").innerHTML = '<span class="cv-lab-tag ' + cls + '">' + esc(tag) + '</span> <span class="cv-lab-cli">' + esc(msg) + "</span>";
      };
      lab.querySelectorAll("[data-ec-1]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-s1", this.getAttribute("data-ec-1")); renderEc(); }); });
      lab.querySelectorAll("[data-ec-2]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-s2", this.getAttribute("data-ec-2")); renderEc(); }); });
      renderEc();
      return;
    }

    if (type === "STP_SIM") {
      var mode = lab.getAttribute("data-mode");
      var renderStp = function () {
        var std = lab.getAttribute("data-std");
        setActive("[data-stp-std]", "data-stp-std", std);
        var out = lab.querySelector("[data-stp-sim-out]");
        if (mode === "cost") {
          var spd = lab.getAttribute("data-spd");
          var hops = Number(lab.getAttribute("data-hops")) || 1;
          setActive("[data-stp-spd]", "data-stp-spd", spd);
          var mapD = { "10M": 100, "100M": 19, "1G": 4, "10G": 2 };
          var mapW = { "10M": 2000000, "100M": 200000, "1G": 20000, "10G": 2000 };
          var unit = (std === "8021w" ? mapW[spd] : mapD[spd]);
          var total = unit * hops;
          out.innerHTML = '<div class="cv-lab-cli">' + esc(std === "8021w" ? "RSTP 802.1w (32-bit)" : "STP 802.1D (16-bit)") + ": "
            + hops + " × " + spd + " = <strong>" + total.toLocaleString() + "</strong></div>"
            + '<div class="cv-lab-hint" style="margin-top:3px;">' + esc(L("提示：1×1G (" + (std === "8021w" ? "20,000" : "4") + ") 永遠贏過 2×100M (" + (std === "8021w" ? "400,000" : "38") + ")！",
              "Note: 1×1G (" + (std === "8021w" ? "20,000" : "4") + ") beats 2×100M (" + (std === "8021w" ? "400,000" : "38") + ")!")) + "</div>";
          return;
        }
        var st = lab.getAttribute("data-st");
        var pf = lab.getAttribute("data-pf") === "1";
        var rogue = lab.getAttribute("data-rogue") === "1";
        setActive("[data-stp-st]", "data-stp-st", st);
        var pfBtn = lab.querySelector("[data-stp-pf]");
        if (pfBtn) pfBtn.classList.toggle("active", pf);
        var rgBtn = lab.querySelector("[data-stp-rogue]");
        if (rgBtn) rgBtn.classList.toggle("active", rogue);
        if (rogue && pf) {
          out.innerHTML = '<span class="cv-lab-tag is-bad">🔴 Err-Disable!</span> <span class="cv-lab-cli">'
            + esc(L("BPDU Guard 偵測到私接交換器送進 BPDU，立即關閉該埠保護全網！", "BPDU Guard caught a rogue switch BPDU and err-disabled the port!")) + "</span>";
          return;
        }
        var table = {
          BLK: { bpdu: std === "8021w" ? L("收/不轉", "Rx/no fwd") : L("只收不送", "Rx only"), mac: false, fwd: false, wait: "Max 20s" },
          LIS: { bpdu: L("收/送", "Rx/Tx"), mac: false, fwd: false, wait: "15s" },
          LRN: { bpdu: L("收/送", "Rx/Tx"), mac: true, fwd: false, wait: "15s" },
          FWD: { bpdu: L("收/送", "Rx/Tx"), mac: true, fwd: true, wait: pf ? "0s (PortFast!)" : "0s" }
        }[st];
        out.innerHTML = '<div class="cv-lab-grid">'
          + '<span class="cv-lab-cell is-on">BPDU: ' + esc(table.bpdu) + "</span>"
          + '<span class="cv-lab-cell ' + (table.mac ? "is-on" : "is-bad") + '">' + esc(L("學 MAC: ", "Learn MAC: ")) + (table.mac ? "✓" : "✗") + "</span>"
          + '<span class="cv-lab-cell ' + (table.fwd ? "is-on" : "is-bad") + '">' + esc(L("轉發資料: ", "Forward: ")) + (table.fwd ? "✓" : "✗") + "</span>"
          + '<span class="cv-lab-cell is-warn">' + esc(pf ? L("PortFast: 跳過 30s 秒通!", "PortFast: 0s instant!") : table.wait) + "</span>"
          + "</div>";
      };
      lab.querySelectorAll("[data-stp-std]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-std", this.getAttribute("data-stp-std")); renderStp(); }); });
      lab.querySelectorAll("[data-stp-spd]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-spd", this.getAttribute("data-stp-spd")); lab.setAttribute("data-hops", "1"); renderStp(); }); });
      var hopBtn = lab.querySelector("[data-stp-hop]");
      if (hopBtn) hopBtn.addEventListener("click", function () { var nh = (Number(lab.getAttribute("data-hops")) || 1) + 1; lab.setAttribute("data-hops", String(nh > 4 ? 1 : nh)); renderStp(); });
      lab.querySelectorAll("[data-stp-st]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-st", this.getAttribute("data-stp-st")); lab.setAttribute("data-rogue", "0"); renderStp(); }); });
      var pfB = lab.querySelector("[data-stp-pf]");
      if (pfB) pfB.addEventListener("click", function () { lab.setAttribute("data-pf", lab.getAttribute("data-pf") === "1" ? "0" : "1"); renderStp(); });
      var rgB = lab.querySelector("[data-stp-rogue]");
      if (rgB) rgB.addEventListener("click", function () {
        if (lab.getAttribute("data-pf") !== "1") lab.setAttribute("data-pf", "1");
        lab.setAttribute("data-rogue", lab.getAttribute("data-rogue") === "1" ? "0" : "1");
        renderStp();
      });
      renderStp();
      return;
    }

    if (type === "OSPF_SIM") {
      var om = lab.getAttribute("data-mode");
      var renderOspf = function () {
        var out = lab.querySelector("[data-ospf-out]");
        if (om === "cost") {
          var ref = Number(lab.getAttribute("data-ref")) || 100;
          var intBw = Number(lab.getAttribute("data-int")) || 1000;
          setActive("[data-ospf-ref]", "data-ospf-ref", ref);
          setActive("[data-ospf-int]", "data-ospf-int", intBw);
          var raw = ref / intBw;
          var cost = Math.max(1, Math.floor(raw));
          var warn = (ref === 100 && intBw >= 100);
          out.innerHTML = '<div class="cv-lab-cli">Cost = floor(' + ref + " ÷ " + intBw + ") = <strong>" + cost + "</strong></div>"
            + (warn ? '<div style="margin-top:4px;"><span class="cv-lab-tag is-warn">⚠️ ' + esc(L("預設 100M 陷阱：100M / 1G / 10G 全都算成 Cost = 1！", "Default 100M trap: 100M, 1G & 10G ALL tie at Cost = 1!")) + "</span></div>" : "");
          return;
        }
        if (om === "dr") {
          var p1 = Number(lab.getAttribute("data-r1")), p2 = Number(lab.getAttribute("data-r2")), r3 = lab.getAttribute("data-r3") === "1";
          setActive("[data-ospf-r1]", "data-ospf-r1", p1);
          setActive("[data-ospf-r2]", "data-ospf-r2", p2);
          var r3Btn = lab.querySelector("[data-ospf-r3]");
          if (r3Btn) r3Btn.classList.toggle("active", r3);
          var cands = [{ n: "R1 (RID 1.1.1.1)", p: p1 }, { n: "R2 (RID 2.2.2.2)", p: p2 }].filter(function (x) { return x.p > 0; });
          cands.sort(function (a, b) { return b.p !== a.p ? b.p - a.p : (a.n > b.n ? -1 : 1); });
          var dr = cands[0] ? cands[0].n : L("無 (皆為 Pri 0)", "None (all Pri 0)");
          var bdr = cands[1] ? cands[1].n : L("無", "None");
          out.innerHTML = '<div class="cv-lab-cli"><strong>DR:</strong> ' + esc(dr) + " · <strong>BDR:</strong> " + esc(bdr) + "</div>"
            + (r3 ? '<div style="margin-top:4px;"><span class="cv-lab-tag is-warn">' + esc(L("R3 (Pri 255) 停在 DROther — DR 不搶佔！需 clear ip ospf process", "R3 (Pri 255) stays DROther — DR is non-preemptive!")) + "</span></div>" : "");
          return;
        }
        var step = Number(lab.getAttribute("data-step")) || 1;
        var mtuBad = lab.getAttribute("data-mtu") === "1";
        setActive("[data-ospf-step]", "data-ospf-step", step);
        var mBtn = lab.querySelector("[data-ospf-mtu]");
        if (mBtn) mBtn.classList.toggle("active", mtuBad);
        if (mtuBad && step >= 4) {
          out.innerHTML = '<span class="cv-lab-tag is-bad">⚠️ ' + esc(L("卡在 ExStart / Exchange！", "Stuck in ExStart / Exchange!")) + '</span> <span class="cv-lab-cli">'
            + esc(L("兩端介面 MTU 不一致，DBD 無法完成交換 → 永遠進不了 Full", "MTU mismatch blocks DBD exchange — neighbor never reaches Full")) + "</span>";
          return;
        }
        var desc = {
          1: L("Down → 送出 Hello (224.0.0.5) 開始找鄰居", "Down -> Sends Hello (224.0.0.5) to discover neighbors"),
          2: L("Init → 收到對方 Hello，但清單裡還沒有自己的 Router-ID", "Init -> Received Hello, own Router-ID not yet listed"),
          3: L("2-Way → 雙向確認成功！多接存取網路在此選 DR / BDR", "2-Way -> Bidirectional! DR/BDR elected here (DROthers stay here)"),
          4: L("ExStart → 決定主從 (Master/Slave) 準備交換 DBD 並核對 MTU", "ExStart -> Picks Master/Slave and checks MTU before DBD"),
          5: L("Exchange → 交換 DBD (Database Description) LSDB 摘要目錄", "Exchange -> Swaps DBD summary menus of the LSDB"),
          6: L("Loading → 用 LSR 請求缺漏、LSU 送完整 LSA、LSAck 確認收到", "Loading -> LSR requests missing LSAs, LSU sends, LSAck confirms"),
          7: L("Full ✓ → 雙方 LSDB 100% 同步，SPF 算出最佳路徑！", "Full ✓ -> LSDBs 100% identical; SPF computes routes!")
        }[step];
        out.innerHTML = '<span class="cv-lab-tag ' + (step === 7 ? "is-ok" : "is-info") + '">Step ' + step + '/7</span> <span class="cv-lab-cli">' + esc(desc) + "</span>";
      };
      lab.querySelectorAll("[data-ospf-ref]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-ref", this.getAttribute("data-ospf-ref")); renderOspf(); }); });
      lab.querySelectorAll("[data-ospf-int]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-int", this.getAttribute("data-ospf-int")); renderOspf(); }); });
      lab.querySelectorAll("[data-ospf-r1]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-r1", this.getAttribute("data-ospf-r1")); renderOspf(); }); });
      lab.querySelectorAll("[data-ospf-r2]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-r2", this.getAttribute("data-ospf-r2")); renderOspf(); }); });
      var r3B = lab.querySelector("[data-ospf-r3]");
      if (r3B) r3B.addEventListener("click", function () { lab.setAttribute("data-r3", lab.getAttribute("data-r3") === "1" ? "0" : "1"); renderOspf(); });
      lab.querySelectorAll("[data-ospf-step]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-step", this.getAttribute("data-ospf-step")); renderOspf(); }); });
      var mtuB = lab.querySelector("[data-ospf-mtu]");
      if (mtuB) mtuB.addEventListener("click", function () { lab.setAttribute("data-mtu", lab.getAttribute("data-mtu") === "1" ? "0" : "1"); renderOspf(); });
      renderOspf();
      return;
    }

    if (type === "ROUTING_JUDGE_SIM") {
      var renderRj = function () {
        var sc = lab.getAttribute("data-sc") || "lpm";
        var down = lab.getAttribute("data-down") === "1";
        setActive("[data-rj-sc]", "data-rj-sc", sc);
        var dBtn = lab.querySelector("[data-rj-down]");
        if (dBtn) { dBtn.classList.toggle("active", down); dBtn.style.display = sc === "float" ? "inline-flex" : "none"; }
        var msg = {
          lpm: L("RIP 10.1.1.0/26 [AD 120] vs EIGRP 10.1.1.0/24 [AD 90] → <strong>RIP /26 勝出！</strong>（前綴越長越優先，根本輪不到比 AD）",
                 "RIP 10.1.1.0/26 [AD 120] vs EIGRP 10.1.1.0/24 [AD 90] -> <strong>RIP /26 wins!</strong> (Longer prefix always beats AD)"),
          ad: L("同為 10.1.1.0/24：Static [1] vs EIGRP [90] vs OSPF [110] → <strong>Static (AD 1) 勝出</strong>",
                "Same prefix 10.1.1.0/24: Static [1] vs EIGRP [90] vs OSPF [110] -> <strong>Static (AD 1) wins</strong>"),
          float: down
            ? L("OSPF [110] 已斷線 → <strong>Floating Static [AD 120] 自動接手進路由表！</strong>",
                "OSPF [110] failed -> <strong>Floating Static [AD 120] takes over in the RIB!</strong>")
            : L("OSPF [110] 正常運作 → Floating Static [AD 120] 待命隱藏（點上方模擬斷線）",
                "OSPF [110] is UP -> Floating Static [AD 120] waits in standby (click Fail button)"),
          ecmp: L("OSPF Path A (Cost 10) ＋ OSPF Path B (Cost 10) → <strong>兩條同時寫入路由表，50/50 負載平衡！</strong>",
                  "OSPF Path A (Cost 10) + Path B (Cost 10) -> <strong>Both installed for 50/50 load balance!</strong>")
        }[sc];
        lab.querySelector("[data-rj-out]").innerHTML = '<div class="cv-lab-cli">' + msg + "</div>";
      };
      lab.querySelectorAll("[data-rj-sc]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-sc", this.getAttribute("data-rj-sc")); renderRj(); }); });
      var dB = lab.querySelector("[data-rj-down]");
      if (dB) dB.addEventListener("click", function () { lab.setAttribute("data-down", lab.getAttribute("data-down") === "1" ? "0" : "1"); renderRj(); });
      renderRj();
      return;
    }

    if (type === "HEADER_EXPLORER_SIM") {
      var hm = lab.getAttribute("data-mode");
      var renderHd = function () {
        var out = lab.querySelector("[data-hd-out]");
        if (hm === "class") {
          var oct = Number(lab.getAttribute("data-oct")) || 10;
          setActive("[data-hd-oct]", "data-hd-oct", oct);
          var bin = h.toBin8(oct);
          var leadLen = oct < 128 ? 1 : (oct < 192 ? 2 : (oct < 224 ? 3 : 4));
          var cls = oct === 127 ? L("Class A (保留給 Loopback)", "Class A (Reserved Loopback)")
            : (oct < 128 ? "Class A (1–126)" : (oct < 192 ? "Class B (128–191)" : (oct < 224 ? "Class C (192–223)" : (oct < 240 ? L("Class D (群播 224–239)", "Class D (Multicast 224–239)") : L("Class E (保留 240–255)", "Class E (Reserved 240–255)")))));
          out.innerHTML = '<div class="cv-lab-bits">' + oct + ': <span class="cv-bit-flip">' + bin.slice(0, leadLen) + '</span><span class="cv-bit-host">' + bin.slice(leadLen) + "</span> → <strong>" + esc(cls) + "</strong></div>";
          return;
        }
        if (hm === "macul") {
          var ul = lab.getAttribute("data-ul") === "1";
          setActive("[data-hd-ul]", "data-hd-ul", ul ? "1" : "0");
          out.innerHTML = '<div class="cv-lab-bits">Byte 1: 000000<span class="cv-bit-flip">' + (ul ? "1" : "0") + '</span>0 = <strong>0x' + (ul ? "02" : "00") + "</strong> → "
            + esc(ul ? L("LAA（管理者自訂 MAC）", "LAA (Locally Administered)") : L("UAA（全球唯一出廠燒錄碼）", "UAA (Universally Administered / BIA)")) + "</div>";
          return;
        }
        if (hm === "eth") {
          var f = lab.getAttribute("data-f") || "FCS";
          setActive("[data-hd-ef]", "data-hd-ef", f);
          var info = {
            PRE: "Preamble (7B) · 10101010 × 7 — " + L("接收端時脈同步", "Receiver clock sync"),
            SFD: "SFD (1B) · 10101011 — " + L("宣告訊框正式開始", "Marks frame start"),
            MAC: "Dst (6B) + Src (6B) = 12B — " + L("每過一台 Router 都會改寫", "Rewritten at every Router hop"),
            TYPE: "Type/Len (2B) · ≤1500 Length | ≥1536 Type (IPv4 0x0800 · IPv6 0x86DD · ARP 0x0806)",
            FCS: "FCS (4B, " + L("唯一表尾", "only trailer") + ") · CRC-32 — " + L("只偵錯丟包，不自動修復", "Detects errors; does NOT correct")
          }[f];
          out.innerHTML = '<div class="cv-lab-cli">' + esc(info) + "</div>";
          return;
        }
        var ttl = Number(lab.getAttribute("data-ttl"));
        if (isNaN(ttl)) ttl = 3;
        var pr = lab.getAttribute("data-proto") || "6";
        setActive("[data-hd-pr]", "data-hd-pr", pr);
        var pName = { 1: "ICMP", 6: "TCP", 17: "UDP", 88: "EIGRP", 89: "OSPF" }[pr] || "TCP";
        out.innerHTML = '<div class="cv-lab-cli">TTL = <strong>' + ttl + "</strong> · IP Proto = <strong>" + pr + " (" + pName + ")</strong> · "
          + (ttl === 0
            ? '<span class="cv-lab-tag is-bad">✗ ' + esc(L("已丟棄！回傳 ICMP Time Exceeded", "Dropped! Sends ICMP Time Exceeded")) + "</span>"
            : '<span class="cv-lab-tag is-ok">✓ ' + esc(L("轉發中 · Src/Dst IP 不變", "Forwarding · L3 IPs unchanged")) + "</span>")
          + "</div>";
      };
      lab.querySelectorAll("[data-hd-oct]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-oct", this.getAttribute("data-hd-oct")); renderHd(); }); });
      lab.querySelectorAll("[data-hd-ul]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-ul", this.getAttribute("data-hd-ul")); renderHd(); }); });
      lab.querySelectorAll("[data-hd-ef]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-f", this.getAttribute("data-hd-ef")); renderHd(); }); });
      lab.querySelectorAll("[data-hd-pr]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-proto", this.getAttribute("data-hd-pr")); renderHd(); }); });
      var hopB = lab.querySelector("[data-hd-hop]");
      if (hopB) hopB.addEventListener("click", function () { var t = Math.max(0, (Number(lab.getAttribute("data-ttl")) || 0) - 1); lab.setAttribute("data-ttl", String(t)); renderHd(); });
      var rstB = lab.querySelector("[data-hd-rst]");
      if (rstB) rstB.addEventListener("click", function () { lab.setAttribute("data-ttl", "3"); renderHd(); });
      renderHd();
      return;
    }

    if (type === "WLAN_SIM") {
      var wm = lab.getAttribute("data-mode");
      var renderWl = function () {
        var v = lab.getAttribute("data-val") || "";
        var wan = lab.getAttribute("data-wan") === "1";
        setActive("[data-wl-val]", "data-wl-val", v);
        var wb = lab.querySelector("[data-wl-wan]");
        if (wb) wb.classList.toggle("active", wan);
        var txt = "";
        if (wm === "eap") {
          txt = {
            LEAP: L("LEAP：舊 Cisco 專有動態 WEP · 已不安全淘汰", "LEAP: Legacy Cisco dynamic WEP · Deprecated"),
            "EAP-FAST": L("EAP-FAST：使用 PAC（Protected Access Credential）建立 TLS 隧道", "EAP-FAST: Uses PAC inside TLS tunnel (Cisco replacement for LEAP)"),
            PEAP: L("PEAP：只有 Auth Server 需要憑證（內部跑 MS-CHAPv2）", "PEAP: AS certificate ONLY (MS-CHAPv2 inside TLS tunnel)"),
            "EAP-TLS": L("EAP-TLS：AS 與 Supplicant 雙方都需憑證 · 最安全 ✓", "EAP-TLS: Mutual certs (AS + Client) · Strongest ✓")
          }[v];
        } else if (wm === "sec") {
          txt = {
            WEP: L("WEP：RC4 (40/104b) · 嚴重漏洞已淘汰", "WEP: RC4 (40/104b) · Broken & deprecated"),
            WPA: L("WPA：TKIP + MIC · 過渡標準", "WPA: TKIP + MIC · Transitional"),
            WPA2: L("WPA2：AES-CCMP (CBC-MAC 完整性) · PSK / 802.1X", "WPA2: AES-CCMP (CBC-MAC) · PSK / 802.1X"),
            WPA3: L("WPA3：AES-GCMP (GMAC) · SAE 抗離線暴力破解 · 強制 PMF ✓", "WPA3: AES-GCMP (GMAC) · SAE · Mandatory PMF ✓")
          }[v];
        } else if (wm === "topo") {
          txt = {
            IBSS: L("IBSS (Ad-Hoc)：無 AP，裝置點對點直連", "IBSS (Ad-Hoc): Peer-to-peer with NO Access Point"),
            BSS: L("BSS：單顆 AP 服務區 (範圍=BSA · BSSID=AP 無線介面 MAC)", "BSS: 1 AP cell (area = BSA · BSSID = AP radio MAC)"),
            ESS: L("ESS：多顆 AP 共用同一個 SSID，透過 DS 支援漫遊", "ESS: Multi-AP sharing one SSID over DS for roaming"),
            MBSS: L("MBSS (Mesh)：RAP 接有線、MAP 無線回傳互連", "MBSS (Mesh): Wired RAP <-> wireless MAP backhaul")
          }[v];
        } else if (wm === "ap") {
          var survive = (v === "AUTO" || v === "FLEX" || v === "CLOUD");
          txt = {
            AUTO: L("Autonomous：完全單機運作（接 Switch Trunk）", "Autonomous: Fully standalone (connects via Trunk)"),
            LW: L("Lightweight + WLC：CAPWAP UDP 5246 控制 / 5247 資料", "Lightweight + WLC: CAPWAP UDP 5246 Ctrl / 5247 Data"),
            FLEX: L("FlexConnect：可本地轉發，分點斷 WAN 仍維持上網", "FlexConnect: Local switching survives WLC/WAN loss"),
            CLOUD: L("Cloud AP：策略在雲端管理，本地資料直出", "Cloud AP: Cloud-managed; data flows locally")
          }[v] + (wan ? (" — " + (survive ? L("✓ WAN 中斷仍可維持現有連線！", "✓ Local clients keep running during WAN outage!") : L("✗ 失聯 WLC 後流量停止", "✗ Drops traffic when WLC tunnel breaks"))) : "");
        } else if (wm === "frame") {
          txt = {
            BEACON: L("Management 訊框 · AP 定期廣播 SSID（被動掃描聽它）", "Management · AP broadcasts SSID (Passive scan)"),
            PROBE: L("Management 訊框 · Probe Req/Resp（主動掃描）", "Management · Probe Req/Resp (Active scan)"),
            AUTH: L("Management 訊框 · 驗證與關聯 (Auth / Assoc)", "Management · Authentication & Association"),
            RTS: L("Control 訊框 · RTS/CTS 預約無線通道防碰撞", "Control · RTS/CTS reserves channel (CSMA/CA)"),
            ACK: L("Control 訊框 · 每收到資料訊框必須回 ACK", "Control · Confirms frame delivery"),
            DATA: L("Data 訊框 · 承載真正的使用者 IP 封包", "Data · Carries upper-layer user payload")
          }[v];
        } else {
          var clean = (v === "1" || v === "6" || v === "11" || v === "5G");
          txt = v === "5G"
            ? L("✓ 5 GHz：全部頻道皆互不重疊，高速但穿牆較短", "✓ 5 GHz: All channels non-overlapping; faster, shorter range")
            : (clean
              ? L("✓ Ch " + v + "：2.4 GHz 三大不重疊頻道之一（1 / 6 / 11）", "✓ Ch " + v + ": Clean non-overlapping 2.4 GHz channel (1 / 6 / 11)")
              : L("⚠️ Ch " + v + "：會與相鄰頻道嚴重重疊干擾，應改用 1 / 6 / 11！", "⚠️ Ch " + v + ": Overlaps adjacent channels — use 1, 6, or 11!"));
        }
        lab.querySelector("[data-wl-out]").innerHTML = '<div class="cv-lab-cli">' + esc(txt) + "</div>";
      };
      lab.querySelectorAll("[data-wl-val]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-val", this.getAttribute("data-wl-val")); renderWl(); }); });
      var wbB = lab.querySelector("[data-wl-wan]");
      if (wbB) wbB.addEventListener("click", function () { lab.setAttribute("data-wan", lab.getAttribute("data-wan") === "1" ? "0" : "1"); renderWl(); });
      renderWl();
      return;
    }

    if (type === "SECURITY_SIM") {
      var sm = lab.getAttribute("data-mode");
      var renderSec = function () {
        var out = lab.querySelector("[data-sec-out]");
        if (sm === "mfa") {
          var sel = (lab.getAttribute("data-sel") || "").split(",").filter(Boolean);
          lab.querySelectorAll("[data-mfa-k]").forEach(function (b) {
            b.classList.toggle("active", sel.indexOf(b.getAttribute("data-mfa-k")) !== -1);
          });
          var catMap = { pw: "KNOW", pin: "KNOW", app: "HAVE", tok: "HAVE", bio: "ARE" };
          var cats = {};
          sel.forEach(function (k) { if (catMap[k]) cats[catMap[k]] = 1; });
          var catList = Object.keys(cats);
          var ok = catList.length >= 2;
          out.innerHTML = '<span class="cv-lab-tag ' + (ok ? "is-ok" : "is-bad") + '">'
            + esc(ok ? L("✓ 合法 MFA（橫跨 " + catList.length + " 類）", "✓ Valid MFA (" + catList.length + " categories)") : L("✗ 不算 MFA（僅 " + catList.length + " 類）", "✗ NOT MFA (only " + catList.length + " category)"))
            + '</span> <span class="cv-lab-cli">' + esc(catList.join(" + ") || L("請至少選 2 項", "Select 2+ factors")) + "</span>";
          return;
        }
        if (sm === "portsec") {
          var ps = lab.getAttribute("data-val") || "shutdown";
          setActive("[data-sec-val]", "data-sec-val", ps);
          var cfg = {
            protect: { drop: true, cnt: false, log: false, down: false },
            restrict: { drop: true, cnt: true, log: true, down: false },
            shutdown: { drop: true, cnt: true, log: true, down: true }
          }[ps];
          out.innerHTML = '<div class="cv-lab-grid">'
            + '<span class="cv-lab-cell is-on">' + esc(L("丟包", "Drop")) + ": ✓</span>"
            + '<span class="cv-lab-cell ' + (cfg.cnt ? "is-on" : "is-bad") + '">' + esc(L("違規計數", "Counter")) + ": " + (cfg.cnt ? "✓" : "✗") + "</span>"
            + '<span class="cv-lab-cell ' + (cfg.log ? "is-on" : "is-bad") + '">Syslog/SNMP: ' + (cfg.log ? "✓" : "✗") + "</span>"
            + '<span class="cv-lab-cell ' + (cfg.down ? "is-bad" : "is-on") + '">Err-Disable: ' + (cfg.down ? L("✓ (斷埠)", "✓ (Shut)") : "✗") + "</span>"
            + "</div>";
          return;
        }
        if (sm === "l2def") {
          var tr = lab.getAttribute("data-trust") === "trusted";
          var ak = lab.getAttribute("data-atk") || "dhcp";
          setActive("[data-l2-tr]", "data-l2-tr", tr ? "trusted" : "untrusted");
          setActive("[data-l2-ak]", "data-l2-ak", ak);
          out.innerHTML = tr
            ? '<span class="cv-lab-tag is-warn">' + esc(L("放行（Trusted 孔不檢查）", "Allowed (Trusted port skips check)")) + "</span>"
            : '<span class="cv-lab-tag is-ok">🛡️ ' + esc(ak === "dhcp" ? L("已攔截假 DHCP Server！（只准合法 Uplink 設 Trusted）", "Rogue DHCP Blocked! (Only uplink should be Trusted)") : L("DAI 查 Binding Table 發現假 ARP → 立即丟棄！", "DAI rejects spoofed ARP against Binding Table!")) + "</span>";
          return;
        }
        var sv = lab.getAttribute("data-val") || "CIA";
        setActive("[data-sec-val]", "data-sec-val", sv);
        var map = {
          TACACS: L("TACACS+ (Cisco)：TCP 49 · 全封包加密 · AAA 三權分離（管設備 CLI）", "TACACS+ (Cisco): TCP 49 · Full encrypt · Separate AAA (Device Admin)"),
          RADIUS: L("RADIUS (開放)：UDP 1812/1813 · 僅密碼加密 · 驗證授權合併（Wi-Fi / 802.1X）", "RADIUS (Open): UDP 1812/1813 · Password only · Combined AuthN/Z (Access)"),
          "3A": L("AuthN (你是誰？) → AuthZ (准你做什麼？) → Acct (紀錄你做了什麼？)", "AuthN (Who?) -> AuthZ (Allowed?) -> Acct (Logged?)"),
          CIA: L("C 機密性 (加密) · I 完整性 (Hash/MIC) · A 可用性 (備援防 DDoS)", "C Confidentiality (Encrypt) · I Integrity (Hash/MIC) · A Availability (Uptime)"),
          T7: L("Type 0 (明文 ✗) < Type 7 (service password-encryption 弱混淆) << Type 5/8/9 (enable secret 單向雜湊 ✓)", "Type 0 (Plain) < Type 7 (Reversible) << Type 5/8/9 (`enable secret` strong hash)"),
          SSH: L("1.hostname → 2.ip domain-name → 3.crypto key gen rsa → 4.transport input ssh（需 k9 映像）", "1.hostname -> 2.ip domain-name -> 3.crypto key gen rsa -> 4.transport input ssh (k9)"),
          VPN: L("Site-to-Site = IPsec 加密隧道｜Remote Access = TLS/SSL 或 IPsec", "Site-to-Site = IPsec | Remote Access = TLS/SSL or IPsec"),
          GRE: L("GRE 支援群播與動態路由但不加密 → 常搭 IPsec (GRE over IPsec)", "GRE carries multicast (no encrypt) — pair with IPsec for security"),
          ATK: L("Virus 需宿主 · Worm 自擴散 · Trojan 偽裝木馬 · Phishing 靠資安意識訓練", "Virus (host) · Worm (self-spread) · Trojan (disguised) · Phishing (user training)")
        };
        out.innerHTML = '<div class="cv-lab-cli">' + esc(map[sv] || "") + "</div>";
      };
      lab.querySelectorAll("[data-mfa-k]").forEach(function (b) {
        b.addEventListener("click", function () {
          var k = this.getAttribute("data-mfa-k");
          var cur = (lab.getAttribute("data-sel") || "").split(",").filter(Boolean);
          var idx = cur.indexOf(k);
          if (idx === -1) cur.push(k);
          else if (cur.length > 1) cur.splice(idx, 1);
          lab.setAttribute("data-sel", cur.join(","));
          renderSec();
        });
      });
      lab.querySelectorAll("[data-sec-val]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-val", this.getAttribute("data-sec-val")); renderSec(); }); });
      lab.querySelectorAll("[data-l2-tr]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-trust", this.getAttribute("data-l2-tr")); renderSec(); }); });
      lab.querySelectorAll("[data-l2-ak]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-atk", this.getAttribute("data-l2-ak")); renderSec(); }); });
      renderSec();
      return;
    }

    if (type === "DATA_FORMAT_SIM") {
      var renderDf = function () {
        var fmt = lab.getAttribute("data-fmt") || "JSON";
        setActive("[data-df-fmt]", "data-df-fmt", fmt);
        var out = lab.querySelector("[data-df-out]");
        if (fmt === "JSON") {
          out.innerHTML = '<span class="cv-lab-tag is-info">' + esc(L("空白不影響語法 · REST 主流", "Whitespace ignored · REST default")) + '</span>'
            + '<pre class="cv-lab-pre">' + esc('{\n  "name": "Gi0/1",\n  "up": true,\n  "vlans": [10, 20]\n}') + "</pre>";
        } else if (fmt === "XML") {
          out.innerHTML = '<span class="cv-lab-tag is-info">' + esc(L("空白不影響語法 · 成對標籤", "Whitespace ignored · Paired tags")) + '</span>'
            + '<pre class="cv-lab-pre">' + esc('<interface>\n  <name>Gi0/1</name>\n  <up>true</up>\n  <vlans>10</vlans>\n  <vlans>20</vlans>\n</interface>') + "</pre>";
        } else if (fmt === "YAML") {
          out.innerHTML = '<span class="cv-lab-tag is-warn">⚠️ ' + esc(L("空白縮排決定階層！(不可用 Tab)", "Whitespace IS significant! (Spaces only)")) + '</span>'
            + '<pre class="cv-lab-pre">' + esc('---\nname: Gi0/1\nup: true\nvlans:\n  - 10\n  - 20') + "</pre>";
        } else {
          out.innerHTML = '<div class="cv-lab-grid">'
            + '<span class="cv-lab-cell is-on">string: "Gi0/1"</span>'
            + '<span class="cv-lab-cell is-on">number: 10</span>'
            + '<span class="cv-lab-cell is-on">boolean: true</span>'
            + '<span class="cv-lab-cell is-on">null: null</span>'
            + '<span class="cv-lab-cell is-warn">object: {"k":"v"}</span>'
            + '<span class="cv-lab-cell is-warn">array: [10, 20]</span>'
            + "</div>";
        }
      };
      lab.querySelectorAll("[data-df-fmt]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-fmt", this.getAttribute("data-df-fmt")); renderDf(); }); });
      renderDf();
      return;
    }

    if (type === "NAT_RFC1918_SIM") {
      var nm = lab.getAttribute("data-mode");
      var renderNat = function () {
        var out = lab.querySelector("[data-nat-out]");
        if (nm === "rfc") {
          var ip = lab.getAttribute("data-ip");
          setActive("[data-nat-ip]", "data-nat-ip", ip);
          var octs = ip.split(".").map(Number);
          var isPriv = (octs[0] === 10) || (octs[0] === 172 && octs[1] >= 16 && octs[1] <= 31) || (octs[0] === 192 && octs[1] === 168);
          out.innerHTML = '<span class="cv-lab-tag ' + (isPriv ? "is-ok" : "is-bad") + '">'
            + esc(isPriv ? L("✓ RFC 1918 私有 IP", "✓ RFC 1918 Private IP") : L("🌐 公網 IP（陷阱！）", "🌐 Public IP (Trap!)"))
            + '</span> <span class="cv-lab-cli">' + esc(ip) + " — " + esc(isPriv ? L("內網可用，需經 NAT 上網", "Internal only; NAT to reach Internet") : L("不在 10/8、172.16/12、192.168/16 內！", "Outside 10/8, 172.16/12 & 192.168/16!")) + "</span>";
          return;
        }
        var t = lab.getAttribute("data-nm") || "PAT";
        setActive("[data-nat-nm]", "data-nat-nm", t);
        var txt = {
          STATIC: "Inside Local: 192.168.1.10  ↔  Inside Global: 203.0.113.10  (1:1)\nOutside Local/Global: 8.8.8.8",
          DYNAMIC: "Inside Local: 192.168.1.10  ↔  Inside Global: 203.0.113.20 (Pool)\nOutside Local/Global: 8.8.8.8",
          PAT: "Inside Local: 192.168.1.10:50001  ↔  Inside Global: 203.0.113.1:1025\nInside Local: 192.168.1.11:50001  ↔  Inside Global: 203.0.113.1:1026 (overload)"
        }[t];
        out.innerHTML = '<pre class="cv-lab-pre">' + esc(txt) + "</pre>";
      };
      lab.querySelectorAll("[data-nat-ip]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-ip", this.getAttribute("data-nat-ip")); renderNat(); }); });
      lab.querySelectorAll("[data-nat-nm]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-nm", this.getAttribute("data-nat-nm")); renderNat(); }); });
      renderNat();
      return;
    }

    if (type === "QOS_SIM") {
      var qm = lab.getAttribute("data-mode");
      var renderQos = function () {
        var v = lab.getAttribute("data-val");
        setActive("[data-qos-val]", "data-qos-val", v);
        var out = lab.querySelector("[data-qos-out]");
        if (qm === "rate") {
          out.innerHTML = v === "POLICE"
            ? '<div class="cv-lab-cli"><span class="cv-lab-tag is-bad">' + esc(L("超速 50M 直接丟棄/降標", "Drops/re-marks 50M excess")) + "</span> · " + esc(L("延遲最低 · 可做 In/Out 雙向", "Lowest delay · Works In/Out")) + "</div>"
            : '<div class="cv-lab-cli"><span class="cv-lab-tag is-ok">' + esc(L("超速 50M 暫存平滑送出", "Buffers & smooths 50M burst")) + "</span> · " + esc(L("減少掉包但增加延遲 · 僅 Outbound", "Less loss, adds delay · Outbound only")) + "</div>";
          return;
        }
        var dMap = {
          EF: { n: 46, q: L("LLQ 嚴格優先（語音）", "LLQ Strict Priority (Voice)"), w: L("永不先丟", "Protected") },
          AF41: { n: 34, q: "CBWFQ (Video)", w: L("AFxy y=1 低丟棄機率", "Low drop prob (y=1)") },
          AF43: { n: 38, q: "CBWFQ (Video)", w: L("AFxy y=3 高丟棄機率（先丟）", "High drop prob (y=3, drops first)") },
          CS3: { n: 24, q: "CBWFQ (Signaling)", w: L("相容舊 3-bit IPP 3", "Legacy 3-bit IPP 3 compat") },
          DF: { n: 0, q: "Best-Effort", w: L("預設最低優先", "Default lowest priority") }
        }[v];
        out.innerHTML = '<div class="cv-lab-bits">DSCP <strong>' + v + " (" + dMap.n + ')</strong> = <span class="cv-bit-net">' + h.toBinN(dMap.n, 6) + "</span> · " + esc(dMap.q) + " · " + esc(dMap.w) + "</div>";
      };
      lab.querySelectorAll("[data-qos-val]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-val", this.getAttribute("data-qos-val")); renderQos(); }); });
      renderQos();
      return;
    }

    if (type === "ACL_SIM") {
      var renderAcl = function () {
        var pk = lab.getAttribute("data-pkt") || "http";
        setActive("[data-acl-pkt]", "data-acl-pkt", pk);
        var rules = [
          { id: "http", txt: "10 permit tcp 10.1.1.0 0.0.0.255 any eq 80", res: L("✓ 命中第 10 行：放行 (立即停止比對)", "✓ Matched line 10: PERMIT (stops)") },
          { id: "ssh", txt: "20 deny tcp 10.1.1.0 0.0.0.255 any eq 22", res: L("✗ 命中第 20 行：丟棄 (立即停止比對)", "✗ Matched line 20: DENY (stops)") },
          { id: "icmp", txt: "(hidden) deny ip any any", res: L("✗ 落入隱藏 implicit deny any：丟棄！", "✗ Hit hidden implicit deny any: DENY!") }
        ];
        lab.querySelector("[data-acl-out]").innerHTML = rules.map(function (r) {
          var hit = r.id === pk;
          return '<div class="cv-lab-cli" style="' + (hit ? "font-weight:800;color:var(" + (pk === "http" ? "--green" : "--red") + ");" : "opacity:0.55;") + '">'
            + esc(r.txt) + (hit ? ("  ← " + esc(r.res)) : "") + "</div>";
        }).join("");
      };
      lab.querySelectorAll("[data-acl-pkt]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-pkt", this.getAttribute("data-acl-pkt")); renderAcl(); }); });
      renderAcl();
      return;
    }

    if (type === "DHCP_DORA_SIM") {
      var renderDora = function () {
        var st = lab.getAttribute("data-st") || "D";
        var rel = lab.getAttribute("data-rel") === "1";
        setActive("[data-dora-st]", "data-dora-st", st);
        var rb = lab.querySelector("[data-dora-rel]");
        if (rb) rb.classList.toggle("active", rel);
        var row = {
          D: { dir: "Client → Server", src: "0.0.0.0:68", dst: "255.255.255.255:67", type: L("廣播 (Broadcast)", "Broadcast") },
          O: { dir: "Server → Client", src: "ServerIP:67", dst: "255.255.255.255 / Client:68", type: L("單播/廣播", "Unicast/Broadcast") },
          R: { dir: "Client → Server", src: "0.0.0.0:68", dst: "255.255.255.255:67", type: L("廣播 (Broadcast)", "Broadcast") },
          A: { dir: "Server → Client", src: "ServerIP:67", dst: "255.255.255.255 / Client:68", type: L("單播/廣播", "Unicast/Broadcast") }
        }[st];
        lab.querySelector("[data-dora-out]").innerHTML = '<div class="cv-lab-cli"><strong>' + row.dir + "</strong> · " + row.src + " → " + row.dst + " (" + esc(row.type) + ")</div>"
          + (rel ? '<div style="margin-top:4px;"><span class="cv-lab-tag is-info">' + esc(L("Relay: Router 把廣播轉成單播送到 ip helper-address <Server-IP>", "Relay: Router converts broadcast to unicast via `ip helper-address`")) + "</span></div>" : "");
      };
      lab.querySelectorAll("[data-dora-st]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-st", this.getAttribute("data-dora-st")); renderDora(); }); });
      var relB = lab.querySelector("[data-dora-rel]");
      if (relB) relB.addEventListener("click", function () { lab.setAttribute("data-rel", lab.getAttribute("data-rel") === "1" ? "0" : "1"); renderDora(); });
      renderDora();
      return;
    }

    if (type === "TRANSPORT_SERVICES_SIM") {
      var tm = lab.getAttribute("data-mode");
      var renderTs = function () {
        var out = lab.querySelector("[data-ts-out]");
        if (tm === "tcp") {
          var step = lab.getAttribute("data-step") || "1";
          var loss = lab.getAttribute("data-loss") === "1";
          setActive("[data-ts-step]", "data-ts-step", step);
          var lb = lab.querySelector("[data-ts-loss]");
          if (lb) lb.classList.toggle("active", loss);
          if (loss) {
            out.innerHTML = '<div class="cv-lab-cli"><span class="cv-lab-tag is-ok">TCP: ' + esc(L("重傳遺失封包 ✓", "Retransmits ✓")) + '</span> · <span class="cv-lab-tag is-bad">UDP: ' + esc(L("直接丟失不補傳", "Lost forever")) + "</span></div>";
            return;
          }
          var sTxt = {
            1: "Client ── SYN (Seq=x) ──▶ Server",
            2: "Client ◀── SYN-ACK (Seq=y, Ack=x+1) ── Server",
            3: "Client ── ACK (Ack=y+1) ──▶ Server · " + L("連線建立 ✓", "Established ✓")
          }[step];
          out.innerHTML = '<div class="cv-lab-cli"><strong>' + esc(sTxt) + "</strong></div>";
          return;
        }
        if (tm === "dns") {
          var rec = lab.getAttribute("data-rec") || "A";
          var big = lab.getAttribute("data-big") === "1";
          setActive("[data-ts-rec]", "data-ts-rec", rec);
          var bb = lab.querySelector("[data-ts-big]");
          if (bb) bb.classList.toggle("active", big);
          var rMap = {
            A: "www.cisco.com → 198.51.100.10 (IPv4 32b)",
            AAAA: "www.cisco.com → 2001:DB8::10 (IPv6 128b)",
            CNAME: "mail.ex.com → ghs.google.com (Alias)",
            MX: "ex.com → smtp.ex.com (Mail Server)",
            PTR: "198.51.100.10 → www.cisco.com (Reverse)"
          }[rec];
          out.innerHTML = '<div class="cv-lab-cli"><strong>' + esc(rMap) + '</strong> · <span class="cv-lab-tag ' + (big ? "is-warn" : "is-ok") + '">' + esc(big ? L("超過 512B → TCP 53", ">512B -> TCP 53") : "UDP 53") + "</span></div>";
          return;
        }
        if (tm === "snmp") {
          var sv = lab.getAttribute("data-val") || "GET";
          setActive("[data-ts-val]", "data-ts-val", sv);
          var sm = {
            GET: L("NMS → Agent (UDP 161)：輪詢讀取/修改 MIB/OID 數值", "NMS -> Agent (UDP 161): Polls/sets MIB/OID values"),
            TRAP: L("Agent → NMS (UDP 162)：主動告警，單向無 ACK", "Agent -> NMS (UDP 162): Async alert, NO ACK"),
            INF: L("Agent → NMS (UDP 162)：主動告警，需 NMS 回 ACK 可靠重傳 ✓", "Agent -> NMS (UDP 162): Reliable alert WITH ACK ✓"),
            V3: L("SNMPv3 authPriv：同時提供身分驗證＋封包加密（最安全 ✓）", "SNMPv3 authPriv: Authentication + Encryption (Strongest ✓)")
          }[sv];
          out.innerHTML = '<div class="cv-lab-cli">' + esc(sm) + "</div>";
          return;
        }
        var pv = lab.getAttribute("data-val") || "21";
        setActive("[data-ts-val]", "data-ts-val", pv);
        var pMap = {
          21: "FTP · TCP 20 (Data) / 21 (Ctrl) · Well-Known · " + L("明文需驗證", "Cleartext + Auth"),
          22: "SSH · TCP 22 · Well-Known · " + L("加密管理 ✓", "Encrypted CLI ✓"),
          23: "Telnet · TCP 23 · Well-Known · " + L("明文不安全 ✗", "Cleartext ✗"),
          53: "DNS · UDP/TCP 53 · Well-Known · " + L("查詢 UDP / >512B TCP", "UDP query / TCP >512B"),
          67: "DHCP · UDP 67 (Srv) / 68 (Client) · Well-Known",
          69: "TFTP · UDP 69 · Well-Known · " + L("免驗證輕量", "No auth, lightweight"),
          123: "NTP · UDP 123 · Well-Known · " + L("時間同步", "Clock sync"),
          161: "SNMP · UDP 161 (Poll) / 162 (Trap/Inform) · Well-Known",
          514: "Syslog · UDP 514 · Well-Known · " + L("日誌回報", "Log shipping")
        }[pv];
        out.innerHTML = '<div class="cv-lab-cli"><strong>' + esc(pMap) + "</strong></div>";
      };
      lab.querySelectorAll("[data-ts-step]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-step", this.getAttribute("data-ts-step")); lab.setAttribute("data-loss", "0"); renderTs(); }); });
      var lsB = lab.querySelector("[data-ts-loss]");
      if (lsB) lsB.addEventListener("click", function () { lab.setAttribute("data-loss", lab.getAttribute("data-loss") === "1" ? "0" : "1"); renderTs(); });
      lab.querySelectorAll("[data-ts-rec]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-rec", this.getAttribute("data-ts-rec")); renderTs(); }); });
      var bgB = lab.querySelector("[data-ts-big]");
      if (bgB) bgB.addEventListener("click", function () { lab.setAttribute("data-big", lab.getAttribute("data-big") === "1" ? "0" : "1"); renderTs(); });
      lab.querySelectorAll("[data-ts-val]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-val", this.getAttribute("data-ts-val")); renderTs(); }); });
      renderTs();
      return;
    }

    if (type === "SYSLOG_FILTER_SIM") {
      var renderSy = function () {
        var lv = Number(lab.getAttribute("data-lv"));
        if (isNaN(lv)) lv = 4;
        setActive("[data-sy-lv]", "data-sy-lv", lv);
        var names = ["0 Emerg", "1 Alert", "2 Crit", "3 Error", "4 Warn", "5 Notice", "6 Info", "7 Debug"];
        lab.querySelector("[data-sy-out]").innerHTML =
          '<div class="cv-lab-cli"><code>logging trap ' + lv + '</code> → ' + esc(L("收集 0–" + lv + " 共 " + (lv + 1) + " 級", "Sends levels 0–" + lv + " (" + (lv + 1) + " levels)")) + "</div>"
          + '<div class="cv-lab-grid">' + names.map(function (n, idx) {
            return '<span class="cv-lab-cell ' + (idx <= lv ? "is-on" : "") + '">' + (idx <= lv ? "✓ " : "✗ ") + n + "</span>";
          }).join("") + "</div>";
      };
      lab.querySelectorAll("[data-sy-lv]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-lv", this.getAttribute("data-sy-lv")); renderSy(); }); });
      renderSy();
      return;
    }

    if (type === "FHRP_SIM") {
      var renderFh = function () {
        var pr = lab.getAttribute("data-pr") || "HSRPv1";
        var grp = Number(lab.getAttribute("data-grp")) || 10;
        var fail = lab.getAttribute("data-fail") === "1";
        setActive("[data-fh-pr]", "data-fh-pr", pr);
        setActive("[data-fh-grp]", "data-fh-grp", grp);
        var fb = lab.querySelector("[data-fh-fail]");
        if (fb) fb.classList.toggle("active", fail);
        var hx = grp.toString(16).toUpperCase();
        if (hx.length < 2) hx = "0" + hx;
        var vmac = pr === "HSRPv1" ? ("0000.0C07.AC" + hx)
          : (pr === "HSRPv2" ? ("0000.0C9F.F" + (grp.toString(16).toUpperCase().padStart(3, "0")))
          : (pr === "VRRP" ? ("0000.5E00.01" + hx) : ("0007.B400." + hx + "01")));
        lab.querySelector("[data-fh-out]").innerHTML = '<div class="cv-lab-cli">Virtual MAC = <strong>' + vmac + '</strong> · <span class="cv-lab-tag ' + (fail ? "is-warn" : "is-ok") + '">'
          + esc(fail ? L("Standby 接手同 VIP/VMAC ✓", "Standby took over VIP/VMAC ✓") : L("Active 正常轉發", "Active forwarding")) + "</span></div>";
      };
      lab.querySelectorAll("[data-fh-pr]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-pr", this.getAttribute("data-fh-pr")); renderFh(); }); });
      lab.querySelectorAll("[data-fh-grp]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-grp", this.getAttribute("data-fh-grp")); renderFh(); }); });
      var fB = lab.querySelector("[data-fh-fail]");
      if (fB) fB.addEventListener("click", function () { lab.setAttribute("data-fail", lab.getAttribute("data-fail") === "1" ? "0" : "1"); renderFh(); });
      renderFh();
      return;
    }

    if (type === "SWITCH_MEDIA_SDN_OSI_SIM") {
      var mm = lab.getAttribute("data-mode");
      var renderSm = function () {
        var v = lab.getAttribute("data-val") || "";
        var rev = lab.getAttribute("data-rev") === "1";
        setActive("[data-sm-val]", "data-sm-val", v);
        var rb = lab.querySelector("[data-sm-rev]");
        if (rb) rb.classList.toggle("active", rev);
        var out = lab.querySelector("[data-sm-out]");
        if (mm === "cam") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            known: L("學 Src MAC → 查到 Dst MAC → 單播僅從對應埠送出 ✓", "Learn Src MAC -> Hit Dst MAC -> Forward out 1 egress port ✓"),
            unk: L("學 Src MAC → 查不到 Dst → 除來源埠外全 VLAN 氾濫 (Flood)", "Learn Src MAC -> Miss Dst -> Flood all VLAN ports except ingress"),
            bcast: L("學 Src MAC → FFFF.FFFF.FFFF → 除來源埠外全 VLAN 廣播氾濫", "Learn Src MAC -> FFFF.FFFF.FFFF -> Flood all VLAN ports except ingress")
          }[v]) + "</div>";
        } else if (mm === "vtp") {
          var danger = rev && (v === "SERVER" || v === "CLIENT");
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            SERVER: L("可新增/刪除 VLAN · 同步並轉發通告", "Creates/deletes VLANs · Syncs & forwards ads"),
            CLIENT: L("不可改 VLAN · 被動同步並轉發通告", "Cannot edit · Syncs & forwards ads"),
            TRANS: L("只改本地 VLAN · 不同步但會轉發通告", "Local edits only · Ignores sync, forwards ads")
          }[v]) + (danger ? ' <span class="cv-lab-tag is-bad">⚠️ ' + esc(L("全公司 VLAN 有被覆蓋風險！", "Company VLAN DB overwrite risk!")) + "</span>" : "") + "</div>";
        } else if (mm === "vlan") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            ACCESS: L("接終端 PC · 單一 VLAN · 無 802.1Q 標籤", "To PC · 1 VLAN · Untagged"),
            TRUNK: L("接 SW/Router · 載多 VLAN · 貼 4B 802.1Q (Native 不貼)", "To SW/Router · Multi-VLAN · 4B Tag (Native untagged)"),
            ROAS: L("Router 子介面 G0/0.10 + encap dot1Q 10 跨 VLAN 路由", "Router subinterface G0/0.10 + `encap dot1Q 10`"),
            SVI: L("L3 Switch int vlan 10 + ip routing (ASIC 高速跨 VLAN)", "L3 Switch `int vlan 10` + `ip routing` (ASIC wire-speed)")
          }[v]) + "</div>";
        } else if (mm === "duplex") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            FF: L("✓ 同時收發 · 無碰撞（免 CSMA/CD）", "✓ Simultaneous Tx/Rx · No collisions"),
            HH: L("輪流收發 · 需用 CSMA/CD 偵測碰撞", "Take turns · Uses CSMA/CD"),
            MIS: L("✗ 雙工不匹配：Half 端 Late Collisions、Full 端 CRC 錯誤！", "✗ Mismatch: Late Collisions on Half, CRC errors on Full!"),
            WIFI: L("無線為 Half-Duplex · 改用 CSMA/CA 避免碰撞", "Wi-Fi is Half-Duplex · Uses CSMA/CA")
          }[v]) + "</div>";
        } else if (mm === "media") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            "100M": "100BASE-TX (802.3u) · " + L("2 對線 (4 芯) · 最長 100m", "2 pairs (4 wires) · 100m max"),
            "1G": "1000BASE-T (802.3ab) · " + L("4 對線 (8 芯) · 最長 100m", "4 pairs (8 wires) · 100m max"),
            "10G": "10GBASE-T (802.3an) · " + L("4 對線 (Cat6a/7) · 最長 100m", "4 pairs (Cat6a/7) · 100m max"),
            MMF: "MMF (1000BASE-SX) · LED · SC/LC · " + L("短距機房 (<550m)", "Short reach (<550m)"),
            SMF: "SMF (1000BASE-LX) · Laser · LC/SC · " + L("長距骨幹 (公里級)", "Long reach (km)")
          }[v]) + "</div>";
        } else if (mm === "poe") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            af: "IEEE 802.3af · PoE Type 1 · PSE 15.4W (PD ~12.95W)",
            at: "IEEE 802.3at · PoE+ Type 2 · PSE 30W (PD ~25.5W)",
            bt3: "IEEE 802.3bt · PoE++ Type 3 · PSE 60W (4 pairs)",
            bt4: "IEEE 802.3bt · PoE++ Type 4 · PSE 90–100W (4 pairs)"
          }[v]) + "</div>";
        } else if (mm === "crud") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            POST: "POST = Create (" + L("新增資源", "create resource") + ")",
            GET: "GET = Read (" + L("讀取資料", "read resource") + ")",
            PUT: "PUT = Update (" + L("整筆覆蓋取代", "full replace") + ")",
            PATCH: "PATCH = Update (" + L("僅修改部分欄位", "partial update") + ")",
            DELETE: "DELETE = Delete (" + L("刪除資源", "remove resource") + ")"
          }[v]) + "</div>";
        } else if (mm === "iac") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            ANSIBLE: "Ansible · Agentless · Push · SSH + YAML Playbook",
            PUPPET: "Puppet · Agent · Pull · Manifest",
            CHEF: "Chef · Agent · Pull · Ruby Cookbook"
          }[v]) + "</div>";
        } else if (mm === "sdn") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            NBI: L("Northbound (REST API)：連接上層 App / 自動化腳本", "Northbound (REST API): Apps & scripts -> Controller"),
            SBI: L("Southbound (NETCONF / OpenFlow)：控制器下發規則給設備", "Southbound (NETCONF / OpenFlow): Controller -> Devices"),
            SDA: L("SDA Overlay：VXLAN (Data) + LISP (Control) + CTS (Policy)", "SDA Overlay: VXLAN (Data) + LISP (Control) + CTS (Policy)")
          }[v]) + "</div>";
        } else if (mm === "osi") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            L7: "L7–L5 Application -> [ Data ]",
            L4: "L4 Transport -> [ TCP/UDP | Data ] = Segment / Datagram",
            L3: "L3 Network -> [ IP | TCP/UDP | Data ] = Packet",
            L2: "L2 Data Link -> [ Eth Hdr | IP | TCP | Data | FCS ] = Frame",
            L1: "L1 Physical -> 01011010... = Bits"
          }[v]) + "</div>";
        } else if (mm === "ntp") {
          var s = Number(v) + 1;
          out.innerHTML = '<div class="cv-lab-cli">' + esc(L("伺服器 Stratum " + v + " → 你的設備變成 Stratum " + s, "Server Stratum " + v + " -> Your Client = Stratum " + s))
            + (s >= 16 ? ' <span class="cv-lab-tag is-bad">' + esc(L("Stratum 16 = 未同步！", "16 = Unsynchronized!")) + "</span>" : ' <span class="cv-lab-tag is-ok">✓ Synced</span>') + "</div>";
        } else if (mm === "cdp") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc(v === "CDP"
            ? L("CDP (Cisco 專有)：預設 60s / Hold 180s · 可看 Native VLAN / VTP", "CDP (Cisco): 60s / Hold 180s · Native VLAN / VTP")
            : L("LLDP (IEEE 802.1AB 開放)：預設 30s / Hold 120s · 跨廠牌通用", "LLDP (802.1AB Open): 30s / Hold 120s · Multi-vendor")) + "</div>";
        } else if (mm === "arch") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc(v === "SL"
            ? L("Spine-and-Leaf：Leaf ↔ Spine 固定等距跳數 (ECMP)；擴埠加 Leaf，擴頻寬加 Spine", "Spine-and-Leaf: Equal-hop ECMP; +Leaf for ports, +Spine for BW")
            : L("3-Tier Campus：Access → Distribution → Core → Distribution → Access", "3-Tier Campus: Access -> Distribution -> Core -> Distribution -> Access")) + "</div>";
        } else if (mm === "cloud") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            ONPREM: L("On-Prem：硬體到 App 全部自管", "On-Prem: You manage 100% (HW -> Apps)"),
            IAAS: L("IaaS：雲端管硬體/VM，你管 OS 與 App", "IaaS: Cloud manages HW/VM; you manage OS & Apps"),
            PAAS: L("PaaS：雲端管 OS/執行環境，你只放程式碼", "PaaS: Cloud manages OS; you deploy code & data"),
            SAAS: L("SaaS：開箱即用軟體（例：Gmail / Office 365）", "SaaS: Ready-to-use app (e.g. Gmail / Office 365)")
          }[v]) + "</div>";
        } else if (mm === "ndp") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            133: L("Type 133 RS：主機問「這網段有沒有路由器？」", "Type 133 RS: Host asks for a router"),
            134: L("Type 134 RA：路由器回覆 /64 前綴與預設閘道", "Type 134 RA: Router replies with /64 prefix & GW"),
            135: L("Type 135 NS：問鄰居 MAC (取代 ARP) 或 DAD 撞號檢查", "Type 135 NS: Replaces ARP + runs DAD check"),
            136: L("Type 136 NA：回報自己的 MAC 位址", "Type 136 NA: Answers NS with MAC address")
          }[v]) + "</div>";
        } else if (mm === "v6scope") {
          out.innerHTML = '<div class="cv-lab-cli">' + esc({
            "2001:DB8::1": L("2000::/3 → Global Unicast（公網可路由）", "2000::/3 -> Global Unicast (Internet routable)"),
            "FC00::1": L("FC00::/7 → Unique Local (ULA，內網私有)", "FC00::/7 -> Unique Local (Private LAN)"),
            "FE80::1": L("FE80::/10 → Link-Local（自動產生，不可跨路由器）", "FE80::/10 -> Link-Local (Auto, non-routable)"),
            "FF02::1": L("FF02::1 → All Nodes 群播（取代廣播）", "FF02::1 -> All Nodes multicast"),
            "FF02::2": L("FF02::2 → All Routers 群播（RS 目的地）", "FF02::2 -> All Routers multicast")
          }[v]) + "</div>";
        }
      };
      lab.querySelectorAll("[data-sm-val]").forEach(function (b) { b.addEventListener("click", function () { lab.setAttribute("data-val", this.getAttribute("data-sm-val")); renderSm(); }); });
      var revB = lab.querySelector("[data-sm-rev]");
      if (revB) revB.addEventListener("click", function () { lab.setAttribute("data-rev", lab.getAttribute("data-rev") === "1" ? "0" : "1"); renderSm(); });
      renderSm();
    }
  }

  global.__CCNA_MICRO_LABS__ = {
    buildHTML: buildHTML,
    wire: wire,
    labCount: 18
  };
})(window);
