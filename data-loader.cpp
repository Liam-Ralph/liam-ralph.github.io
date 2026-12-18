// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/value.h>
#include <json/json.h>

#include <fstream>
#include <unordered_map>
#include <string>
using namespace std;


// Classes

class LicenseType {

    public:

        // Variables

        string name;
        string color;

        // Constructor

};

class License {

    public:

        // Variables

        string name;
        string short_name;
        LicenseType type;
        string color;
        int projects;

        // Constructor

};

class Project {

    public:

        // Variables

        string name;
        string url_name;
        string tagline;
        License license;
        string release_date;
        string version;
        string updated_date;
        vector<Language> languages;
        unordered_map<Language, size_t> lines_map;
        size_t lines;
        vector<string> tags;
        string logo_ext;
        vector<string> excluded_paths;

        // Constructor

};


// Main Function

int main() {

    // Read JSON Data

    ifstream defs_file("data/definitions.json");
    Json::Value defs;
    defs_file >> defs;

    return 0;

}
