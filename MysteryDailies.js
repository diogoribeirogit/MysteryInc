// ==UserScript==
// @name         Mystery Inc. Dailies
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Send daily farm, resource stats, and troop counts to Discord
// @author       Mystery Inc.
// @match        https://*.tribalwars.com.pt/game.php*
// @match        https://*.tribalwars.net/game.php*
// @match        https://*.tribalwars.com/game.php*
// @match        https://*.tribalwars.co.uk/game.php*
// @grant        GM_xmlhttpRequest
// @connect      discord.com
// ==/UserScript==

(function () {
  "use strict";

  const _0x31b2ce =
    typeof GM_info !== "undefined" || typeof GM_xmlhttpRequest !== "undefined";
  if (window.__twDailyInstanceActive) {
    console.log("Mystery Inc: Script instance already active — aborting.");
    return;
  }
  window.__twDailyInstanceActive = !false;
  if (!_0x31b2ce) {
    if (window.__twDailyBookmarkletLoaded) {
      console.log(
        "Mystery Inc: Bookmarklet already active — aborting reinjection.",
      );
      return;
    }
    window.__twDailyBookmarkletLoaded = !false;
  }
  window.__twDailyScheduler = window.__twDailyScheduler || {
    timeoutId: null,
    intervalId: null,
    active: false,
    inProgress: false,
  };
  function _0x53d905() {
    try {
      const _0x7f5fb2 = "tw_global_send_lock_minute";
      const _0x514bad = Math.floor(Date.now() / 60000);
      const _0x320ce0 = Number(localStorage.getItem(_0x7f5fb2));
      if (_0x320ce0 === _0x514bad) {
        return false;
      }
      localStorage.setItem(_0x7f5fb2, String(_0x514bad));
      return !false;
    } catch (_0x395f07) {
      return !false;
    }
  }
  const _0x22e1d5 = {
    ver: "1.0",
    keys: {
      version: "tw_script_version",
      webhook: "tw_discord_webhook",
      autoEnabled: "tw_auto_send_enabled",
      autoTime: "tw_auto_send_time",
      lastAutoDate: "tw_last_auto_send",
      sentMarker: "tw_daily_sent_marker",
      sendingMarker: "tw_daily_sending_marker",
      intentMarker: "tw_daily_intent_marker",
      minuteLock: "tw_send_minute_lock",
    },
    icons: {
      button: "https://i.ibb.co/x8JQX8yS/ex1.png",
      units: "https://dspt.innogamescdn.com/asset/caf5a096/graphic/unit/",
    },
    unitNames: {
      spear: "Spear",
      sword: "Sword",
      axe: "Axe",
      archer: "Archer",
      spy: "Spy",
      light: "Light Cav",
      marcher: "Mounted Archer",
      heavy: "Heavy Cav",
      ram: "Ram",
      catapult: "Catapult",
      knight: "Paladin",
      snob: "Noble",
    },
  };
  class _0x55850b {
    constructor() {
      this.checkVersion();
      this.initUI();
      this.initAutoScheduler();
    }
    ["checkVersion"]() {
      const _0x2393b7 = localStorage.getItem(_0x22e1d5.keys.version);
      if (_0x2393b7 !== _0x22e1d5.ver) {
        console.log(
          "New script version: " + _0x22e1d5.ver + " (was: " + _0x2393b7 + ")",
        );
        localStorage.setItem(_0x22e1d5.keys.version, _0x22e1d5.ver);
        try {
          localStorage.removeItem(_0x22e1d5.keys.sentMarker);
          localStorage.removeItem(_0x22e1d5.keys.sendingMarker);
          localStorage.removeItem(_0x22e1d5.keys.intentMarker);
          localStorage.removeItem(_0x22e1d5.keys.lastAutoDate);
        } catch (_0x3e47e3) {}
      }
    }
    ["initUI"]() {
      if (document.getElementById("trDailiesBtn")) return;
      const _0x42a7e8 = document.querySelector(
        '.questlog, #questlog_new, [id*="questlog"]',
      );
      if (_0x42a7e8) {
        const _0x35c337 = document.createElement("div");
        _0x35c337.style.cssText = "margin-top: 5px; text-align: center;";
        const _0x5d3d54 = document.createElement("button");
        _0x5d3d54.id = "trDailiesBtn";
        _0x5d3d54.innerHTML =
          '<img src="' +
          _0x22e1d5.icons.button +
          '" style="width: 45px; height: 45px;">';
        _0x5d3d54.title = "Daily Stats to Discord";
        _0x5d3d54.style.cssText =
          "width: 40px; height: 40px; background: transparent; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0;";
        _0x5d3d54.onclick = (_0x3d5fba) => {
          _0x3d5fba.preventDefault();
          this.openSettingsModal();
        };
        _0x35c337.appendChild(_0x5d3d54);
        _0x42a7e8.appendChild(_0x35c337);
      } else {
        const _0x2e6026 = document.querySelector("#header_info");
        if (_0x2e6026) {
          const _0x1ed7e5 = document.createElement("a");
          _0x1ed7e5.id = "trDailiesBtn";
          _0x1ed7e5.href = "#";
          _0x1ed7e5.innerHTML =
            '<img src="' +
            _0x22e1d5.icons.button +
            '" style="width: 20px; height: 20px; vertical-align: middle;">';
          _0x1ed7e5.title = "Daily Stats";
          _0x1ed7e5.style.cssText =
            "margin-left: 10px; padding: 5px; background: transparent; border: none; text-decoration: none; display: inline-block;";
          _0x1ed7e5.onclick = (_0x26c0bc) => {
            _0x26c0bc.preventDefault();
            this.openSettingsModal();
          };
          _0x2e6026.appendChild(_0x1ed7e5);
        }
      }
    }
    ["openSettingsModal"]() {
      const _0x3a69d4 = document.createElement("div");
      _0x3a69d4.style.cssText =
        "position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 10000; display: flex; align-items: center; justify-content: center;";
      const _0x4c6d68 = document.createElement("div");
      _0x4c6d68.style.cssText =
        "background: #2C2F33; color: #DCDDDE; padding: 25px; border-radius: 8px; width: 550px; box-shadow: 0 8px 16px rgba(0,0,0,0.3); font-family: Arial, sans-serif;";
      _0x4c6d68.innerHTML =
        '\n                <h2 style="margin-top: 0; color: #5865F2;">📊 Send Daily Stats to Discord</h2>\n                <div style="margin-bottom: 15px;">\n                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Discord Webhook URL:</label>\n                    <input type="text" id="webhookUrl" placeholder="https://discord.com/api/webhooks/..." style="width: 100%; padding: 8px; border: 1px solid #40444B; background: #40444B; color: #DCDDDE; border-radius: 4px; box-sizing: border-box;">\n                </div>\n                <div style="margin-bottom: 15px;">\n                    <label style="display: block; margin-bottom: 5px;">\n                        <input type="checkbox" id="autoSendEnabled" style="margin-right: 5px;"><strong>Auto-send daily at:</strong>\n                    </label>\n                    <input type="time" id="autoSendTime" value="23:00" disabled style="width: 100%; padding: 8px; border: 1px solid #40444B; background: #40444B; color: #DCDDDE; border-radius: 4px; box-sizing: border-box;">\n                    <p style="font-size: 12px; color: #B9BBBE; margin: 5px 0 0 0;">Leave the game open for auto-send to work</p>\n                </div>\n                <div id="statsPreview" style="background: #40444B; padding: 15px; border-radius: 4px; margin-bottom: 15px;">\n                    <p style="margin: 5px 0;"><strong>Gathering stats...</strong></p>\n                </div>\n                <div style="display: flex; gap: 10px;">\n                    <button id="sendBtn" style="flex: 1; padding: 10px; background: #5865F2; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: bold;">Send to Discord</button>\n                    <button id="closeBtn" style="flex: 1; padding: 10px; background: #ED4245; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: bold;">Close</button>\n                </div>\n                <div id="statusMsg" style="margin-top: 15px; text-align: center; font-size: 14px;"></div>\n            ';
      _0x3a69d4.appendChild(_0x4c6d68);
      document.body.appendChild(_0x3a69d4);
      this.setupModalLogic(_0x3a69d4);
    }
    ["setupModalLogic"](_0x1c0ce7) {
      const _0x2f84e3 = document.getElementById("webhookUrl");
      const _0x3d8f5c = document.getElementById("autoSendEnabled");
      const _0xdf99a6 = document.getElementById("autoSendTime");
      const _0x1431cd = document.getElementById("statsPreview");
      const _0x6c9abf = document.getElementById("sendBtn");
      const _0x203a77 = document.getElementById("closeBtn");
      _0x2f84e3.value = localStorage.getItem(_0x22e1d5.keys.webhook) || "";
      _0x3d8f5c.checked =
        localStorage.getItem(_0x22e1d5.keys.autoEnabled) === "true";
      _0xdf99a6.value =
        localStorage.getItem(_0x22e1d5.keys.autoTime) || "23:00";
      _0xdf99a6.disabled = !_0x3d8f5c.checked;
      _0x3d8f5c.onchange = () => {
        _0xdf99a6.disabled = !_0x3d8f5c.checked;
        localStorage.setItem(_0x22e1d5.keys.autoEnabled, _0x3d8f5c.checked);
        if (_0x3d8f5c.checked) {
          localStorage.setItem(_0x22e1d5.keys.autoTime, _0xdf99a6.value);
          this.initAutoScheduler();
        } else {
          this.clearPageScheduler();
        }
      };
      _0xdf99a6.onchange = () => {
        localStorage.setItem(_0x22e1d5.keys.autoTime, _0xdf99a6.value);
        if (_0x3d8f5c.checked) this.initAutoScheduler();
      };
      _0x203a77.onclick = () => document.body.removeChild(_0x1c0ce7);
      _0x1c0ce7.onclick = (_0x28cb2d) => {
        if (_0x28cb2d.target === _0x1c0ce7)
          document.body.removeChild(_0x1c0ce7);
      };
      this.gatherStats()
        .then((_0x1f4042) => {
          this.renderPreview(_0x1f4042, _0x1431cd);
        })
        .catch((_0x2ec8c6) => {
          _0x1431cd.innerHTML =
            '<p style="margin: 5px 0; color: #ED4245;"><strong>Error loading stats.</strong></p>';
          console.error(_0x2ec8c6);
        });
      _0x6c9abf.onclick = async () => {
        const _0x323591 = _0x2f84e3.value.trim();
        const _0x3d5283 = document.getElementById("statusMsg");
        if (!_0x323591) {
          _0x3d5283.innerHTML =
            '<span style="color: #ED4245;">❌ Please enter a webhook URL</span>';
          return;
        }
        _0x6c9abf.disabled = !false;
        _0x6c9abf.style.opacity = "0.5";
        localStorage.setItem(_0x22e1d5.keys.webhook, _0x323591);
        _0x3d5283.innerHTML =
          '<span style="color: #FEE75C;">⏳ Sending...</span>';
        try {
          const _0x3feaaf = await this.gatherStats();
          const _0x56ac2a = document.getElementById("manualPlayerName");
          if (_0x56ac2a && _0x56ac2a.value.trim()) {
            _0x3feaaf.playerName = _0x56ac2a.value.trim();
            const _0x24b5f8 = _0x323591.split("/").pop();
            localStorage.setItem(
              "tw_player_name_" + _0x3feaaf.world + "_" + _0x24b5f8,
              _0x3feaaf.playerName,
            );
          }
          await this.sendToDiscord(_0x323591, _0x3feaaf, _0x3d5283);
        } catch (_0x58fc46) {
          _0x3d5283.innerHTML =
            '<span style="color: #ED4245;">❌ Error: ' +
            _0x58fc46.message +
            "</span>";
        } finally {
          _0x6c9abf.disabled = false;
          _0x6c9abf.style.opacity = "1";
        }
      };
    }
    ["renderPreview"](_0x5c03a7, _0x412382) {
      const _0x58a623 = (_0x1a99fb, _0x592065) => {
        let _0x3b48ac = "";
        let _0x3e0b39 = false;
        for (const [_0x14677e, _0x331cad] of Object.entries(_0x1a99fb)) {
          const _0x36e4c0 = this.parseNumber(_0x331cad.count);
          if (_0x36e4c0 <= 0) continue;
          if (!_0x3e0b39) {
            _0x3b48ac +=
              '<p style="margin: 10px 0 5px 0; border-top: 1px solid #2C2F33; padding-top: 10px;"><strong>' +
              _0x592065 +
              "</strong></p>";
            _0x3e0b39 = !false;
          }
          _0x3b48ac +=
            '<p style="margin: 2px 0; padding-left: 20px; font-size: 13px;"><img src="' +
            _0x331cad.icon +
            '" style="width: 18px; height: 18px; vertical-align: middle; margin-right: 4px;"> ' +
            _0x14677e +
            ": " +
            _0x331cad.count +
            "</p>";
        }
        return _0x3b48ac;
      };
      const _0x495bbd = _0x58a623(
        _0x5c03a7.troopsHome,
        "⚔️ Total Troops at Home:",
      );
      const _0x3c9fdb = _0x58a623(
        _0x5c03a7.troopsScavenging,
        "🔍 Total Troops Scavenging:",
      );
      let _0x1e8821 = "";
      if (_0x5c03a7.playerName === "Unknown") {
        _0x1e8821 =
          '<div style="margin: 10px 0; padding: 10px; background: #ED4245; border-radius: 4px;"><p style="margin: 0 0 5px 0; font-size: 12px; color: white;"><strong>⚠️ Player name not detected</strong></p><input type="text" id="manualPlayerName" placeholder="Enter your player name" style="width: 100%; padding: 6px; border: 1px solid #40444B; background: #40444B; color: #DCDDDE; border-radius: 4px; box-sizing: border-box; font-size: 13px;"></div>';
      }
      _0x412382.innerHTML =
        '\n                <p style="margin: 5px 0;"><strong>🌍 World:</strong> ' +
        _0x5c03a7.world +
        '</p>\n                <p style="margin: 5px 0;"><strong>👤 Player:</strong> ' +
        _0x5c03a7.playerName +
        "</p>\n                " +
        _0x1e8821 +
        '\n                <p style="margin: 5px 0;"><strong>🌾 Daily Farm Total:</strong> ' +
        _0x5c03a7.farmTotal +
        '</p>\n                <p style="margin: 5px 0;"><strong>📦 Daily Resources Total:</strong> ' +
        _0x5c03a7.gatherTotal +
        '</p>\n                <p style="margin: 10px 0 5px 0; border-top: 1px solid #2C2F33; padding-top: 10px;"><strong>💰 Grand Total:</strong> ' +
        _0x5c03a7.grandTotal +
        "</p>\n                " +
        _0x495bbd +
        "\n                " +
        _0x3c9fdb +
        "\n            ";
    }
    async ["gatherStats"]() {
      const _0x3f5df6 = {
        farmResources: {
          wood: "N/A",
          clay: "N/A",
          iron: "N/A",
        },
        gatherResources: {
          wood: "N/A",
          clay: "N/A",
          iron: "N/A",
        },
        farmTotal: "N/A",
        gatherTotal: "N/A",
        grandTotal: "N/A",
        playerName: "Unknown",
        troopsHome: {},
        troopsScavenging: {},
        world: "Unknown",
      };
      const _0x36eb6d = window.location.origin + window.location.pathname;
      const _0x49d9fd = new URLSearchParams(window.location.search);
      const _0x36c138 = window.location.hostname.match(
        new RegExp("^(\\w+)\\.", ""),
      );
      _0x3f5df6.world = _0x36c138 ? _0x36c138[1].toUpperCase() : "Unknown";
      await this.fetchPlayerName(_0x36eb6d, _0x49d9fd, _0x3f5df6);
      await this.fetchLootStats(_0x36eb6d, _0x49d9fd, _0x3f5df6);
      await this.fetchScavengeStats(_0x36eb6d, _0x49d9fd, _0x3f5df6);
      if (_0x3f5df6.gatherTotal !== "N/A" && _0x3f5df6.farmTotal !== "N/A") {
        const _0x379044 = this.parseNumber(_0x3f5df6.gatherTotal);
        const _0x3f0b66 = this.parseNumber(_0x3f5df6.farmTotal);
        _0x3f5df6.grandTotal = this.formatNumber(_0x379044 + _0x3f0b66);
      }
      await this.fetchTroopCounts(_0x36eb6d, _0x49d9fd, _0x3f5df6);
      return _0x3f5df6;
    }
    async ["fetchPlayerName"](_0x22ebba, _0x585ac0, _0x1665bb) {
      try {
        if (
          typeof game_data !== "undefined" &&
          game_data.player &&
          game_data.player.name
        ) {
          _0x1665bb.playerName = game_data.player.name;
          return;
        }
        const _0x5c6ee9 = await fetch(
          _0x22ebba + "?" + _0x585ac0.toString() + "&screen=info_player",
        );
        const _0x12c688 = await _0x5c6ee9.text();
        const _0x3aa05d = new DOMParser().parseFromString(
          _0x12c688,
          "text/html",
        );
        const _0x52e3a2 = [
          'td.selected a[href*="screen=info_player"]',
          "table.vis.modemenu td.selected a",
          '#menu_row2 a[href*="screen=info_player"]:not([href*="id="])',
        ];
        for (let _0x165572 of _0x52e3a2) {
          const _0x258172 = _0x3aa05d.querySelector(_0x165572);
          if (_0x258172) {
            _0x1665bb.playerName = _0x258172.textContent.trim();
            break;
          }
        }
      } catch (_0x7fb063) {
        console.error("Error fetching player name", _0x7fb063);
      }
    }
    async ["fetchLootStats"](_0x429e3b, _0x539114, _0x3c23f6) {
      try {
        const _0x1f1624 = await fetch(
          _0x429e3b +
            "?" +
            _0x539114.toString() +
            "&screen=ranking&mode=in_a_day&type=loot_res",
        );
        const _0x4f6357 = new DOMParser().parseFromString(
          await _0x1f1624.text(),
          "text/html",
        );
        const _0xf64857 = _0x4f6357.querySelector("#content_value");
        if (_0xf64857) {
          const _0xe74f58 = _0xf64857.textContent.match(
            new RegExp(
              "O\\s+meu\\s+resultado\\s+de\\s+hoje:\\s*([\\d\\s\\.]+)",
              "i",
            ),
          );
          if (_0xe74f58)
            _0x3c23f6.farmTotal = this.formatNumber(
              this.parseNumber(_0xe74f58[1]),
            );
        }
      } catch (_0x60d652) {
        console.error(_0x60d652);
      }
    }
    async ["fetchScavengeStats"](_0x40c5c0, _0x2b0879, _0x44cb68) {
      try {
        const _0x8b0230 = await fetch(
          _0x40c5c0 +
            "?" +
            _0x2b0879.toString() +
            "&screen=ranking&mode=in_a_day&type=scavenge",
        );
        const _0xa9b4df = new DOMParser().parseFromString(
          await _0x8b0230.text(),
          "text/html",
        );
        const _0x59aa8c = _0xa9b4df.querySelector("#content_value");
        if (_0x59aa8c) {
          const _0x18a67b = _0x59aa8c.textContent.match(
            new RegExp(
              "O\\s+meu\\s+resultado\\s+de\\s+hoje:\\s*([\\d\\s\\.]+)",
              "i",
            ),
          );
          if (_0x18a67b)
            _0x44cb68.gatherTotal = this.formatNumber(
              this.parseNumber(_0x18a67b[1]),
            );
        }
      } catch (_0x4c362e) {
        console.error(_0x4c362e);
      }
    }
    async ["fetchTroopCounts"](_0x5bc4fb, _0x2f29f0, _0x1c526c) {
      let _0x365c95 = 0;
      let _0x1d712d = false;
      while (!_0x1d712d && _0x365c95 < 20) {
        const _0x59f1b5 =
          _0x5bc4fb +
          "?" +
          _0x2f29f0.toString() +
          "&screen=place&mode=scavenge_mass&page=" +
          _0x365c95;
        const _0x260994 = await fetch(_0x59f1b5);
        const _0x5f0188 = await _0x260994.text();
        const _0x5328cb = _0x5f0188.match(
          new RegExp(
            "ScavengeMassScreen[\\s\\S]*?(,\\n *\\[.*?\\}{0,3}\\],\\n)",
            "",
          ),
        );
        if (!_0x5328cb || _0x5328cb.length <= 1) {
          _0x1d712d = !false;
          break;
        }
        let _0x255f75 = _0x5328cb[1];
        _0x255f75 = _0x255f75.substring(_0x255f75.indexOf("["));
        _0x255f75 = _0x255f75.substring(0, _0x255f75.length - 2);
        try {
          const _0x109a2e = JSON.parse(_0x255f75);
          if (_0x109a2e.length === 0) {
            _0x1d712d = !false;
            break;
          }
          _0x109a2e.forEach((_0x12e188) => {
            if (_0x1c526c.playerName === "Unknown" && _0x12e188.player_name)
              _0x1c526c.playerName = _0x12e188.player_name;
            if (_0x12e188.unit_counts_home) {
              for (const [_0x437a21, _0x462c02] of Object.entries(
                _0x12e188.unit_counts_home,
              ))
                this.addTroopCount(_0x1c526c.troopsHome, _0x437a21, _0x462c02);
            }
            if (_0x12e188.options) {
              Object.values(_0x12e188.options).forEach((_0x38c426) => {
                if (
                  _0x38c426.scavenging_squad &&
                  _0x38c426.scavenging_squad.unit_counts
                ) {
                  for (const [_0x1eb1ac, _0x39251f] of Object.entries(
                    _0x38c426.scavenging_squad.unit_counts,
                  ))
                    this.addTroopCount(
                      _0x1c526c.troopsScavenging,
                      _0x1eb1ac,
                      _0x39251f,
                    );
                }
              });
            }
          });
        } catch (_0x74eaf9) {
          console.error("JSON Parse error on page " + _0x365c95, _0x74eaf9);
        }
        _0x365c95++;
        await new Promise((_0x1e4c75) => setTimeout(_0x1e4c75, 200));
      }
      for (let _0x4ef819 in _0x1c526c.troopsHome)
        _0x1c526c.troopsHome[_0x4ef819].count = this.formatNumber(
          _0x1c526c.troopsHome[_0x4ef819].count,
        );
      for (let _0x256c64 in _0x1c526c.troopsScavenging)
        _0x1c526c.troopsScavenging[_0x256c64].count = this.formatNumber(
          _0x1c526c.troopsScavenging[_0x256c64].count,
        );
    }
    ["addTroopCount"](_0x3570b8, _0x3f70f6, _0x63e7e8) {
      if (_0x3f70f6 === "militia") return;
      const _0x953c71 = _0x22e1d5.unitNames[_0x3f70f6];
      if (!_0x953c71) return;
      if (!_0x3570b8[_0x953c71])
        _0x3570b8[_0x953c71] = {
          count: 0x0,
          icon: _0x22e1d5.icons.units + "unit_" + _0x3f70f6 + ".png",
        };
      _0x3570b8[_0x953c71].count += parseInt(_0x63e7e8) || 0;
    }
    ["getCurrentMinuteKey"]() {
      const _0x5410e4 = new Date();
      _0x5410e4.setSeconds(0, 0);
      return _0x5410e4.toISOString().slice(0, 16);
    }
    async ["attemptMinuteLock"]() {
      const _0x552a35 = this.getCurrentMinuteKey();
      const _0x461526 =
        "tab_" + Date.now() + "_" + Math.random().toString(36).slice(2);
      const _0x3f465e = {
        minute: _0x552a35,
        tabId: _0x461526,
        ts: Date.now(),
      };
      try {
        localStorage.setItem(
          _0x22e1d5.keys.minuteLock,
          JSON.stringify(_0x3f465e),
        );
      } catch (_0x27a6bd) {
        return false;
      }
      await new Promise((_0x1e3954) =>
        setTimeout(_0x1e3954, Math.random() * 300 + 100),
      );
      try {
        const _0x11d0a8 = JSON.parse(
          localStorage.getItem(_0x22e1d5.keys.minuteLock) || "{}",
        );
        return (
          _0x11d0a8 &&
          _0x11d0a8.minute === _0x552a35 &&
          _0x11d0a8.tabId === _0x461526
        );
      } catch {
        return false;
      }
    }
    async ["sendToDiscord"](_0x5b28db, _0x4e2748, _0x599b93) {
      const _0x37c698 = _0x53d905();
      if (!_0x37c698) {
        if (_0x599b93)
          _0x599b93.innerHTML =
            '<span style="color: #ED4245;">⏳ A send already occurred this minute (duplicate suppressed)</span>';
        return;
      }
      const _0x335939 = await this.attemptMinuteLock();
      if (!_0x335939) {
        if (_0x599b93) {
          _0x599b93.innerHTML =
            '<span style="color: #ED4245;">⏳ A send already occurred this minute</span>';
        }
        return;
      }
      if (!_0x31b2ce) {
        if (window.__twDailyScheduler.inProgress) {
          if (_0x599b93)
            _0x599b93.innerHTML =
              '<span style="color: #ED4245;">❌ Send already in progress on this page</span>';
          throw new Error("Send already in progress on this page");
        }
        window.__twDailyScheduler.inProgress = !false;
      }
      const _0x44be3b = [
        {
          name: "Player",
          value: "👤 " + (_0x4e2748.playerName || "Unknown"),
          inline: false,
        },
        {
          name: "World",
          value: "🌍 " + (_0x4e2748.world || "Unknown"),
          inline: false,
        },
        {
          name: "Daily Farm Total",
          value: "🌾 " + (_0x4e2748.farmTotal || "0"),
          inline: !false,
        },
        {
          name: "Daily Resources Total",
          value: "📦 " + (_0x4e2748.gatherTotal || "0"),
          inline: !false,
        },
        {
          name: "Grand Total",
          value: "💰 " + (_0x4e2748.grandTotal || "0"),
          inline: false,
        },
      ];
      const _0x185806 = (_0x15d569) => {
        let _0x5076d0 = "";
        for (const [_0x18f0e7, _0x41c54e] of Object.entries(_0x15d569)) {
          const _0x14fd6f = this.parseNumber(_0x41c54e.count);
          if (_0x14fd6f > 0) {
            _0x5076d0 += _0x18f0e7 + ": " + _0x41c54e.count + "\n";
          }
        }
        return _0x5076d0.trim();
      };
      const _0x218439 = _0x185806(_0x4e2748.troopsHome);
      if (_0x218439.length > 0 && _0x218439.length < 1024)
        _0x44be3b.push({
          name: "⚔️ Troops at Home",
          value: _0x218439,
          inline: false,
        });
      const _0x466f32 = _0x185806(_0x4e2748.troopsScavenging);
      if (_0x466f32.length > 0 && _0x466f32.length < 1024)
        _0x44be3b.push({
          name: "🔍 Troops Scavenging",
          value: _0x466f32,
          inline: false,
        });
      const _0x287bee = JSON.stringify({
        embeds: [
          {
            title: "📊 Tribal Wars Daily Report",
            color: 0x58b9ff,
            fields: _0x44be3b,
            timestamp: new Date().toISOString(),
            footer: {
              text: "Mystery Inc Bot",
            },
          },
        ],
      });
      const _0x443bd1 = (_0x382ecc) => {
        if (!_0x31b2ce) window.__twDailyScheduler.inProgress = false;
        if (_0x382ecc && _0x599b93)
          _0x599b93.innerHTML =
            '<span style="color: #57F287;">✅ Successfully sent to Discord!</span>';
      };
      return new Promise((_0x3fa831, _0x2c5442) => {
        const _0x27dc11 = () => {
          _0x443bd1(!false);
          _0x3fa831();
        };
        const _0x51846b = (_0x3ba38b) => {
          _0x443bd1(false);
          if (_0x599b93)
            _0x599b93.innerHTML =
              '<span style="color: #ED4245;">❌ ' + _0x3ba38b + "</span>";
          _0x2c5442(new Error(_0x3ba38b));
        };
        if (typeof GM_xmlhttpRequest !== "undefined") {
          GM_xmlhttpRequest({
            method: "POST",
            url: _0x5b28db,
            headers: {
              "Content-Type": "application/json",
            },
            data: _0x287bee,
            onload: (_0x191483) => {
              if (_0x191483.status >= 200 && _0x191483.status < 300)
                _0x27dc11();
              else
                _0x51846b(
                  "Status " + _0x191483.status + ": " + _0x191483.responseText,
                );
            },
            onerror: () => _0x51846b("Network Error"),
          });
        } else {
          fetch(_0x5b28db, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: _0x287bee,
          })
            .then((_0x479f8e) => {
              if (!_0x479f8e.ok) {
                return _0x479f8e.text().then((_0x152916) => {
                  _0x51846b("Status " + _0x479f8e.status + ": " + _0x152916);
                });
              }
              _0x27dc11();
            })
            .catch((_0x3f80e8) => _0x51846b(_0x3f80e8.message));
        }
      });
    }
    ["parseNumber"](_0x5b5ce4) {
      if (!_0x5b5ce4) return 0;
      if (typeof _0x5b5ce4 === "number") return _0x5b5ce4;
      return (
        parseInt(
          _0x5b5ce4
            .replace(new RegExp("\\s", "g"), "")
            .replace(new RegExp("\\.", "g"), "")
            .replace(new RegExp("[^\\d]", "g"), ""),
        ) || 0
      );
    }
    ["formatNumber"](_0x6cf356) {
      return _0x6cf356.toLocaleString("pt-PT");
    }
    ["clearPageScheduler"]() {
      try {
        if (window.__twDailyScheduler.timeoutId) {
          clearTimeout(window.__twDailyScheduler.timeoutId);
          window.__twDailyScheduler.timeoutId = null;
        }
        if (window.__twDailyScheduler.intervalId) {
          clearInterval(window.__twDailyScheduler.intervalId);
          window.__twDailyScheduler.intervalId = null;
        }
        window.__twDailyScheduler.active = false;
      } catch (_0x21d223) {
        console.error("Error clearing page scheduler", _0x21d223);
      }
    }
    ["initAutoScheduler"]() {
      const _0x35656b =
        localStorage.getItem(_0x22e1d5.keys.autoEnabled) === "true";
      const _0x320388 =
        localStorage.getItem(_0x22e1d5.keys.autoTime) || "23:00";
      const _0x1796d3 = localStorage.getItem(_0x22e1d5.keys.webhook);
      if (!_0x35656b || !_0x1796d3) {
        this.clearPageScheduler();
        return;
      }
      if (!_0x31b2ce) {
        if (window.__twDailyScheduler.active) {
          console.log("Bookmarklet: scheduler already active - skipping init.");
          return;
        }
      }
      this.clearPageScheduler();
      const _0x5af2e6 = new Date();
      const _0x49e4c7 = (60 - _0x5af2e6.getSeconds()) * 1000;
      window.__twDailyScheduler.timeoutId = setTimeout(() => {
        this.checkAutoSend(_0x320388, _0x1796d3);
        window.__twDailyScheduler.intervalId = setInterval(
          () => this.checkAutoSend(_0x320388, _0x1796d3),
          60000,
        );
      }, _0x49e4c7);
      window.__twDailyScheduler.active = !false;
      console.log(
        "Auto scheduler initialized (active:",
        window.__twDailyScheduler.active,
        ")",
      );
    }
    async ["checkAutoSend"](_0x4bb469, _0x89976c) {
      try {
        const _0x3b8f60 = new Date();
        const [_0x55a2ea, _0x47e586] = (_0x4bb469 || "23:00")
          .split(":")
          .map((_0x2f2491) => parseInt(_0x2f2491, 10));
        const _0x231d82 = new Date(_0x3b8f60);
        _0x231d82.setHours(_0x55a2ea, _0x47e586, 0, 0);
        const _0x423c5b = _0x3b8f60 - _0x231d82;
        if (_0x423c5b < 0 || _0x423c5b >= 60000) return;
        const _0x38915f = await this.gatherStats();
        const _0x22966c = _0x89976c.split("/").pop();
        const _0x338ca0 = localStorage.getItem(
          "tw_player_name_" + _0x38915f.world + "_" + _0x22966c,
        );
        if (_0x338ca0) _0x38915f.playerName = _0x338ca0;
        await this.sendToDiscord(_0x89976c, _0x38915f, null);
        console.log("Auto-send attempt finished for", _0x231d82.toString());
      } catch (_0x3811e4) {
        console.error("checkAutoSend error", _0x3811e4);
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => new _0x55850b());
  } else {
    new _0x55850b();
  }
})();
