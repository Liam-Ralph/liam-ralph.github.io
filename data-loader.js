// Classes

// Language

class Language {
    constructor(name, exts, color, shortComment = "//", longComment = ["/*", "*/"]) {
        this.name = name;
        this.exts = exts;
        this.color = color;
        this.shortComment = shortComment;
        this.longComment = longComment;
        this.projects = [];
        this.lines = 0;
    }
}

// License Type

class LicenseType {
    constructor(name, color) {
        this.name = name;
        this.color = color;
    }
}

// Project License

class License {
    constructor(name, shortName, type, color) {
        this.name = name;
        this.shortName = shortName;
        this.type = type;
        this.color = color;
        this.projects = 0;
    }
}

// Project

class Project {
    constructor(name, tagline, license, releaseDate, filePaths, tags, logoPNG = true) {
        this.name = name;
        this.pathName = name.toLowerCase().replaceAll(" ", "-").replaceAll("--", "-");
        this.tagline = tagline;
        this.license = license;
        this.license.projects += 1;
        this.releaseDate = releaseDate;
        this.filePaths = filePaths;
        this.version = "1.0.0";
        this.languages = [];
        this.linesList = [];
        this.lines = 0;
        this.tags = tags;
        this.logoPNG = logoPNG;
    }
}


// Data Loader

async function loadData() {

    // Languages

    const python = new Language("Python", ["py"], "#0000AA", "#", ["\"\"\"", "\"\"\""]);
    // const java = new Language("Java", ["java"], "#AA0000");
    const html = new Language("HTML", ["html"], "#DD4000", "", ["<!--", "-->"]);
    const css = new Language("CSS", ["css"], "#600090", "");
    const javaScript = new Language("JavaScript", ["js"], "#DDAA00");
    const c = new Language("C", ["c", "h"], "#5050a0");
    const cpp = new Language("C++", ["cpp", "hpp"], "#202040");
    // const cSharp = new Language("C#", ["cs"], "#080820");
    const shell = new Language("Shell", ["sh", "bash"], "#808080", "#", []);
    const languages = [python, html, css, javaScript, c, cpp, shell];

    // License Types

    const foss = new LicenseType("Free and Open Source Software", "#00FF00");
    const publicRightsReserved = new LicenseType("Public, Rights Reserved", "#FF8000");
    // const proprietary = new LicenseType("Proprietary", "#FF0000");

    // Licenses

    const mit = new License("MIT License", "MIT", foss, "#00AA00");
    const gpl3 = new License("GNU General Public License v3.0", "GPLv3", foss, "#008000");
    const rightsReserved = new License(
        "All Rights Reserved", "Rights Reserved", publicRightsReserved, "#DD8000"
    );
    // const proprietary = new License("Proprietary", "Proprietary", proprietary, "#800000");
    const licenses = [mit, gpl3, rightsReserved];

    // Projects

    const biomeGen = new Project(
        "BiomeGen", "A map generation and visualization tool.", gpl3, "July 2025",
        ["src/main.c", "src/autorun.c"], ["UNIX", "libpng"]
    );
    const pwrStatGUI = new Project(
        "PwrStat GUI", "An app for viewing CyberPower UPS info.", gpl3, "July 2025",
        ["src/main.py", "pkg/compile.sh", "pkg/install-dependencies.sh", "pkg/package.sh"],
        ["Tkinter"]
    );
    const website = new Project(
        "Website", "My personal website and project showcase.", rightsReserved, "August 2025",
        [
            "index.html", "styles.css", "elements.html",
            "data-loader.js", "element-loader.js", "cookie-reader.js", "format-time.js",
            "about-me/index.html", "about-me/styles.css", "about-me/script.js",
            "projects/index.html", "projects/styles.css", "projects/script.js",
            "projects/archived/index.html", "projects/archived/styles.css",
            "projects/biomegen/index.html", "projects/biomegen/styles.css",
            "projects/biomegen/script.js",
            "projects/pwrstat-gui/index.html", "projects/pwrstat-gui/script.js",
            "projects/website/index.html",
            "projects/blacklite/index.html",
            "projects/git-loc-history/index.html", "projects/git-loc-history/script.js",
            "statistics/index.html", "statistics/styles.css", "statistics/script.js"
        ],
        ["GitHub Pages"]
    );
    const blackLite = new Project(
        "BlackLite", "A simple, dark theme for Visual Studio Code.", mit, "October 2025", [],
        ["Visual Studio Code"], false
    );
    const gitLoCHistory = new Project(
        "Git LoC History",
        "An application to view repo's lines of code per commit.",
        mit, "August 2026",
        [
            "src/git-loc-history.cpp", "src/git-loc-history-cli.cpp",
            "src/create-loc-history.cpp", "src/create-loc-history.hpp",
            "src/definitions.cpp", "src/definitions.hpp",
            "src/mainwindow.cpp", "src/mainwindow.hpp",
            "src/worker.cpp", "src/worker.hpp",
            "src/infowindow.cpp", "src/infowindow.hpp",
            "pkg/build.sh", "pkg/package.sh"
        ],
        ["CMake", "Qt", "Linux", "libgit2"], false
    )
    const projects = [biomeGen, pwrStatGUI, website, blackLite, gitLoCHistory];

    // Attempting to Read Cookies

    let cookie = readCookie("projects");

    if (cookie.length != 0) {

        let cookieSections = cookie.split("_");
        let i = 0;

        for (const project of projects) {

            project.version = cookieSections[i++];
            
            if (cookieSections[i] == "") { // No code
                i += 2;
                continue;
            }
            let projectLangExts = cookieSections[i++].split("-");
            let projectLangLines = cookieSections[i++].split("-");

            for (let i = 0; i < projectLangExts.length; i++) {
                const langLines = parseInt(projectLangLines[i]);
                const lang = languages.find((a) => a.exts[0] === projectLangExts[i]);
                project.languages.push(lang);
                project.linesList.push(langLines);
                project.lines += langLines;
                lang.projects.push(project);
                lang.lines += langLines;
            }

        }

    } else {

        // Getting Data on Projects

        const lastProject = projects[projects.length - 1];

        for (const project of projects) {

            // Project URL Path Base

            const urlBase = (project === website) ? "/" :
                `https://raw.githubusercontent.com/Liam-Ralph/${project.pathName}/refs/heads/main/`;

            // Finding Project Version

            let response = await fetch(urlBase + "README.md");
            const readme = (await response.text());
            const startIndex = readme.indexOf("### Version ") + 12;
            project.version = readme.substring(startIndex, readme.indexOf("\n", startIndex));

            // Fetch File Contents

            let urls = [];
            for (let ii in project.filePaths)
                urls.push(urlBase + project.filePaths[ii]);
            const promises = urls.map(file => fetch(file).then(r => r.text()));
            const fileTexts = await Promise.all(promises);

            // Counting Project Lines of Code

            for (let i = 0; i < project.filePaths.length; i++) {

                // Remove Empty Lines and Indentation

                let fileText = fileTexts[i].replaceAll("    ", "")
                while (fileText.includes("\n\n"))
                    fileText = fileText.replaceAll("\n\n", "\n");

                // Detect Language

                const filePathSplit = project.filePaths[i].split(".");
                const fileExt = filePathSplit[filePathSplit.length - 1];
                const fileLanguage = languages.find((a) => a.exts.includes(fileExt));

                // Remove Single-Line Comments

                if (fileLanguage.shortComment != "") {
                    const fileLinesList = fileText.split("\n");
                    fileText = "";
                    for (const line of fileLinesList)
                        if (!line.startsWith(fileLanguage.shortComment) && line.length != 0)
                            fileText += line + "\n";
                }

                // Remove Multi-Line Comments

                //

                let result = "";
                let searchIndex = 0;

                while (searchIndex < fileText.length) {
                    const startIndex = fileText.indexOf(startMarker, searchIndex);
                    if (startIndex === -1) {
                        result += fileText.substring(searchIndex);
                        break;
                    }

                    result += fileText.substring(searchIndex, startIndex);

                    const endIndex = fileText.indexOf(endMarker, startIndex + startMarker.length);
                    if (endIndex === -1)
                        break;

                    searchIndex = endIndex + endMarker.length;
                }

                //

                if (fileLanguage.longComment.length == 2) {
                    const fileTextCopy = fileText;
                    fileText = "";
                    let startIndex = 0;
                    let endIndex = 0;
                    while (true) {
                        startIndex = fileTextCopy.indexOf(fileLanguage.longComment[0], endIndex);
                        if (startIndex === -1) {
                            fileText += fileTextCopy.substring(endIndex);
                            break;
                        }
                        fileText += fileTextCopy.substring(endIndex, startIndex);
                        endIndex = fileTextCopy.indexOf(fileLanguage.longComment[1], startIndex) +
                            fileLanguage.longComment[1].length;
                        if (endIndex === -1) break;
                    }
                }

                // Finish Cleaning File, Calculate Lines

                fileText = fileText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

                while (fileText.includes("\n\n")) {
                    fileText = fileText.replace("\n\n", "\n");
                }
                fileText = fileText.trim();

                const fileLines = fileText.split("\n").length;

                // Add Data to Project, Language

                fileLanguage.lines += fileLines;
                project.lines += fileLines;

                if (!fileLanguage.projects.includes(project)) {
                    fileLanguage.projects.push(project);
                }
                if (!project.languages.includes(fileLanguage)) {
                    project.languages.push(fileLanguage);
                    project.linesList.push(0);
                }

                project.linesList[project.languages.indexOf(fileLanguage)] += fileLines;

            }

            // Sort Project Languages

            const order = project.languages.map((_, i) => i).sort(
                (a, b) => project.linesList[b] - project.linesList[a]
            );
            project.languages = order.map(i => project.languages[i]);
            project.linesList = order.map(i => project.linesList[i]);

            // Add Project Info to Cookie

            let numLangs = project.languages.length

            cookie += project.version.trim() + "_";

            for (let ii = 0; ii < numLangs; ii++) {
                cookie += project.languages[ii].exts[0];
                if (ii != numLangs - 1) {
                    cookie += "-";
                }
            }
            cookie += "_";

            for (let ii = 0; ii < numLangs; ii++) {
                cookie += project.linesList[ii].toString();
                if (ii != numLangs - 1) {
                    cookie += "-";
                }
            }
            if (project != lastProject)
                cookie += "_";

        }

        document.cookie = `projects=${cookie}; path=/;`;

    }

    return [languages, projects, licenses, gitLoCHistory.version, pwrStatGUI.version];

}


// Start Time

const startTime = new Date();

// Imports

import { readCookie } from "/cookie-reader.js";

// Load Data

const responses = await loadData();
const languages = responses[0];
const projects = responses[1];
const licenses = responses[2];
// Specific project versions used
const gitLoCHistoryVersion = responses[3];
const pwrStatGUIVersion = responses[4];

// Export Data

export { languages, projects, licenses, gitLoCHistoryVersion, pwrStatGUIVersion };

// Log Script Time

console.log(
    (new Date() - startTime).toString().padStart(5) + "ms " + // script time
    ("/data-loader.js") // script path
);