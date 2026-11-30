// Classes

// Language

class Language {
    constructor(name, ext, color, shortComment = "//", longComment = ["/*", "*/"]) {
        this.name = name;
        this.ext = ext;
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

    let python = new Language("Python", ["py"], "#0000AA", "#", ["\"\"\"", "\"\"\""]);
    // let java = new Language("Java", ["java"], "#AA0000");
    let html = new Language("HTML", ["html"], "#DD4000", "", ["<!--", "-->"]);
    let css = new Language("CSS", ["css"], "#600090", "");
    let javaScript = new Language("JavaScript", ["js"], "#DDAA00");
    let c = new Language("C", ["c", "h"], "#5050a0");
    let cpp = new Language("C++", ["cpp", "hpp"], "#202040");
    // let cSharp = new Language("C#", ["cs"], "#080820");
    let shell = new Language("Shell", ["sh", "bash"], "#808080", "#", []);
    let languages = [python, html, css, javaScript, c, cpp, shell];

    // License Types

    const foss = new LicenseType("Free and Open Source Software", "#00FF00");
    const publicRightsReserved = new LicenseType("Public, Rights Reserved", "#FF8000");
    const proprietary = new LicenseType("Proprietary", "#FF0000");
    const licenseTypes = [foss, publicRightsReserved, proprietary];

    // Licenses

    const mit = new License("MIT License", "MIT", foss, "#00AA00");
    const gpl3 = new License("GNU General Public License v3.0", "GPLv3", foss, "#008000");
    const rightsReserved = new License(
        "All Rights Reserved", "Rights Reserved", publicRightsReserved, "#DD8000"
    );
    // const proprietary = new License("Proprietary", "Proprietary", proprietary, "#800000");
    const licenses = [mit, gpl3, rightsReserved];

    // Projects

    let biomeGen = new Project(
        "BiomeGen", "A map generation and visualization tool.", gpl3, "July 2025",
        ["src/main.c", "src/autorun.c"], ["UNIX", "libpng"]
    );
    let pwrStatGUI = new Project(
        "PwrStat GUI", "An app for viewing CyberPower UPS info.", gpl3, "July 2025",
        ["src/main.py", "pkg/compile.sh", "pkg/install-dependencies.sh", "pkg/package.sh"],
        ["Tkinter"]
    );
    let website = new Project(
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
    let blackLite = new Project(
        "BlackLite", "A simple, dark theme for Visual Studio Code.", mit, "October 2025", [],
        ["Visual Studio Code"], false
    );
    let gitLoCHistory = new Project(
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

    const cookie = readCookie("projects");

    if (cookie != "") {

        let cookieSections = cookie.split("_");
        let i = 0;

        for (let ii in projects) {

            let project = projects[ii];

            project.version = cookieSections[i++];
            
            if (cookieSections[i] == "") {
                i += 2;
                continue;
            }
            let projectLangExts = cookieSections[i++].split("-");
            let projectLangLines = cookieSections[i++].split("-");

            for (let iii in projectLangExts) {

                let langExt = projectLangExts[iii];
                let langLines = parseInt(projectLangLines[iii]);
                let lang;

                for (let iv in languages) {
                    if (languages[iv].ext[0] == langExt) {
                        lang = languages[iv];
                        break;
                    }
                }

                project.languages.push(lang);
                project.linesList.push(langLines);
                project.lines += langLines;
                lang.projects.push(project);
                lang.lines += langLines;

            }

        }

    } else {

        // Getting Data on Projects

        for (let i = 0; i < projects.length; i++) {

            let project = projects[i]

            // Project URL Path Name

            let urlName;
            if (project.name == "Website") {
                urlName = "/";
            } else {
                urlName = "https://raw.githubusercontent.com/Liam-Ralph/" + project.pathName +
                    "/refs/heads/main/";
            }

            // Finding Project Version

            let response = await fetch(urlName + "README.md");
            const readmeLines = (await response.text()).split("\n");
            for (let ii in readmeLines) {
                if (readmeLines[ii].startsWith("### Version ")) {
                    project.version = readmeLines[ii].replace("### Version ", "");
                    break;
                }
            }

            // Fetch File Contents

            let urls = [];
            for (let ii in project.filePaths) {
                urls.push(urlName + project.filePaths[ii]);
            }
            const promises = urls.map(file => fetch(file).then(r => r.text()));
            const fileTexts = await Promise.all(promises);

            // Counting Project Lines of Code

            for (let ii in project.filePaths) {

                // Remove Empty Lines and Indentation

                let fileText = fileTexts[ii].replaceAll("    ", "").replaceAll("\n\n", "\n");

                // Detect Language

                let fileLanguage;
                for (let iii in languages) {
                    if (languages[iii].ext.includes(project.filePaths[ii].split(".")[1])) {
                        fileLanguage = languages[iii];
                    }
                }

                // Remove Single-Line Comments

                if (fileLanguage.shortComment != "") {

                    let fileLinesList = fileText.split("\n");

                    for (let iii = 0; iii < fileLinesList.length; iii++) {
                        let line = fileLinesList[iii].trim();
                        if (line.startsWith(fileLanguage.shortComment) || line == "") {
                            fileLinesList.splice(iii, 1);
                            iii--;
                        }
                    }

                    fileText = fileLinesList.join("\n");

                }

                // Remove Multi-Line Comments

                if (fileLanguage.longComment.length == 2) {

                    let result = fileText;

                    while (true) {

                        const startIndex = result.indexOf(fileLanguage.longComment[0]);
                        if (startIndex == -1) {
                            break;
                        }

                        const searchStart = startIndex + fileLanguage.longComment[0].length;
                        const endIndex = result.indexOf(fileLanguage.longComment[1], searchStart);
                        if (endIndex == -1) {
                            result = result.substring(0, startIndex);
                            break;
                        }

                        result = result.substring(0, startIndex) +
                            result.substring(endIndex + fileLanguage.longComment[1].length);

                    }

                    fileText = result;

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
                (a, b) => project.languages[b].lines - project.languages[a].lines
            );
            project.languages = order.map(i => project.languages[i]);
            project.linesList = order.map(i => project.linesList[i]);

            // Add Project Info to Cookie

            let numLangs = project.languages.length
            let cookie = "";

            cookie += project.version.trim() + "_";

            for (let ii = 0; ii < numLangs; ii++) {
                cookie += project.languages[ii].ext[0];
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
            if (i != projects.length - 1) {
                cookie += "_";
            }

        }

        document.cookie = `projects=${cookie}; path=/;`;

    }

    return [languages, projects, licenseTypes, licenses, gitLoCHistory.version, pwrStatGUI.version];

}


// Start Time

const startTime = new Date();

// Imports

import { readCookie } from "/cookie-reader.js";

// Load Data

const responses = await loadData();
const languages = responses[0];
const projects = responses[1];
const licenseTypes = responses[2];
const licenses = responses[3];
// Specific project versions used
const gitLoCHistoryVersion = responses[4];
const pwrStatGUIVersion = responses[5];

// Export Data

export { languages, projects, licenseTypes, licenses, gitLoCHistoryVersion, pwrStatGUIVersion };

// Log Script Time

console.log(
    (new Date() - startTime).toString().padStart(5) + "ms " + // script time
    ("/data-loader.js") // script path
);