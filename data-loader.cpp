// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/json.h>
#include <json/value.h>

#include <ctime>
#include <filesystem>
#include <fstream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;


// Classes

class License {

    public:

        // Constructor

        License(string name, string short_name, string type, string color) :
            name(name), short_name(short_name), type(type), color(color), projects(0) {}

        // Variables

        string name;
        string short_name; // LicenseType class isn't needed
        string type;
        string color;
        size_t projects;

};

class LanguageData {

    public:

        // Constructor

        LanguageData(const Language &language) : language(language), projects(0), lines(0) {}

        // Variables

        const Language &language;
        size_t projects;
        size_t lines;

};

class Project {

    public:

        // Constructor

        Project(
            string name, string url_name, string tagline, License license, vector<string> tags,
            string logo_ext, vector<filesystem::path> excluded_paths
        ) : name(name), url_name(url_name), tagline(tagline), license(license), tags(tags),
            logo_ext(logo_ext), excluded_paths(excluded_paths), lines(0) {}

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

        vector<reference_wrapper<LanguageData>> all_languages;
        vector<pair<time_t, vector<pair<reference_wrapper<LanguageData>, size_t>>>> history;

};


// Main Function

int main() {

    // Read JSON Data

    ifstream defs_file("data/definitions.json");
    Json::Value defs_json;
    defs_file >> defs_json;
    defs_file.close();

    // Create JavaScript Text

    string js_text =
        "import { LicenseType, License, Language, Project } from \"/data/classes.js\"\n"
        "const licenseTypes = [];\nconst licenses = [];\n"
        "const languages = [];\nconst projects = [];\n";

    // License Types

    for (const Json::Value &license_type_json : defs_json["license types"])
        js_text += "licenseTypes.push(new LicenseType(\"" +
            license_type_json["name"].asString() + "\", \"" +
            license_type_json["color"].asString() + "\"));\n";

    // Licenses

    vector<License> licenses;
    unordered_map<string, reference_wrapper<License>> license_map;

    for (const Json::Value &license_json : defs_json["licenses"]) {
        const string name = license_json["name"].asString();
        licenses.push_back(License(
            name, license_json["short name"].asString(),
            license_json["type"].asString(), license_json["color"].asString()
        ));
        license_map.emplace(name, licenses.back());
    }

    // Languages

    vector<LanguageData> languageDatas;
    languageDatas.reserve(languages.size());
    unordered_map<string, reference_wrapper<LanguageData>> language_name_map;
    language_name_map.reserve(languages.size());
    unordered_map<reference_wrapper<const Language>, reference_wrapper<LanguageData>> language_map;
    language_map.reserve(languages.size());

    for (const Language &language : languages) {
        languageDatas.push_back(LanguageData(language));
        language_name_map.emplace(language.name, languageDatas.back());
        language_map.emplace(language, languageDatas.back());
    }

    // Projects

    for (const Json::Value &project_json : defs_json["projects"]) {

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
        
        License &license = license_map.at(project_json["license"].asString());
        license.projects++;

        vector<string> tags;
        for (const Json::Value &tag_json : project_json["tags"])
            tags.push_back(tag_json.asString());

        vector<filesystem::path> excluded_paths;
        if (project_json.isMember("excluded paths"))
            for (const Json::Value &excluded_path_json : project_json["excluded paths"])
                excluded_paths.push_back(excluded_path_json.asString());

        LoCHistory loc_history = create_loc_history(
            "https://github.com/liam-ralph/" + url_name, excluded_paths, true, "main", "cache",
            true, true, nullptr, nullptr
        );

    }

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
