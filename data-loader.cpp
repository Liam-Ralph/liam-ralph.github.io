// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/json.h>
#include <json/value.h>

#include <ctime>
#include <filesystem>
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
        ) : name(name), tagline(tagline), license(license), tags(tags), logo_ext(logo_ext) {}

        // Variables

        string name;
        string tagline;
        License license;
        vector<string> tags;
        string logo_ext;

        string release_date;
        string version;
        string updated_date;
        vector<reference_wrapper<LanguageData>> languages;
        vector<reference_wrapper<LanguageData>> all_languages;
        vector<pair<time_t, vector<pair<reference_wrapper<LanguageData>, size_t>>>> history;

};
