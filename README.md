# Dictamond

[![Release](https://img.shields.io/github/v/release/tatukin1192/dictamond?logo=github&logoColor=white)](../../releases/latest)
[![Windows](https://img.shields.io/badge/Windows-0078D6?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik0zIDUuNSAxMC41IDQuNHY3LjFIM3pNMTIgNC4yIDIxIDN2OC41aC05ek0zIDEzaDcuNXY3LjFMMyAxOXpNMTIgMTNoOXY4LjVsLTktMS4yeiIvPjwvc3ZnPg==)](https://www.microsoft.com/windows)
[![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License](https://img.shields.io/badge/license-MIT--0-green?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxLjgiPjxwYXRoIGQ9Ik0xMiAzdjE4TTggMjFoOE0xMiA2SDVtNyAwaDdNNSA2bC0yLjUgNmEzLjUgMy41IDAgMCAwIDUgMEw1IDZ6bTE0IDBsLTIuNSA2YTMuNSAzLjUgMCAwIDAgNSAwTDE5IDZ6Ii8+PC9zdmc+)](https://opensource.org/license/mit-0)

日本語 | [English](./README-en.md)

![AppIcon](./build/icon.png)

Dictamondは、スタンドアローンの辞書ビューア/エディタです。<br>
辞書を作成、編集し、OTM-JSON形式などで書き出すことができます。<br>
既存辞書を読み込むこともできます。

## ダウンロード

<a href="../../releases/latest"><img src="https://img.shields.io/badge/%F0%9F%93%A5Download-green?style=for-the-badge" alt="Download" width="400"></a><br>
exeがインストーラー、zipがポータブル版です。

## 導入手順

1. 上のダウンロードリンクからexeまたはzipをダウンロードします。
1. インストーラーの場合、exeをダブルクリックし、手順に沿ってインストールを進めてください。
1. ポータブル版の場合、zipを解凍し、Dictamond.exeを起動すればすぐに使い始められます。

※起動時、インストール時に「WindowsによってPCが保護されました」と表示された場合、[こちらを参考にしてください。](https://tatukin1192.github.io/notice_smartscreen/notice_ja.html)

## データ引継ぎについて

- インストール版の場合、辞書データは自動的に引き継がれます。
- ポータブル版の場合、辞書データは引き継がれませんので、旧版の「バックアップ書き出し」から書き出し、新版の「バックアップ復元」から復元してください。

## 対応形式

| 形式名 | 拡張子 | 読み込み | 書き出し |
|---|---|:-:|:-:|
| OTM-JSON | .json | ○ | ○ |
| dmdic形式 | .dmdic | ○ | ○ |
| exdc形式 | .exdc | ○ | ○ |
| PDICバイナリ | .dic | ○ | ○ |
| PDICテキスト（CSV） | .csv | ○ | ○ |
| PDICテキスト（1行） | .txt | ○ | ○ |
| PDICテキスト（交互行） | .txt | ○ | ○ |
| ZpDIC API形式 | .zpdc | ○ | ○ |
| WordTheme | .wt | ○ | ○ |
| WordTheme Excel形式 | .xlsx | ○ | ○ |
| EPWING | CATALOGS＋HONMON（.zip）／HONMON | ○ | ○ |
| StarDict | .ifo／.idx／.dict・.dict.dz／.syn（.zip） | ○ | ○ |
| Sdictionary | .dct | ○ | ○ |
| XDXF | .xdxf／.xdxf.dz | ○ | ○ |
| Lingvo DSL | .dsl／.dsl.dz | ○ | ○ |
| GLS（Babylon用語集） | .gls／.gls.dz | ○ | ○ |
| Dictd | .index＋.dict／.dict.dz（.zip） | ○ | ○ |
| LIFT | .lift | ○ | ○ |
| SFM（Toolbox形式） | .db／.sfm／.txt | ○ | ○ |
| Conlexicon JSON | .json | ○ | ○ |
| Slowo | .dwa | ○ | ○ |
| Mova | .mova | ○ | ○ |
| Glosbe（複数追加テキスト） | .txt | ○ | ○ |
| タブ区切りテキスト | .txt | ○ | ○ |
| プレーンテキスト辞書（見出し:本文） | .txt | ○ | ○ |
| zip／LHA入り辞書 | .zip／.lzh／自己解凍 .exe | ○ | － |
| HTTP辞書 | URLテンプレート | ○ | － |