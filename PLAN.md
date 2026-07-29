# Grammar Drill — プロジェクト計画 (Rev.2)

TOEFL ITP文法セクション(Structure形式・Written Expression形式)を練習できるWebサービス。`/grill-me`での設計インタビュー、UI/UXデザイナー役・シニアエンジニア役のサブエージェントレビューを経て改訂した計画。

**Rev.2での変更点**: レビューで指摘された空状態/エラー状態の未設計、下線部UIのアフォーダンス不足、状態管理のライフサイクル(StrictMode二重実行・複数タブ・離脱時のデータ消失)、Zodバリデーションの自動化、CI/テスト方針、XSS対策方針を追加。

---

## Part 0: プロダクト要件(grill-meで確定)

### 目的・対象
- 不特定多数に公開するWebサービス
- TOEFL ITP文法セクション(Structure / Written Expression)の演習サイト

### コンテンツ
- AI生成のオリジナル問題(TOEFL ITP形式を模す、実際のETS問題は使わない)
- 問題文・選択肢は英語、UIと解説は日本語
- 文法カテゴリ・難易度はデータとしてタグ付け(絞り込みUIはMVPでは作らない)
- ローンチ時点で300問以上を用意
- 運用: AIに一括生成させ、変換スクリプトでJSON化(手動貼り付けは避ける)
- ETSとの商標関係について免責文言は明記しない(ユーザー判断)。ただし「AI生成問題を使用している」旨はサイト内に軽く明記する(Part 1-5フッター参照。ETS免責とは別の透明性表示)

### 出題体験
- 練習モード(即時フィードバック)のみ、模試(タイマー)モードなし
- セット制、セットの問題数はユーザーが開始前に選択可能
- Structure(4択)から先に実装、Written Expression(下線部クリックで誤り指摘)を追加
- セット終了後: スコア表示 + 間違えた問題一覧・解説 + 間違えた問題だけの復習セットに再挑戦可能

### アカウント・データ
- ログイン不要、進捗はブラウザのlocalStorageのみ

### 技術・インフラ
- 完全な静的サイト(Vite + React)
- Cloudflare Pagesでホスティング(サブドメイン運用、独自ドメインは後回し)
- サイト名: "Grammar Drill"

### マネタイズ・デザイン方針
- 完全無料、広告なし
- ゲーミフィケーション機能(ストリーク・バッジ・効果音・正解アニメーション)は入れない
- ビジュアルは硬すぎない、親しみやすいトーン

---

## Part 1: ビジュアルデザインシステム

### 1-1. デザイン原則

1. **硬すぎない、でも遊びすぎない** — 装飾やゲーミフィケーション要素(ストリーク・バッジ・効果音)は入れない。柔らかさは色・角丸・タイポグラフィで表現する。
2. **集中を妨げない** — 学習体験の主役は問題文。UIはそれを邪魔しない静かな背景であるべき。
3. **バイリンガルの可読性** — 英語(問題文)と日本語(UI・解説)が混在するため、両方が読みやすいフォントペアリングを採用する。
4. **フィードバックは即座かつ明確に** — 正誤は色・アイコン・テキストの3重で伝え、色覚特性にも配慮する。
5. **(追加) すべての状態を設計する** — 正常系(回答前・回答後)だけでなく、空状態・エラー状態・初回訪問時の状態も同じ丁寧さで設計する。

### 1-2. カラーシステム

ライトモードのみ実装(ダークモードはMVP非対応)。CSS変数(`--color-*`)で定義しTailwindのtheme経由で参照することで、将来のダークモード追加時に変数の値を差し替えるだけで対応できる構成にする。ブランドカラーは「落ち着いたインディゴ/バイオレット系」。

| トークン名 | 用途 | 値 |
|---|---|---|
| `--color-bg` | ページ背景 | `#FAFAFC` |
| `--color-surface` | カード等の表面 | `#FFFFFF` |
| `--color-border` | 境界線 | `#E4E4EC` |
| `--color-text` | 本文テキスト | `#27262E` |
| `--color-text-muted` | 補助テキスト(解説、キャプション) | `#6B6975` |
| `--color-accent` | ブランド/プライマリボタン | `#6366F1` |
| `--color-accent-hover` | ボタンhover | `#4F46E5` |
| `--color-accent-active` | ボタン押下(タッチフィードバック) | `#4338CA` |
| `--color-accent-subtle` | 選択状態の淡い背景 | `#EEF0FF` |
| `--color-success` | 正解 | `#22A06B` |
| `--color-success-subtle` | 正解の淡い背景 | `#E6F7EF` |
| `--color-success-border` | 正解の枠線 | `#B7E4CC` |
| `--color-error` | 不正解 | `#E23D5F` |
| `--color-error-subtle` | 不正解の淡い背景 | `#FDEDF0` |
| `--color-error-border` | 不正解の枠線 | `#F6C6D0` |
| `--color-warning` | システムエラー(保存失敗・読込失敗等) | `#B45309` |
| `--color-warning-subtle` | システムエラーの淡い背景 | `#FEF3E2` |
| `--color-disabled-bg` | 無効化要素の背景 | `#F1F1F5` |
| `--color-disabled-text` | 無効化要素のテキスト | `#A7A5B0` |

WCAG AA基準(本文4.5:1以上)を満たすことを確認済みの組み合わせ:`--color-text` on `--color-bg`/`--color-surface`、`--color-success`/`--color-error`/`--color-warning` on 白背景(いずれも4.5:1超)。淡い背景(`*-subtle`)の上にはテキストではなくアイコン・枠線のみを乗せ、テキストは常に濃色系トークンを使う。ボタンには`hover`に加え`active`(押下時、`--color-accent-active`へ即時切り替え・トランジションなし)を必ず実装し、タッチデバイスでの押下フィードバックを担保する。

### 1-3. タイポグラフィ

- **英語(問題文・選択肢)**: `Inter`(可変フォント、Google Fonts)。字形が明瞭で誤読しにくく、TOEFL形式の長文にも向く。
- **日本語(UI・解説文)**: `Zen Kaku Gothic New`(Google Fonts)。角が立ちすぎない現代的なゴシック体で、「硬すぎない」トーンに合う。Noto Sans JPより温かみがあり、かつ読みやすさは損なわない。
- **見出し・サイトタイトルのみ**: `Zen Maru Gothic`(丸ゴシック)を部分的に使用し、ロゴ/画面タイトル程度に留めることで親しみやすさのアクセントにする(本文に使うと可読性が落ちるため多用しない)。
- **(追加) 英日混在時の扱い**: 解説文中に文法用語の英単語(例: "present perfect")が混ざる場合はJP本文と同サイズ・同色のまま`Inter`にフォールバックさせる(`font-feature-settings`等の特殊指定はしない)。Zen Kaku Gothic NewとInterはx-height・字面の大きさが近く、行内混在での違和感が比較的少ない組み合わせのため追加調整は行わないが、実装後に実際の混在文で目視確認する(Verification参照)。

サイズスケール(Tailwindのデフォルトに準拠): `text-sm`(補助) / `text-base`(本文・選択肢) / `text-lg`(問題文、英語は少し大きめに) / `text-xl`〜`text-2xl`(スコア表示・見出し)。

### 1-4. 形状・余白・elevation

- **角丸**: `rounded-lg`(8px, タグ・小要素)/ `rounded-xl`(12px, ボタン・入力・下線部)/ `rounded-2xl`(16px, カード全般)。角丸は大きすぎない範囲で統一し、「柔らかいが幼稚ではない」印象にする。
- **シャドウ**: 強いドロップシャドウは使わず、拡散した弱いシャドウのみ(例: `box-shadow: 0 2px 8px rgba(39,38,46,0.06)`)。硬い印象を避けるため輪郭のはっきりした影は避ける。
- **余白**: Tailwind標準の4pxベーススケールを使用。カード内padding基本`p-6`、要素間`gap-4`〜`gap-6`。
- **(追加) コンテナ幅**: 全画面共通で、コンテンツを`max-w-2xl`(約640px)のコンテナに収め`mx-auto`で中央寄せする。PC幅(`lg:`以上)ではコンテナの左右に余白が生まれるだけで、カード自体のレイアウトは変えない(段組みにしない)。理由: TOEFL形式の英文は1行60〜75字程度が最も読みやすく、画面幅いっぱいに広げると可読性が落ちるため。

### 1-5. コンポーネント別ビジュアル仕様

**ヘッダー**(全画面共通、`sticky top-0`)
- 左: サイトロゴ(`Zen Maru Gothic`で"Grammar Drill"のテキストロゴ。画像アセットは作らずタイポグラフィのみで表現し、MVPの制作コストを抑える)。クリックでHomePageへ。
- Quiz画面表示中にロゴ/戻る導線をクリックした場合、回答済み0問以上・セット未完了なら**離脱確認ダイアログ**(shadcnの`AlertDialog`)を表示し「このセットの進行状況は保存されません。中断しますか?」と警告する(下記2-3参照)。
- ファビコン: ロゴと同じ書体イメージのシンプルな"G"モノグラム(SVG)。専用デザインアセットとして別途1点だけ作成する。

**フッター**(全画面共通、簡素)
- 「※本サイトの問題はすべてAIによって生成されたオリジナル問題です」という一文のみを`text-sm text-muted`で表示。ETS商標に関する免責文言は入れない(Part 0の方針通り)。

**ボタン(プライマリ)**
- 通常: `bg-accent text-white rounded-xl px-6 py-3 font-medium`
- hover: `bg-accent-hover`
- active(押下): `bg-accent-active`(トランジションなしで即時反映)
- focus: `ring-2 ring-accent/40 ring-offset-2`
- disabled: `bg-disabled-bg text-disabled-text cursor-not-allowed`(例: 復習セットが0件の時の「復習する」ボタン)

**Structure形式の選択肢カード**(4択)
- 通常: 白背景・`border border-border`・`rounded-xl`・`p-4`
- hover(未回答時): `border-accent/50 bg-accent-subtle/50`
- 選択中(未確定時、確定式なら不要): `border-accent bg-accent-subtle`
- 正誤確定後・正解: `border-success bg-success-subtle`
- 正誤確定後・ユーザーが選んだ不正解: `border-error bg-error-subtle`
- 正誤確定後・不正解時に正解を示す場合: 正解の選択肢に`border-success`のみ付与(背景は控えめに)
- 正誤確定後、選ばれなかった選択肢すべて: `opacity-60 pointer-events-none`で非活性化し、再クリックできないことを視覚的にも示す

**Written Expression形式の下線部**(4箇所、`<button>`として実装)
- 通常: 下線だけでなく`bg-accent-subtle/15`程度の薄い背景を常時つけ、「クリック可能な要素である」ことをhover前から示す(モバイルはhoverが効かないため、通常状態のアフォーダンスが必須)。カーソルは`cursor-pointer`。
- 初回訪問時のみ、問題カード上部に「文中の下線部をタップして誤りを選んでください」という1行ヒントを表示する(`localStorage`に`hasSeenWrittenExpressionHint`フラグを持たせ、2回目以降は非表示)。
- hover: `border-accent bg-accent-subtle/40`
- 選択・確定後で正解: `border-success bg-success-subtle text-success`
- 選択・確定後で不正解: `border-error bg-error-subtle text-error`
- 不正解時、正しい誤り箇所の提示: `border-success border-dashed`+ 小さな✓アイコンを上に添える
- 確定後、選ばれなかった残りの下線部: `opacity-50 cursor-default pointer-events-none`で明確に非活性化する

**フィードバックバナー**(回答直後にインライン表示)
- 正解時: `bg-success-subtle border border-success-border rounded-2xl p-4`、✓アイコン+「正解です」+解説文(`text-muted`)
- 不正解時: `bg-error-subtle border border-error-border rounded-2xl p-4`、✗アイコン+「不正解です」+正解の提示+解説文
- `aria-live="polite"`を付与し、フェードイン(150ms ease-out)のみのアニメーションで表示。派手な演出はしない。`prefers-reduced-motion: reduce`環境ではフェードも無効化し即時表示に切り替える。

**進捗バー**
- `h-2 rounded-full bg-accent-subtle`のトラックに`bg-accent`のfillバー。ヘッダー直下に`sticky top-0`で固定表示。

**タグ/バッジ**(文法カテゴリ、MVPでは非表示だがコンポーネントとしては実装しデータ構造だけ保持)
- `rounded-full bg-accent-subtle text-accent text-sm px-3 py-1`

**空状態・エラー状態(新規)**
- HomePage、統計データなし(初回訪問): 「累計正答率」等の統計行自体を非表示にする(0%等の意味のない数値を見せない)。
- HomePage、`questions.json`読み込み失敗: カードの内容を「問題データの読み込みに失敗しました。ページを再読み込みしてください」という`warning`トークンのメッセージに差し替え、開始ボタンは`disabled`。
- ResultPage、全問正解で間違えた問題が0件: 「間違えた問題」見出し自体を「間違えた問題はありませんでした 🎉」の1行に差し替え、「復習する」ボタンは`disabled`表示(またはボタン自体を非表示にする方が誤操作を防げるため、非表示を採用)。
- localStorageデータ破損(不正JSON等): 復元不能と判断した場合は初期状態(履歴0件)にフォールバックし、初回のみ「保存されていた学習履歴の読み込みに失敗したため、リセットしました」という`warning`バナーをHomePageに一度だけ表示する。

### 1-6. 画面レイアウト

```
[HomePage: セット設定画面]
┌──────────────────────────────┐
│ Grammar Drill            ← sticky header
├──────────────────────────────┤
│  (max-w-2xl 中央寄せコンテナ)      │
│  Grammar Drill  (丸ゴシック見出し) │
│  TOEFL ITP 文法ドリル(非公式)      │
│                                │
│  出題数を選んでください             │
│  ○ 5問  ○ 10問  ○ 20問         │
│                                │
│  [ セットを始める ]  ← プライマリボタン│
│                                │
│  (2回目以降のみ)累計正答率: 78%     │
├──────────────────────────────┤
│ ※本サイトの問題はすべてAI生成です   ← footer
└──────────────────────────────┘

[QuizPage: 出題画面 / Structure形式]
┌──────────────────────────────┐
│ Grammar Drill                  │
│ ▓▓▓▓▓▓░░░░  3 / 10   ← sticky進捗│
├──────────────────────────────┤
│ (カード, max-w-2xl中央)          │
│ Choose the word or phrase that │
│ best completes the sentence.   │
│                                │
│ The committee ___ the proposal │
│ before the deadline.           │
│                                │
│  ○ A. reviewing                │
│  ○ B. reviewed                 │
│  ○ C. review                   │
│  ○ D. has reviewed             │
│                                │
│ ── 回答確定後(他3つは非活性化) ──  │
│ ✓ 正解です                     │
│ 「has reviewed」が正解です。      │
│ 現在完了形は...(解説)             │
│                                │
│              [ 次の問題へ → ]    │
└──────────────────────────────┘

[QuizPage: Written Expression形式]
┌──────────────────────────────┐
│ (初回のみ)下線部をタップして誤りを   │
│ 選んでください                    │
│                                │
│ The [committee] have [decided] │
│ to [postpone] the [meeting].   │
│  (各[ ]が薄い背景付きでクリック可能)  │
│                                │
│ ── 回答確定後(他3箇所は非活性化) ── │
│ ✗ 不正解です                   │
│ 正しい誤りは "have" でした。       │
│ 主語 committee は単数扱い...      │
│              [ 次の問題へ → ]    │
└──────────────────────────────┘

[ResultPage: 結果画面]
┌──────────────────────────────┐
│   セット終了！ 7 / 10 正解 (70%) │
│                                │
│  間違えた問題 (3問)               │
│  ▸ Q3: ... (タップで解説再表示)    │
│  ▸ Q6: ...                     │
│  ▸ Q9: ...                     │
│                                │
│  [ 間違えた問題だけ復習する ]        │
│  [ 新しいセットを始める ]           │
│                                │
│  (全問正解時は上記2行の代わりに)     │
│  間違えた問題はありませんでした 🎉   │
│  (復習ボタンは非表示)              │
└──────────────────────────────┘
```

### 1-7. モーション方針

- フィードバック表示・画面遷移は150〜200msの`ease-out`フェード/スライドのみ。バウンスや派手なイージングは使わない(ゲーミフィケーション回避の方針と一貫)。
- `prefers-reduced-motion: reduce`が設定されている場合は、すべてのフェード/スライドを無効化し即時表示に切り替える(Tailwindの`motion-reduce:`バリアントで対応)。
- ローディングや遷移中のスケルトン表示は静的サイトのため基本不要(JSONは即時ロード)。ただし`questions.json`のフェッチ〜パース〜バリデーション完了までの一瞬(通常数十ms)は空白のカードでよいものとし、専用スピナーは作らない。

### 1-8. 装飾・雰囲気の強化(参考ビジュアルより、新規)

ユーザーが提示したAI生成の参考デザイン画像(暖かみのあるイラスト調の学習サイト)から、**装飾・雰囲気のみ**を取り入れる。機能面(ナビゲーションバー、文法カテゴリ一覧、ストリークカレンダー、進捗リングダッシュボードなど)はgrill-meで明示的に見送った要素であり、Rev.2でも一切追加しない。

- **ロゴマーク**: これまで「テキストロゴのみ、画像アセットは作らない」としていた方針を一部変更し、シンプルな一色の線画アイコン(例: 開いた本、または羽根ペン風のミニマルなグリフ)をテキストロゴの前に1点添える。SVG1点のみなので制作コストは小さく、参考画像のロゴマーク的な"顔"を作る効果が大きい。ファビコンもこのアイコンを流用する。
- **HomePage限定の背景装飾**: HomePageの余白部分にのみ、ノート・コーヒーカップ・観葉植物・付箋などを模した薄い線画イラスト(`stroke`のみのミニマルなSVG、彩度低め)を隅に控えめに配置し、暖かみを演出する。QuizPage・ResultPageには置かない(1-1原則2「集中を妨げない」を優先するため)。
- **Heroの見出し構成**: HomePage上部の見出しを「英語の一言キャッチコピー(大きめ、`Zen Maru Gothic` Bold)+ 日本語サブコピー(小さめ、`text-muted`)」の2段構成にする。例: "Small steps, better grammar." / "毎日の積み重ねが、力になる。"(コピー文言は実装時に確定)。
- **正誤アイコンのバッジ処理**: 既存仕様(円形の`success-subtle`/`error-subtle`背景にアイコンを乗せる)が参考画像の方向性と一致していたため変更なし。
- **配色**: `--color-accent`等、既に確定済みのカラートークンは変更しない。参考画像のnavy系プライマリボタンは既存の`--color-accent`(インディゴ)と方向性が近く、そのまま踏襲する。

---

## Part 2: フロントエンド実装アーキテクチャ

### 2-1. 技術スタック

- Vite + React + TypeScript
- Tailwind CSS(上記デザイントークンを`tailwind.config.ts`のtheme拡張、またはv4なら`@theme`に定義)
- shadcn/ui(Radix UIベース。`RadioGroup` `Progress` `Button` `Badge` `AlertDialog`などアクセシブルなプリミティブとして利用。デフォルトスタイルは上記トークンで上書き)
- react-router(画面: Home / Quiz / Result の3画面遷移。ブラウザバック対応 + Quiz中の離脱確認〔2-3参照〕のために採用)
- Zustand + `persist`ミドルウェア(状態管理、localStorage同期)
- Zod(問題データ・localStorageデータの実行時バリデーション。`prebuild`スクリプトとして自動実行、2-7参照)
- Vitest(ロジック関数のユニットテスト。2-8参照)
- GitHub Actions(push/PR時に型チェック・lint・testを自動実行。2-8参照)
- Cloudflare Pages(`dist/`をデプロイ、SPA用に`public/_redirects`へ`/* /index.html 200`を設置)

TypeScriptを採用する理由: Structure形式とWritten Expression形式で問題データの構造が根本的に異なるため、判別可能なUnion型で安全に扱う(詳細は2-4参照)。この型安全性は状態管理層(`AnswerValue`)まで一貫させる。

### 2-2. ディレクトリ構成

```
grammar-drill/
├── .github/workflows/ci.yml       # tsc --noEmit + lint + vitest
├── scripts/
│   └── validateQuestions.ts       # Zodでquestions.json全件検証、prebuildで実行
├── src/
│   ├── main.tsx
│   ├── App.tsx                    # ルーティング定義
│   ├── index.css                  # Tailwindディレクティブ + カラートークン定義
│   │
│   ├── routes/
│   │   ├── HomePage.tsx
│   │   ├── QuizPage.tsx
│   │   └── ResultPage.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx         # ロゴ + 離脱確認ダイアログ呼び出し
│   │   │   └── SiteFooter.tsx
│   │   └── ui/                        # shadcn/ui 生成コンポーネント
│   │
│   ├── features/
│   │   ├── quiz-setup/
│   │   │   └── SetLengthSelector.tsx
│   │   ├── quiz-session/
│   │   │   ├── QuestionView.tsx
│   │   │   ├── StructureQuestion.tsx
│   │   │   ├── WrittenExpressionQuestion.tsx
│   │   │   ├── UnderlinedSegment.tsx
│   │   │   ├── AnswerFeedback.tsx
│   │   │   ├── QuizProgressBar.tsx
│   │   │   └── QuizNavigationFooter.tsx
│   │   └── quiz-result/
│   │       ├── ScoreSummary.tsx
│   │       ├── MissedQuestionList.tsx
│   │       └── ReviewSetButton.tsx
│   │
│   ├── hooks/
│   │   ├── useQuizSession.ts
│   │   └── useLocalStorageState.ts
│   ├── state/
│   │   ├── quizStore.ts               # 揮発性
│   │   └── progressStore.ts           # persist
│   ├── lib/
│   │   ├── storage.ts
│   │   ├── shuffle.ts                 # セット抽出時の「出題する問題」シャッフルのみ(選択肢順は変えない、2-4参照)
│   │   ├── scoring.ts
│   │   └── cn.ts
│   ├── types/
│   │   ├── question.ts
│   │   ├── quizSession.ts
│   │   └── storage.ts
│   └── data/
│       └── questions.json
│
└── tests/                         # Vitest: scoring.ts, progressStore(reviewSet増減), storage.ts
```

### 2-3. 画面フロー・データフロー

```
HomePage → SetLengthSelector で問題数選択 → 「開始」
  → useQuizSession.startSet() が questionBank から出題する問題をランダム抽出しquizStoreへ
    (抽出される「問題の並び順」のみシャッフルする。各問題内の選択肢・下線部の順序は
     AI生成データの順序をそのまま使い、シャッフルしない — correctChoiceKey/
     correctSegmentIndexとの対応ズレを構造的に防ぐための意図的な単純化)
  → QuizPage へ遷移

QuizPage: 1問ずつ
  QuestionView が question.type で StructureQuestion / WrittenExpressionQuestion に振り分け
  → 回答確定 → quizStore.submitAnswer(questionId, answer: AnswerValue)
     (AnswerValueは判別可能なUnion。2-4参照)
  → AnswerFeedback をインライン表示(モーダルは使わない)。他の選択肢/下線部はpointer-events-noneで非活性化
  → 「次の問題へ」→ quizStore.goToNext()
  → 最終問題後 → ResultPage へ

  [離脱ガード] セット進行中(status === 'in-progress' かつ回答済み1問以上)に
  ヘッダーロゴ/ブラウザバックが押された場合、AlertDialogで「進行状況は保存されません。
  中断しますか?」と確認する(react-routerのnavigation blockerで実装)。
  ページの再読み込み(F5等)は技術的にブロックできないため対象外とし、
  「リロードすると進行中のセットは失われる」仕様として受け入れる(2-5参照)。

ResultPage マウント時:
  → useRef の recordedRef フラグで「このセッションで記録済みか」をチェックし、
    未記録なら quizStore.answers を progressStore.recordAttempt() で一括反映してからフラグを立てる
    (React StrictModeでのuseEffect二重実行、および同一ResultPage内での再レンダーに対して安全)
  → ScoreSummary / MissedQuestionList を表示(0件時は空状態表示、1-5参照)
  → ReviewSetButton → missedQuestionIds で quizStore.startSet(ids, 'review') → QuizPage へ再遷移
```

### 2-4. データ型設計(判別可能なUnion型)

```ts
interface BaseQuestion {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string; // プレーンテキストのみ。Markdown/HTMLは解釈しない(2-7参照)
}

interface StructureQuestion extends BaseQuestion {
  type: 'structure';
  sentenceWithBlank: string;
  choices: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctChoiceKey: 'A' | 'B' | 'C' | 'D';
}

interface WrittenExpressionQuestion extends BaseQuestion {
  type: 'written_expression';
  segments: (
    | { kind: 'text'; content: string }
    | { kind: 'underline'; index: 0 | 1 | 2 | 3; content: string }
  )[];
  correctSegmentIndex: 0 | 1 | 2 | 3;
}

type Question = StructureQuestion | WrittenExpressionQuestion;

// 状態管理層まで型安全性を一貫させる(回答値をstringに丸めない)
type AnswerValue =
  | { type: 'structure'; choiceKey: 'A' | 'B' | 'C' | 'D' }
  | { type: 'written_expression'; segmentIndex: 0 | 1 | 2 | 3 };

interface AttemptRecord {
  questionId: string;
  setId: string;
  isCorrect: boolean;
  answer: AnswerValue;
  attemptedAt: string; // ISO8601
}

interface ReviewSetEntry {
  questionId: string;
  missedAt: string;
  missCount: number;
}
```

`questions.json`は300問規模のAI生成データのため、`scripts/validateQuestions.ts`でZodスキーマにより全件パースする(運用は2-7参照)。

### 2-5. 状態管理

```ts
// state/quizStore.ts (persistしない。意図的に揮発性 — 2-3の離脱ガードと組で運用する)
interface QuizSessionState {
  status: 'idle' | 'in-progress' | 'finished';
  mode: 'normal' | 'review';
  setId: string;
  questionIds: string[];
  currentIndex: number;
  answers: AttemptRecord[];
  startSet: (ids: string[], mode: 'normal' | 'review') => void;
  submitAnswer: (questionId: string, answer: AnswerValue) => void;
  goToNext: () => void;
}

// state/progressStore.ts (zustand/persist で localStorage 同期)
interface ProgressState {
  schemaVersion: 1;
  history: AttemptRecord[];       // FIFO上限1000件
  reviewSet: ReviewSetEntry[];    // questionIdでupsert。不正解でmissCount++/missedAt更新、正解で除去
  stats: { totalAttempts: number; totalCorrect: number; lastPlayedAt: string | null };
  recordAttempt: (records: AttemptRecord[]) => void; // セット全体を1回で反映(2-3参照)
}
```

**既知の制約として明記し、MVPスコープ外とする項目**:
- **複数タブ同時プレイ**: 想定しない。2タブで同時にセットを消化した場合、後から`recordAttempt`した側が先の書き込みを上書きしうる(lost update)。個人開発・低トラフィックの学習ツールという性質上、MVPでは許容する。将来的に問題化した場合は`storage`イベントリスナーでの再読み込み+マージ、または`recordAttempt`実行直前に最新のlocalStorage値を読み直してからマージする実装に切り替える。
- **ページリロード時の進行中セット消失**: `quizStore`を意図的に非永続にしているため、Quiz画面でのリロード(F5・タブ復帰でのメモリ解放等)は進行中の回答をすべて失う。ブラウザバック/ヘッダーからの離脱には確認ダイアログを出すが、リロードは技術的に防げないため仕様として受け入れる。

localStorageキーは単一(`grammar-drill:progress`)。読み込み失敗(不正JSON、容量超過)時は空状態にフォールバックする`try/catch`を`lib/storage.ts`に実装し、フォールバック発生時は1-5の「localStorageデータ破損」状態を表示する。

### 2-6. アクセシビリティ・レスポンシブ

- `UnderlinedSegment`は`<button>`で実装しキーボード操作(Tab/Enter/Space)に対応。回答確定後は「次の問題へ」ボタンへ自動フォーカス。
- 正誤は色だけに依存せずアイコン+テキストラベルを併記。フィードバックは`aria-live="polite"`。
- モバイルファーストのTailwindブレークポイント。下線部のタップ領域は最低44×44px確保。進捗バー・ヘッダーは`sticky top-0`。
- コンテンツは`max-w-2xl`(約640px)のコンテナに収め中央寄せ(1-4参照)。PC幅では左右余白が増えるのみでレイアウト自体は変えない。
- `prefers-reduced-motion: reduce`環境ではすべてのトランジション・フェードを無効化する。
- 選択肢・下線文はモバイルで縦積み、375px〜1440pxの範囲でレイアウト崩れがないことを確認する。

### 2-7. データ品質・ビルド安全性(新規)

- `scripts/validateQuestions.ts`をZodスキーマで実装し、`package.json`の`"prebuild": "tsx scripts/validateQuestions.ts"`として登録する。`npm run build`実行時に自動的に先行実行され、構造不備(下線部が4箇所ない、選択肢が4つない、`correctChoiceKey`が`choices`に存在しない等)があれば非ゼロ終了コードでビルドを失敗させる。Cloudflare Pagesのビルドコマンドは`npm run build`のままでよい(`prebuild`はnpmが自動実行するため追加設定不要)。
- **XSS対策方針**: `explanation`・問題文・選択肢テキストはすべてプレーンテキストとして扱い、Reactの通常のテキスト差し込み(`{text}`)のみでレンダリングする。`dangerouslySetInnerHTML`はコードベース全体で使用しない(ESLintルール`react/no-danger`を有効化して機械的に禁止する)。改行が必要な箇所は`white-space: pre-wrap`で表現し、Markdown記法は解釈しない。`validateQuestions.ts`側でも`<`や`</script>`等の混入を警告するチェックを入れる。

### 2-8. テスト・CI方針(新規)

- **Vitest**でロジック層(UIを持たない純粋関数・ストアロジック)を優先的にテストする対象: `lib/scoring.ts`(正誤判定)、`state/progressStore.ts`の`reviewSet`増減ロジック(不正解で追加/missCount更新、正解で除去)、`lib/storage.ts`の不正JSON時のフォールバック、`lib/shuffle.ts`。コンポーネントの網羅的なE2Eテストは個人開発の初期投資として見送り、Verificationの手動確認で代替する。
- **GitHub Actions**(`.github/workflows/ci.yml`)で、push/PR時に`tsc --noEmit`・ESLint・`vitest run`・`tsx scripts/validateQuestions.ts`を実行する。すべて通過しないとマージ判断ができないことを個人開発でも機械的に担保する。

---

## Verification

1. `npm run dev`でローカル起動し、Structure形式・Written Expression形式それぞれで「出題→回答→フィードバック(他の選択肢/下線部が非活性化されること含む)→次へ→結果画面→復習セット再挑戦」の一連のフローを実際に操作して確認する。
2. 空状態を意図的に発生させて確認する: 初回訪問時のHomePage(統計非表示)、全問正解時のResultPage(復習ボタン非表示)、localStorageを手動で不正な値に書き換えてからのリロード(フォールバック+警告バナー表示)。
3. Chrome DevToolsのデバイスツールバーで375px(モバイル)・768px(タブレット)・1440px(デスクトップ)の3幅で崩れがないか、コンテナの`max-w-2xl`中央寄せが機能しているか確認する。
4. キーボードのみ(Tab/Enter/Space)で1セット分を最後まで解答できることを確認する(下線部クリックUIが操作可能か、回答確定後にフォーカスが「次へ」ボタンに移るか特に注意)。
5. React StrictMode有効(開発モード)の状態でセットを1つ完了し、`progressStore.history`に同じ回答が重複記録されていないことを確認する。
6. Quiz画面で1問以上回答した状態でヘッダーロゴ/ブラウザバックを押し、離脱確認ダイアログが表示されることを確認する。
7. `npm run build`実行時に`scripts/validateQuestions.ts`が自動実行されることを確認する。あえて`questions.json`の1件を壊してビルドし、ビルドが失敗することを確認する。
8. `vitest run`でユニットテストが通過すること、GitHub ActionsのCIワークフローがpush時に実行されることを確認する。
9. 英語(問題文)と日本語(UI・解説)が同一画面に混在した状態を実機/実ブラウザで目視し、フォントの太さ・ベースラインに違和感がないか確認する。
10. `npm run build`で生成した`dist/`をCloudflare Pagesにデプロイし、直接URL(`/quiz`等)にアクセスしてもSPAとして正しく`index.html`にフォールバックすることを確認する(`_redirects`設定)。
