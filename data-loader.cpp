// Includes

#include <lochistory.hpp>

#include <git2.h>
#include <json/writer.h>
#include <json/json.h>
#include <json/value.h>

#include <algorithm>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <functional>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;


// Definitions

#define PUSH_CHANGES false


// Classes

// LanguageData

class LanguageData {

    public:

        // Variables

        size_t projects = 0;
        size_t lines = 0;

};


// Main Function

int main() {

    // Create Language Data Map

    unordered_map<const Language *, LanguageData> language_data;
    for (const Language &language : languages)
        language_data.emplace(&language, LanguageData());

    // Create Language Map

    unordered_map<string, const Language *> language_map;
    for (const Language &language : languages)
        language_map.emplace(language.name, &language);

    // Read JSON Data

    ifstream defs_file("data/definitions.json");
    Json::Value defs_json;
    defs_file >> defs_json;

    // Projects

    bool updated_any = false;

    for (const Json::Value &project_json : defs_json["projects"]) {

        string name = project_json["name"].asString();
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

        vector<filesystem::path> excluded_paths;
        if (project_json.isMember("excluded paths"))
            for (const Json::Value &excluded_path_json : project_json["excluded paths"])
                excluded_paths.push_back(excluded_path_json.asString());

        filesystem::path clone_path =
            "cache/cloned-repositories/github.com_liam-ralph_" + url_name;

        // Check Files

        filesystem::path project_dir = "data/projects/" + name;

        bool needs_update =
            !filesystem::exists(project_dir / "data.json") ||
            !filesystem::exists(clone_path);

        // Check Repository

        if (!needs_update) {

            git_libgit2_init();
            git_repository *repo = nullptr;
            git_repository_open(&repo, clone_path.c_str()); // No error handling

            git_remote *remote = nullptr;
            git_remote_lookup(&remote, repo, "origin");
            git_remote_fetch(remote, nullptr, nullptr, nullptr);

            git_oid local_oid, remote_oid;
            git_reference_name_to_id(&local_oid, repo, "HEAD");
            git_reference_name_to_id(&remote_oid, repo, "refs/remotes/origin/main");

            size_t ahead = 0;
            size_t behind = 0;
            git_graph_ahead_behind(&ahead, &behind, repo, &local_oid, &remote_oid);

            if (behind > 0)
                needs_update = true;

            git_libgit2_shutdown();

        }

        // Update Project

        if (needs_update) {

            updated_any = true;

            // Get Commits

            LoCHistory result = create_loc_history(
                "https://github.com/liam-ralph/" + url_name, excluded_paths,
                true, "", "cache", true, true, nullptr, nullptr,
                chrono::duration_cast<chrono::milliseconds>(
                    chrono::system_clock::now().time_since_epoch()
                ).count()
            );
            vector<Commit> commits = result.commits;
            vector<reference_wrapper<const Language>> project_languages = result.project_languages;

            // Update Language Data

            Commit last_commit = commits.front();
            for (const pair<Language, size_t> &entry : last_commit.language_map) {
                const Language *language = language_map[entry.first.name];
                language_data[language].projects++;
                language_data[language].lines += entry.second;
            }

            // Get Project Info

            git_libgit2_init();
            git_repository *repo = nullptr;
            git_repository_open(&repo, clone_path.c_str());

            git_oid origin_main_oid;
            git_reference_name_to_id(&origin_main_oid, repo, "refs/remotes/origin/main");

            git_commit *origin_main_commit = nullptr;
            git_commit_lookup(&origin_main_commit, repo, &origin_main_oid);

            git_checkout_options checkout_options = GIT_CHECKOUT_OPTIONS_INIT;
            checkout_options.checkout_strategy = GIT_CHECKOUT_FORCE;
            git_checkout_tree(
                repo,
                reinterpret_cast<git_object *>(origin_main_commit),
                &checkout_options
            );
            git_repository_set_head_detached(repo, &origin_main_oid);

            git_commit_free(origin_main_commit);
            git_repository_free(repo);
            git_libgit2_shutdown();

            ifstream readme_file(clone_path / "README.md");
            string line, release_date, version, updated_date;
            getline(readme_file, line);
            getline(readme_file, line);
            release_date = line.substr(4);
            replace(release_date.begin(), release_date.end(), '\r', '\0');
            getline(readme_file, line);
            version = line.substr(12);
            replace(version.begin(), version.end(), '\r', '\0');
            getline(readme_file, line);
            updated_date = line.substr(4);
            replace(updated_date.begin(), updated_date.end(), '\r', '\0');
            readme_file.close();

            // Write Project Info

            // Check Directory
            if (!filesystem::exists(project_dir))
                filesystem::create_directories(project_dir);

            // Create JSON Object

            Json::Value project_json(Json::objectValue);

            // Project Info

            project_json["release date"] = release_date;
            project_json["version"] = version;
            project_json["updated date"] = updated_date;

            // Project Languages

            Json::Value all_languages_json(Json::arrayValue);
            for (const Language &language : project_languages)
                all_languages_json.append(language.name);
            project_json["all languages"] = all_languages_json;

            // Project LoC History

            Json::Value history_json(Json::arrayValue);
            for (const Commit &commit : commits) {
                Json::Value commit_json(Json::objectValue);
                commit_json["date"] = commit.date;
                Json::Value data_json(Json::arrayValue);
                for (const pair<Language, size_t> &entry : commit.language_map) {
                    Json::Value entry_json(Json::objectValue);
                    entry_json[entry.first.name] = entry.second;
                    data_json.append(entry_json);
                }
                commit_json["data"] = data_json;
                history_json.append(commit_json);
            }
            project_json["history"] = history_json;

            // Write to File

            Json::FastWriter writer;
            ofstream project_info_file(project_dir / "data.json");
            project_info_file << writer.write(project_json);
            project_info_file.close();

        } else {

            // Update Language Data

            ifstream project_info_file(project_dir / "data.json");
            Json::Value project_info_json;
            project_info_file >> project_info_json;
            project_info_file.close();

            Json::Value most_recent_history_json = project_info_json["history"][0]["data"];
            for (const Json::Value &entry_json : most_recent_history_json) {
                string name = entry_json.getMemberNames()[0];
                size_t lines = entry_json[name].asInt();
                language_data[language_map[name]].projects++;
                language_data[language_map[name]].lines += lines;
            }

        }

    }

    // Language Data

    Json::Value language_data_json(Json::arrayValue);
    for (const pair<const Language *, LanguageData> &entry : language_data) {
        if (entry.second.projects == 0)
            continue;
        Json::Value entry_json(Json::objectValue);
        entry_json["name"] = entry.first->name;
        entry_json["color"] = entry.first->color;
        entry_json["projects"] = entry.second.projects;
        entry_json["lines"] = entry.second.lines;
        language_data_json.append(entry_json);
    }
    ofstream language_data_file("data/languages.json");
    language_data_file << language_data_json;
    language_data_file.close();

    // Push Changes

    if (PUSH_CHANGES && updated_any) {
        char output_raw[10240];
        FILE *pipe = popen("git status", "r");
        fgets(output_raw, 10240, pipe);
        string output(output_raw);
        if (output.find("nothing to commit") != string::npos) {
            system("git add -A");
            system("git commit -m \"automated update\"");
            system("git push");
        }
    }

    return 0;

}
