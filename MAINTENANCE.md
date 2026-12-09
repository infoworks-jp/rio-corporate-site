# 更新ガイド

## 正本と公開先

- 正本: `main`
- 公開: https://rio-works.com/
- 公開処理: `.github/workflows/pages.yml`

## 変更したい内容とファイル

| 内容 | 検索語 | ファイル |
|---|---|---|
| 会社概要、住所、電話、従業員数、売上 | `会社名` または現在の値 | `index.html` |
| 札幌・横浜の施工実績 | 工事名 | `index.html` |
| 採用文面 | `現場スタッフ募集` | `index.html` |
| 求人リンク、応募フォーム画面 | `SAPPORO`、`YOKOHAMA`、`ENDPOINT` | `recruit-contact.js` |
| 応募フォーム受付処理 | `rio-contact` | `supabase/functions/rio-contact/index.ts` |
| 応募フォーム自動稼働確認 | `Keep contact form available` | `.github/workflows/contact-form-health.yml` |
| ロゴ・本社・支店・つばさ写真 | ファイル名 | `assets/site/` |
| 流体背景の基本動作 | `CFG` | `site-core.js` |
| 資格・表彰の表示 | `records` | `site.js` |
| 色、余白、レスポンシブ | CSSクラス名 | `styles.css`、`site.js` |

## 外部サービス

- Indeed: 求人詳細へ移動するために使用。
- `rio-works.com`: お問い合わせページ。
- Supabase project `xxhgerxugsjoxkbuuqhb`: 応募フォームの保存・メール送信先。
- 味一番つばさ公式サイト: 相互リンク。

これらはChatGPT Proとは無関係です。表示用の画像・JavaScriptはすべてこのリポジトリ内にあります。

Supabase無料プランは低利用状態が続くと停止するため、GitHub Actionsから毎日、DBを変更しない健康確認を実行します。受付処理のソースは `supabase/functions/rio-contact/index.ts` を正本とし、Supabase側だけで直接編集しません。

## 公開確認

変更後はGitHub ActionsのPages公開が成功したことを確認し、公開URLをPCとスマートフォンで開いて確認します。「ファイルを変更した」だけでは完了扱いにしません。

## トップページの案内チャット（2026年9月29日試験導入）

- `rio-guide.js` と `rio-guide.css` を `index.html` から読み込む。右下の起動ボタンと「よくあるご質問」内のボタンは同じ案内を開く。
- 回答元はトップページのFAQ・拠点案内・採用・連絡先に掲載済みの情報だけ。料金、工期、対応可否は自動で断定しない。個別相談は既存のお問い合わせ窓口へ送る。
- 求人・有料広告の回答元は `recruit/jobs.json`。`python scripts/generate-recruit.py` がトップページの求人リンク、求人一覧、各募集要項、`ai/rio-jobs.generated.js` を同時生成するため、生成箇所を手編集しない。Airワーク同期後は全ページと案内チャットを必ず同じコミットで公開する。
- 現段階は端末内で動くFAQ検索の試験版であり、生成AI・外部送信・質問保存・見込み客管理はない。これらを接続する際は、誤回答の扱い、利用量上限、個人情報、運営費を確認してから公開する。
- 拠点・電話・採用の内容を変更したら `rio-guide.js` の回答も同時に確認する。

## ドメイン移行後の更新先

`rio-works.com` の正本はこのGitHubリポジトリです。旧ChatGPT Sites版を更新しても、このドメインには反映されません。

- 住所・地図・つばさリンク・検索用説明・構造化データ: `index.html`
- アイコン: `favicon.ico`、`assets/site/favicon.png`、`apple-touch-icon.png`。変更時はHTMLのバージョンも更新。
- 拠点の住所を変更したら、表示・Google Maps検索URL・JSON-LDを同時に確認。
- 札幌土場の所在地は東雁来町302番78・302番79。地図はユーザー確認済みの座標 `43.109500, 141.440722` に固定し、住所検索に戻さない。
- ページ追加時は `sitemap.xml` を更新。`lastmod` は実際の内容更新日を使用。
- Search Consoleの登録・サイトマップ送信と検索順位の確認は、公開HTMLの検証とは別に行う。

## 流動に連動する音

- `site-core.js` の `rio:ink` イベントでタップ・ドラッグ・自然な墨の動きに連動。
- 初期状態はOFF。クリックで音声を初期化し、非表示・ページ離脱時はOFFに戻して停止する。
- 変更時はHTMLの音関連ファイルのバージョンを更新し、無音開始・ON/OFF・再ON・スマホ操作を確認する。

## 建設業許可通知書（全3枚・2026年9月24日更新）

- 会社概要・信用情報のボタン周辺に全11業種を掲載。いずれの「建設業許可通知書 3枚を見る」からも、共通モーダル内の `certificates/construction-permit.html` に3枚まとめて表示。
- 許可通知書は2025年7月15日（水道施設・解体）、2024年2月5日（土木・しゅんせつ・舗装）、2023年11月8日（大工・石・鋼構造物・とび土工・タイルれんがブロック・鉄筋）。許可番号・有効期間は各書面に従って表示。
- 原本写真は `assets/certificates/original/construction-permit-YYYYMMDD.jpeg`。文字・日付・印影は書き換えず、CSSの射影変換で紙面をA4比率に揃え、背景と傾きを表示時に調整。
- PCは3枚横並びと拡大表示の切替、スマートフォンは3枚を縦に表示。旧単票PDFは建設業許可ボタンの表示先に使わない。

## 拠点案内と地域名での検索

- 札幌本社: `sapporo/index.html`。横浜支店: `yokohama/index.html`。共通の見た目: `office.css`。
- 住所・電話・工事内容・施工実績を変更する際は、トップページと該当する拠点ページの表示・JSON-LDを揃える。
- 吏央の読み方は「りお／リオ」、英字表記は「RIO」。地域ページは実在する二拠点の案内とし、表記違いごとの同内容ページやキーワードの羅列を作らない。
- 各拠点の正規URLを `sitemap.xml` に掲載。順位は検索エンジンの評価によるため、公開確認と順位の確認は別に扱う。

## 求人詳細とGoogleしごと検索（2026年9月20日）

- `/recruit/` は一覧、2件の詳細ページにそれぞれ1件だけ `JobPosting` を掲載。トップページ・一覧には求人構造化データを付けない。
- 原稿の正本は `recruit/jobs.json`。変更後は `python scripts/generate-recruit.py` で静的HTMLを再生成し、表示と構造化データを一致させる。求人データで確認済みの応募先・電話応募を使用。
- `datePosted` は元求人の初掲載日。札幌2件はタウンワークの同一原稿IDで2026-06-26、横浜はAirワーク求人6037094の原稿名に記録された2026-08-20。更新のたびに今日の日付へ書き換えない。
- 横浜の募集状態はAirワークの有料広告を正本とする。2026年10月7日時点は広告番号2776304・求人番号6037094（配信期間2026年9月12日〜10月11日）が配信中。`recruit/jobs.json` の `airworkAdId`、`airworkJobId`、`validThrough` を同時に更新し、`python scripts/generate-recruit.py` で再生成する。広告終了時は横浜求人を終了表示へ切り替え、別の横浜有料広告が見つかった場合はその求人番号・配信期間へ差し替える。
- 札幌経験者の元求人は試用条件が「同じ」「異なる」と併記されているため、詳細ページで一方に決めない。札幌未経験者は本採用の固定残業代ありだが金額・対象時間等が不明。元求人を確定・修正後にこちらも更新する。
- 横浜の土木作業員（求人番号6037094）は、2026年12月9日にAirワークの給与欄と給与例で基本給が日給12,000～17,000円と確認し、公開応募先を同じAirワーク求人にそろえた。仕事内容の冒頭に残る13,000円は給与欄と異なるため、同期では給与欄を使用する。
- 内容確認日は生成スクリプトの REVIEWED を確認日に更新。サイトマップのlastmodも内容を更新した日とする。
- Google Search Consoleの既存送信先は https://rio-works.com/sitemap.xml 。公開・構造化データの検証と、Googleの収集・検索表示は別に確認する。
- Yahoo求人枠はスタンバイ連携。サイトを変更しただけでスタンバイ掲載済みとは扱わない。新規クローリング申込みは現時点で受付停止中。

## トップのロゴと協力会社募集

- `hero-logo.js` が元の `rio-hero-logo.png` を点へサンプリング。完成時は元画像を表示し、触れた範囲だけをばらして復元。入口の粒子はヒーロー全体から弧を描いて約4.8秒で集まり、コピーが現れる。描画領域はロゴ枠ではなく `.hero-logo-field`（ヒーロー全体）。静止時・画面外・非表示では描画を停止する。
- 動きを減らす設定では初めから静止画像。旧 `#rebirth` は `#top` へ案内する。独立した道庁・点描セクションはホームから削除済み。
- `partners.css` はヒーローと `#partners` の表示を担当。
- 募集文と拠点別ボタンは `index.html`。`recruit-contact.js` で希望拠点を事前選択。会社名・得意な工事を必須とし、拠点と工種を既存の問い合わせ本文へ含めて送信する。
- フォーム試験はローカルの仮受付を使用し、公開窓口へ試験メールを送らない。

## スマートフォン起動の高速化（2026年9月25日）

- ホームはロゴの可視画素・透明度を保った `assets/site/rio-hero-logo.webp`（約273KB）を使用。元PNG（約2.17MB）は原本・構造化データ用に残す。
- `styles.css`、`partners.css` を `index.html` に埋め込み、外部CSSの通信待ちによる初回の白画面を防ぐ。これらのCSSを編集したら、公開前に必ず `python scripts/embed-home-styles.py` を実行する。
- 表示用スクリプトはhead内のdeferで並列取得し、ロゴを先に初期化。WebGL背景の準備は最初の描画後に行う。粒子の開始時にあった空白の待ち時間も短縮。
- マニフェストの起動背景はサイトと同じ `#eee8dc`。iPhone 15 Pro Maxのホーム画面起動用に同色の縦・横起動画像を指定。OSに保存済みの起動画面はサイトの通常キャッシュとは別に保持される場合がある。

## 問い合わせスパム対策（2026年9月29日）

- `supabase/functions/rio-contact/handler.ts` が受付、`security.ts` が入力検証・迷惑判定・Turnstile検証。`index.ts` は起動処理。
- 1時間に送信元IPで10件、メールアドレスで5件まで。DBの原子的な更新で同時送信も制限。ブラウザー情報の変更では制限をリセットしない。IPはハッシュのみ保存。
- 同じ連絡先・種別・本文は24時間以内の重複通知を抑止。受信済み／メール失敗中の再送では「保存済み」を返す。
- 迷惑スコア6以上は `rio_contact_submissions.status = 'quarantined'` として保存し、通知メールを送らない。`spam_score` と `spam_reasons` に理由を保存。単に英語・URL付きという理由では拒否しない。
- 管理者は [Supabase Table Editor](https://supabase.com/dashboard/project/xxhgerxugsjoxkbuuqhb/editor) で `rio_contact_submissions` を開き、`status = quarantined` を定期確認する。誤判定なら本文の連絡先へ通常の方法で対応し、対応後 `status = reviewed` に変更できる。メール失敗は `mail_failed`、処理途中は `received`。受付内容を自動削除しない。
- 保存テーブルと回数制限テーブルは公開クライアントからの権限を除き、RLS有効。サーバーのDB接続のみ使用。
- 2026-09-29: Cloudflare Managedウィジェット「RIO contact form」の本番キー2件をSupabaseへ登録済み。本番画面の認証成功、GETでサイトキー配信、認証なし・不正トークンのPOSTが403になることを確認（通知メールは送信していない）。
- Cloudflare Turnstileの有効化: Managedウィジェットに `rio-works.com`、`www.rio-works.com`、`infoworks-jp.github.io` を登録し、Supabase Edge Function Secretsへ `TURNSTILE_SITE_KEY` と `TURNSTILE_SECRET_KEY` を**同時に**設定する。秘密鍵をGit・HTML・チャットへ貼り付けない。
- 両キーが未設定の間は、回数制限・重複抑止・迷惑判定のみ稼働する。片方だけ設定された状態では受付を停止する。GETの `turnstileSiteKey` は公開サイトキーのみ返し、画面が認証を読み込む。サーバーはhostnameとaction=`rio_contact`も検証する。テストキーを本番へ入れない。
- 有効化は新しいフロントの公開後に行う。認証失敗・期限切れ時は入力を保持して再確認できる。
- DB追加定義は `supabase/sql/contact-spam-protection.sql`。適用済みmigration名は `rio_contact_spam_protection`。既存データを残す追加変更。
- 検証: `node --test tests/contact.test.mjs`、`npx deno check supabase/functions/rio-contact/index.ts`。UI試験は仮受付を使い、実メールは送らない。
- 既存のFormSubmit通知先への直接投稿や、メールアドレス宛の直接迷惑メールは、このフォーム用フィルターの対象外。必要に応じてメールサービス側で別途対処する。

## イラストでわかる仕事紹介（2026年10月28日）

- `/work-guide/index.html` は内装解体・土工・とび・仮設・最初の仕事を各3場面で紹介。説明文はHTML、画像は `assets/work-guide/*.webp`。各場面は共通画像の表示位置をCSSで切り替え、スマートフォンでは縦に並ぶ。
- 共通の追加スタイルは `work-guide/work-guide.css`。トップの事業リンク・求人の案内にも使用。既存のロゴや背景演出には触れない。
- 求人一覧の「はじめての方へ」と仕事内容直後のリンクは `scripts/generate-recruit.py` が生成。求人ページのHTMLを手編集しない。
- 画像制作は内蔵imagegenを使用。制作プロンプト・出力元は `assets/work-guide/README.md`。文字は画像に入れず、安全装備や地上での作業を描く。求人の条件は各募集要項を正本とする。

## 募集一覧の動画導入（2026年10月28日）

- `/recruit/` 冒頭のみ。生成元は `scripts/generate-recruit.py`、見た目は `recruit/sakura.css`、動画の停止操作は `recruit/sakura.js`。
- 動画はユーザー指定の映像を超解像処理した `assets/recruit/glass-hand-hd.mp4`（1920×1120）。ポスターは同じ動画から取り出した `glass-hand-hd-poster.jpg`。768×448の初版 `glass-hand.mp4` も原本比較用に残す。見出し・説明・募集リンクはHTMLで動画の上に表示する。以前の桜背景とCSS花びらは使用しない。制作記録は同フォルダーのREADME。
- 動画は無音・ループ再生。停止・再生可能。動きを減らす設定では動画を読み込まずポスターを表示し、画面外・非表示でも停止する。再生を拒否するブラウザーでは再生ボタンを表示する。JavaScriptなし・動画読込失敗時もポスター・文章・募集リンクを表示する。
- スマートフォンでは手のひらを中心に動画をトリミングし、上部の暗いグラデーションで文字を読みやすくする。背景動画を差し替える場合はこの配置とポスターも確認する。CSS・JS変更時は生成元のクエリ版数を更新して再生成する。
- 給与・求人期限などは引き続き `recruit/jobs.json` を正本とし、演出変更時に書き換えない。

## トップ採用セクションの腕の映像（2026年10月29日）

- `index.html` の `#recruit` に既存の高解像度動画を配置。PCは文字・求人案内を重ね、768px以下は400pxの映像の下へ求人一覧を分離。
- 表示・再生制御は `assets/recruit/arm-section.css` と `arm-section.js`。画面外・非表示・動きを減らす設定では動画を停止。
- モバイル用の日給は `recruit/jobs.json` から `scripts/generate-recruit.py` が生成する。生成マーカー内のリンクや給与を手編集しない。
- 既存の応募・お問い合わせ処理、求人条件、掲載日・終了日は変更していない。

## スマホ用サイトメニュー（2026年10月29日）

`assets/site/mobile-menu.css` と `mobile-menu.js`、トップページ末尾の `#rio-menu` を使用。768px以下で右上にボタンを表示し、7項目のページ内リンクと各拠点の電話を案内する。閉じる・Esc・リンク選択で閉じ、ボタンへフォーカスを戻す。PCでは既存の縦型ナビゲーションを使用。比較用の自動オープンや注記は本番に含めない。


## Indeed原稿への同期と札幌の統合（2026年11月9日）

- 正本 `recruit/jobs.json` は札幌の解体工と横浜の土木作業員の2件。経験者・未経験者で札幌を分けない。札幌の正規URLは `/recruit/sapporo/`。旧 `sapporo-entry` と `sapporo-experienced` は `legacySlugs` から転送ページを生成し、旧求人構造化データを残さない。
- 2026年11月9日にIndeedの公開原稿と照合。札幌は `jk=186fc84748c75fce`（日給11,000～15,000円）、横浜は `jk=781dac6412229d3f`（日給13,000～17,000円）。求人内容を変更した場合はトップ・一覧・詳細・構造化データ・案内チャットも再生成し、サイトマップを更新する。
- 札幌の原稿には試用条件の相反する記載と基本給上限を超える給与例がある。サイトでは試用中の給与を断定せず面接時確認とし、矛盾する給与例を転載しない。元原稿を修正する場合は別途確認する。
- 横浜の試用日給は11,000円。旧ページの年齢制限・年間休日105日・食事付き寮など、現行原稿にない条件を再導入しない。
- 検証は `node --test tests/recruit.test.mjs` と `node tests/ai-chat-qa.mjs`。生成を2回実行して差分が出ないこと、旧2URLの転送先とJSON-LD除去、両拠点の応募先を確認する。


## SEO・検索向け構造化データ（2026年12月7日）

- トップページのWebPageは会社、札幌・横浜の拠点ページのServiceはページ内「主な工事」の見出し・本文と関連付けています。事業内容を変更したら該当ページのJSON-LDも同時に更新してください。価格・対応地域・実績を推測して追加しないでください。
- 一軒家解体の施工例2ページにWebPage・BreadcrumbListと共有用メタデータを追加。新しい施工例は公開・内部リンクだけでなく、正規URLをsitemap.xmlへ追加してください。lastmodは内容または構造化データを実際に更新した日を使用します。
- 構造化データは本文の理解を補助するもので、AIによる概要への掲載や検索順位を保証しません。FAQのリッチリザルト用マークアップや、検索対策だけを目的にしたllms.txtは追加していません。
