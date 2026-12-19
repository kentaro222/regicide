# REGICIDE ソロ

[ブラウザで遊ぶ](https://kentaro222.github.io/regicide/)

12人の王族に挑む1人用カードゲームです。画面の「遊び方」からルールを確認できます。進行と戦績はプレイしたブラウザに保存されます。

## 手元で起動する

リポジトリのルートで次のコマンドを実行し、ブラウザで [localhost:8000](http://localhost:8000/) を開きます。ビルドは不要です。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## ファイル構成

- `index.html` — 画面とスタイル
- `game.js` — 戦闘ルールと進行
- `ui.js` — カード操作、表示、保存
- `scene.js` — 戦闘背景
- `party.png` — 17コマのキャラクター画像
- `manifest.webmanifest` — 表示名、テーマカラー、アイコンの設定

GitHub Pages では main ブランチのルートを配信元に指定します。通常のブラウザ表示を使用し、サービスワーカーは登録しません。
