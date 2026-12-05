// Start Time

const startTime = new Date();


// Constants

const NUM_PERCENTILES = 4;
const GREEN = "#00FF00";
const BLUE = "#0000FF";
const GREY_DARK = "#606060";
const GREY_LIGHT = "#808080";


// Test Result Class

class TestResult {
    constructor(version, width, height, processes, mean, pixPerSec, pct5, pct50, pct95){
        this.version = version;
        this.width = width;
        this.height = height;
        this.processes = processes;
        this.mean = mean;
        this.pixPerSec = pixPerSec;
        this.pct5 = pct5;
        this.pct50 = pct50;
        this.pct95 = pct95;
    }
} 


// Functions

function push_percentiles(yValueName, result) {
    yValues[yValueName][0].push(result.mean);
    yValues[yValueName][1].push(result.pct5);
    yValues[yValueName][2].push(result.pct50);
    yValues[yValueName][3].push(result.pct95);
}


// Statistics

// Creating Empty Graph Value Lists

let xValues = {
    "Version": [],
    "Resolution": ["1920x1080", "2560x1440", "3840x2160", "7680x4320", "10000x10000"],
    "Pixels": [2073600, 3686400, 8294400, 33177600, 100000000],
    "Processes": []
};
let yValues = {
    "Version vs Time": [[], [], [], []], // mean, 5th pct, 50th pct, 95th pct
    "Version vs Pix Per Sec": [[], [], [], [], []], // 1080p, 1440p, 4K, 8K, 10K
    "Resolution vs Pix Per Sec": [],
    "Pixels vs Pix Per Sec": [],
    "Processes vs Time": [[], [], [], []],
    "Processes vs Pix Per Sec": [[], [], [], [], []]
};

// Attempting to Read Cookie

import { formatTime } from "/format-time.js";
import { readCookie } from "/cookie-reader.js";
let cookie = readCookie("biomegen-graphs");
const numResolutions = xValues["Resolution"].length;

if (cookie.length != 0) {

    let cookieSections = cookie.split("_");

    // Get Graph X Values

    xValues["Version"] = cookieSections[0].split("-");
    let processesRaw = cookieSections[1].split("-");
    for (let i = 0; i < processesRaw.length; i++)
        xValues["Processes"][i] = parseInt(processesRaw[i]);

    // Get Graph Y Values

    const numVersions = xValues["Version"].length;
    const numProcesses = xValues["Processes"].length;

    let yValuesCookie = cookieSections[2].split("-");
    for (let i = 0; i < yValuesCookie.length; i++)
        yValuesCookie[i] = parseFloat(yValuesCookie[i]);
    let index = 0;

    for (let i = 0; i < NUM_PERCENTILES; i++)
        for (let ii = 0; ii < numVersions; ii++)
            yValues["Version vs Time"][i][ii] = yValuesCookie[index++];

    for (let i = 0; i < numResolutions; i++)
        for (let ii = 0; ii < numVersions; ii++)
            yValues["Version vs Pix Per Sec"][i][ii] = yValuesCookie[index++];

    for (let i = 0; i < numResolutions; i++)
        yValues["Resolution vs Pix Per Sec"][i] = yValuesCookie[index++];
    
    for (let i = 0; i < numResolutions; i++)
        yValues["Pixels vs Pix Per Sec"][i] = yValuesCookie[index++];

    for (let i = 0; i < NUM_PERCENTILES; i++)
        for (let ii = 0; ii < numProcesses; ii++)
            yValues["Processes vs Time"][i][ii] = yValuesCookie[index++];

    for (let i = 0; i < numResolutions; i++)
        for (let ii = 0; ii < numProcesses; ii++)
            yValues["Processes vs Pix Per Sec"][i][ii] = yValuesCookie[index++];

} else {

    // Getting CSV Data

    let urlName =
        "https://raw.githubusercontent.com/Liam-Ralph/biomegen/refs/heads/main/autorun_results.csv";
    let response = await fetch(urlName);
    const csvLines = await response.text();
    let csvTextLines = csvLines.trim().split("\n");
    csvTextLines.shift();

    // Creating Test Results

    let testResults = [];

    for (const csvTextLine of csvTextLines) {
        let textLine = csvTextLine.split(", ");
        testResults.push(
            new TestResult(
                textLine[0], Number(textLine[1]), Number(textLine[2]), // version, width, height
                Number(textLine[3]), // processes (reps ignored)
                Number(textLine[5]), Number(textLine[7]),
                // mean (standard deviation ignored), pixels per second
                Number(textLine[8]), Number(textLine[10]), Number(textLine[12])
                // 5th, 50th, and 95th percentiles (25th and 75th ignored)
            )
        );
    }

    const newestVersion = testResults[testResults.length - 1].version;

    let bestProcesses = {1920: 16, 2560: 16, 3840: 16, 7680: 16, 10000: 16};
    let bestMean = testResults[testResults.length - 1].mean;
    for (let i = testResults.length - 2; i >= 0; i--) {
        let result = testResults[i];
        if (result.version == newestVersion) {
            if (result.mean < bestMean) {
                bestMean = result.mean;
                bestProcesses[result.width] = result.processes;
            }
        } else {
            break;
        }
    }

    // Getting Graph Values

    const widths = [1920, 2560, 3840, 7680, 10000];

    for (const result of testResults) {

        // Not in order

        if (
            result.version != newestVersion ||
            (result.version == newestVersion && bestProcesses[result.width] == result.processes)
        ) {

            const width_index = widths.indexOf(result.width);

            if (width_index == 0) {
                xValues["Version"].push(result.version);
                push_percentiles("Version vs Time", result);
            }

            yValues["Version vs Pix Per Sec"][width_index].push(result.pixPerSec);

            if (result.version == newestVersion) {
                yValues["Resolution vs Pix Per Sec"].push(result.pixPerSec);
                yValues["Pixels vs Pix Per Sec"].push(result.pixPerSec);
            }

        }

        if (result.version == newestVersion) {

            const width_index = widths.indexOf(result.width);

            if (width_index == 0) {
                xValues["Processes"].push(result.processes.toString());
                push_percentiles("Processes vs Time", result);
            }

            yValues["Processes vs Pix Per Sec"][width_index].push(result.pixPerSec);

        }

    }

    // Create BiomeGen Graphs Cookie

    const numVersions = xValues["Version"].length;
    const numProcesses = xValues["Processes"].length;

    let cookie = "";

    for (let i = 0; i < numVersions; i++) {
        cookie += xValues["Version"][i];
        if (i != numVersions - 1)
            cookie += "-";
    }
    cookie += "_";

    for (let i = 0; i < numProcesses; i++) {
        cookie += xValues["Processes"][i].toString();
        if (i != numProcesses - 1)
            cookie += "-";
    }
    cookie += "_";

    for (let i = 0; i < NUM_PERCENTILES; i++)
        for (let ii = 0; ii < numVersions; ii++)
            cookie += yValues["Version vs Time"][i][ii] + "-";

    for (let i = 0; i < numResolutions; i++)
        for (let ii = 0; ii < numVersions; ii++)
            cookie += yValues["Version vs Pix Per Sec"][i][ii] + "-";

    for (let i = 0; i < numResolutions; i++)
        cookie += yValues["Resolution vs Pix Per Sec"][i] + "-";

    for (let i = 0; i < numResolutions; i++)
        cookie += yValues["Pixels vs Pix Per Sec"][i] + "-";

    for (let i = 0; i < NUM_PERCENTILES; i++)
        for (let ii = 0; ii < numProcesses; ii++)
            cookie += yValues["Processes vs Time"][i][ii] + "-";

    for (let i = 0; i < numResolutions; i++) {
        for (let ii = 0; ii < numProcesses; ii++) {
            cookie += yValues["Processes vs Pix Per Sec"][i][ii];
            if (i != numResolutions - 1 || ii != numProcesses - 1)
                cookie += "-";
        }
    }

    document.cookie = `biomegen-graphs=${cookie}; path=/;`;

}

// Creating Graphs

// General Values

const datasetPercentile = [
    {
        label: "Mean",
        backgroundColor: BLUE,
        borderColor: BLUE
    },
    {
        label: "5th Percentile",
        backgroundColor: GREY_LIGHT,
        borderColor: GREY_LIGHT
    },
    {
        label: "50th Percentile",
        backgroundColor: GREEN,
        borderColor: GREEN
    },
    {
        label: "95th Percentile",
        backgroundColor: GREY_LIGHT,
        borderColor: GREY_LIGHT
    }
]

const datasetResolution = [
    { label: "1080p" },
    { label: "1440p" },
    { label: "4K" },
    { label: "8K" },
    { label: "10K x 10K" }
]

const legendTrue = {
    display: true,
    position: "bottom"
}

const title = {
    display: true,
    font: {size: 26}
}

const scales = {
    x: { grid: {color: GREY_DARK} },
    y: { grid: {color: GREY_DARK}, min: 0 }
}

// Version vs Time

let graph = document.getElementById("graph-version-time");

new Chart(graph, {
    type: "line",
    data: {
        labels: xValues["Version"],
        datasets: datasetPercentile.map((dataset, i) => ({
            ...dataset,
            data: yValues["Version vs Time"][i]
        })),
    },
    options: {
        plugins: {
            legend: legendTrue,
            title: { ...title, text: "Version vs Time" }
        },
        scales: scales
    }
});

// Version vs Pixels per Second

graph = document.getElementById("graph-version-pix_per_sec");

new Chart(graph, {
    type: "line",
    data: {
        labels: xValues["Version"],
        datasets: datasetResolution.map((dataset, i) => ({
            ...dataset,
            data: yValues["Version vs Pix Per Sec"][i]
        })),
    },
    options: {
        plugins: {
            legend: legendTrue,
            title: { ...title, text: "Version vs Pixels per Second" }
        },
        scales: scales
    }
});

// Resolution vs Pixels per Second

graph = document.getElementById("graph-resolution-pix_per_sec");

new Chart(graph, {
    type: "bar",
    data: {
        labels: xValues["Resolution"],
        datasets: [{ data: yValues["Resolution vs Pix Per Sec"] }]
    },
    options: {
        plugins: {
            legend: { display: false },
            title: { ...title, text: "Resolution vs Pixels per Second" }
        },
        scales: scales
    }
});

// Pixels vs Pixels per Second

graph = document.getElementById("graph-pixels-pix_per_sec");

new Chart(graph, {
    type: "line",
    data: {
        labels: xValues["Pixels"],
        datasets: [{ data: yValues["Resolution vs Pix Per Sec"] }]
    },
    options: {
        plugins: {
            legend: { display: false },
            title: { ...title, text: "Pixels vs Pixels per Second" }
        },
        scales: {
            x: { type: "linear", grid: {color: "#606060"} },
            y: { grid: {color: "#606060"}, min: 0 }
        }
    }
});

// Processes vs Time

graph = document.getElementById("graph-processes-time");

new Chart(graph, {
    type: "line",
    data: {
        labels: xValues["Processes"],
        datasets: datasetPercentile.map((dataset, i) => ({
            ...dataset,
            data: yValues["Processes vs Time"][i]
        })),
    },
    options: {
        plugins: {
            legend: legendTrue,
            title: { ...title, text: "Processes vs Time" }
        },
        scales: scales
    }
});

// Processes vs Pixels per Second

graph = document.getElementById("graph-processes-pix_per_sec");

new Chart(graph, {
    type: "line",
    data: {
        labels: xValues["Processes"],
        datasets: datasetResolution.map((dataset, i) => ({
            ...dataset,
            data: yValues["Processes vs Pix Per Sec"][i]
        })),
    },
    options: {
        plugins: {
            legend: legendTrue,
            title: { ...title, text: "Processes vs Pixels per Second" }
        },
        scales: scales
    }
});

// Log Script Time

console.log(
    formatTime(startTime, new Date()) + "/projects/biomegen/script.js"
);
