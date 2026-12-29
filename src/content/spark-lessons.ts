import type { Lesson } from './types.ts'
import { sparkLessonsA } from './spark-lessons-a.ts'
import { sparkLessonsB } from './spark-lessons-b.ts'

/** Act "PySpark: A Billion Chai Orders" (ChaiCart Analytics), lessons K1.1 to K1.7. */
export const sparkLessons: Lesson[] = [...sparkLessonsA, ...sparkLessonsB]
