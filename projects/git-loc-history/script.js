// Start Time

const startTime = new Date();

// Find PwrStat GUI Version

import { formatTime } from "/format-time.js";
import { projectVersions } from "/data-loader.js";

const gitLoCHistoryVersion = projectVersions["Git LoC History"];

// Load Download Links

document.getElementById("download-link-deb").href =
    "https://github.com/Liam-Ralph/git-loc-history/releases/download/v" +
    `${gitLoCHistoryVersion}/git-loc-history_${gitLoCHistoryVersion}_x86_64.deb`;
document.getElementById("download-link-deb-lts").href =
    "https://github.com/Liam-Ralph/git-loc-history/releases/download/v" +
    `${gitLoCHistoryVersion}/git-loc-history-lts_${gitLoCHistoryVersion}_x86_64.deb`;
document.getElementById("download-link-rpm").href =
    "https://github.com/Liam-Ralph/git-loc-history/releases/download/v" +
    `${gitLoCHistoryVersion}/git-loc-history_${gitLoCHistoryVersion}_x86_64.rpm`;
document.getElementById("download-link-pacman").href =
    "https://github.com/Liam-Ralph/git-loc-history/releases/download/v" +
    `${gitLoCHistoryVersion}/git-loc-history_${gitLoCHistoryVersion}_x86_64.pkg.tar.zst`;

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/projects/git-loc-history/script.js");
