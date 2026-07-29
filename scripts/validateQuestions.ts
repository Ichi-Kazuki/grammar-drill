import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { questionArraySchema, type Question } from '../src/schemas/question'

const DATA_PATH = fileURLToPath(new URL('../src/data/questions.json', import.meta.url))

// PLAN.md 2-7: 問題文・選択肢・下線部・explanationはプレーンテキストのみを想定するため、
// HTML/スクリプトタグの混入をここで警告する(dangerouslySetInnerHTMLは使わない方針だが、AI生成データの取り込み時点で弾く)。
const SUSPICIOUS_MARKUP = /<\/?[a-z][\s\S]*>/i

function collectTextFields(question: Question): string[] {
  const fields = [question.category, question.explanation]
  if (question.type === 'structure') {
    fields.push(question.sentenceWithBlank)
    fields.push(...question.choices.map((choice) => choice.text))
  } else {
    fields.push(...question.segments.map((segment) => segment.content))
  }
  return fields
}

function main(): void {
  const raw = readFileSync(DATA_PATH, 'utf-8')
  const json: unknown = JSON.parse(raw)

  const result = questionArraySchema.safeParse(json)
  if (!result.success) {
    console.error(`✖ questions.json validation failed (${result.error.issues.length} issue(s)):`)
    for (const issue of result.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`)
    }
    process.exit(1)
  }

  const questions = result.data
  const ids = new Set<string>()
  const errors: string[] = []

  for (const question of questions) {
    if (ids.has(question.id)) {
      errors.push(`Duplicate question id: ${question.id}`)
    }
    ids.add(question.id)

    if (question.type === 'structure') {
      const hasCorrectChoice = question.choices.some(
        (choice) => choice.key === question.correctChoiceKey,
      )
      if (!hasCorrectChoice) {
        errors.push(
          `${question.id}: correctChoiceKey "${question.correctChoiceKey}" not found among choices`,
        )
      }
    } else {
      const underlineIndices = question.segments
        .filter((segment) => segment.kind === 'underline')
        .map((segment) => segment.index)
      const uniqueIndices = new Set(underlineIndices)
      if (uniqueIndices.size !== 4 || ![0, 1, 2, 3].every((i) => uniqueIndices.has(i as 0 | 1 | 2 | 3))) {
        errors.push(`${question.id}: expected exactly 4 unique underline indices (0-3)`)
      }
    }

    for (const field of collectTextFields(question)) {
      if (SUSPICIOUS_MARKUP.test(field)) {
        errors.push(`${question.id}: field contains suspicious HTML-like markup: "${field}"`)
      }
    }
  }

  if (errors.length > 0) {
    console.error(`✖ questions.json content check failed (${errors.length} issue(s)):`)
    for (const error of errors) {
      console.error(`  - ${error}`)
    }
    process.exit(1)
  }

  console.log(`✔ questions.json is valid (${questions.length} questions)`)
}

main()
