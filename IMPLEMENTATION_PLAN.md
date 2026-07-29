# Grammar Drill — 実装実行プラン

`PLAN.md`(プロダクト要件・ビジュアルデザイン・技術アーキテクチャ)を、実際にコードを書いて動かすところまで落とし込む、モダンな開発手法に基づく実行プラン。対象読者は実装担当者自身(現時点では実装未着手)。

---

## 0. 開発環境・ツール方針

- **Node.js**: 22 LTS を`.nvmrc`で固定。
- **パッケージマネージャ**: npm(個人開発・依存が少ないため、pnpm/yarnを導入する理由がない。過剰なツール選定を避ける)。
- **TypeScript**: `strict: true` に加え `noUncheckedIndexedAccess: true`、`noUnusedLocals: true` を有効化。配列・オブジェクトアクセス時の暗黙的`undefined`を型レベルで検出する。
- **Lint/Format**: Vite公式テンプレートに同梱される flat config(`eslint.config.js`)をベースに、`typescript-eslint`・`eslint-plugin-react-hooks`に加え **`react/no-danger`を明示的にerror化**(PLAN.md 2-7のXSS対策方針をlintで機械的に強制)。Prettierはeslint-config-prettierでESLintのフォーマット系ルールと衝突しないようにする。
- **Git運用**: mainブランチへの直接コミットで進める(個人開発、レビュアー不在のため厳格なブランチ保護は不要)。機能単位でコミットを分け、`.github/workflows/ci.yml`がpushごとに検証する。
- **環境変数**: なし。サーバー・APIキーが一切存在しないため`.env`は作らない。

---

## 1. Phase A — 基盤構築

**目標**: `npm run dev`でTailwindスタイルが適用された空のReact画面が表示され、Lint/型チェックが通る状態。

```bash
npm create vite@latest . -- --template react-ts
npm install

# Tailwind CSS v4(CSS-firstな@theme構成。tailwind.config.jsは作らない)
npm install -D tailwindcss @tailwindcss/vite @types/node
```

`vite.config.ts`にTailwindプラグインと`@/*` path aliasを追加(shadcn initが事前にこのaliasを要求するため、shadcn initより前に設定する):

```ts
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

`tsconfig.app.json`に`baseUrl`/`paths`を追加:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

alias設定が済んでから shadcn/ui を初期化する:

```bash
# shadcn/ui(path aliasが解決できる状態で実行する)
npx shadcn@latest init
npx shadcn@latest add button radio-group progress badge alert-dialog

# ルーティング・状態・バリデーション
npm install react-router zustand zod

# テスト
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom

# Zodバリデーションスクリプトの実行用
npm install -D tsx

# フォーマット
npm install -D prettier eslint-config-prettier
```

**トークン設計方針の変更(レビュー反映)**: `shadcn init`はTailwind v4構成で`src/index.css`に`--background` `--foreground` `--primary` `--accent` `--border` `--ring`等の**意味を持つ**CSS変数を自動生成する。とくに shadcn の`--accent`は「淡いホバー・選択背景」を指し、ブランドの主色ではない。独自に`--color-accent`のような並行した命名を追加するとshadcnの語彙と名前・意味の両方で衝突し、生成済みButton等の見た目が壊れる。そのため**独自命名は使わず、shadcnが生成したトークン語彙をそのまま採用し、値だけをGrammar Drillのブランドカラーで上書きする**。

`shadcn init`実行後、生成された`src/index.css`の`:root`ブロックを以下の値で上書きする:

| shadcnトークン | 意味 | Grammar Drillでの値 |
|---|---|---|
| `--background` | ページ背景 | `#FAFAFC` |
| `--foreground` | 本文テキスト | `#27262E` |
| `--card` / `--card-foreground` | カード面 | `#FFFFFF` / `#27262E` |
| `--primary` / `--primary-foreground` | ブランド/プライマリボタン | `#6366F1` / `#FFFFFF` |
| `--muted` / `--muted-foreground` | 補助背景/補助テキスト | `#F5F4FA` / `#6B6975` |
| `--accent` / `--accent-foreground` | 淡いホバー・選択背景 | `#EEF0FF` / `#27262E`(旧`accent-subtle`と同値) |
| `--destructive` | 破壊的/エラー | `#E23D5F` |
| `--border` / `--input` / `--ring` | 境界線/入力枠/フォーカスリング | `#E4E4EC` / `#E4E4EC` / `#6366F1` |

shadcnが持たない意味(ホバー時の濃いアクセント・正解・警告・disabled)は衝突しないため、`@theme`に追加で定義する:

```css
@theme {
  --color-accent-hover: #4F46E5;
  --color-accent-active: #4338CA;
  --color-success: #22A06B;
  --color-success-subtle: #E6F7EF;
  --color-success-border: #B7E4CC;
  --color-error: #E23D5F;
  --color-error-subtle: #FDEDF0;
  --color-error-border: #F6C6D0;
  --color-warning: #B45309;
  --color-warning-subtle: #FEF3E2;
  --color-disabled-bg: #F1F1F5;
  --color-disabled-text: #A7A5B0;
  --font-sans-en: "Inter", sans-serif;
  --font-sans-jp: "Zen Kaku Gothic New", sans-serif;
  --font-display-jp: "Zen Maru Gothic", sans-serif;
}
```

**Google Fontsの実読み込み(レビュー反映)**: `@theme`のフォント変数はあくまで名前の宣言であり、実体を読み込む`<link>`が別途必要。`index.html`の`<head>`に追加する:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&family=Zen+Maru+Gothic:wght@500;700&display=swap" rel="stylesheet">
```

**完了条件**: `npm run dev`起動、`npm run lint`・`npx tsc --noEmit`がエラー0件、`git commit`で初期コミット。

---

## 2. Phase B — データ・状態

**設計方針の変更点(モダンな開発への調整)**: PLAN.mdでは「TypeScript型」と「Zodスキーマ」を別々に定義する記述だったが、**Zodスキーマを一次情報とし、TypeScript型は`z.infer<>`で導出する**方式に統一する。型とスキーマの二重管理・乖離を構造的に防げるため。

```ts
// src/schemas/question.ts
import { z } from 'zod'

const baseQuestionSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  explanation: z.string().min(1),
})

export const structureQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('structure'),
  sentenceWithBlank: z.string().min(1),
  choices: z
    .array(z.object({ key: z.enum(['A', 'B', 'C', 'D']), text: z.string().min(1) }))
    .length(4),
  correctChoiceKey: z.enum(['A', 'B', 'C', 'D']),
})

export const writtenExpressionQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('written_expression'),
  segments: z
    .array(
      z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('text'), content: z.string() }),
        z.object({
          kind: z.literal('underline'),
          index: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
          content: z.string().min(1),
        }),
      ]),
    )
    .min(1),
  correctSegmentIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
})

export const questionSchema = z.discriminatedUnion('type', [
  structureQuestionSchema,
  writtenExpressionQuestionSchema,
])
export const questionArraySchema = z.array(questionSchema)

export type Question = z.infer<typeof questionSchema>
export type StructureQuestion = z.infer<typeof structureQuestionSchema>
export type WrittenExpressionQuestion = z.infer<typeof writtenExpressionQuestionSchema>
```

同様に`src/schemas/storage.ts`で`AnswerValue` `AttemptRecord` `ReviewSetEntry` `ProgressStateV1`をZodスキーマ+`z.infer`で定義する。

**`types/`と`schemas/`の使い分け(レビュー反映)**: 判断基準は「外部境界(questions.json / localStorage)を通過するかどうか」の一点。
- `src/schemas/`: 外部境界を通過するデータ。Zodスキーマ + `z.infer`で型導出する(`question.ts` `storage.ts`)。
- `src/types/`: メモリ上でのみ存在し外部境界を通過しないデータ。Zod不要のプレーンな`interface`(`quizSession.ts`のみ。現在の出題セット・回答済みインデックス等の揮発的なセッション状態)。

**Zod検証とzustand `persist`の統合(レビュー反映)**: 「safeParseしてから使う」を具体化し、`persist`ミドルウェアの`storage`オプションに渡すカスタム`PersistStorage`アダプタとして実装する。パース失敗時は`null`を返し、zustandに初期状態へフォールバックさせる。

```ts
// src/lib/persistStorage.ts
import type { PersistStorage, StorageValue } from 'zustand/middleware'
import { progressStateSchema, type ProgressState } from '@/schemas/storage'

export const zodLocalStorage: PersistStorage<ProgressState> = {
  getItem: (name) => {
    const raw = localStorage.getItem(name)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as StorageValue<unknown>
      const result = progressStateSchema.safeParse(parsed.state)
      if (!result.success) return null
      return { state: result.data, version: parsed.version }
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    localStorage.setItem(name, JSON.stringify(value))
  },
  removeItem: (name) => localStorage.removeItem(name),
}
```

```ts
// state/progressStore.ts での利用例
export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({ /* ... */ }),
    {
      name: 'grammar-drill-progress',
      version: 1, // storage.ts の schemaVersion と揃える。将来スキーマを変更する場合は migrate オプションで対応する
      storage: zodLocalStorage,
    },
  ),
)
```

```bash
# scripts/validateQuestions.ts をビルド前に自動実行
```

`package.json`(Viteテンプレートが生成する`dev`/`build`/`preview`は残したまま、以下を追記する):
```json
{
  "scripts": {
    "prebuild": "tsx scripts/validateQuestions.ts",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "lint": "eslint ."
  }
}
```

**実装順序**: `schemas/` → サンプル問題データ(10〜15問、Structure/Written Expression各半分) → `lib/scoring.ts`・`lib/shuffle.ts`(純粋関数、Vitestで先にテストを書く) → `state/quizStore.ts` → `state/progressStore.ts`(`persist`ミドルウェア + Zodパース)。

**許容トレードオフ**: `noUncheckedIndexedAccess: true`により配列・オブジェクトアクセスの結果が`T | undefined`になるため、`scoring.ts`/`shuffle.ts`実装時にガード処理(`??`や早期return)が通常より増える。型安全性のために意図的に受け入れる。

**完了条件**: `npx tsx scripts/validateQuestions.ts`がサンプルデータに対して成功、`vitest run`で`scoring.ts`・`progressStore`のreviewSet増減ロジックのテストが通過。

---

## 3. Phase C — 画面実装

**方針**: Storybookは導入しない(3画面・個人開発の規模に対して構築・保守コストがリターンに見合わない。過剰設計を避ける)。代わりに、各コンポーネントを実装するたびに`npm run dev`上で実データ(サンプル問題)を使って目視確認しながら進める。

**実装順序**(末端の表示コンポーネントから状態結線へ):
1. `components/ui/*`(shadcn生成物)を`@theme`トークンに合わせて微調整
2. `components/layout/SiteHeader.tsx` `SiteFooter.tsx`(ロゴSVG含む)
3. `features/quiz-session/StructureQuestion.tsx` `WrittenExpressionQuestion.tsx` `UnderlinedSegment.tsx` — **props駆動のプレゼンテーショナルコンポーネントとして**先に作り、モックの`Question`オブジェクトで見た目・disabled状態・確定後の非活性化を確認
4. `AnswerFeedback.tsx`(空状態・エラー状態はPLAN.md 1-5参照)
5. `hooks/useQuizSession.ts`で`quizStore`と結線 → `routes/QuizPage.tsx`
6. `routes/HomePage.tsx`(空状態: 初回訪問時の統計非表示、読み込み失敗時のdisabledボタン)
7. `routes/ResultPage.tsx`(全問正解時の空状態を含む)
8. 各画面実装のたびに、375px/768px/1440pxでの崩れとキーボード操作(Tab/Enter/Space)を都度確認する(最後にまとめてQAしない)

**完了条件**: 3画面すべてが実データで一連の操作(出題→回答→フィードバック→次へ→結果→復習セット)を完了できる。

---

## 4. Phase D — 統合・CI・デプロイ

### GitHub Actions(`.github/workflows/ci.yml`)

```yaml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm run test
      - run: npm run build   # prebuildでquestions.jsonバリデーションも同時に走る
```

### Cloudflare Pages

Wrangler CLIでの手動デプロイではなく、**GitHubリポジトリ連携(Git integration)**を採用する。理由: mainへのマージで自動的に本番デプロイされる。副次的に、ブランチを切った場合はプレビューURLも発行される。

**CIとデプロイの整合性(レビュー反映)**: GitHub Actionsのlint/testはCloudflare Pages側のビルド・デプロイを一切ブロックしない(Cloudflareは独自に指定のビルドコマンドのみを実行するため)。直push運用(Section 0)ではPRベースのレビューゲートが存在しないため、**Cloudflare Pages自体のビルドコマンドにlint/testを含める**ことで、lint/testの失敗がそのまま本番デプロイを止めるようにする。GitHub Actionsは「pushへの速いフィードバック(コミットステータス表示)」という位置付けとする。

- ビルドコマンド: `npm run lint && npm run test && npm run build`
- 出力ディレクトリ: `dist`
- SPAフォールバックは`public/_redirects`の`/* /index.html 200`ではなく、`wrangler.jsonc`の
  `assets.not_found_handling: "single-page-application"`で行う。Cloudflareの新しいWorkers静的アセット
  配信では、この2つを併用すると`.html`/`/index`を剥がすリダイレクトと`_redirects`のcatch-allルールが
  互いを再トリガーし、無限ループ(エラーコード100324)になるため。

### 完了条件
mainブランチへのpushでCIが通過し、Cloudflare Pagesに自動デプロイされ、発行されたURLで実機(スマホ実機を含む)から一連の操作ができる。

---

## 5. フェーズ別 Definition of Done(要約)

| Phase | 完了条件 |
|---|---|
| A 基盤構築 | dev起動・lint・型チェックがグリーン |
| B データ・状態 | Zodバリデーション成功・ロジック層のユニットテスト通過 |
| C 画面実装 | 3画面通しで実データ操作が完了、レスポンシブ・キーボード操作を都度確認済み |
| D 統合 | CI通過・Cloudflare Pages自動デプロイ・実機確認済み |

## 6. リスク・ロールバック方針

- コード: 各コミットが小さく機能単位のため、問題発生時は該当コミットを`git revert`する。
- デプロイ: Cloudflare Pagesはデプロイ履歴を保持するため、ダッシュボードから直前の成功デプロイに即時ロールバック可能(コード修正を待たずに切り戻せる)。
- データ: `questions.json`はGit管理下にあるため、コンテンツ側の不具合(誤ったAI生成問題の混入)もコミット単位で追跡・復元できる。
