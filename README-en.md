# Dictamond

[![Release](https://img.shields.io/github/v/release/tatukin1192/dictamond?logo=github&logoColor=white)](../../releases/latest)
[![Windows](https://img.shields.io/badge/Windows-0078D6?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik0zIDUuNSAxMC41IDQuNHY3LjFIM3pNMTIgNC4yIDIxIDN2OC41aC05ek0zIDEzaDcuNXY3LjFMMyAxOXpNMTIgMTNoOXY4LjVsLTktMS4yeiIvPjwvc3ZnPg==)](https://www.microsoft.com/windows)
[![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License](https://img.shields.io/badge/license-MIT--0-green?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxLjgiPjxwYXRoIGQ9Ik0xMiAzdjE4TTggMjFoOE0xMiA2SDVtNyAwaDdNNSA2bC0yLjUgNmEzLjUgMy41IDAgMCAwIDUgMEw1IDZ6bTE0IDBsLTIuNSA2YTMuNSAzLjUgMCAwIDAgNSAwTDE5IDZ6Ii8+PC9zdmc+)](https://opensource.org/license/mit-0)

[日本語](./README.md) | English

![AppIcon](./build/icon.png)

Dictamond is a standalone dictionary viewer/editor.<br>
You can create and edit dictionaries and export them in OTM-JSON and other formats.<br>
You can also import existing dictionaries.

## Download

<a href="../../releases/latest"><img src="https://img.shields.io/badge/%F0%9F%93%A5Download-green?style=for-the-badge" alt="Download" width="400"></a><br>
The exe is the installer, and the zip is the portable version.

## Installation

1. Download the exe or zip from the download link above.
1. For the installer, double-click the exe and follow the steps to install.
1. For the portable version, unzip the zip and launch Dictamond.exe to start using it right away.

If "Windows protected your PC" appears when launching or installing, [see this page.](https://tatukin1192.github.io/notice_smartscreen/notice_en.html)

## Carrying over data

- With the installed version, your dictionary data is carried over automatically.
- With the portable version, dictionary data is not carried over, so export a backup from the old version with "Export backup" and restore it in the new version with "Restore backup".

## Supported formats

| Format | Extension | Import | Export |
|---|---|:-:|:-:|
| OTM-JSON | .json | ✓ | ✓ |
| dmdic format | .dmdic | ✓ | ✓ |
| exdc format | .exdc | ✓ | ✓ |
| PDIC binary | .dic | ✓ | ✓ |
| PDIC text (CSV) | .csv | ✓ | ✓ |
| PDIC text (single line) | .txt | ✓ | ✓ |
| PDIC text (alternating lines) | .txt | ✓ | ✓ |
| ZpDIC API format | .zpdc | ✓ | ✓ |
| WordTheme | .wt | ✓ | ✓ |
| WordTheme Excel format | .xlsx | ✓ | ✓ |
| EPWING | CATALOGS + HONMON (.zip) / HONMON | ✓ | ✓ |
| StarDict | .ifo / .idx / .dict, .dict.dz / .syn (.zip) | ✓ | ✓ |
| Sdictionary | .dct | ✓ | ✓ |
| XDXF | .xdxf / .xdxf.dz | ✓ | ✓ |
| Lingvo DSL | .dsl / .dsl.dz | ✓ | ✓ |
| GLS (Babylon glossary) | .gls / .gls.dz | ✓ | ✓ |
| Dictd | .index + .dict / .dict.dz (.zip) | ✓ | ✓ |
| LIFT | .lift | ✓ | ✓ |
| SFM (Toolbox format) | .db / .sfm / .txt | ✓ | ✓ |
| Conlexicon JSON | .json | ✓ | ✓ |
| Slowo | .dwa | ✓ | ✓ |
| Mova | .mova | ✓ | ✓ |
| Glosbe (multiple add text) | .txt | ✓ | ✓ |
| Tab-separated text | .txt | ✓ | ✓ |
| Plain text dictionary (headword:body) | .txt | ✓ | ✓ |
| Dictionary in zip/LHA | .zip / .lzh / self-extracting .exe | ✓ | － |
| HTTP dictionary | URL template | ✓ | － |
