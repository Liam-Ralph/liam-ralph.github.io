// Classes

// License Type

export class LicenseType {
    constructor(name, color) {
        this.name = name;
        this.color = color;
    }
}

// License

export class License {
    constructor(name, shortName, type, color, projects) {
        this.name = name;
        this.shortName = shortName;
        this.type = type;
        this.color = color;
        this.projects = projects;
    }
}

// Language

export class Language {
    constructor(name, color, projects, lines) {
        this.name = name;
        this.color = color;
        this.projects = projects;
        this.lines = lines;
    }
}

// Project

export class Project {
    constructor(
        name, tagline, license, tags, logoExt,
        releaseDate, version, updatedDate, lines, languages, linesDict, allLanguages, history
    ) {

        this.name = name;
        this.tagline = tagline;
        this.license = license;
        this.tags = tags;
        this.logoExt = logoExt;

        this.releaseDate = releaseDate;
        this.version = version;
        this.updatedDate = updatedDate;

        this.lines = lines;
        this.languages = languages;
        this.linesDict = linesDict;

        this.allLanguages = allLanguages;
        this.history = history;

    }
}

