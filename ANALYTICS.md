# アクセス解析

Google Analytics 4 / 測定ID `G-M9QWNNZ4NS`。対象ホスト: `rio-works.com,www.rio-works.com`。

初回は閲覧者の許可前にGoogleへ解析リクエストを送信しません。許可後にページビューを送信します。許可しない選択は保存されます。ページ末尾の「アクセス解析の設定」で選び直せます。許可撤回時はGA送信を無効にし、このドメインのGA Cookieを削除します。広告関連の保存・パーソナライズ・Google signalsは無効です。フォーム入力は収集せず、送信する閲覧URL・参照元URLからクエリとフラグメントを除外します。埋め込みフレームと対象外ホストでは起動しません。

集計対象は許可した閲覧者です。数値を全訪問者の完全な実数として扱わないでください。未計測の過去アクセスはこのタグから復元できません。

公開後はGoogle Analyticsの該当プロパティでリアルタイムの受信、日付範囲、訪問者・表示回数・流入元・端末の内訳を確認します。測定IDは公開識別子であり、秘密鍵ではありません。

## 電話・メール・地図リンクのクリック（2026年12月7日）

閲覧者が解析を許可した場合のみ、電話リンクを `contact_click`（`contact_method: phone`）、メールリンクを `contact_click`（`contact_method: email`）、Googleマップへのリンクを `map_click` として送信します。電話番号・メールアドレス・地図の住所・リンク先URL・フォーム入力内容はカスタムイベントへ含めません。ページURL・参照元は既存のページビュー同様、クエリとフラグメントを除外します。

ページ全体で一つのクリック処理を使用し、後から追加されるリンクにも対応します。許可前・拒否後・撤回後にはカスタムイベントを送信せず、同意の再許可やタグの重複読込でも同じクリックを二重に計測しません。リンク本来の電話・メール・地図の動作は変更しません。

この数値は「連絡・地図リンクを押した回数」で、通話成立・メール送信・工事受注・来店を意味しません。GA4のキーイベント指定、広告連携、追加のカスタムディメンション設定は行っていません。標準の自動収集イベントと合算せず、`contact_click` または `map_click` を指定して確認してください。実訪問者からの受信は今後のGA4リアルタイム/イベントレポートで確認します。

検証：`node --test tests/analytics.test.mjs`。

- [Google tag event API](https://developers.google.com/tag-platform/gtagjs/reference#event)
- [同意モード](https://developers.google.com/tag-platform/security/guides/consent)
- [個人を特定できる情報の送信防止](https://support.google.com/analytics/answer/6366371)
