// Start Time

const startTime = new Date();

// Import

import { languages, projects, licenseTypes, licenses } from "/data-loader.js";

// Summary Counters

document.getElementById("projects-counter").textContent = projects.length + " Projects";
document.getElementById("languages-counter").textContent = languages.length + " Languages";

let totLines = 0;
for (const project of projects)
    totLines += project.lines;
document.getElementById("loc-counter").textContent = totLines + " Lines of Code";

// Legend

for (const lang of languages) {
    let legendItem = document.createElement("div");
    legendItem.className = "legend-item";
    legendItem.style.backgroundColor = lang.color;
    legendItem.textContent = lang.name;
    document.getElementById("legend-box").appendChild(legendItem);
}

// Sorting Languages and Projects

let languagesByProjects = languages.toSorted(
    function(a, b) { return b.projects.length - a.projects.length }
);
let languagesByLines = languages.toSorted(function(a, b) { return b.lines - a.lines });
let projectsByLines = projects.toSorted(function(a, b) { return b.lines - a.lines });

// Projects Bar Chart

let barChart = document.getElementById("projects-bar-chart");
let maxWidth = (barChart.offsetWidth - 60) / projectsByLines[0].lines;

for (const project of projectsByLines) {

    let barsContainer = document.createElement("div");
    barsContainer.className = "bars-container";

    for (let ii = 0; ii < project.languages.length; ii++) {

        const firstBar = ii === 0;

        let bar = document.createElement("div");
        if (firstBar)
            bar.className = "chart-bar chart-first-bar";
        else
            bar.className = "chart-bar"

        bar.style.width = (project.linesList[ii] * maxWidth) + "px";
        bar.style.backgroundColor = project.languages[ii].color;

        if (window.innerWidth >= 1500) {
            let textContent = `\n  ${project.linesList[ii]} LoC ` +
                `(${Math.round(project.linesList[ii] / project.lines * 100)}%)`; // Second Line
            if (firstBar)
                textContent = `  ${project.name}: ${project.lines} Lines of Code ` +
                    `(${Math.round(project.lines / totLines * 100)}%)` + // First line
                    textContent
            bar.textContent = textContent;
        } else {
            if (firstBar)
                bar.textContent = "\n  " + project.name + ": " + project.lines + " LoC";
        }

        barsContainer.appendChild(bar);

    }

    barChart.appendChild(barsContainer);

}

// Licenses Pie Chart and Legend

let pieChartBox = document.getElementById("licenses-pie-chart");
let pieChart = document.createElement("div");
pieChart.className = "large-pie";
let backgroundImage = "conic-gradient(";
let currentPct = 0;

let lastType = null;
let legendElements = [];

for (let i = 0; i < licenses.length; i++) {

    const license = licenses[i];
    const licensePct = license.projects / projects.length * 100;

    // Chart

    backgroundImage += `${license.color} ${currentPct}% `;
    currentPct += licensePct;
    backgroundImage += currentPct + "%";
    if (i != licenses.length - 1)
        backgroundImage += ", ";

    // Legend

    if (license.type != lastType) {
        lastType = license.type;
        let typeLegend = document.createElement("p");
        typeLegend.className = "legend-category";
        typeLegend.style.color = license.type.color;
        typeLegend.textContent = license.type.name;
        legendElements.push(typeLegend);
    }

    let licenseLegend = document.createElement("p");
    licenseLegend.className = "stats-legend";
    licenseLegend.style.backgroundColor = license.color;
    licenseLegend.textContent = `${license.name}: ${license.projects} ` +
        `Project${license.projects > 1 ? "s" : ""} (${Math.round(licensePct)}%)`;
    legendElements.push(licenseLegend);

}

backgroundImage += ")";
pieChart.style.backgroundImage = backgroundImage;
pieChartBox.appendChild(pieChart);

for (const element of legendElements)
    pieChartBox.appendChild(element);

// Project Tiles

for (let i = projects.length - 1; i >= 0; i--) {

    const project = projects[i];

    if (project.languages.length > 1) {

        // Project Box

        let projectBox = document.createElement("div");
        projectBox.className = "stats-box";

        // Project Title

        let projectTitle = document.createElement("p");
        projectTitle.className = "stats-title";
        projectTitle.textContent = project.name;
        projectBox.appendChild(projectTitle);

        // Project Pie Chart and Legend

        let projectPie = document.createElement("div");
        projectPie.className = "stats-pie";
        let backgroundImage = "conic-gradient(";
        let currentPct = 0;

        let legendElements = [];

        for (let ii = 0; ii < project.languages.length; ii++) {

            const language = project.languages[ii];
            const langPct = project.linesList[ii] / project.lines * 100;

            // Chart

            backgroundImage += `${language.color} ${currentPct}% `;
            currentPct += langPct;
            backgroundImage += currentPct + "%";
            if (ii != project.languages.length - 1)
                backgroundImage += ", ";

            // Legend

            let languageLegend = document.createElement("p");
            languageLegend.className = "stats-legend";
            languageLegend.style.backgroundColor = language.color;
            languageLegend.textContent = `${language.name}: ` +
                `${project.linesList[ii]} LoC (${Math.round(langPct)}%)`;
            legendElements.push(languageLegend);

        }

        backgroundImage += ")";
        projectPie.style.backgroundImage = backgroundImage;
        projectBox.appendChild(projectPie);

        for (const element of legendElements)
            projectBox.appendChild(element);

        document.getElementById("projects-tile-container").appendChild(projectBox);

    }

}

// Languages Bar Chart 1

barChart = document.getElementById("languages-bar-chart-1");
maxWidth = (barChart.offsetWidth - 60) / languagesByLines[0].lines;

for (const language of languagesByLines) {

    let bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.width = (language.lines * maxWidth) + "px";
    bar.style.backgroundColor = language.color;
    bar.textContent = "  " + language.name + "\n  " +
        language.lines + " LoC (" +
        Math.round(language.lines / totLines * 100) + "%)";

    barChart.appendChild(bar);

}

// Languages Pie Chart

pieChartBox = document.getElementsByClassName("large-pie-chart")[1];

pieChart = document.createElement("div");
pieChart.className = "large-pie";
backgroundImage = "conic-gradient(";
currentPct = 0;
for (let i = 0; i < languagesByLines.length; i++) {
    const langPct = Math.round(languagesByLines[i].lines / totLines * 100);
    backgroundImage += languagesByLines[i].color + " " + currentPct + "% ";
    currentPct += langPct;
    backgroundImage += currentPct + "%";
    if (i != languages.length - 1) {
        backgroundImage += ", ";
    }
}
backgroundImage += ")";
pieChart.style.backgroundImage = backgroundImage;

pieChartBox.appendChild(pieChart);

// Languages Bar Chart 2

barChart = document.getElementById("languages-bar-chart-2");
maxWidth = (barChart.offsetWidth - 60) / languagesByProjects[0].projects.length;

for (const language of languagesByProjects) {

    const projectsLength = language.projects.length;

    let bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.width = (projectsLength * maxWidth) + "px";
    bar.style.backgroundColor = language.color;
    bar.textContent = "  " + language.name + "\n  " +
        projectsLength + " Projects (" +
        Math.round(projectsLength / projects.length * 100) + "%)";
    if (projectsLength == 1) {
        bar.textContent = bar.textContent.replace("Projects", "Project");
    }

    barChart.appendChild(bar);

}

// Log Script Time

const endTime = new Date();
console.log(
    (endTime - startTime).toString().padStart(5) + "ms " + // script time
    ("/statistics/script.js") // script path
);