/**
 * @file IeltsVocabularyCard: small IELTS-style vocabulary brushing card
 * with phonetics, meaning, example sentence and simple TTS pronunciation.
 */

import { ArrowLeft, ArrowRight, BookOpen, Headphones, Volume2 } from 'lucide-react'
import { useCallback } from 'react'

/**
 * Single IELTS-style word item used in the vocabulary card.
 */
export interface IeltsWord {
  /** Stable id for progress tracking. */
  id: string
  /** The word itself. */
  word: string
  /** Phonetic transcription. */
  phonetic: string
  /** Part of speech or word type. */
  type: string
  /** English meaning or brief gloss. */
  meaning: string
  /** Example sentence in English. */
  example: string
  /** Chinese translation of the example or gloss. */
  translation: string
}

/**
 * Small demo IELTS word list.
 * In a real project this can be extended or loaded from external data.
 */
export const IELTS_WORDS: IeltsWord[] = [
  {
    id: 'accommodation',
    word: 'accommodation',
    phonetic: '/əˌkɒməˈdeɪʃn/',
    type: 'noun',
    meaning: 'a place to live or stay, especially on holiday or for students',
    example: 'Many international students choose on-campus accommodation.',
    translation: '许多国际学生会选择住在校园宿舍。',
  },
  {
    id: 'tuition',
    word: 'tuition',
    phonetic: '/tjuˈɪʃn/',
    type: 'noun',
    meaning: 'the money you pay for being taught, especially at a college or university',
    example: 'International students usually pay higher tuition.',
    translation: '国际学生通常需要支付更高的学费。',
  },
  {
    id: 'scholarship',
    word: 'scholarship',
    phonetic: '/ˈskɒləʃɪp/',
    type: 'noun',
    meaning: 'money given to a student to help pay for their education',
    example: 'She received a scholarship for her excellent grades.',
    translation: '她因为成绩优异获得了奖学金。',
  },
  {
    id: 'clinic',
    word: 'clinic',
    phonetic: '/ˈklɪnɪk/',
    type: 'noun',
    meaning: 'a building or part of a hospital where people can get medical treatment',
    example: 'There is a student health clinic on campus.',
    translation: '校园里有一个学生健康诊所。',
  },
  {
    id: 'symptom',
    word: 'symptom',
    phonetic: '/ˈsɪmptəm/',
    type: 'noun',
    meaning: 'a change in your body that shows you are not healthy',
    example: 'What symptoms have you had so far?',
    translation: '到目前为止你有哪些症状？',
  },
  {
    id: 'destination',
    word: 'destination',
    phonetic: '/ˌdestɪˈneɪʃn/',
    type: 'noun',
    meaning: 'the place that someone is going to',
    example: 'Sydney is a popular tourist destination.',
    translation: '悉尼是一个很受欢迎的旅游目的地。',
  },
  {
    id: 'boarding-pass',
    word: 'boarding pass',
    phonetic: '/ˈbɔːdɪŋ pɑːs/',
    type: 'noun',
    meaning: 'a card that you must show before you get on a plane',
    example: 'Please keep your boarding pass with you at all times.',
    translation: '请随身保管好你的登机牌。',
  },
  {
    id: 'itinerary',
    word: 'itinerary',
    phonetic: '/aɪˈtɪnərəri/',
    type: 'noun',
    meaning: 'a detailed plan or route of a journey',
    example: 'The travel agent sent me a detailed itinerary.',
    translation: '旅行社给我发了一份详细的行程表。',
  },
]

interface IeltsVocabularyCardProps {
  /** All words that can be brushed in this card. */
  words: IeltsWord[]
  /** Currently focused word index. */
  index: number
  /** Called when user navigates to a different word index. */
  onIndexChange: (index: number) => void
  /** Ids of words that the learner has marked as "mastered" in this session. */
  masteredIds: string[]
  /** Toggle mastered state for a given word id. */
  onToggleMastered: (id: string) => void
}

/**
 * Speak a short English text via the browser's SpeechSynthesis API, if available.
 */
function speakEnglish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 1
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

/**
 * IeltsVocabularyCard shows one IELTS-style word at a time with
 * phonetic, meaning, example and quick TTS playback, plus previous/next controls.
 */
export function IeltsVocabularyCard({
  words,
  index,
  onIndexChange,
  masteredIds,
  onToggleMastered,
}: IeltsVocabularyCardProps) {
  const total = words.length
  const safeIndex = total === 0 ? 0 : Math.min(Math.max(index, 0), total - 1)
  const current = words[safeIndex]

  const isMastered = current ? masteredIds.includes(current.id) : false

  const handlePrev = useCallback(() => {
    if (total === 0) return
    const nextIndex = safeIndex === 0 ? total - 1 : safeIndex - 1
    onIndexChange(nextIndex)
  }, [onIndexChange, safeIndex, total])

  const handleNext = useCallback(() => {
    if (total === 0) return
    const nextIndex = safeIndex === total - 1 ? 0 : safeIndex + 1
    onIndexChange(nextIndex)
  }, [onIndexChange, safeIndex, total])

  const handleSpeakWord = () => {
    if (!current) return
    speakEnglish(current.word)
  }

  const handleSpeakSentence = () => {
    if (!current) return
    speakEnglish(current.example)
  }

  if (!current) {
    return (
      <section
        aria-label="IELTS vocabulary quick review"
        className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
      >
        <header className="mb-2 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">IELTS 词汇快速预览</h2>
        </header>
        <p className="text-xs text-slate-500">暂无可用词汇。</p>
      </section>
    )
  }

  return (
    <section
      aria-label="IELTS vocabulary quick review"
      className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">IELTS 词汇卡片</h2>
        </div>
        <p className="text-[11px] text-slate-500">
          {safeIndex + 1} / {total}
        </p>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              {current.word}
            </span>
            <span className="text-xs text-slate-500">{current.type}</span>
          </div>
          <p className="text-xs text-emerald-700">{current.phonetic}</p>
          <p className="mt-1 text-xs text-slate-700">{current.meaning}</p>
        </div>

        <div className="mt-2 flex flex-shrink-0 items-center gap-2 md:mt-0">
          <button
            type="button"
            onClick={handleSpeakWord}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 transition hover:border-blue-500 hover:bg-white hover:text-blue-600"
          >
            <Volume2 className="h-3.5 w-3.5" />
            单词朗读
          </button>
          <button
            type="button"
            onClick={handleSpeakSentence}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 transition hover:border-blue-500 hover:bg-white hover:text-blue-600"
          >
            <Headphones className="h-3.5 w-3.5" />
            例句朗读
          </button>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
        <p className="font-medium text-slate-800">Example</p>
        <p className="mt-1">{current.example}</p>
        <p className="mt-1 text-[11px] text-slate-500">中：{current.translation}</p>
      </div>

      <footer className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 transition hover:border-slate-400"
          >
            <ArrowLeft className="h-3 w-3" />
            上一个
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 transition hover:border-slate-400"
          >
            下一个
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastered(current.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 transition ${
            isMastered
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {isMastered ? '本词已掌握' : '标记已掌握'}
        </button>
      </footer>
    </section>
  )
}
