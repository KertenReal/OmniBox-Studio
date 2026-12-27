// ==UserScript==
// @name         OmniBox Studio - Open Games & Apps in Sandbox
// @namespace    https://omnibox.local
// @version      1.1.0
// @description  itch.io oyunlarını tek tıkla OmniBox Studio içinde açar
// @match        https://*.itch.io/*
// @match        https://itch.io/*
// @match        https://gamejolt.com/games/*
// @match        https://www.gamejolt.com/games/*
// @match        https://www.newgrounds.com/portal/view/*
// @match        https://newgrounds.com/portal/view/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
  "use strict";
  const DEFAULT_SERVER = "http://127.0.0.1:8080";
  GM_registerMenuCommand("OmniBox Studio Adresini Ayarla", () => {
    const cur = GM_getValue("sandbox_server", DEFAULT_SERVER);
    const next = prompt("OmniBox Studio adresini girin:", cur);
    if (next && next.trim()) GM_setValue("sandbox_server", next.trim().replace(/\/+$/, ""));
  });
  const isGamePage = !!document.querySelector('meta[name="itch:path"][content^="games/"]') || /gamejolt\.com\/games\//.test(location.href) || /newgrounds\.com\/portal\/view\//.test(location.href);
  if (!isGamePage) return;
  const targetContainer =
    document.querySelector(".game_buy_widget .buy_row") ||
    document.querySelector(".upload_list_widget") ||
    document.querySelector(".game_info_panel_widget") ||
    document.querySelector(".header");
  if (!targetContainer) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "▶ OmniBox Studio'da Aç";
  Object.assign(btn.style, {
    background: "linear-gradient(135deg, #ff3b5c, #fa5c5c)", color: "#ffffff",
    border: "none", borderRadius: "8px", padding: "10px 16px",
    fontWeight: "700", fontSize: "14px", cursor: "pointer", marginTop: "10px", marginBottom: "8px"
  });
  btn.addEventListener("click", () => {
    const server = GM_getValue("sandbox_server", DEFAULT_SERVER);
    window.open(`${server}/?url=${encodeURIComponent(window.location.href)}&autolaunch=1`, "_blank", "noopener");
  });
  targetContainer.prepend(btn);
})();
