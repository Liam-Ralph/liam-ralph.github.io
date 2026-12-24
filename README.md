# My Website
### Released August 2025
### Version 2.0.0
### Updated December 2026

<br>

## Description

This is my personal website to showcase my projects. It includes three main
pages: "About Me", "Projects", and "Statistics".

## Notes

You may notice earlier commits have references to various downloads related to
PwrStat GUI and the now defunct PwrStat GUI Developer Packages (now just part of
PwrStat GUI), which have been removed from this project's history due to their
large size, but can be found under PwrStat GUI's
[Releases](https://github.com/Liam-Ralph/pwrstat-gui/releases) page.

g++ command to compile data-loader.cpp:
`g++ -Iliblochistory/src -Iliblochistory/libgit2/build/include data-loader.cpp -Lliblochistory/build -llochistory -Lliblochistory/libgit2/build -lgit2 -lz -lssl -lcrypto -ljsoncpp -o data-loader`
To clear old data: `rm -rf cache data/{projects,languages.json}`
