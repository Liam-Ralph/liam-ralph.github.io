// Start Time

const startTime = new Date();

// Import From Data Loader

import { formatTime } from "../format-time.js";
import { projects } from "/data-loader.js";

// Update Counters

document.getElementById("projects-counter").textContent = projects.length + " Projects";

let sum = 0;
for (const project of projects)
    sum += project.lines;
document.getElementById("loc-counter").textContent = sum + " Lines of Code";

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/about-me/script.js");
