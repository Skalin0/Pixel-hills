import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import type { StudyModule } from '../../shared/domain.ts'

const consentFileSchema = z.object({
  version: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(160),
  paragraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(40),
})

const imageSchema = z
  .object({
    src: z
      .string()
      .regex(
        /^\/study-materials\/[a-z0-9-]+\.(svg|png|jpe?g|webp)$/,
        'Image paths must stay inside /study-materials/ and use an image extension.',
      ),
    alt: z.string().trim().min(1).max(200),
  })

const materialsFileSchema = z.object({
  title: z.string().trim().min(1).max(160),
  intro: z.string().trim().min(1).max(2000),
  sections: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(40),
        title: z.string().trim().min(1).max(160),
        paragraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(20),
        images: z.array(imageSchema).max(6),
      }),
    )
    .min(1)
    .max(12),
})

export type ConsentForm = z.infer<typeof consentFileSchema>
export type StudyMaterials = z.infer<typeof materialsFileSchema>

export class ContentError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ContentError'
  }
}

function readJsonFile(path: string): unknown {
  let text: string
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    throw new ContentError('A study content file is missing.')
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new ContentError('A study content file is not valid JSON.')
  }
}

export function readConsentForm(contentDir: string): ConsentForm {
  const parsed = consentFileSchema.safeParse(readJsonFile(join(contentDir, 'consent.json')))
  if (!parsed.success) throw new ContentError('content/consent.json does not match the expected shape.')
  return parsed.data
}

export function readStudyMaterials(contentDir: string): StudyMaterials {
  const parsed = materialsFileSchema.safeParse(readJsonFile(join(contentDir, 'study-materials.json')))
  if (!parsed.success) {
    throw new ContentError('content/study-materials.json does not match the expected shape.')
  }
  return parsed.data
}

export const STUDY_MODULES: readonly StudyModule[] = ['reaction-lab', 'biology', 'physics']

export function isStudyModule(value: string): value is StudyModule {
  return (STUDY_MODULES as readonly string[]).includes(value)
}
