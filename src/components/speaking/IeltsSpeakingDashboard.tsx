/**
 * @file IeltsSpeakingDashboard: composition of vocabulary card,
 * IELTS speaking practice card and pronunciation card with a right
 * sidebar showing simple progress for the Home page speaking tab.
 */

import { useMemo, useState } from 'react'
import { IeltsVocabularyCard, IELTS_WORDS, type IeltsWord } from './IeltsVocabularyCard'
import { PronunciationCard } from './PronunciationCard'
import { SpeakingProgressSidebar } from './SpeakingProgressSidebar'
import { SpeakingPractice } from './SpeakingPractice'

/**
 * IeltsSpeakingDashboard arranges:
 * - top-left: IELTS vocabulary brushing card
 * - middle-left: IELTS speaking practice (existing SpeakingPractice)
 * - bottom-left: pronunciation follow-reading card
 * - right: progress sidebar with simple tips
 */
export function IeltsSpeakingDashboard() {
  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [masteredIds, setMasteredIds] = useState<string[]>([])

  const handleToggleMastered = (id: string) => {
    setMasteredIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const totalWords = IELTS_WORDS.length
  const safeIndex = totalWords === 0 ? 0 : Math.min(Math.max(currentIndex, 0), totalWords - 1)

  const currentWord: IeltsWord | null = useMemo(() => {
    if (totalWords === 0) return null
    return IELTS_WORDS[safeIndex]
  }, [safeIndex, totalWords])

  return (
    <section
      aria-label="IELTS 词汇与口语综合练习"
      className="rounded-2xl bg-white/60 p-4 shadow-sm ring-1 ring-slate-200/60"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">IELTS 词汇 ＋ 口语综合练习</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            左侧按「词汇 → 题目输出 → 跟读」流程训练，右侧查看进度与复习建议。
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <IeltsVocabularyCard
            words={IELTS_WORDS}
            index={currentIndex}
            onIndexChange={setCurrentIndex}
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
          />

          {/* Existing IELTS-style speaking practice card */}
          <SpeakingPractice />

          <PronunciationCard word={currentWord} />
        </div>

        <SpeakingProgressSidebar
          totalWords={totalWords}
          currentWordIndex={safeIndex}
          masteredCount={masteredIds.length}
        />
      </div>
    </section>
  )
}
