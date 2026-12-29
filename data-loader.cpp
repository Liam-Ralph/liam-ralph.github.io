// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/json.h>
#include <json/value.h>

#include <ctime>
#include <filesystem>
#include <fstream>
#include <string>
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
        string short_name;
        string type;
        string color;
        size_t projects;

};

class LanguageData {

    public:

        // Constructor

        LanguageData(Language &language) : language(language), projects(0), lines(0) {}

        // Variables

        Language &language;
        size_t projects;
        size_t lines;

};

class Project {

    public:

        // Constructor

        Project(
            string name, string tagline, License license, vector<string> tags, string logo_ext
        ) : name(name), tagline(tagline), license(license), tags(tags), logo_ext(logo_ext),
            lines(0) {}

        // Variables

        string name;
        string tagline;
        License license;
        vector<string> tags;
        string logo_ext;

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
        "import { LicenseType, License, Language, Project } from \"/data/classes.js\"\n";

    // 

    // Write JavaScript File

    ofstream js_file("data/data.json");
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
