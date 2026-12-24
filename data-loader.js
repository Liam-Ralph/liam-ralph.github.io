// Classes

// Language

class Language {
    constructor(name, color, projects, lines) {
        this.name = name;
        this.color = color;
        this.projects = projects;
        this.lines = lines;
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

// HistoryItem

class HistoryItem {
    constructor(date, data) {
        this.date = date;
        this.data = data;
    }
}

// Project

class Project {
    constructor(
        name, tagline, license, tags, logoExt,
        releaseDate, version, updatedDate, languages, all_languages, history, lines, linesDict
    ) {

        this.name = name;
        this.tagline = tagline;
        this.license = license;
        this.license.projects++;
        this.tags = tags;
        this.logoExt = logoExt;

        this.releaseDate = releaseDate;
        this.version = version;
        this.updatedDate = updatedDate;
        this.languages = languages;
        for (const language of languages)
            language.projects++;
        this.all_languages = all_languages;
        this.history = history;
        this.lines = lines;
        this.linesDict = linesDict;

    }
}


// Data Loader

async function loadData() {

    // Languages

    const languagesFile = await fetch("/data/languages.json");
    const languagesJson = await languagesFile.json();

    const languages = [];
    const languageDict = {};
    for (const languageJson of languagesJson) {
        const language = new Language(
            languageJson["name"], languageJson["color"],
            languageJson["projects"], languageJson["lines"]
        );
        languages.push(language);
        languageDict[language.name] = language;
    }

    // Read JSON Data

    const defsFile = await fetch("/data/definitions.json");
    const defsJson = await defsFile.json();

    // License Types

    let licenseTypes = [];
    for (const licenseTypeJson of defsJson["license types"])
        licenseTypes.push(new LicenseType(licenseTypeJson["name"], licenseTypeJson["color"]));

    // Licenses

    const licensesJson = defsJson["licenses"];
    let licenses = [];
    for (const licenseJson of licensesJson)
        licenses.push(new License(
            licenseJson["name"], licenseJson["short name"], licenseJson["type"], licenseJson["color"]
        ));

    // Projects

    const projectVersions = {};
    const projects = [];
    for (const projectJson of defsJson["projects"]) {

        const name = projectJson["name"];
        const projectDataFile = await fetch("/data/projects/" + name + "/data.json");
        const projectDataJson = await projectDataFile.json();

        const historyJson = projectDataJson["history"];
        const history = [];
        for (const entryJson of historyJson) {
            const data = [];
            for (const languageJson of entryJson["data"]) {
                const languageName = Object.keys(languageJson)[0];
                const language = languageDict[languageName];
                data.push([language, languageJson[languageName]]);
            }
            history.push(new HistoryItem(
                new Date(entryJson["date"] * 1000), data
            ));
        }

        const mostRecentHistory = history[0];
        const languages = [];
        const linesDict = {};
        let lines = 0;
        for (const [language, languageLines] of mostRecentHistory.data) {
            languages.push(language);
            linesDict[language.name] = languageLines;
            lines += languageLines;
        }
        languages.sort((a, b) => linesDict[b.name] - linesDict[a.name]);

        const allLanguages = projectDataJson["all languages"].map(
            languageName => languageDict[languageName]
        );
        const license = licenses.find(
            projectLicense => projectLicense.name === projectJson["license"]
        );

        projects.push(new Project(
            name, projectJson["tagline"], license,
            projectJson["tags"], projectJson["logo extension"],
            projectDataJson["release date"], projectDataJson["version"],
            projectDataJson["updated date"], languages, allLanguages,
            history, lines, linesDict
        ));

        projectVersions[name] = projectDataJson["version"];

    }

    licenses = licenses.filter(license => license.projects > 0);
    licenseTypes = licenseTypes.filter(
        licenseType => licenses.some(license => license.type === licenseType.name)
    );

    return [languages, projects, licenses, projectVersions];

}


// Start Time

const startTime = new Date();

// Imports

import { formatTime } from "/format-time.js";

// Load Data

const responses = await loadData();
const languages = responses[0];
const projects = responses[1];
const licenses = responses[2];
const projectVersions = responses[3];

// Export Data

export { languages, projects, licenses, projectVersions };

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/data-loader.js");
