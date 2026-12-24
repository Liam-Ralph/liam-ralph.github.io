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
        this.all_languages = all_languages;
        this.history = history;
        this.lines = lines;
        this.linesDict = linesDict;

    }
}


// Data Loader

const DATA_CACHE_VERSION = 1;

function readDataCache() {
    const cookie = readCookie("projects");
    if (cookie.length === 0)
        return null;

    let cache;
    try {
        cache = JSON.parse(decodeURIComponent(cookie));
    } catch (error) {
        if (error instanceof SyntaxError || error instanceof URIError)
            return null;
        throw error;
    }

    if (
        !Array.isArray(cache) ||
        cache.length !== 6 ||
        cache[0] !== DATA_CACHE_VERSION ||
        !Array.isArray(cache[1]) ||
        !Array.isArray(cache[2]) ||
        !Array.isArray(cache[3]) ||
        !Array.isArray(cache[4]) ||
        !Array.isArray(cache[5]) ||
        cache[4].length !== cache[5].length ||
        cache[4].some(
            (project, i) =>
                !Array.isArray(project) ||
                !Array.isArray(cache[5][i]) ||
                project[0] !== cache[5][i][0]
        )
    )
        return null;

    return {
        languagesJson: cache[1].map(
            language => ({
                name: language[0],
                color: language[1],
                projects: language[2],
                lines: language[3]
            })
        ),
        defsJson: {
            "license types": cache[2].map(
                licenseType => ({ name: licenseType[0], color: licenseType[1] })
            ),
            "licenses": cache[3].map(
                license => ({
                    name: license[0],
                    "short name": license[1],
                    type: license[2],
                    color: license[3]
                })
            ),
            "projects": cache[4].map(
                project => ({
                    name: project[0],
                    tagline: project[1],
                    license: project[2],
                    tags: project[3],
                    "logo extension": project[4]
                })
            )
        },
        projectDataJsons: cache[5].map(
            project => ({
                "release date": project[1],
                version: project[2],
                "updated date": project[3],
                "all languages": project[4],
                history: [project[5]]
            })
        )
    };
}

function writeDataCache(languagesJson, defsJson, projectDataJsons) {
    const cache = [
        DATA_CACHE_VERSION,
        languagesJson.map(
            language => [language.name, language.color, language.projects, language.lines]
        ),
        defsJson["license types"].map(
            licenseType => [licenseType.name, licenseType.color]
        ),
        defsJson["licenses"].map(
            license => [
                license.name, license["short name"], license.type, license.color
            ]
        ),
        defsJson["projects"].map(
            project => [
                project.name, project.tagline, project.license,
                project.tags, project["logo extension"]
            ]
        ),
        projectDataJsons.map(
            project => [
                project.name,
                project["release date"],
                project.version,
                project["updated date"],
                project["all languages"],
                project.history[0]
            ]
        )
    ];
    document.cookie = `projects=${encodeURIComponent(JSON.stringify(cache))}; path=/;`;
}

async function loadData() {

    // Languages

    let languagesJson;
    let defsJson;
    let projectDataJsons;
    const cachedData = readDataCache();
    if (cachedData !== null) {
        languagesJson = cachedData.languagesJson;
        defsJson = cachedData.defsJson;
        projectDataJsons = cachedData.projectDataJsons;
    } else {
        const languagesFile = await fetch("/data/languages.json");
        languagesJson = await languagesFile.json();

        const defsFile = await fetch("/data/definitions.json");
        defsJson = await defsFile.json();

        projectDataJsons = [];
        for (const projectJson of defsJson["projects"]) {
            const projectDataFile = await fetch(
                "/data/projects/" + projectJson["name"] + "/data.json"
            );
            const projectDataJson = await projectDataFile.json();
            projectDataJson.name = projectJson["name"];
            projectDataJsons.push(projectDataJson);
        }

        writeDataCache(languagesJson, defsJson, projectDataJsons);
    }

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
    for (let i = 0; i < defsJson["projects"].length; i++) {

        const projectJson = defsJson["projects"][i];
        const name = projectJson["name"];
        const projectDataJson = projectDataJsons[i];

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
import { readCookie } from "/cookie-reader.js";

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
