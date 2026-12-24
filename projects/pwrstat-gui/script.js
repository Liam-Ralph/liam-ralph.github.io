// Start Time

const startTime = new Date();

// Find PwrStat GUI Version

import { formatTime } from "/format-time.js"
import { projectVersions } from "/data-loader.js";

const pwrStatGUIVersion = projectVersions["PwrStat GUI"];

// Load Download Links

document.getElementById("download-link-deb").href =
    "https://github.com/Liam-Ralph/pwrstat-gui/releases/download/v" +
    `${pwrStatGUIVersion}/pwrstat-gui_${pwrStatGUIVersion}_x86_64.deb`;
document.getElementById("download-link-rpm").href =
    "https://github.com/Liam-Ralph/pwrstat-gui/releases/download/v" +
    `${pwrStatGUIVersion}/pwrstat-gui_${pwrStatGUIVersion}_x86_64.rpm`;
document.getElementById("download-link-pacman").href =
    "https://github.com/Liam-Ralph/pwrstat-gui/releases/download/v" +
    `${pwrStatGUIVersion}/pwrstat-gui_${pwrStatGUIVersion}_x86_64.pkg.tar.zst`;

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/projects/pwrstat-gui/script.js");
