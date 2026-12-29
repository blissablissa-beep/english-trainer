# English Trainer

英単語を中心に、語源・類義語・発音・他言語の相当語を確認できる個人用PWAです。

## 機能

- 日本語 / 英語の解説表示切替
- US / UK IPA表示
- Web Speech APIによる発音再生
- 日本語訳
- 英語による定義
- 語感・ニュアンス
- 語源
- 類義語と使い分け
- コロケーション
- 例文
- ドイツ語相当語
- イタリア語相当語
- フランス語相当語
- スペイン語相当語
- 検索
- ブックマーク
- Today表示
- Review表示
- localStorageを利用した簡易SRS
- GitHub Pages対応

## ファイル構成

```text
index.html
cards.json
manifest.webmanifest
sw.js
README.md
```

## GitHub Pagesの設定

1. GitHubでリポジトリを開く
2. `Settings` を開く
3. `Pages` を開く
4. `Build and deployment` のSourceを `Deploy from a branch` にする
5. Branchを `main`
6. Folderを `/ (root)`
7. `Save` を押す

数分後、次の形式のURLで公開されます。

```text
https://ユーザー名.github.io/english-trainer/
```

## カードの追加

`cards.json` の配列内にカードを追加します。

```json
{
  "id": "thrive",
  "sid": "2026-00001",
  "word": "thrive",
  "level": "B2",
  "freq": "often",
  "tags": [
    "core"
  ],
  "grammar": {
    "pos": "verb",
    "forms": "thrive – thrived – thrived",
    "transitivity": "intransitive"
  },
  "pronunciation": {
    "ipa": {
      "us": "/θraɪv/",
      "uk": "/θraɪv/"
    }
  },
  "meaning": {
    "ja": "繁栄する",
    "en": "to grow or develop successfully"
  },
  "etymology": {
    "ja": "古ノルド語に由来する。",
    "en": "From Old Norse."
  },
  "synonyms": [
    {
      "word": "prosper",
      "note": {
        "ja": "経済的成功を強調する。",
        "en": "Often emphasizes financial success."
      }
    }
  ],
  "equivalents": {
    "de": "gedeihen",
    "it": "prosperare",
    "fr": "prospérer",
    "es": "prosperar"
  }
}
```

## sid

`sid` は次の形式にします。

```text
YYYY-00000
```

例：

```text
2026-00001
2026-00002
2026-00003
```

重複はできません。

## 更新時の注意

`cards.json`を更新しても古い内容が表示される場合は、`index.html`内の次の値を変更します。

```javascript
const CARDS_VERSION = "2026-08-06-1";
```

例えば：

```javascript
const CARDS_VERSION = "2026-08-07-1";
```

また、PWAのキャッシュを完全に更新する場合は、`sw.js`の次の値も変更します。

```javascript
const CACHE_NAME = "english-trainer-v1";
```

例えば：

```javascript
const CACHE_NAME = "english-trainer-v2";
```

## id と重複チェック

新規カードの `id` は、見出し語 `word` と同じ綴りにします。複数語はアンダースコアやハイフンで繋がず、空白のままにします（例: `"id": "bring up"`, `"word": "bring up"`）。同じ見出し語を品詞で分ける場合だけ、`close (verb)` のように品詞を添えます。既存カードの id はブックマークと理解度の保存キーのため、原則として変更しません。

重複チェックでは、アンダースコア・ハイフン・空白・大文字小文字の違いを無視します。全カードを目視やLLMで読み直す必要はありません。候補語を渡すと既存カードと照合するスクリプトがあります。

```bash
python3 tools/check_duplicates.py "climate change" algorithm
python3 tools/check_duplicates.py   # 既存カード同士の重複だけを確認
```

アプリ起動時にも同じ正規化で重複を検出し、品詞で分かれた同綴異義語（close など）以外は画面上部に警告を表示します。

## 語源ツリー（Phase 1）

語源ツリーはカードJSONとは独立しています。従来の語彙追加は
`cards.json`、`data/cards56.json`、以降の `data/cards57.json` などを継続使用します。
既存カードの `id`、`sid`、語源文章は変更しません。

- `data/etymology/trees.json`：語源ツリー専用データ（schemaVersion 1）。
- `app.js` の `ETYMOLOGY_FILES`：今後 `data/etymology/trees2.json` などへ分割する場合に追加登録。
- 各ツリーは一意の `id` と `root` を持ちます。各ノードは `word`、`language`（la/en/fr/gr/de/oe/other）、`gloss.ja`、`gloss.en`、任意の `children` を持ちます。
- 英語ノードの `cardId` は既存のカードIDをそのまま指定。参照されたカードの語源欄に共有ツリーが表示されます。
- 子ノードの `relation` は `historical`（歴史的な語源、借用経路を簡略化した関係）または `derivation`（現代英語における直接の派生）。
- `note.ja/en` と `sources`（label/url）は任意。語源は調査・確認のうえ記録し、単なる綴りや意味の類似を語源関係として扱わないこと。
- ツリーデータが取得不能または不正な場合でも通常のカード表示は継続します。
- Phase 1 は candēre 系8語の表示・現在語の強調・折りたたみ・日英切替のみ。カード間の移動機能は次フェーズ。
