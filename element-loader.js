// Start Time

const startTime = new Date();

// Imports

import { formatTime } from "/format-time.js";
import { readCookie } from "/cookie-reader.js";

// Attempting to Read Cookie

const elementsCookie = readCookie("elements");
let text;

if (elementsCookie.length != 0) {

    text = elementsCookie.replaceAll("?", " ").replaceAll("^", ",").replaceAll("%", ";").trim();

} else {

    // Fetching Elements, Removing Indents and Empty Lines

    const response = await fetch('/elements.html');
    text = await response.text().replaceAll("    ", "");
    while (text.includes("\n\n"))
        text = text.replaceAll("\n\n", "\n");

    // Removing Comments

    const textCopy = text;
    text = "";
    let startIndex = 0;
    let endIndex = 0;
    while (true) {
        startIndex = textCopy.indexOf("<!--", endIndex);
        if (startIndex === -1) {
            text += textCopy.substring(endIndex);
            break;
        }
        text += textCopy.substring(endIndex, startIndex);
        endIndex = textCopy.indexOf("-->", startIndex + 4);
        if (endIndex === -1) break;
        endIndex += 3;
    }

    while (text.includes("\n\n"))
        text = text.replaceAll("\n", "");

    // Saving Cookie

    document.cookie =
        `elements=${text.replaceAll(" ", "?").replaceAll(",", "^").replaceAll(";", "%")}; path=/;`;

}

// Loading Elements

const parser = new DOMParser();
const documentElements = parser.parseFromString(text, 'text/html');
const elements = ['first-header', 'second-header', 'footer'];
for (const elementId of elements)
    document.getElementById(elementId + '-loader').innerHTML =
        documentElements.getElementById(elementId).outerHTML;

// Getting Website Version Data

let websiteVersion = readCookie("website-version");
if (websiteVersion.length === 0) {
    document.cookie = `website-version=${websiteVersion} path=/;` // finish this
}
document.getElementById("first-header-version").textContent = "Version " + websiteVersion;

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/element-loader.js");
