/**
 * @file PronunciationCard: follow-reading / pronunciation practice card.
 * Currently offers TTS demo and UI for future recording features.
 */

import { Mic, Play, Volume2 } from 'lucide-react'
import type { IeltsWord } from './IeltsVocabularyCard'

interface PronunciationCardProps {
  /** The word currently focused in the vocabulary card. */
  word: IeltsWord | null
}

/**
 * Speak English text using SpeechSynthesis when available.
 */
function speakEnglish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.95
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

/**
 * PronunciationCard shows simple follow-reading practice UI and
 * reserves space for future recording / playback features.
 */
export function PronunciationCard({ word }: PronunciationCardProps) {
  const handleModelRead = () => {
    if (!word) return
    speakEnglish(`${word.word}. ${word.example}`)
  }

  return (
    <section
      aria-label="跟读与发音练习"
      className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
    >
      <header className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mic className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold text-slate-900">跟读与发音练习</h2>
        </div>
        <p className="text-[11px] text-slate-500">建议：先听示范，再模仿录音自检</p>
      </header>

      <div className="space-y-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
        {word ? (
          <>
            <p className="text-slate-800">
              当前跟读词：<span className="font-semibold">{word.word}</span>{' '}
              <span className="ml-1 text-[11px] text-emerald-700">{word.phonetic}</span>
            </p>
            <p>{word.example}</p>
            <p className="text-[11px] text-slate-500">中：{word.translation}</p>
          </>
        ) : (
          <p className="text-slate-500">请先在上方词汇卡中选择一个单词。</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
        <button
          type="button"
          onClick={handleModelRead}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700 transition hover:border-emerald-500 hover:bg-white hover:text-emerald-700"
        >
          <Volume2 className="h-3.5 w-3.5" />
          听示范朗读
        </button>

        <button
          type="button"
          disabled
          className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-dashed border-slate-300 bg-slate-50 px-3 py-1 text-slate-400"
        >
          <Mic className="h-3.5 w-3.5" />
          录音跟读（浏览器录音功能待接入）
        </button>

        <button
          type="button"
          disabled
          className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-dashed border-slate-300 bg-slate-50 px-3 py-1 text-slate-400"
        >
          <Play className="h-3.5 w-3.5" />
          回放自我录音
        </button>
      </div>

      <p className="mt-2 text-[11px] text-slate-500">
        提示：录音与波形展示可在未来接入 MediaRecorder / WebAudio 等能力，此处仅预留 UI 与交互位置。
      </p>
    </section>
  )
}
