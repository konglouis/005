/* =====================================================================
   CCNA 200-301 All-in-One — Offline Concept Visuals & Multi-Way Explainer
   - Authoritative PURE_DECK_TO_ARCH map (all 61 Jeremy + pure Exam decks)
   - Strict weighted classifier for mixed/mock/custom cards (zero false matches)
   - 28 focused, theme-aware SVG diagrams + CARD_SPECIFIC fallback
   - Direct card-to-concept callout (.cv-card-link-box) & filled-in Cloze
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

  function firstSentence(s, maxLen) {
    var t = stripMd(s);
    if (!t) return "";
    var m = t.match(/^.{8,}?[。！？.!?](?:\s|$)/);
    if (m && m[0].trim().length <= maxLen) return m[0].trim();
    return clip(t, maxLen);
  }

  function fillClozeBlankHTML(enQ, ansText) {
    var raw = String(enQ || "").replace(/\s+/g, " ").trim();
    var ans = String(ansText || "").trim();
    if (!raw || !ans || !/\[\s*\.{2,}\s*\]/.test(raw)) return "";
    var parts = raw.split(/\[\s*\.{2,}\s*\]/);
    var out = "";
    for (var i = 0; i < parts.length; i++) {
      out += esc(parts[i]);
      if (i < parts.length - 1) {
        out += '<span class="cv-blank-ans">' + esc(clip(ans, 44)) + '</span>';
      }
    }
    return out;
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

  /* ---------- Authoritative Pure Single-Topic Deck Mapping (~88% of all 3,278 cards) ---------- */
  var PURE_DECK_TO_ARCH = {
    // Exam Bank pure single-topic decks
    W1D1: "NET_DEVICES_GEN", W1D2: "CABLES_PHY_POE", W1D3: "OSI_TCP_UDP",
    W1D4: "CLI_IOS", W1D5: "SWITCH_ETH", W1D6: "SWITCH_ETH",
    W2D1: "SUBNET_IPV4", W2D2: "SUBNET_IPV4", W2D3: "SWITCH_ETH",
    W2D4: "IPV4_HEADER", W2D5: "LPM_ROUTING", W2D6: "SUBNET_IPV4",
    W3D1: "SUBNET_IPV4", W3D2: "VLAN_TRUNK", W3D3: "VLAN_TRUNK",
    W3D4: "VLAN_TRUNK", W3D5: "VLAN_TRUNK", W3D6: "VLAN_TRUNK",
    W4D1: "STP", W4D2: "STP", W4D3: "STP", W4D4: "STP", W4D6: "ETHERCHANNEL",
    W5D1: "LPM_ROUTING", W5D2: "LPM_ROUTING",
    W5D3: "FHRP", W5D4: "FHRP", W5D6: "OSI_TCP_UDP",
    W6D1: "OSPF", W6D2: "OSPF", W6D3: "OSPF", W6D4: "OSPF", W6D5: "OSPF", W6D6: "OSPF",
    W7D1: "IPV6", W7D2: "IPV6", W7D3: "IPV6",
    W7D4: "ACL", W7D6: "ACL",
    W8D1: "CDP_LLDP_NTP", W8D3: "DHCP", W8D4: "SNMP_SYSLOG",
    W9D1: "NAT_PAT", W9D2: "QOS", W9D4: "L2_SECURITY", W9D6: "L2_SECURITY",
    W10D2: "WIRELESS", W10D3: "WIRELESS",
    W10D4: "SDN_AUTO", W10D6: "SDN_AUTO", W10D7: "SDN_AUTO",
    // Jeremy's IT Lab (all 61 decks are 100% pure single-topic!)
    JW1D01: "NET_DEVICES_GEN", JW1D02: "CABLES_PHY_POE", JW1D03: "OSI_TCP_UDP",
    JW1D04: "CLI_IOS", JW1D05: "SWITCH_ETH", JW1D06: "SWITCH_ETH",
    JW2D07: "SUBNET_IPV4", JW2D08: "SUBNET_IPV4", JW2D09: "SWITCH_ETH",
    JW2D10: "IPV4_HEADER", JW2D11: "LPM_ROUTING", JW2D13: "SUBNET_IPV4",
    JW3D16: "VLAN_TRUNK", JW3D17: "VLAN_TRUNK", JW3D18: "VLAN_TRUNK", JW3D19: "VLAN_TRUNK",
    JW3D20: "STP", JW3D21: "STP", JW3D22: "STP", JW3D23: "ETHERCHANNEL",
    JW4D24: "LPM_ROUTING", JW4D25: "EIGRP_RIP_BGP", JW4D25L: "EIGRP_RIP_BGP",
    JW4D26: "OSPF", JW4D27: "OSPF", JW4D28: "OSPF",
    JW4D29: "FHRP", JW4D30: "OSI_TCP_UDP",
    JW5D31: "IPV6", JW5D32: "IPV6", JW5D33: "IPV6",
    JW5D34: "ACL", JW5D35: "ACL",
    JW6D36: "CDP_LLDP_NTP", JW6D37: "CDP_LLDP_NTP", JW6D38: "DNS",
    JW6D39: "DHCP", JW6D40: "SNMP_SYSLOG", JW6D41: "SNMP_SYSLOG",
    JW6D42: "SSH_FTP_TFTP", JW6D43: "SSH_FTP_TFTP",
    JW7D44: "NAT_PAT", JW7D45: "NAT_PAT", JW7D46: "QOS", JW7D47: "QOS",
    JW8D48: "SECURITY_AAA", JW8D49: "L2_SECURITY", JW8D50: "L2_SECURITY", JW8D51: "L2_SECURITY",
    JW9D52: "WAN_ARCH", JW9D53: "WAN_ARCH", JW9D54: "CLOUD_VM",
    JW9D55: "WIRELESS", JW9D56: "WIRELESS", JW9D57: "WIRELESS", JW9D58: "WIRELESS",
    JW10D59: "SDN_AUTO", JW10D60: "SDN_AUTO", JW10D61: "SDN_AUTO", JW10D62: "SDN_AUTO", JW10D63: "SDN_AUTO"
  };

  /* ---------- Strict Unambiguous Weighted Rules (for mixed/mock/custom cards) ---------- */
  var STRICT_RULES = [
    ["STP", /\b(stp|rstp|pvst|rapid-pvst|spanning-tree|root bridge|root port|designated port|bpdu|portfast|bpdu guard|root guard|loop guard|bridge id|802\.1d|802\.1w)\b/g],
    ["ETHERCHANNEL", /\b(etherchannel|lacp|pagp|port-channel|channel-group|802\.3ad|lag)\b/g],
    ["L2_SECURITY", /\b(port security|port-security|sticky mac|err-disable|dhcp snooping|ip arp inspection|dai|arp spoofing|mac flooding)\b/g],
    ["OSPF", /\b(ospf|lsdb|lsa|dr\/bdr|area 0|reference-bandwidth|router-id|exstart|2-way|dijkstra|spf)\b/g],
    ["EIGRP_RIP_BGP", /\b(eigrp|feasible successor|reported distance|dual|ripv?2?|hop count|bgp|ebgp|ibgp|autonomous system)\b/g],
    ["FHRP", /\b(hsrp|vrrp|glbp|fhrp|virtual ip|virtual mac|standby router|active router|preempt|avg|avf)\b/g],
    ["NAT_PAT", /\b(nat|pat|ip nat|inside local|inside global|outside local|outside global|static nat|dynamic nat|nat overload)\b/g],
    ["ACL", /\b(acl|access-list|ip access-group|wildcard mask|implicit deny|standard acl|extended acl|access-class)\b/g],
    ["QOS", /\b(qos|dscp|ef|af[1-4][1-3]|cbwfq|llq|policing|shaping|wred|tail drop|trust boundary|per-hop behavior|802\.1p|cos)\b/g],
    ["WIRELESS", /\b(wireless|wlan|wlc|capwap|lightweight ap|autonomous ap|flexconnect|ssid|bssid|essid|802\.11|2\.4 ghz|5 ghz|wpa2|wpa3|wep|tkip|ccmp|beacon|association|roaming|access point)\b/g],
    ["SDN_AUTO", /\b(sdn|dna center|catalyst center|northbound|southbound|openflow|rest api|restful|crud|json|xml|yaml|ansible|puppet|chef|terraform|playbook|netconf|restconf|overlay|underlay|controller-based|automation)\b/g],
    ["CLOUD_VM", /\b(virtual machine|hypervisor|vmware|type 1|type 2|container|docker|iaas|paas|saas|private cloud|public cloud|virtualization)\b/g],
    ["DHCP", /\b(dhcp|dora|ip helper-address|dhcp relay|dhcp pool|dhcp discover|dhcp offer|dhcp request|dhcp ack)\b/g],
    ["DNS", /\b(dns|domain name system|aaaa record|cname|mx record|ptr record|nslookup|ip domain-lookup)\b/g],
    ["SNMP_SYSLOG", /\b(snmp|mib|oid|snmp trap|snmp inform|syslog|logging trap|severity level|emergencies|informational|debugging)\b/g],
    ["CDP_LLDP_NTP", /\b(cdp|lldp|ntp|stratum|show cdp|show lldp|clock offset)\b/g],
    ["SSH_FTP_TFTP", /\b(ssh|telnet|crypto key generate|transport input|ftp|tftp|port 20|port 21|port 22|port 23|port 69)\b/g],
    ["IPV6", /\b(ipv6|eui-64|slaac|fe80|ff02|fc00|fd00|2001:|link-local|unique local|global unicast|anycast|solicited-node|ndp|neighbor discovery|ipv6 route|ipv6 unicast-routing)\b/g],
    ["VLAN_TRUNK", /\b(vlan|802\.1q|dot1q|native vlan|trunking|switchport mode trunk|switchport access|voice vlan|dtp|vtp|inter-vlan|router-on-a-stick|roas|svi|subinterface)\b/g],
    ["LPM_ROUTING", /\b(longest prefix|routing table|show ip route|administrative distance|static route|floating static|default route|0\.0\.0\.0\/0|gateway of last resort|next-hop|ip route|rib|fib|cef)\b/g],
    ["IPV4_HEADER", /\b(ipv4 header|ip header|ihl|time to live|ttl|header checksum|fragment offset|protocol field)\b/g],
    ["SUBNET_IPV4", /\b(subnet(?:ting|s|ted)?|vlsm|cidr|broadcast address|network address|usable host|rfc 1918|private ipv4|ipv4 addressing|class [abc]|subnet mask|block size)\b/g],
    ["CABLES_PHY_POE", /\b(single-mode|multimode|fiber|utp|straight-through|crossover|rollover|sfp|poe|802\.3af|802\.3at|802\.3bt|1000base|10gbase|attenuation|crosstalk|auto-mdix)\b/g],
    ["OSI_TCP_UDP", /\b(osi model|tcp\/ip|three-way handshake|syn-ack|windowing|flow control|encapsulation|tcp|udp|transport layer|session layer|presentation layer|application layer|pdu|segment)\b/g],
    ["SWITCH_ETH", /\b(mac address|cam table|unknown unicast|collision domain|broadcast domain|half-duplex|full-duplex|csma\/cd|fcs|crc|runt|giant|ethernet frame|arp|preamble|sfd)\b/g],
    ["SECURITY_AAA", /\b(aaa|tacacs|radius|802\.1x|ipsec|vpn|gre|firewall|ips|ids|phishing|malware|ddos|brute force|social engineering|enable secret|service password-encryption|md5|sha-?256|privilege level|security|threat|attack|password)\b/g],
    ["WAN_ARCH", /\b(spine-and-leaf|spine and leaf|three-tier|two-tier|collapsed core|access layer|distribution layer|core layer|mpls|leased line|pppoe|metro ethernet|wan|soho)\b/g],
    ["CLI_IOS", /\b(user exec|privileged exec|global configuration|running-config|startup-config|nvram|flash memory|banner motd|line console|line vty|copy run|show version)\b/g]
  ];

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
      + '<text x="' + (x + w / 2) + '" y="' + cy + '" text-anchor="middle" font-family="' + FONT + '" font-size="11.5" font-weight="700" fill="' + tCol + '">' + esc(title) + '</text>';
    if (sub) {
      out += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 12) + '" text-anchor="middle" font-family="' + MONO + '" font-size="9.5" fill="' + sCol + '">' + esc(sub) + '</text>';
    }
    return out;
  }

  function headerTitle(text, rightTag) {
    var out = '<text x="20" y="25" font-family="' + FONT + '" font-size="11.5" font-weight="800" fill="var(--text)">' + esc(text) + '</text>';
    if (rightTag) {
      out += '<text x="620" y="25" text-anchor="end" font-family="' + MONO + '" font-size="10" font-weight="700" fill="var(--accent-text)">' + esc(clip(rightTag, 30)) + '</text>';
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
      + '<text x="' + (x + w / 2) + '" y="' + (y + 15) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="' + tCol + '">' + esc(text) + '</text>';
  }

  function arrow(x1, y1, x2, y2, color, marker, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || "var(--accent)") + '" stroke-width="2"'
      + (dashed ? ' stroke-dasharray="5 4"' : '')
      + (marker ? (' marker-end="url(#' + marker + ')"') : '') + '/>';
  }

  function footNote(text) {
    return '<text x="320" y="195" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="600" fill="var(--muted)">' + esc(clip(text, 74)) + '</text>';
  }

  /* ---------- 28 Focused, Accurate CCNA 200-301 Concept Archetypes ---------- */
  var ARCH_MAP = {
    LPM_ROUTING: {
      id: "LPM_ROUTING",
      badge: "路由決策 · 最長前綴比對 / AD",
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
          + box(214, 130, 218, 24, "3) 0.0.0.0/0（預設路由 · 保底）", "", "amber")
          + arrow(446, 81, 492, 81, "var(--green-solid)", "cvArrGreen")
          + box(494, 54, 126, 56, "最佳路徑轉發", "查 FIB / CEF", "green")
          + box(494, 122, 126, 40, "AD 越小越可信", "C:0 S:1 O:110", "purple")
          + footNote("鐵律：前綴相同時才比 AD（Static 1 < EIGRP 90 < OSPF 110 < RIP 120）");
      },
      analogyTitle: "📬 寄信寫地址：越精確的門牌，郵差越優先照送",
      analogyStory: "路由器查路由表就像郵差看寄件指示：如果有「某路 100 號（/32）」就一定照這條走，不會理會「某區（/16）」或「其他全部寄總局（0.0.0.0/0）」。只要地址寫得更精確（遮罩數字越大）就絕對勝出！",
      takeaways: [
        "轉發封包永遠先比「最長前綴匹配 LPM」（/29 贏 /25 贏 /24 贏 /0）。",
        "只有「完全相同的網段＋遮罩」同時存在，才比較 AD（越小越優先）。",
        "Floating Static Route 靠調高 AD（例如 AD 5 或 AD 120）平時待命、主路斷線接手。"
      ]
    },
    OSPF: {
      id: "OSPF",
      badge: "動態路由 · OSPF 鄰居與 DR/BDR",
      svg: function (c, d) {
        return svgOpen("OSPF 鄰居狀態機與 DR/BDR 圖解")
          + headerTitle("OSPF 狀態機：Down → Full（Area 0 骨幹區 · AD 110）", d.cli || "show ip ospf neighbor")
          + box(18, 52, 78, 42, "Down", "", "")
          + arrow(96, 73, 114, 73, "var(--accent)", "cvArrBlue")
          + box(116, 52, 78, 42, "Init", "收到 Hello", "")
          + arrow(194, 73, 212, 73, "var(--accent)", "cvArrBlue")
          + box(214, 52, 86, 42, "2-Way", "選 DR/BDR", "amber")
          + arrow(300, 73, 318, 73, "var(--accent)", "cvArrBlue")
          + box(320, 52, 92, 42, "ExStart/Ex", "比 MTU/DBD", "purple")
          + arrow(412, 73, 430, 73, "var(--accent)", "cvArrBlue")
          + box(432, 52, 86, 42, "Loading", "LSR/LSU", "")
          + arrow(518, 73, 536, 73, "var(--green-solid)", "cvArrGreen")
          + box(538, 52, 84, 42, "FULL ✓", "LSDB 同步", "green")
          + pill(24, 120, 186, "Hello 10s / Dead 40s (LAN)", "accent")
          + pill(224, 120, 192, "Cost = 參考頻寬 ÷ 介面頻寬", "purple")
          + pill(430, 120, 186, "多播 224.0.0.5 / .6", "green")
          + footNote("DR 選舉：Priority 最大（0=不參與）→ Router-ID 最大（不搶佔！）");
      },
      analogyTitle: "🗣️ 班級點名與班長：先對齊暗號，再跟班長同步筆記",
      analogyStory: "兩台 OSPF 路由器就像同班同學：每 10 秒互相揮手（Hello）確認「Area、計時器、子網遮罩、認證」全部一致才成為鄰居（2-Way）；接著由班長（DR）與副班長（BDR）統一收發筆記（LSA），最後大家筆記本（LSDB）一模一樣（Full）。",
      takeaways: [
        "Broadcast 網路上，DROther 之間只停在 2-Way，這是完全正常的！",
        "卡在 ExStart/Exchange 通常是介面 MTU 不一致；每台路由器必須擁有唯一的 Router-ID。",
        "DR 選舉不會搶佔（Non-preemptive）；Router-ID 優先：手動 > 最高 Loopback > 最高實體 IP。"
      ]
    },
    EIGRP_RIP_BGP: {
      id: "EIGRP_RIP_BGP",
      badge: "動態路由 · EIGRP / RIP / BGP",
      svg: function (c, d) {
        return svgOpen("EIGRP RIP BGP 比較圖解")
          + headerTitle("常見動態路由協定對照（AD 越小越優先）", d.cli || "show ip protocols")
          + box(24, 52, 182, 108, "EIGRP（進階距離向量）", "AD 90 · 224.0.0.10", "accent")
          + pill(42, 114, 146, "DUAL · Successor 主路", "green")
          + box(229, 52, 182, 108, "RIPv2（距離向量）", "AD 120 · Hop ≤ 15", "amber")
          + pill(247, 114, 146, "16 Hop 視為不可達", "red")
          + box(434, 52, 182, 108, "BGP（路徑向量）", "eBGP 20 / iBGP 200", "purple")
          + pill(452, 114, 146, "跨 AS 網際網路骨幹", "purple")
          + footNote("備援判定：EIGRP 的 Feasible Successor 必須滿足 Reported Distance < FD");
      },
      analogyTitle: "🚗 導航 App 三種算法：算路況頻寬、數紅綠燈、還是跨國轉機",
      analogyStory: "RIP 只傻傻數「經過幾站（Hop）」，最多 15 站；EIGRP 會綜合頻寬與延遲，還預先備好一條保證無迴圈的備胎路（Feasible Successor）；BGP 則像跨國航空聯盟，負責在不同公司／國家（AS）之間選路徑。",
      takeaways: [
        "AD 排行：Connected 0 < Static 1 < eBGP 20 < EIGRP 90 < OSPF 110 < RIP 120 < iBGP 200。",
        "EIGRP Feasibility Condition：鄰居的 RD（AD）必須「嚴格小於」目前最佳 FD。",
        "RIP 最大可用跳數 15，16 代表不可達（Infinite Metric）。"
      ]
    },
    SUBNET_IPV4: {
      id: "SUBNET_IPV4",
      badge: "IPv4 子網切分與定址",
      svg: function (c, d) {
        var focus = d.cidrs[0] || d.prefix || "/26 (255.255.255.192)";
        return svgOpen("IPv4 子網與區塊切分圖解")
          + headerTitle("IPv4 32-bit 結構與區塊大小（Magic Number = 256 − 遮罩）", focus)
          + '<rect x="30" y="52" width="380" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>'
          + '<text x="220" y="72" text-anchor="middle" font-family="' + FONT + '" font-size="11.5" font-weight="800" fill="var(--accent-text)">網路位元 (Network Prefix · 1 的部分)</text>'
          + '<text x="220" y="88" text-anchor="middle" font-family="' + MONO + '" font-size="9.5" fill="var(--muted)">決定「你在哪一條街區」</text>'
          + '<rect x="416" y="52" width="194" height="44" rx="10" fill="var(--green-bg)" stroke="var(--green-solid)" stroke-width="1.5"/>'
          + '<text x="513" y="72" text-anchor="middle" font-family="' + FONT + '" font-size="11.5" font-weight="800" fill="var(--green)">主機位元 (Host · 0)</text>'
          + '<text x="513" y="88" text-anchor="middle" font-family="' + MONO + '" font-size="9.5" fill="var(--muted)">可用 IP = 2^h − 2</text>'
          + box(30, 114, 146, 52, "Network ID", "主機位全 0（不可配）", "amber")
          + box(186, 114, 268, 52, "可用主機範圍 (Usable Hosts)", "第一筆 (+1) ～ 最後一筆 (−1)", "green")
          + box(464, 114, 146, 52, "Broadcast ID", "主機位全 1（廣播用）", "red")
          + footNote("RFC 1918 私有位址：10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16");
      },
      analogyTitle: "🍰 把長吐司切成等長小塊，每塊頭尾保留不能給客人坐",
      analogyStory: "子網遮罩決定「每塊有多寬（256 − 遮罩值）」。例如 /26（192）區塊大小是 64，網段就是 0、64、128、192。每塊第一格是「網段名（Network）」、最後一格是「廣播大聲公（Broadcast）」，中間才是能分給設備的 IP！",
      takeaways: [
        "Block Size 速記：/25→128 · /26→64 · /27→32 · /28→16 · /29→8 · /30→4。",
        "點對點專線最省 IP 用 /30（4 格扣掉頭尾剩 2 個可用 IP）。",
        "判斷是否同網段：看兩台 IP 是否落在同一個 Block Size 區間內。"
      ]
    },
    IPV4_HEADER: {
      id: "IPV4_HEADER",
      badge: "IPv4 封包表頭結構（20 Bytes）",
      svg: function (c, d) {
        return svgOpen("IPv4 20-Byte 表頭欄位圖解")
          + headerTitle("IPv4 表頭核心欄位（最小 20 Bytes · IHL=5）", "RFC 791")
          + box(24, 42, 130, 32, "Version (4b)", "IPv4 = 4", "accent")
          + box(160, 42, 120, 32, "IHL (4b)", "表頭長度×4B", "accent")
          + box(286, 42, 146, 32, "DSCP / ECN (8b)", "QoS 優先標記", "purple")
          + box(438, 42, 178, 32, "Total Length (16b)", "整包 Bytes", "")
          + box(24, 80, 290, 30, "Identification (16b)", "分片重組編號", "")
          + box(320, 80, 110, 30, "Flags (3b)", "DF / MF", "amber")
          + box(436, 80, 180, 30, "Fragment Offset (13b)", "", "")
          + box(24, 116, 178, 32, "TTL (8b) 每跳 −1", "防 L3 迴圈", "green")
          + box(208, 116, 198, 32, "Protocol (8b)", "TCP=6 · UDP=17 · ICMP=1", "purple")
          + box(412, 116, 204, 32, "Header Checksum (16b)", "僅驗證表頭", "amber")
          + pill(24, 155, 292, "Source IP Address (32 bits)", "accent")
          + pill(324, 155, 292, "Destination IP Address (32 bits)", "green")
          + footNote("每經過一台路由器，TTL 固定減 1，因此 Header Checksum 每一跳都會重算！");
      },
      analogyTitle: "📮 國際快遞面單：寫明寄收地址、包裹內容代碼與過期倒數",
      analogyStory: "IPv4 表頭就是貼在包裹外面的固定 20 Bytes 運單：Protocol 欄位告訴對方裡面裝的是 TCP(6) 還是 UDP(17)；TTL 像「剩餘轉機次數」，每經過一台路由器就扣 1，歸零直接銷毀，避免包裹在網路裡永遠迷路打轉。",
      takeaways: [
        "最小 IPv4 表頭長度 20 Bytes（IHL=5；5 × 4 = 20 Bytes），含 Options 最大 60 Bytes。",
        "Protocol 必背：ICMP = 1、TCP = 6、UDP = 17、OSPF = 89。",
        "每經過一跳（Router），TTL 減 1 並回傳 ICMP Time Exceeded（若歸零），Checksum 也跟著重算。"
      ]
    },
    IPV6: {
      id: "IPV6",
      badge: "IPv6 位址架構與 NDP",
      svg: function (c, d) {
        return svgOpen("IPv6 128-bit 結構與特殊前綴圖解")
          + headerTitle("IPv6 128-bit（8 組 16 進位）· 無廣播、改用 Multicast", d.v6 || "FE80::/10")
          + box(26, 52, 232, 46, "Global Prefix (48 bits)", "ISP 分配前綴 (2000::/3)", "accent")
          + box(264, 52, 108, 46, "Subnet (16)", "內部切子網", "purple")
          + box(378, 52, 236, 46, "Interface ID (64 bits)", "主機位（SLAAC / EUI-64）", "green")
          + pill(26, 118, 138, "2000::/3 公網單播", "accent")
          + pill(172, 118, 138, "FC00::/7 私有 ULA", "purple")
          + pill(318, 118, 146, "FE80::/10 鏈路本地", "amber")
          + pill(472, 118, 142, "FF00::/8 群播", "green")
          + footNote("EUI-64 三步：MAC 拆半 → 中間塞 FF:FE → 第 7 個 bit（U/L）反轉");
      },
      analogyTitle: "📱 128 位元超長號碼：每張網卡自帶同網段專用對講機",
      analogyStory: "IPv6 位址空間極大，不再需要廣播或 NAT！介面一開啟會自動產生只在同條鏈路有效的「鏈路本地位址（FE80::）」，要找路由器或鄰居則改用精準的群播（FF02::1 全節點、FF02::2 全路由器）。",
      takeaways: [
        "縮寫規則：每組前導 0 可刪；連續全 0 可寫「::」，但整個位址只能出現一次！",
        "FF02::1 = 所有節點 · FF02::2 = 所有路由器 · FF02::5/6 = OSPF。",
        "EUI-64 記口訣：對半切、塞 FFFE、第 7 位元（U/L）0↔1 反轉。"
      ]
    },
    VLAN_TRUNK: {
      id: "VLAN_TRUNK",
      badge: "VLAN 隔離與 802.1Q Trunk",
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
      analogyStory: "Access 孔接電腦，不貼標籤；Trunk 孔是交換器之間的共用高速公路，同時載運 VLAN 10、20 的影格，必須貼上 4-Byte 顏色貼紙（802.1Q Tag）。只有 Native VLAN 例外，過橋不貼紙！",
      takeaways: [
        "兩端 Trunk 的 Native VLAN 必須一致，否則會產生流量錯流與安全風險。",
        "DTP 協商：Dynamic Auto + Auto 不會成 Trunk（至少一邊要 Desirable 或 On）。",
        "不同 VLAN 之間無法直接 L2 互通，必須透過 L3（ROAS 或 SVI）路由。"
      ]
    },
    STP: {
      id: "STP",
      badge: "STP / RSTP 防迴圈與角色選舉",
      svg: function (c, d) {
        return svgOpen("STP Root Bridge 與 RP DP 角色圖解")
          + headerTitle("STP 三大埠角色：1 台 Root Bridge · 每台 1 個 RP · 每條碰撞域 1 個 DP", d.cli || "show spanning-tree")
          + box(238, 38, 164, 46, "👑 Root Bridge", "所有埠都是 DP (Forwarding)", "green")
          + arrow(270, 84, 166, 126, "var(--green-solid)", "cvArrGreen")
          + arrow(370, 84, 474, 126, "var(--green-solid)", "cvArrGreen")
          + pill(146, 94, 58, "DP", "green")
          + pill(436, 94, 58, "DP", "green")
          + pill(100, 108, 42, "RP", "accent")
          + pill(498, 108, 42, "RP", "accent")
          + box(64, 126, 152, 46, "SW2 (Non-Root)", "最低 Cost 往 Root = RP", "accent")
          + box(424, 126, 152, 46, "SW3 (Non-Root)", "最低 Cost 往 Root = RP", "accent")
          + arrow(216, 149, 424, 149, "var(--amber-solid)", "", true)
          + pill(224, 124, 46, "DP", "green")
          + pill(370, 124, 46, "AP", "red")
          + pill(274, 155, 92, "本段碰撞域 1 DP", "amber")
          + footNote("鐵律：每個網段/碰撞域固定選出「1 個 Designated Port」朝 Root 方向轉發；剩餘埠 Blocked/Altn");
      },
      analogyTitle: "🌳 公園步道防繞圈：先選總站，每條小路只派 1 位負責人放行",
      analogyStory: "乙太網路影格沒有 TTL，成環就會無限打轉塞爆網路。STP 先選出總指揮（Root Bridge，Priority+MAC 最小）；其他交換器選最快回總指揮的入口當 Root Port（RP）；而且**每一條連線（每個碰撞域）都必須選出唯一 1 個 Designated Port（DP）**負責轉發，多餘的另一端就暫時封鎖（Alternate/Blocking）！",
      takeaways: [
        "角色鐵律：Root Bridge 全部都是 DP｜每台 Non-Root 只有 1 個 RP｜每條鏈路/碰撞域必有 1 個 DP。",
        "選舉順序：最低 Root Path Cost → 最低發送端 Bridge ID → 最低 Port ID。",
        "RSTP（802.1w）三狀態：Discarding → Learning → Forwarding；接 PC 必開 PortFast + BPDU Guard。"
      ]
    },
    ETHERCHANNEL: {
      id: "ETHERCHANNEL",
      badge: "EtherChannel 鏈路聚合",
      svg: function (c, d) {
        return svgOpen("EtherChannel 聚合多條實體線圖解")
          + headerTitle("EtherChannel：多條實體線捆成 1 條邏輯 Port-Channel（免被 STP 鎖）", d.cli || "show etherchannel summary")
          + box(30, 58, 120, 86, "SW1", "Gi0/1–Gi0/4", "accent")
          + arrow(150, 72, 488, 72, "var(--accent)", "cvArrBlue")
          + arrow(150, 92, 488, 92, "var(--accent)", "cvArrBlue")
          + arrow(150, 112, 488, 112, "var(--accent)", "cvArrBlue")
          + arrow(150, 132, 488, 132, "var(--accent)", "cvArrBlue")
          + '<rect x="220" y="56" width="200" height="90" rx="44" fill="none" stroke="var(--green-solid)" stroke-width="2.2" stroke-dasharray="6 4"/>'
          + pill(252, 42, 136, "邏輯 Port-Channel 1", "green")
          + box(490, 58, 120, 86, "SW2", "Gi0/1–Gi0/4", "accent")
          + pill(30, 158, 186, "LACP (802.3ad)：Active / Passive", "accent")
          + pill(226, 158, 192, "PAgP (Cisco)：Desirable / Auto", "purple")
          + pill(428, 158, 182, "靜態 On：不協商易出錯", "amber")
          + footNote("捆綁必備條件：Speed、Duplex、VLAN/Allowed VLAN、Native VLAN 兩端必須一致");
      },
      analogyTitle: "🛣️ 四線道合併成同一條高架橋，不再被 STP 當繞路封鎖",
      analogyStory: "直接插 4 條線在兩台交換器之間，STP 會擋掉 3 條；EtherChannel 把 4 條線綁成「1 條邏輯高速公路」，既疊加頻寬又備援，而且 STP 只會把它看成 1 條路！",
      takeaways: [
        "LACP：Active+Active ✓、Active+Passive ✓、Passive+Passive ✗。",
        "PAgP：Desirable+Desirable ✓、Desirable+Auto ✓、Auto+Auto ✗。",
        "不可混用 LACP 與 PAgP；兩端速率、雙工與 Trunk/VLAN 必須完全一致。"
      ]
    },
    SWITCH_ETH: {
      id: "SWITCH_ETH",
      badge: "L2 交換、MAC 學習與 ARP",
      svg: function (c, d) {
        return svgOpen("交換器 MAC 學習與轉發流程圖解")
          + headerTitle("L2 交換器鐵律：看「來源 MAC」學習，看「目的 MAC」轉發／氾濫", d.cli || "show mac address-table")
          + box(22, 60, 128, 72, "收到 Ethernet 影格", "Src → Dst MAC", "accent")
          + arrow(150, 96, 186, 96, "var(--accent)", "cvArrBlue")
          + box(188, 48, 160, 44, "① 記下 Src MAC", "寫入 CAM 表＋埠號", "green")
          + box(188, 102, 160, 44, "② 查詢 Dst MAC", "比對表內是否存在", "purple")
          + arrow(348, 114, 398, 76, "var(--green-solid)", "cvArrGreen")
          + arrow(348, 134, 398, 134, "var(--amber-solid)", "cvArrAmber")
          + box(400, 50, 218, 44, "表內有紀錄 → 單播轉發", "只從對應埠送出 (Forward)", "green")
          + box(400, 110, 218, 44, "查無紀錄 / FF:FF → 氾濫", "除來源埠外全複製 (Flood)", "amber")
          + footNote("碰撞域：Switch 每埠獨立切開｜廣播域：只有 Router / VLAN 才會切開");
      },
      analogyTitle: "🏨 櫃台接待：進門先記名字房號，找不到收件人就廣播",
      analogyStory: "交換器每次收到影格，先偷偷抄下「寄件人 MAC 在哪個孔（學習）」；接著看收件人 MAC，找得到就直接私下遞送（Forward），找不到（Unknown Unicast）或全員公告（Broadcast）就除了寄件人以外每個孔都喊一聲！",
      takeaways: [
        "未知單播與廣播（FF:FF:FF:FF:FF:FF）都會從除來源埠外的所有埠氾濫送出。",
        "ARP Request 用廣播找 IP 對應 MAC；ARP Reply 用單播回傳。",
        "Switch 預設隔離碰撞域，但不隔離廣播域。"
      ]
    },
    OSI_TCP_UDP: {
      id: "OSI_TCP_UDP",
      badge: "OSI 七層封裝與 TCP / UDP",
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
      analogyTitle: "📦 寄國際包裹：一層層裝箱，TCP 像掛號信、UDP 像明信片",
      analogyStory: "資料送出前像俄羅斯娃娃裝箱：L4 寫分機（Port）、L3 寫城市地址（IP）、L2 寫下個路口車牌（MAC）。TCP 是要簽收的掛號包裹（三向交握＋重傳）；UDP 是即時直播語音，快但不重傳。",
      takeaways: [
        "PDU 口訣：Data (L7–5) → Segment (L4) → Packet (L3) → Frame (L2) → Bits (L1)。",
        "TCP 三向交握：SYN → SYN+ACK → ACK；支援可靠重傳與視窗流量控制。",
        "DNS、DHCP、TFTP、SNMP、Syslog、NTP 皆走 UDP 追求低開銷。"
      ]
    },
    CABLES_PHY_POE: {
      id: "CABLES_PHY_POE",
      badge: "線材、光纖與 PoE 供電",
      svg: function (c, d) {
        return svgOpen("網路線材、光纖與 PoE 供電等級圖解")
          + headerTitle("實體層選材：同類設備 Crossover vs 異類 Straight-Through", "Copper / Fiber / PoE")
          + box(22, 48, 186, 62, "銅線 UTP / STP 遮蔽線", "Cat5e/6 · 最長 100 公尺", "amber")
          + box(227, 48, 186, 62, "MMF 多模光纖", "LED · 橘/水藍 · 短距機房", "accent")
          + box(432, 48, 186, 62, "SMF 單模光纖", "雷射 · 黃線 · 數公里遠距", "purple")
          + box(22, 124, 186, 44, "PoE 802.3af", "15.4W（Type 1）", "green")
          + box(227, 124, 186, 44, "PoE+ 802.3at", "30W（Type 2）", "green")
          + box(432, 124, 186, 44, "PoE++ 802.3bt", "60W / 90–100W", "green")
          + footNote("線材 STP = Shielded Twisted Pair（抗電磁干擾遮蔽雙絞線，與 Spanning Tree 不同！）");
      },
      analogyTitle: "🔦 光纖是雷射隧道；STP 遮蔽銅線就像多包了一層錫箔紙防干擾",
      analogyStory: "多模光纖（MMF）管徑粗、用 LED 跑短距機房；單模光纖（SMF）細如髮絲、用雷射直射數公里。銅線中 STP（遮蔽雙絞線）多了金屬隔離層抗干擾；PoE 則讓同一條網路線同時供電給 AP 和 IP 電話！",
      takeaways: [
        "UTP 最大有效距離 100 公尺；長距離跨棟/跨城必改用 SMF 單模光纖。",
        "PoE 數字由小到大：802.3af (15.4W) → at (30W) → bt (60W / 100W)。",
        "Router 與 PC 同屬 DTE 類型，傳統接法需用 Crossover 跳線（現代支援 Auto-MDIX）。"
      ]
    },
    NAT_PAT: {
      id: "NAT_PAT",
      badge: "NAT / PAT 位址轉換",
      svg: function (c, d) {
        return svgOpen("NAT 與 PAT 位址轉換圖解")
          + headerTitle("NAT / PAT 流程（Local＝轉換前/私網，Global＝轉換後/公網）", d.cli || "show ip nat translations")
          + box(20, 62, 138, 68, "Inside Local", "私網 IP (192.168.1.10)", "accent")
          + arrow(158, 96, 210, 96, "var(--accent)", "cvArrBlue")
          + box(212, 46, 214, 100, "NAT / PAT 路由器", "替換來源 IP (+ Port)", "purple")
          + pill(242, 114, 154, "PAT overload 靠 Port 區分", "green")
          + arrow(426, 96, 478, 96, "var(--green-solid)", "cvArrGreen")
          + box(480, 62, 140, 68, "Inside Global", "公網 IP (203.0.113.5)", "green")
          + footNote("Outside Global = 外部真實公網 IP（如 8.8.8.8）｜必設 ip nat inside / outside");
      },
      analogyTitle: "🏢 公司總機轉分機：全體員工對外共用同一個代表號",
      analogyStory: "公司內每個人都有內線分機（Inside Local），但打出去只顯示唯一總機代表號（Inside Global）；PAT（Overload）就像在總機貼上不同的 Port 便條紙，回撥時才能準確轉回對應座位。",
      takeaways: [
        "口訣：Inside = 我方主機、Outside = 對方主機；Local = 私網/原貌、Global = 公網/轉後。",
        "PAT（NAT Overload）指令尾端一定要加關鍵字 `overload`。",
        "內網介面設 `ip nat inside`、外網介面設 `ip nat outside`，缺一不可。"
      ]
    },
    DHCP: {
      id: "DHCP",
      badge: "DHCP DORA 與中繼",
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
          + pill(24, 124, 290, "跨網段：面向 Client 介面設 ip helper-address", "accent")
          + pill(326, 124, 290, "設定池：network / default-router / dns-server", "green")
          + footNote("注意：Router 預設阻擋廣播，因此跨子網發 DHCP 必設 DHCP Relay Agent");
      },
      analogyTitle: "🏨 入住 DORA：喊有空房嗎 → 報價 → 選這間 → 領房卡",
      analogyStory: "沒 IP 的電腦就像走進大廳的新旅客喊「誰有空房（Discover）」；櫃台回「101 號要嗎（Offer）」；旅客大聲說「我要 101（Request）」；最後簽發房卡（ACK）。若櫃台在隔壁棟，要靠門口接待員（`ip helper-address`）把廣播轉成單播送過去！",
      takeaways: [
        "DORA 順序固定：Discover → Offer → Request → Acknowledge。",
        "`ip helper-address <DHCP-Server-IP>` 一定要設在「面向 Client 的 Router 介面」。",
        "排除固定 IP 用全域指令 `ip dhcp excluded-address <起> <迄>`。"
      ]
    },
    DNS: {
      id: "DNS",
      badge: "DNS 網域名稱解析與紀錄類型",
      svg: function (c, d) {
        return svgOpen("DNS 遞迴解析與紀錄類型圖解")
          + headerTitle("DNS 解析流程：將網址翻成 IP（UDP 53 查詢 / TCP 53 區傳）", "UDP / TCP 53")
          + box(22, 54, 124, 56, "Client 主機", "輸入 www.cisco.com", "accent")
          + arrow(146, 82, 186, 82, "var(--accent)", "cvArrBlue")
          + box(188, 54, 148, 56, "DNS 解析伺服器", "快取命中直接回傳", "purple")
          + arrow(336, 82, 376, 82, "var(--accent)", "cvArrBlue")
          + box(378, 54, 240, 56, "Root → TLD (.com) → Authoritative", "查出真實 IP 並寫入 TTL 快取", "green")
          + pill(24, 128, 108, "A → IPv4 位址", "accent")
          + pill(142, 128, 118, "AAAA → IPv6 位址", "purple")
          + pill(270, 128, 112, "CNAME → 別名", "amber")
          + pill(392, 128, 108, "MX → 郵件主機", "green")
          + pill(510, 128, 108, "PTR → 反向查詢", "")
          + footNote("Cisco 關閉自動 DNS 查找防卡住：no ip domain-lookup");
      },
      analogyTitle: "📖 手機通訊錄：你只記朋友名字，系統自動查出電話號碼",
      analogyStory: "人類記不住 142.250.190.46，所以 DNS 就像全球共享的通訊錄總機：先翻自己的快取便條，沒有再去問總目錄（Root → .com → 權威伺服器），問到後記下號碼，下次不用再問！",
      takeaways: [
        "一般查詢走 UDP 53；Zone Transfer（區域傳送）與超過 512B 大回應走 TCP 53。",
        "紀錄類型：A (IPv4)、AAAA (IPv6)、CNAME (別名)、MX (Mail)、PTR (IP→網域)。",
        "Router 查詢 CLI：`ip name-server <IP>` 與 `ip domain-lookup`。"
      ]
    },
    CLI_IOS: {
      id: "CLI_IOS",
      badge: "Cisco IOS CLI 模式與記憶體",
      svg: function (c, d) {
        return svgOpen("Cisco IOS CLI 操作模式階梯與記憶體圖解")
          + headerTitle("Cisco IOS 模式階梯：提示字元決定你能下什麼指令", d.cli || "copy run start")
          + box(22, 50, 126, 52, "User EXEC", "Router>", "")
          + arrow(148, 76, 174, 76, "var(--accent)", "cvArrBlue")
          + box(176, 50, 134, 52, "Privileged", "Router# (enable)", "accent")
          + arrow(310, 76, 336, 76, "var(--accent)", "cvArrBlue")
          + box(338, 50, 136, 52, "Global Config", "(config)# (conf t)", "purple")
          + arrow(474, 76, 500, 76, "var(--green-solid)", "cvArrGreen")
          + box(502, 50, 118, 52, "Sub-Mode", "(config-if)#", "green")
          + pill(22, 124, 146, "RAM：running-config", "amber")
          + pill(178, 124, 152, "NVRAM：startup-config", "green")
          + pill(340, 124, 134, "Flash：IOS 映像檔", "accent")
          + pill(484, 124, 134, "ROM：POST/開機引導", "")
          + footNote("關機不遺失必存檔：copy running-config startup-config（或簡寫 wr）");
      },
      analogyTitle: "📓 廚房點餐白板（RAM）vs 永久食譜本（NVRAM）",
      analogyStory: "敲進 CLI 的設定會立刻寫在白板（`running-config`）馬上生效，但停電就歸零！一定要下 `copy run start` 抄進永久筆記本（`startup-config`），重開機才會保留。忘記指令可用 `?` 求助、按 `Tab` 自動補齊。",
      takeaways: [
        "模式切換：`enable` 進 `#`、`configure terminal` 進 `(config)#`、`end` / `Ctrl+Z` 直回 `#`。",
        "在 `(config)#` 想直接跑 `show` 指令，前面加 `do`（如 `do show ip int brief`）。",
        "RAM（揮發性 running）、NVRAM（非揮發 startup）、Flash（OS 檔）、ROM（開機程式）。"
      ]
    },
    CDP_LLDP_NTP: {
      id: "CDP_LLDP_NTP",
      badge: "CDP / LLDP 鄰居發現與 NTP 對時",
      svg: function (c, d) {
        return svgOpen("CDP LLDP 鄰居發現與 NTP Stratum 圖解")
          + headerTitle("L2 鄰居探索協定（CDP vs LLDP）與 NTP 階層對時（UDP 123）", d.cli || "show cdp neighbors")
          + box(22, 46, 186, 62, "CDP（Cisco 專用）", "60s 傳送 / 180s 保持", "accent")
          + box(227, 46, 186, 62, "LLDP（IEEE 802.1AB）", "30s 傳送 / 120s 保持", "purple")
          + box(432, 46, 186, 62, "NTP 時間同步", "UDP 123 · 防日誌亂序", "green")
          + box(22, 124, 180, 44, "Stratum 0 原子鐘", "高精度物理參考源", "")
          + arrow(202, 146, 232, 146, "var(--green-solid)", "cvArrGreen")
          + box(234, 124, 178, 44, "Stratum 1（主伺服器）", "直連原子鐘 / GPS", "green")
          + arrow(412, 146, 442, 146, "var(--accent)", "cvArrBlue")
          + box(444, 124, 174, 44, "Stratum 2+（客戶端）", "數字越小越準確（≤15）", "accent")
          + footNote("注意：LLDP 預設關閉（需全域下 lldp run）；CDP 預設開啟（面向外網建議關閉）");
      },
      analogyTitle: "📇 鄰居互遞名片（CDP/LLDP）＋ 全公司牆上對準同一只時鐘（NTP）",
      analogyStory: "CDP 和 LLDP 就像插上網路線後兩台設備自動交換名片（你是誰、哪個孔、什麼 IP）；NTP 則確保全公司 100 台設備時間完全同步，萬一出事查 Syslog 才能排出真正的先後順序！",
      takeaways: [
        "CDP 是 Cisco 專屬（預設開、60/180s）；LLDP 是跨廠牌標準（預設關、30/120s）。",
        "NTP 走 UDP 123，Stratum 範圍 0–15（16 為未同步），數字越小代表越接近原子鐘。",
        "查鄰居指令：`show cdp neighbors detail` / `show lldp neighbors detail`；查對時：`show ntp status`。"
      ]
    },
    SNMP_SYSLOG: {
      id: "SNMP_SYSLOG",
      badge: "Syslog 日誌等級與 SNMP 監控",
      svg: function (c, d) {
        return svgOpen("Syslog 0-7 嚴重度與 SNMP 監控圖解")
          + headerTitle("監控與日誌雙核心：Syslog（UDP 514）與 SNMP（UDP 161 / 162）", d.cli || "logging trap")
          + '<rect x="22" y="44" width="290" height="126" rx="10" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.2"/>'
          + '<text x="167" y="62" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="800" fill="var(--text)">Syslog 嚴重度（數字越小越嚴重！）</text>'
          + pill(34, 70, 128, "0 Emergencies", "red")
          + pill(172, 70, 128, "1 Alerts", "red")
          + pill(34, 96, 128, "2 Critical", "red")
          + pill(172, 96, 128, "3 Errors", "amber")
          + pill(34, 122, 128, "4 Warnings", "amber")
          + pill(172, 122, 128, "5 Notifications", "accent")
          + pill(34, 146, 128, "6 Informational", "green")
          + pill(172, 146, 128, "7 Debugging", "")
          + box(332, 46, 126, 52, "SNMP Manager", "NMS 監控中心", "accent")
          + box(492, 46, 126, 52, "SNMP Agent", "Router / Switch", "purple")
          + arrow(458, 62, 490, 62, "var(--accent)", "cvArrBlue")
          + arrow(490, 82, 458, 82, "var(--amber-solid)", "cvArrAmber")
          + pill(334, 112, 282, "Get/Set 查詢控制 → UDP 161｜Trap/Inform → UDP 162", "accent")
          + pill(334, 142, 282, "SNMPv3 最安全：支援驗證 + 加密 (authPriv)", "green")
          + footNote("設 logging trap 4 會送出等級 0～4（所有比 4 更嚴重的事件）");
      },
      analogyTitle: "🚨 大樓警報器等級 0–7：數字越小越緊急（0=火災、7=監視瑣事）",
      analogyStory: "Syslog 讓設備把事件丟給日誌中心，設定 `trap warnings (4)` 代表 0 到 4 全收；SNMP 則是總控中心（Manager）定時查儀表板（UDP 161），異常時設備主動發簡訊通報（Trap 162 不等回覆 / Inform 162 要求確認收到）。",
      takeaways: [
        "Syslog 0→7 口訣：Every Awesome Cisco Engineer Will Need Icecream Daily。",
        "SNMP Trap（UDP 162）單向發送免確認；Inform（UDP 162）要求 NMS 回 ACK。",
        "SNMPv3 提供最高安全性（noAuthNoPriv < authNoPriv < authPriv 驗證＋加密）。"
      ]
    },
    SSH_FTP_TFTP: {
      id: "SSH_FTP_TFTP",
      badge: "SSH / Telnet 遠端與 FTP / TFTP 傳檔",
      svg: function (c, d) {
        return svgOpen("SSH Telnet 與 FTP TFTP 協定對照圖解")
          + headerTitle("遠端登入（SSH vs Telnet）與檔案傳輸（FTP vs TFTP）", "TCP vs UDP")
          + box(22, 48, 286, 54, "SSH（TCP 22 · 全加密推薦）", "需 hostname / domain-name / RSA 金鑰", "green")
          + box(332, 48, 286, 54, "Telnet（TCP 23 · 明碼不安全）", "帳密與指令可被封包側錄", "red")
          + box(22, 114, 286, 56, "FTP（TCP 20 資料 / 21 控制）", "需帳密驗證 · 可靠傳大檔/IOS", "accent")
          + box(332, 114, 286, 56, "TFTP（UDP 69 · 極簡免帳密）", "盡力傳送 · 無驗證 · 適合小設定檔", "amber")
          + footNote("考場必背：FTP = TCP 20/21 + 可靠 + 帳密｜TFTP = UDP 69 + 免帳密 + 不可靠");
      },
      analogyTitle: "🔒 加密專車（SSH）vs 透明玻璃車（Telnet）；簽收貨運（FTP）vs 門口寄物（TFTP）",
      analogyStory: "SSH 把你的帳號密碼鎖進保險箱才送出去；Telnet 則是直接寫在明信片上寄出。傳檔案時，FTP 像「要驗身分＋簽收的貨運（TCP 20/21）」；TFTP 像「不用簽名、直接放門口的簡易快遞（UDP 69）」。",
      takeaways: [
        "開啟 SSH 必備 4 步驟：hostname → ip domain-name → crypto key generate rsa → line vty 設 transport input ssh + login local。",
        "FTP 用 TCP 21 建立控制連線、TCP 20 傳輸資料；提供可靠性與帳密驗證。",
        "TFTP 用 UDP 69，不需要帳號密碼驗證，開銷最小但沒有內建重傳保護。"
      ]
    },
    QOS: {
      id: "QOS",
      badge: "QoS 服務品質與流量整形",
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
          + footNote("語音黃金指標：單向延遲 < 150ms · 抖動 Jitter < 30ms · 掉包率 < 1%");
      },
      analogyTitle: "🚑 救護車專用道（LLQ）：Policing 直接攔車、Shaping 排隊放行",
      analogyStory: "網路塞車時，語音通話就像救護車，貼上 DSCP EF（46）走專用道（LLQ）。超過限速的一般流量：Policing 是直接轟出場（丟包）；Shaping 是匝道紅綠燈，先在緩衝車道排隊慢慢放行（平滑但延遲稍高）。",
      takeaways: [
        "L2 CoS 佔 3 bits（0–7）放在 802.1Q Tag；L3 IP DSCP 佔 6 bits（0–63）。",
        "EF（DSCP 46）固定給語音 Voice；AF 給保證頻寬的重要資料。",
        "Policing（丟包、不緩衝）多在入口/ISP；Shaping（緩衝、平滑）多在出口。"
      ]
    },
    FHRP: {
      id: "FHRP",
      badge: "FHRP 閘道冗餘 (HSRP / VRRP / GLBP)",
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
          + footNote("HSRP v2：224.0.0.102｜VRRP（標準）：224.0.0.18｜GLBP：主動負載平衡");
      },
      analogyTitle: "📞 雙機總機專線：員工永遠撥同一個號碼，主機掛了備機無縫接聽",
      analogyStory: "每台電腦只能填一個預設閘道 IP。HSRP/VRRP 讓兩台路由器合體成「同一台虛擬路由器」，主機當機時備機在幾秒內搶過虛擬 IP/MAC，員工完全無感不斷線！",
      takeaways: [
        "HSRP（Cisco）狀態：Active / Standby；VRRP（標準）：Master / Backup。",
        "Priority 預設 100，高者勝；必須設 `preempt` 才會在復原後搶回主控權。",
        "GLBP 是唯一原生提供「多台路由器同時主動負載平衡」的 FHRP。"
      ]
    },
    ACL: {
      id: "ACL",
      badge: "ACL 存取控制清單",
      svg: function (c, d) {
        return svgOpen("ACL 由上而下比對與隱含拒絕圖解")
          + headerTitle("ACL 兩大鐵律：由上而下「命中即停」，底部必有 Implicit deny any", d.cli || "show access-lists")
          + box(22, 74, 118, 56, "進入流量", "Src/Dst IP+Port", "accent")
          + arrow(140, 102, 180, 102, "var(--accent)", "cvArrBlue")
          + '<rect x="182" y="42" width="276" height="126" rx="12" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.2"/>'
          + box(198, 52, 244, 28, "10  permit tcp ... eq 443", "", "green")
          + box(198, 86, 244, 28, "20  deny   ip  10.1.2.0 0.0.0.255 any", "", "amber")
          + box(198, 120, 244, 34, "隱含最後一行：deny any（全擋！）", "", "red")
          + arrow(458, 66, 500, 66, "var(--green-solid)", "cvArrGreen")
          + arrow(458, 136, 500, 136, "var(--muted)", "cvArrMuted")
          + box(502, 46, 116, 40, "放行通過", "Permit", "green")
          + box(502, 116, 116, 40, "丟棄封包", "Drop", "red")
          + footNote("擺放原則：Standard ACL (1–99) 放靠近目的端｜Extended ACL (100–199) 放靠近來源端");
      },
      analogyTitle: "💂 保鑣查名單：從第 1 行往下對，最後一條永遠寫「其餘謝絕」",
      analogyStory: "ACL 從第 1 行往下比對，只要對中就立刻決定放行或擋掉、不再往下看；整張表都沒對中，自動觸發隱藏的最後一行 `deny any`！",
      takeaways: [
        "Wildcard Mask 是子網遮罩的反面：`0` = 必須相同、`1` = 任意忽略。",
        "Standard 只看來源 IP，放靠近目的地避免誤擋；Extended 放靠近來源省頻寬。",
        "套用至 VTY 遠端登入記得用 `access-class`，套用介面才用 `ip access-group`。"
      ]
    },
    L2_SECURITY: {
      id: "L2_SECURITY",
      badge: "L2 交換器防禦（Port Sec / Snooping / DAI）",
      svg: function (c, d) {
        return svgOpen("L2 安全防禦三道防線圖解")
          + headerTitle("L2 防禦鏈：Port Security → DHCP Snooping → Dynamic ARP Inspection", d.cli || "show port-security")
          + box(20, 64, 108, 64, "接線終端", "Untrusted 埠", "")
          + arrow(128, 96, 154, 96, "var(--red-solid)", "cvArrMuted")
          + box(156, 52, 146, 88, "① Port Security", "綁定 MAC / Sticky", "red")
          + pill(166, 114, 126, "預設違規 Shutdown", "amber")
          + arrow(302, 96, 326, 96, "var(--accent)", "cvArrBlue")
          + box(328, 52, 146, 88, "② DHCP Snooping", "擋假 Server · 建表", "accent")
          + pill(338, 114, 126, "Binding Table", "green")
          + arrow(474, 96, 498, 96, "var(--green-solid)", "cvArrGreen")
          + box(500, 52, 120, 88, "③ DAI 驗證", "查表擋假 ARP", "purple")
          + pill(510, 114, 100, "防中間人攻擊", "purple")
          + footNote("DAI 必須先開 DHCP Snooping！Trusted 孔只設在接合法 DHCP / Uplink 端");
      },
      analogyTitle: "🔐 辦公大樓門禁三關：鎖門禁卡、禁私架假櫃台、再核對身分證",
      analogyStory: "Port Security 鎖死每個座位只能插授權網卡（MAC），違規直接斷孔（err-disable）；DHCP Snooping 防止員工偷架假 DHCP 發假閘道，並順便記下合法 IP-MAC 清單（Binding Table）；最後 DAI 拿這份清單抓出冒牌 ARP 騙子！",
      takeaways: [
        "Port Security 違規三模式：Protect（靜默丟）、Restrict（丟＋計數＋Log）、Shutdown（預設・斷埠）。",
        "DHCP Snooping 預設全部埠皆 Untrusted；只有接合法 DHCP Server / 上連的埠設 Trusted。",
        "DAI（Dynamic ARP Inspection）依賴 DHCP Snooping Binding Table 驗證 ARP 封包。"
      ]
    },
    SECURITY_AAA: {
      id: "SECURITY_AAA",
      badge: "企業資安、AAA 與 VPN 加密",
      svg: function (c, d) {
        return svgOpen("AAA TACACS+ vs RADIUS 與 VPN 資安架構圖解")
          + headerTitle("AAA 認證核心：TACACS+ vs. RADIUS ＋ 加密防線（IPsec / WPA / Hash）", "TCP 49 vs UDP 1812")
          + box(22, 50, 188, 102, "TACACS+（Cisco）", "TCP 49 · 全封包加密", "accent")
          + pill(36, 116, 160, "AAA 分離 · 細控單一指令", "accent")
          + box(226, 50, 188, 102, "RADIUS（開放標準）", "UDP 1812/1813 · 僅密碼加密", "purple")
          + pill(240, 116, 160, "適合 Wi-Fi / 802.1X 接入", "purple")
          + box(430, 50, 188, 102, "密碼與傳輸防護", "IPsec VPN · TLS · SSH", "green")
          + pill(444, 116, 160, "enable secret 強雜湊", "green")
          + footNote("AAA 三要素：Authentication（你是誰）· Authorization（能做什麼）· Accounting（留紀錄）");
      },
      analogyTitle: "🪪 保全認證雙系統：機房細管（TACACS+）vs 大樓刷卡（RADIUS）",
      analogyStory: "登入設備管理員指令需要把每個指令也加密控管，用 TACACS+（TCP 49）；一般員工連 Wi-Fi 只需要「刷過門禁進來」，用開放標準的 RADIUS（UDP 1812/1813）。",
      takeaways: [
        "TACACS+（TCP 49）全封包加密、Authentication/Authorization 分離；RADIUS（UDP 1812/1813）合併兩者。",
        "enable secret 採用強雜湊且優先於弱加密的 enable password。",
        "常見攻擊對策：釣魚（教育＋MFA）、DDoS（限流清洗）、中間人（加密＋憑證）。"
      ]
    },
    WIRELESS: {
      id: "WIRELESS",
      badge: "無線網路、WLC 與 CAPWAP",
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
          + footNote("2.4 GHz 不重疊頻道固定只有：1、6、11｜FlexConnect 分點斷線仍可本地交換");
      },
      analogyTitle: "🎧 無線基地台是「前線耳麥」，WLC 才是「後台總控室」",
      analogyStory: "Split-MAC 架構把 AP 變成輕量天線，透過 CAPWAP 隧道把「管理控制（5246）」和「用戶流量（5247）」集中拉回總控室（WLC），一次設定全公司上百台 AP！",
      takeaways: [
        "CAPWAP 控制 UDP 5246（預設 DTLS 加密）；資料 UDP 5247（預設不加密）。",
        "2.4 GHz 互不重疊只有 1、6、11 三頻道；WPA3 用 SAE 取代 WPA2 的 PSK。",
        "FlexConnect 分公司模式：即使連回總部 WLC 的 WAN 斷線，本地員工仍能互通。"
      ]
    },
    SDN_AUTO: {
      id: "SDN_AUTO",
      badge: "SDN 控制器、REST API 與自動化",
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
      analogyTitle: "🎼 樂團指揮家：北向看樂譜，南向統一指揮所有樂器",
      analogyStory: "傳統網管要一台台敲 CLI；SDN 把大腦交給控制器，你只要透過北向 REST API 下指令，它會自動用南向協定（NETCONF/OpenFlow）同步配置底下所有設備！",
      takeaways: [
        "CRUD 對應 HTTP：Create=POST、Read=GET、Update=PUT/PATCH、Delete=DELETE。",
        "Ansible 免裝 Agent（走 SSH、YAML Playbook、Push）；Puppet/Chef 需裝 Agent（Pull）。",
        "JSON 用 `{}` 物件、`[]` 陣列與雙引號 key；YAML 靠縮排且支援註解。"
      ]
    },
    WAN_ARCH: {
      id: "WAN_ARCH",
      badge: "園區網路階層與 WAN 架構",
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
      analogyStory: "辦公室多採「接入→彙整→核心」；資料中心強調伺服器橫向流量，改用 Spine-and-Leaf：每台 Leaf 直連所有 Spine，任兩台伺服器之間跳數固定相等！",
      takeaways: [
        "Spine-and-Leaf 兩鐵律：Leaf 之間不直連、Spine 之間不直連。",
        "增加 Access Ports → 新增一台 Leaf 連到每台 Spine。",
        "小型園區將 Core 與 Distribution 合併稱為 Two-Tier（Collapsed Core）。"
      ]
    },
    CLOUD_VM: {
      id: "CLOUD_VM",
      badge: "虛擬化、Hypervisor 與雲端服務",
      svg: function (c, d) {
        return svgOpen("Type 1 vs Type 2 Hypervisor 與雲端模型圖解")
          + headerTitle("虛擬化與雲端分層：Hypervisor 分配實體資源給多台 VM", "IaaS / PaaS / SaaS")
          + box(22, 46, 286, 36, "VM 1 · VM 2 · VM 3（各自獨立 OS）", "", "accent")
          + box(22, 88, 286, 34, "Type 1 Bare-Metal Hypervisor (ESXi/KVM)", "直跑硬體・效能最佳", "green")
          + box(22, 128, 286, 32, "實體伺服器（CPU / RAM / Storage）", "", "")
          + box(332, 46, 286, 36, "VM / App（跑在宿主 OS 之上）", "", "purple")
          + box(332, 88, 286, 34, "Type 2 Hosted Hypervisor (VirtualBox)", "需經宿主 OS・適合測試", "amber")
          + box(332, 128, 286, 32, "Host OS → 實體筆電/電腦硬體", "", "")
          + footNote("雲端責任由你管多到少：On-Prem > IaaS（自管 OS）> PaaS（自管程式）> SaaS（直接用）");
      },
      analogyTitle: "🏢 一棟大樓隔成多間套房（VM），共用整棟水電（實體硬體）",
      analogyStory: "Hypervisor 就像大樓房東，把一台實體主機的 CPU/RAM 切成多間互不干擾的獨立套房（VM）。Type 1 是專業飯店直建地基，效能最強；Type 2 像帳篷搭在自己電腦 OS 上，方便個人測試！",
      takeaways: [
        "Type 1（Bare-Metal）：直裝硬體上（VMware ESXi、Hyper-V、KVM），企業資料中心首選。",
        "Type 2（Hosted）：裝在 Windows/macOS 內（VirtualBox、VMware Workstation）。",
        "Container（如 Docker）共用 Host OS 核心，比傳統 VM 更輕量、啟動更快。"
      ]
    },
    NET_DEVICES_GEN: {
      id: "NET_DEVICES_GEN",
      badge: "網路基礎與設備角色",
      svg: function (c, d) {
        return svgOpen("基礎網路設備與資料流向圖解")
          + headerTitle("核心網路設備分工：從終端一路連向網際網路", d.cli || "L2 vs L3")
          + box(18, 66, 104, 62, "PC / Host", "終端設備", "")
          + arrow(122, 97, 148, 97, "var(--accent)", "cvArrBlue")
          + box(150, 66, 114, 62, "L2 Switch", "依 MAC 內網轉發", "accent")
          + arrow(264, 97, 290, 97, "var(--accent)", "cvArrBlue")
          + box(292, 66, 114, 62, "L3 Router", "依 IP 跨網段路由", "purple")
          + arrow(406, 97, 432, 97, "var(--accent)", "cvArrBlue")
          + box(434, 66, 98, 62, "Firewall", "安全過濾", "red")
          + arrow(532, 97, 558, 97, "var(--green-solid)", "cvArrGreen")
          + box(560, 66, 62, 62, "WAN", "雲端", "green")
          + footNote("Node（節點）= 任何連上網路的設備（包含終端主機與所有網路設備）");
      },
      analogyTitle: "🏘️ 社區小路（Switch）→ 跨城交流道（Router）→ 海關安檢（Firewall）",
      analogyStory: "同一辦公室傳檔案靠 L2 交換器（社區內快遞）；跨城市連網站靠 L3 路由器（交流道看 IP）；進出大門前交給防火牆（海關）過濾安全！",
      takeaways: [
        "Node（節點）範圍最廣，包含 PC、伺服器、印表機與 Switch / Router / Firewall。",
        "L2 交換器看 MAC 位址工作，隔離碰撞域但不隔離廣播域。",
        "L3 路由器看 IP 位址工作，決定最佳路徑並切開廣播域。"
      ]
    },
    CARD_SPECIFIC: {
      id: "CARD_SPECIFIC",
      badge: "本題專屬觀念流程圖",
      svg: function (c, d) {
        var ansTxt = clip(stripMd(c.ans_en || c.ans_zh || (resolveAnswerSummary(c, null)) || "見右側正解"), 24);
        var tipTxt = clip(stripMd(c.trap_zh || c.cli || c.core_zh || c.core_en || "掌握本題核心定義"), 24);
        var topTxt = clip(c.topic || c.deckLabel || "CCNA 核心考點", 24);
        return svgOpen("本題專屬觀念流程圖")
          + headerTitle("本題觀念拆解：題幹考點 → 正確答案 → 關鍵規則", c.badge || "")
          + box(22, 64, 174, 72, "① 本題考點", topTxt, "accent")
          + arrow(196, 100, 228, 100, "var(--accent)", "cvArrBlue")
          + box(230, 64, 180, 72, "② 正確解答", ansTxt, "green")
          + arrow(410, 100, 442, 100, "var(--green-solid)", "cvArrGreen")
          + box(444, 64, 174, 72, "③ 關鍵規則 / 指令", tipTxt, "amber")
          + footNote("此題屬跨領域／自訂題目，已直接依本題內容生成專屬重點流程圖");
      },
      analogyTitle: "🎯 用「考點 → 答案 → 規則」三格記憶法吃下這題",
      analogyStory: "把這題當成一句「看到 X 就想到 Y」的條件反射卡：先圈出題目正在問的關鍵名詞，再對應右側正解，最後把考場最容易設陷阱的條件記成一句話！",
      takeaways: [
        "先確認題目問的是哪一層（L1/L2/L3/L4–7）與預設行為。",
        "切換到「🎯 秒懂拆解」分頁直接對照本題完整問答與核心解析。",
        "若覺得還不夠清楚，點下方「複製圖解提問稿去問 AI」取得客製深度解析。"
      ]
    }
  };

  function classifyCard(c) {
    if (!c) return ARCH_MAP.CARD_SPECIFIC;
    var dk = String(c.deck || "");
    var topic = String(c.topic || "").toLowerCase();
    var stem = String(c.en_q || "").split("\n\n")[0].toLowerCase();

    // Special override inside W5D6 (TCP/UDP & Well-Known Ports) when question is specifically FTP/TFTP/SSH/Telnet
    if (dk === "W5D6" && /\b(ftp|tftp|ssh|telnet)\b/.test(topic)) {
      return ARCH_MAP.SSH_FTP_TFTP;
    }

    // 1. Authoritative single-topic deck match (~88% of all 3,278 cards — ZERO false matches!)
    if (dk && Object.prototype.hasOwnProperty.call(PURE_DECK_TO_ARCH, dk)) {
      return ARCH_MAP[PURE_DECK_TO_ARCH[dk]] || ARCH_MAP.CARD_SPECIFIC;
    }

    // 2. Mixed / Mock / Extra / Custom card: strict weighted field scoring
    if (topic.indexOf("out-of-scope") !== -1) topic = "";
    var isCopperStp = /shielded twisted|utp\s*(?:vs\.?|\/|and)\s*stp/.test(topic + " " + stem);
    var core = String(c.core_en || "").toLowerCase();
    var cli = String(c.cli || "").toLowerCase();

    var bestId = null;
    var bestScore = 0;

    for (var i = 0; i < STRICT_RULES.length; i++) {
      var aid = STRICT_RULES[i][0];
      if (aid === "STP" && isCopperStp) continue;
      var re = STRICT_RULES[i][1];

      var countUniq = function (str) {
        if (!str) return 0;
        var m = str.match(re);
        if (!m) return 0;
        var seen = {};
        var n = 0;
        for (var k = 0; k < m.length; k++) {
          var key = m[k];
          if (!seen[key]) { seen[key] = 1; n++; }
        }
        return n;
      };

      var sc = countUniq(topic) * 50 + countUniq(stem) * 22 + countUniq(core) * 6 + countUniq(cli) * 6;
      if (sc > bestScore) {
        bestScore = sc;
        bestId = aid;
      }
    }

    if (!bestId || bestScore < 20) return ARCH_MAP.CARD_SPECIFIC;
    return ARCH_MAP[bestId] || ARCH_MAP.CARD_SPECIFIC;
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

  function buildCardLinkBoxHTML(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var rawAns = String(c.ans_en || c.ans_zh || "").trim();
    var takeaway = firstSentence(c.trap_zh || c.core_zh || c.trap_en || c.core_en || "", 120);

    var headLine = "";
    if (isCloze && rawAns) {
      headLine = '<div class="cv-cl-sentence">' + fillClozeBlankHTML(c.en_q, rawAns) + '</div>';
    } else {
      var ansSum = resolveAnswerSummary(c, optOrder);
      if (ansSum) headLine = '<div class="cv-cl-ans"><b>正解：</b>' + esc(ansSum) + '</div>';
    }
    if (!headLine && !takeaway) return "";
    return '<div class="cv-card-link-box">'
      + '<div class="cv-cl-lbl">📌 本題直接對照</div>'
      + headLine
      + (takeaway ? ('<div class="cv-cl-take">' + esc(takeaway) + '</div>') : '')
      + '</div>';
  }

  function buildStepBreakdown(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var qExcerpt = clip(stripMd(c.zh_q || c.en_q || ""), 95);
    var ansSum = resolveAnswerSummary(c, optOrder);
    var coreTxt = clip(stripMd(c.core_zh || c.core_en || ""), 135);

    var step2Body = "";
    if (isCloze && (c.ans_en || c.ans_zh)) {
      step2Body = '<div style="margin-bottom:4px;">' + fillClozeBlankHTML(c.en_q, c.ans_en || c.ans_zh) + '</div>'
        + (coreTxt ? esc(coreTxt) : "");
    } else {
      step2Body = (ansSum ? ("<b>正解：" + esc(ansSum) + "</b><br>") : "") + esc(coreTxt || "請對照上方圖解掌握核心原因。");
    }

    var trapParts = [];
    var trapClean = stripMd(c.trap_zh || "");
    if (trapClean && trapClean !== stripMd(c.core_zh || "")) {
      trapParts.push(clip(trapClean, 115));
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
      trapParts.push("先把本題對應的觀念圖解與關鍵定義記熟，考場看到相同關鍵字即可秒殺。");
    }

    return [
      { cls: "s1", lbl: "1 · 🔍 題目真正問什麼", body: (c.topic ? ("<b>" + esc(clip(c.topic, 52)) + "</b> — ") : "") + esc(qExcerpt || "請回顧左側題幹與關鍵字。") },
      { cls: "s2", lbl: "2 · ✅ 為什麼是這個正解", body: step2Body },
      { cls: "s3", lbl: "3 · 🛡️ 排除干擾與考場避坑", body: trapParts.map(function (p) { return esc(p); }).join("<br>") }
    ];
  }

  function renderCardHTML(c, selOrig, optOrder) {
    var arch = classifyCard(c);
    var dyn = extractDynContext(c);
    var steps = buildStepBreakdown(c, optOrder);
    var linkBoxHTML = buildCardLinkBoxHTML(c, optOrder);

    var dynPills = [];
    if (dyn.cidrs.length) dynPills.push("本題網段：" + dyn.cidrs.join(" / "));
    else if (dyn.ips.length) dynPills.push("本題 IP：" + dyn.ips.slice(0, 2).join(" · "));
    if (dyn.v6) dynPills.push("IPv6：" + dyn.v6);
    if (dyn.vlan) dynPills.push(dyn.vlan);
    if (dyn.cli) dynPills.push("指令：" + dyn.cli);

    var svgPane =
      '<div class="cv-pane' + (activeTabPref === "SVG" ? " active" : "") + '" data-cv-pane="SVG">'
      + '<div class="cv-svg-wrap">' + arch.svg(c, dyn) + '</div>'
      + linkBoxHTML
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
      var coreSec = null;
      var sections = container.querySelectorAll(".sol-section");
      for (var i = 0; i < sections.length; i++) {
        var lbl = sections[i].querySelector(".sol-label");
        if (lbl && /Core Explanation|核心原理解析|完整白話詳解/.test(lbl.textContent || "")) {
          coreSec = sections[i];
          break;
        }
      }
      if (coreSec && coreSec.nextSibling) container.insertBefore(node, coreSec.nextSibling);
      else if (coreSec) container.appendChild(node);
      else {
        var aiCta = container.querySelector(".ai-sol-cta");
        if (aiCta && aiCta.parentNode === container) container.insertBefore(node, aiCta);
        else container.appendChild(node);
      }
    } else {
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
    archetypeCount: Object.keys(ARCH_MAP).length
  };
};
