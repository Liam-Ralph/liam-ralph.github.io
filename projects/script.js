// Start Time

const startTime = new Date();

// Imports

import { formatTime } from "/format-time.js"
import { projects } from "/data-loader.js";

const pinnedProjectNames = [];

for (let i = projects.length - 1; i >= 0; i--) {

    const project = projects[i];
    const projectPathName = project.name.toLowerCase().replaceAll(" ", "-");

    // Project Box

    let projectBox = document.createElement("div");
    projectBox.className = "project-box";

    // Project Logo

    let projectLogo = document.createElement("img");
    projectLogo.className = "project-logo";
    projectLogo.src = `/images/projects/${projectPathName}/logo` + project.logoExt;
    projectLogo.alt = project.name + " Logo";
    if (project.name === "Git LoC History")
        projectLogo.title = "Modified from Git logo by Jason Long";
    projectBox.appendChild(projectLogo);

    // Project Title

    let projectLink = document.createElement("a");
    projectLink.href = "/projects/" + projectPathName;

    let projectTitle = document.createElement("p");
    projectTitle.className = "project-title offwhite-hover";
    projectTitle.textContent = project.name;

    projectLink.appendChild(projectTitle);
    projectBox.appendChild(projectLink);

    // Project Tagline

    let projectTagline = document.createElement("p");
    projectTagline.className = "project-tagline";
    projectTagline.textContent = project.tagline;
    projectBox.appendChild(projectTagline);

    // Project Tags

    for (const lang of project.languages) {
        let projectTagLang = document.createElement("p");
        projectTagLang.className = "project-tag";
        projectTagLang.textContent = lang.name;
        projectTagLang.style.backgroundColor = lang.color;
        projectBox.appendChild(projectTagLang);
    }

    let projectTagLicense = document.createElement("p");
    projectTagLicense.className = "project-tag";
    projectTagLicense.textContent = project.license.shortName;
    projectTagLicense.style.backgroundColor = project.license.color;
    projectBox.appendChild(projectTagLicense);

    for (const tag of project.tags) {
        let projectTagOther = document.createElement("p");
        projectTagOther.className = "project-tag";
        projectTagOther.textContent = tag;
        projectTagOther.style.backgroundColor = "#404040";
        projectBox.appendChild(projectTagOther);
    }

    // Project Release Date

    let projectDate = document.createElement("p");
    projectDate.className = "project-text";
    projectDate.textContent = project.releaseDate;
    projectBox.appendChild(projectDate);

    // Project Version

    let projectVersion = document.createElement("p");
    projectVersion.className = "project-text";
    projectVersion.textContent = "Version " + project.version;
    projectBox.appendChild(projectVersion);

    // Project Updated Date

    let projectUpdated = document.createElement("p");
    projectUpdated.className = "project-text";
    projectUpdated.textContent = project.updatedDate;
    projectBox.appendChild(projectUpdated);

    // Project Lines of Code

    let projectLoc = document.createElement("p");
    projectLoc.className = "project-text";
    projectLoc.textContent = "Lines of Code: " + project.lines;
    projectBox.appendChild(projectLoc);

    if (project.languages.length != 0) {
        for (let ii = 0; ii < project.languages.length; ii++) {
            const language = project.languages[ii];
            const width = project.linesDict[language.name] / project.lines * 350;
            let languageBar = document.createElement("div");
            languageBar.className = "language-bar";
            languageBar.textContent = language.name.replace("JavaScript", "Java\u00ADScript");
            languageBar.style.width = width.toString() + "px";
            languageBar.style.backgroundColor = language.color;
            if (width < 75)
                languageBar.style.direction = "rtl";
            projectBox.appendChild(languageBar);
        }
    }

    // Append Children

    document.getElementById("section-recent").appendChild(projectBox);
    if (pinnedProjectNames.includes(project.name))
        document.getElementById("section-pinned").appendChild(projectBox.cloneNode(true));

}

if (pinnedProjectNames.length === 0) {
    document.getElementById("title-pinned").remove();
    document.getElementById("page-nav-link-pinned").remove();
}

document.getElementById("projects-counter").textContent = projects.length + " Projects";

// Log Script Time

console.log(formatTime(startTime, new Date()) + "/projects/script.js");
