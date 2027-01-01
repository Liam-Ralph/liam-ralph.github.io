// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/json.h>
#include <json/value.h>

#include <iostream>

#include <algorithm>
#include <ctime>
#include <filesystem>
#include <fstream>
#include <functional>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;


// Classes

class LicenseType {

    public:

        // Constructor

        LicenseType(string name, string color, string js_name) :
            name(name), color(color), projects(0), js_name(js_name) {}

        // Variables

        string name;
        string color;
        size_t projects;
        string js_name;

};

class License {

    public:

        // Constructor

        License(string name, string short_name, LicenseType &type, string color, string js_name) :
            name(name), short_name(short_name), type(type),
            color(color), projects(0), js_name(js_name) {}

        // Variables

        string name;
        string short_name;
        LicenseType &type;
        string color;
        size_t projects;
        string js_name;

};

class LanguageData {

    public:

        // Constructor

        LanguageData(const Language &language, string js_name) :
            language(language), projects(0), lines(0), js_name(js_name), keep(false) {}

        // Variables

        const Language &language;
        size_t projects;
        size_t lines;
        string js_name;
        bool keep;

};

class Project {

    public:

        // Constructor

        Project(
            string name, string url_name, string tagline, License &license, vector<string> tags,
            string logo_ext, vector<filesystem::path> excluded_paths,
            string release_date, string version, string updated_date,
            size_t lines, vector<reference_wrapper<LanguageData>> languages,
            vector<pair<reference_wrapper<LanguageData>, size_t>> lines_list,
            vector<reference_wrapper<LanguageData>> all_languages,
            vector<pair<time_t, vector<pair<LanguageData &, size_t>>>> history, string js_name
        ) : name(name), url_name(url_name), tagline(tagline), license(license), tags(tags),
            logo_ext(logo_ext), excluded_paths(excluded_paths),
            release_date(release_date), version(version), updated_date(updated_date), 
            lines(lines), languages(languages), lines_list(lines_list),
            all_languages(all_languages), history(history), js_name(js_name) {}

        // Variables

        string name;
        string url_name;
        string tagline;
        License &license;
        vector<string> tags;
        string logo_ext;
        vector<filesystem::path> excluded_paths;

        string release_date;
        string version;
        string updated_date;

        size_t lines;
        vector<reference_wrapper<LanguageData>> languages;
        vector<pair<reference_wrapper<LanguageData>, size_t>> lines_list;

        vector<reference_wrapper<LanguageData>> all_languages;
        vector<pair<time_t, vector<pair<LanguageData &, size_t>>>> history;

        string js_name;

};


// JavaScript String Escaping

string js_string(const string &value) {
    string escaped;
    escaped.reserve(value.size());
    escaped.push_back('"');
    const char hex[] = "0123456789abcdef";
    for (const unsigned char character : value) {
        switch (character) {
            case '"': escaped += "\\\""; break;
            case '\\': escaped += "\\\\"; break;
            case '\n': escaped += "\\n"; break;
            case '\r': escaped += "\\r"; break;
            case '\t': escaped += "\\t"; break;
            default:
                if (character < 0x20) {
                    escaped += "\\u00";
                    escaped.push_back(hex[character >> 4]);
                    escaped.push_back(hex[character & 0xf]);
                } else {
                    escaped.push_back(static_cast<char>(character));
                }
        }
    }
    escaped.push_back('"');
    return escaped;
}


// Main Function

int main() {

    // Read JSON Data

    ifstream defs_file("data/definitions.json");
    Json::Value defs_json;
    defs_file >> defs_json;
    defs_file.close();

    // Create Objects

    // License Types

    vector<LicenseType> license_types;
    unordered_map<string, reference_wrapper<LicenseType>> license_type_map;
    license_types.reserve(defs_json["license types"].size());

    for (const Json::Value &license_type_json : defs_json["license types"]) {
        const string js_name = license_type_json["js name"].asString();
        license_types.push_back(LicenseType(
            license_type_json["name"].asString(), license_type_json["color"].asString(), js_name
        ));
        license_type_map.emplace(js_name, license_types.back());
    }

    // Licenses

    vector<License> licenses;
    unordered_map<string, reference_wrapper<License>> license_map;
    licenses.reserve(defs_json["licenses"].size());

    for (const Json::Value &license_json : defs_json["licenses"]) {
        const string js_name = license_json["js name"].asString();
        licenses.push_back(License(
            license_json["name"].asString(), license_json["short name"].asString(),
            license_type_map.at(license_json["type"].asString()),
            license_json["color"].asString(), js_name
        ));
        license_map.emplace(js_name, licenses.back());
    }

    // Languages

    vector<LanguageData> language_datas;
    language_datas.reserve(languages.size());
    unordered_map<reference_wrapper<const Language>, reference_wrapper<LanguageData>> language_map;
    language_map.reserve(languages.size());
    unordered_map<reference_wrapper<const Language>, string> js_names_map = {
        {python, "python"}, {java, "java"}, {html, "html"}, {css, "css"},
        {javascript, "javaScript"}, {typescript, "typeScript"}, {c, "c"},
        {cpp, "cpp"}, {c_sharp, "cSharp"}, {go, "go"}, {rust, "rust"}, {shell, "shell"}
    };

    for (const Language &language : languages) {
        const string &js_name = js_names_map.at(language);
        language_datas.push_back(LanguageData(language, js_name));
        language_map.emplace(language, language_datas.back());
    }

    // Projects

    vector<Project> projects;

    for (const Json::Value &project_json : defs_json["projects"]) {

        // Name and Url Name

        const string name = project_json["name"].asString();
        string url_name;
        if (project_json.isMember("url name")) {
            url_name = project_json["url name"].asString();
        } else {
            url_name = name;
            transform(url_name.begin(), url_name.end(), url_name.begin(), ::tolower);
            replace(url_name.begin(), url_name.end(), ' ', '-');
            size_t pos = 0;
            while ((pos = url_name.find("--", pos)) != string::npos)
                url_name.erase(pos, 1);
        }

        // Branch

        string branch = "main";
        if (project_json.isMember("branch"))
            branch = project_json["branch"].asString();

        // License
        
        License &license = license_map.at(project_json["license"].asString());
        license.projects++;
        license.type.projects++;

        // Tags

        vector<string> tags;
        for (const Json::Value &tag_json : project_json["tags"])
            tags.push_back(tag_json.asString());

        // Excluded Paths

        vector<filesystem::path> excluded_paths;
        if (project_json.isMember("excluded paths"))
            for (const Json::Value &excluded_path_json : project_json["excluded paths"])
                excluded_paths.push_back(excluded_path_json.asString());

        // Project Statistics

        // Check Directory

        const filesystem::path clone_path = "cache/cloned-repositories";
        const filesystem::path repo_path = clone_path / url_name;
        if (!filesystem::exists(repo_path)) {
            if (!filesystem::exists(clone_path))
                filesystem::create_directories(clone_path);
            system((
                "cd " + clone_path.string() +
                " && git clone https://github.com/liam-ralph/" + url_name
            ).c_str());
        }

        // Pull and Create History

        system((
            "cd " + repo_path.string() + " && git fetch origin && git reset --hard origin/" + branch
        ).c_str());
        LoCHistory loc_history = create_loc_history(
            repo_path, excluded_paths, false, branch, "cache",
            true, false, nullptr, nullptr
        );

        // Release Date, Version, and Updated Date

        ifstream readme_file(repo_path / "README.md");
        string line;
        size_t pos;
        getline(readme_file, line);
        getline(readme_file, line);
        string release_date = line.substr(4);
        if ((pos = release_date.rfind('\r')) != string::npos)
            release_date.erase(pos, 1);
        getline(readme_file, line);
        string version = line.substr(12);
        if ((pos = version.rfind('\r')) != string::npos)
            version.erase(pos, 1);
        getline(readme_file, line);
        string updated_date = line.substr(4);
        if ((pos = updated_date.rfind('\r')) != string::npos)
            updated_date.erase(pos, 1);
        readme_file.close();

        // Languages and Lines List

        const Commit &last_commit = loc_history.commits.back();
        vector<reference_wrapper<LanguageData>> current_languages;

        vector<pair<reference_wrapper<LanguageData>, size_t>> lines_list;
        lines_list.reserve(last_commit.lines_list.size());

        current_languages.reserve(last_commit.lines_list.size());
        for (const auto &[language, lines] : last_commit.lines_list) {
            LanguageData &language_data = language_map.at(language);
            language_data.projects++;
            language_data.lines += lines;
            current_languages.push_back(language_data);
            lines_list.push_back({language_data, lines});
        }

        sort(current_languages.begin(), current_languages.end(),
            [&last_commit](
                const reference_wrapper<LanguageData> &lhs,
                const reference_wrapper<LanguageData> &rhs
            ) {
                size_t lhs_lines = last_commit.lines_map.at(lhs.get().language);
                size_t rhs_lines = last_commit.lines_map.at(rhs.get().language);
                if (lhs_lines == rhs_lines)
                    return lhs.get().language.name < rhs.get().language.name;
                else
                    return lhs_lines > rhs_lines;
            }
        );

        // All Languages

        vector<reference_wrapper<LanguageData>> all_languages;
        all_languages.reserve(loc_history.project_languages.size());
        for (const Language &language : loc_history.project_languages) {
            LanguageData &language_data = language_map.at(language);
            all_languages.push_back(language_data);
            language_data.keep = true;
        }

        // History

        vector<pair<time_t, vector<pair<LanguageData &, size_t>>>> history;
        for (const Commit &commit : loc_history.commits) {
            vector<pair<LanguageData &, size_t>> language_pairs;
            for (const auto &[language, lines] : commit.lines_list)
                language_pairs.push_back({language_map.at(language), lines});
            history.push_back({commit.date, language_pairs});
        }

        // Create Project

        projects.push_back(Project(
            name, url_name, project_json["tagline"].asString(), license, tags,
            project_json["logo extension"].asString(), excluded_paths,
            release_date, version, updated_date,
            last_commit.lines, current_languages, lines_list, all_languages, history,
            project_json["js name"].asString()
        ));

    }

    // Create JavaScript Text

    string js_text =
        "import { LicenseType, License, Language, Project } from \"/data/classes.js\"\n\n";

    // Write License Types

    for (const LicenseType &license_type : license_types) {
        if (license_type.projects == 0)
            continue;
        js_text += "const " + license_type.js_name + " = new LicenseType(" +
            js_string(license_type.name) + ", " +
            js_string(license_type.color) + ");\n";
    }
    js_text += "\n";

    // Write Licenses

    for (const License &license : licenses) {
        if (license.projects == 0)
            continue;
        js_text += "const " + license.js_name + " = new License(" +
            js_string(license.name) + ", " +
            js_string(license.short_name) + ", " +
            license.type.js_name + ", " +
            js_string(license.color) + ", " +
            to_string(license.projects) + ");\n";
    }
    js_text += "\n";

    // Write Languages

    for (const LanguageData &language_data : language_datas) {
        if (!language_data.keep)
            continue;
        js_text += "const " + language_data.js_name + " = new Language(" +
            js_string(language_data.language.name) + ", " +
            js_string(language_data.language.color) + ", " +
            to_string(language_data.projects) + ", " +
            to_string(language_data.lines) + ");\n";
    }
    js_text += "\n";

    // Write Projects

    for (const Project &project : projects) {

        js_text += "const " + project.js_name + " = new Project(" +
            js_string(project.name) + ", " +
            js_string(project.tagline) + ", " +
            project.license.js_name + ", ";

        js_text += "[";
        for (size_t i = 0; i < project.tags.size(); i++) {
            if (i != 0) js_text += ", ";
            js_text += js_string(project.tags[i]);
        }
        js_text += "], " + js_string(project.logo_ext) + ", " +
            js_string(project.release_date) + ", " +
            js_string(project.version) + ", " +
            js_string(project.updated_date) + ", " +
            to_string(project.lines) + ", ";

        js_text += "[";
        for (size_t i = 0; i < project.languages.size(); i++) {
            if (i != 0) js_text += ", ";
            js_text += project.languages[i].get().js_name;
        }
        js_text += "], ";

        js_text += "{";
        for (size_t i = 0; i < project.lines_list.size(); i++) {
            if (i != 0) js_text += ", ";
            js_text += js_string(project.lines_list[i].first.get().language.name) +
                ": " + to_string(project.lines_list[i].second);
        }
        js_text += "}, ";

        js_text += "[";
        for (size_t i = 0; i < project.all_languages.size(); i++) {
            if (i != 0) js_text += ", ";
            js_text += project.all_languages[i].get().js_name;
        }
        js_text += "], ";

        js_text += "[";
        for (size_t i = 0; i < project.history.size(); i++) {
            if (i != 0) js_text += ", ";
            js_text += "{ date: new Date(" +
                to_string(project.history[i].first) + " * 1000), data: [";
            const auto &language_pairs = project.history[i].second;
            for (size_t ii = 0; ii < language_pairs.size(); ii++) {
                if (ii != 0) js_text += ", ";
                js_text += "[" + language_pairs[ii].first.js_name + ", " +
                    to_string(language_pairs[ii].second) + "]";
            }
            js_text += "] }";
        }
        js_text += "]);\n";

    }

    // Write Lists

    js_text += "\nconst licenseTypes = [";
    bool first_license_type = true;
    for (size_t i = 0; i < license_types.size(); i++) {
        if (license_types[i].projects == 0)
            continue;
        if (!first_license_type) js_text += ", ";
        js_text += license_types[i].js_name;
        first_license_type = false;
    }
    js_text += "];\n";

    js_text += "const licenses = [";
    bool first_license = true;
    for (size_t i = 0; i < licenses.size(); i++) {
        if (licenses[i].projects == 0)
            continue;
        if (!first_license) js_text += ", ";
        js_text += licenses[i].js_name;
        first_license = false;
    }
    js_text += "];\n";

    js_text += "const languages = [";
    bool first_language = true;
    for (size_t i = 0; i < language_datas.size(); i++) {
        if (!language_datas[i].keep)
            continue;
        if (!first_language) js_text += ", ";
        js_text += language_datas[i].js_name;
        first_language = false;
    }
    js_text += "];\n";

    js_text += "const projects = [";
    for (size_t i = 0; i < projects.size(); i++) {
        if (i != 0) js_text += ", ";
        js_text += projects[i].js_name;
    }
    js_text += "];\n";

    // Export Data

    js_text += "\nexport { licenseTypes, licenses, languages, projects";
    for (const Project &project : projects)
        js_text += ", " + project.js_name;
    js_text += " };\n";

    // Write JavaScript File

    ofstream js_file("data/data.js");
    js_file << js_text;
    js_file.close();

    // Push Changes

    if (filesystem::exists("PUSH_CHANGES")) {
        char output_raw[10240];
        FILE *pipe = popen("git status", "r");
        fgets(output_raw, 10240, pipe);
        string output(output_raw);
        if (output.find("nothing to commit") == string::npos) {
            system("git add -A");
            system("git commit -m \"automated update\"");
            system("git push");
        }
    }

    return 1;

}
