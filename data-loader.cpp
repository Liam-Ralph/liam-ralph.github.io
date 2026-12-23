// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/value.h>
#include <json/json.h>

#include <chrono>
#include <filesystem>
#include <fstream>
#include <functional>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;


// Classes

class LicenseType {

    public:

        // Variables

        string name;
        string color;

        // Constructor

        LicenseType(string name, string color) : name(name), color(color) {}

};

class License {

    public:

        // Variables

        string name;
        string short_name;
        LicenseType &type;
        string color;
        int projects;

        // Constructor

        License(string name, string short_name, LicenseType &type, string color) :
            name(name), short_name(short_name), type(type), color(color), projects(0) {}

};

class Project {

    public:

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

        vector<reference_wrapper<Language>> languages;
        unordered_map<Language, size_t> lines_map;
        size_t lines;

        // Constructor

        Project(
            string name, string url_name, string tagline, License license,
            vector<string> tags, string logo_ext, vector<filesystem::path> excluded_paths = {}
        ) :
            name(name), url_name(url_name), tagline(tagline), license(license),
            tags(tags), logo_ext(logo_ext), excluded_paths(excluded_paths),
            release_date(""), version(""), updated_date(""),
            languages(), lines_map(), lines(0) {}

};


// Main Function

int main() {

    // Read JSON Data

    ifstream defs_file("data/definitions.json");
    Json::Value json_value;
    defs_file >> json_value;

    // Create Objects

    // LicenseTypes

    Json::Value &license_types_json = json_value["license types"];
    vector<LicenseType> license_types;
    unordered_map<string, reference_wrapper<LicenseType>> license_type_map;
    license_types.reserve(license_types_json.size());
    for (const Json::Value &license_type_json : license_types_json) {
        string name = license_type_json["name"].asString();
        license_types.push_back(LicenseType(name, license_type_json["color"].asString()));
        license_type_map.emplace(name, license_types[license_types.size() - 1]);
    }

    // License

    Json::Value &licenses_json = json_value["licenses"];
    vector<License> licenses;
    unordered_map<string, reference_wrapper<License>> license_map;
    licenses.reserve(licenses_json.size());
    for (const Json::Value &license_json : licenses_json) {
        string name = license_json["name"].asString();
        licenses.push_back(License(
            name,
            license_json["short name"].asString(),
            license_type_map.at(license_json["type"].asString()),
            license_json["color"].asString()
        ));
        license_map.emplace(name, licenses[licenses.size() - 1]);
    }

    // Projects

    Json::Value &projects_json = json_value["projects"];
    vector<Project> projects;
    projects.reserve(projects_json.size());

    for (const Json::Value &project_json : projects_json) {

        string name = project_json["name"].asString();
        string url_name = project_json.isMember("url name") ?
            project_json["url name"].asString() : name;

        License &license = license_map.at(project_json["license"].asString());
        license.projects++;

        vector<string> tags;
        for (const Json::Value &tag_json : project_json["tags"])
            tags.push_back(tag_json.asString());

        vector<filesystem::path> excluded_paths;
        if (project_json.isMember("excluded paths"))
            for (const Json::Value &excluded_path_json : project_json["excluded paths"])
                excluded_paths.push_back(excluded_path_json.asString());

        projects.push_back(Project(
            name, url_name, project_json["tagline"].asString(), license,
            tags, project_json["logo extension"].asString(), excluded_paths
        ));

    }

    // Process Projects

    for (Project &project : projects) {

        vector<Commit> commits = create_loc_history(
            "https://github.com/liam-ralph/" + project.url_name, project.excluded_paths,
            false, "", "cache", true, true, nullptr, nullptr, chrono::duration_cast<chrono::milliseconds>(
                chrono::system_clock::now().time_since_epoch()
            ).count()
        );

    }

    return 0;

}
