/**
 * @file ScenePronunciationCard.tsx
 * @description 场景词汇跟读 / 发音练习卡片。
 * 从 VOCAB_ITEMS 中按当前场景筛选词汇，提供：
 * - 单词基础信息表
 * - 每个词的一条「安全模板」英文例句 + 中文提示
 * - 简单的示范朗读 + 跟读录音功能
 */

import { useMemo, useState } from 'react'
import { Mic, Volume2 } from 'lucide-react'
import type { SceneId } from './sceneSpeakingData'
import { VOCAB_ITEMS, type VocabItem } from './data'
import {
  useAudioRecorder,
  type RecordingResult,
} from '../../hooks/useAudioRecorder'

/**
 * 使用浏览器 SpeechSynthesis API 朗读英文文本。
 * 不支持时静默失败。
 *
 * @param text 需要朗读的英文文本。
 */
function speakEnglish(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.95
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

/**
 * ScenePronunciationCard 的 Props。
 */
export interface ScenePronunciationCardProps {
  /**
   * 当前场景 ID（如 'L1'、'L2'），用于从 VOCAB_ITEMS 中筛选数据。
   */
  sceneId: SceneId
}

/**
 * 扩展后的录音结构，用于跟读练习。
 */
interface PronunciationRecording extends RecordingResult {
  /** 当前录音对应的单词或短语。 */
  word: string
  /** 列表渲染用的本地 ID。 */
  id: string
}

/**
 * 支持可选「例句」字段的词汇项扩展类型。
 * 如果 VOCAB_ITEMS 中没有提供，后续逻辑会按模板自动生成简单例句。
 */
type ExtendedVocabItem = VocabItem & {
  sentenceEn?: string
  sentenceZh?: string
}

/**
 * 一个词汇项的一组中英例句。
 */
interface ExampleSentencePair {
  /** 英文完整例句，用于 TTS + 跟读。 */
  en: string
  /** 对应的中文提示。 */
  zh: string
}

/**
 * 简单解析词性，归类为名词 / 动词 / 形容词 / 短语 / 其他。
 *
 * @param pos 词性字符串（如 'n.', 'v. / n.', 'adj.', 'phr.'）。
 */
function detectWordCategory(pos: string): 'noun' | 'verb' | 'adjective' | 'phrase' | 'other' {
  const lower = pos.toLowerCase()
  if (lower.includes('phr')) return 'phrase'
  if (lower.includes('v')) return 'verb'
  if (lower.includes('adj')) return 'adjective'
  if (lower.includes('n')) return 'noun'
  return 'other'
}

/**
 * 从词条中取出「主词」，通常是斜杠前的第一个英文单词或短语。
 *
 * @param rawWord 原始 word 字段，例如 "apple / banana / orange"。
 */
function extractBaseWord(rawWord: string): string {
  const mainPart = rawWord.split('/')[0] ?? rawWord
  return mainPart.trim()
}

/**
 * 基于词汇项信息生成一组例句。
 * 只使用非常简单的语法安全模板，避免自动拼接出错误句子。
 *
 * 规则优先级：
 * 1. 若数据本身提供了 sentenceEn / sentenceZh，则直接使用。
 * 2. 针对部分高频词（如 arrive）给专门例句。
 * 3. 否则按名词 / 动词 / 形容词 / 短语等类别选择模板。
 *
 * @param item 词汇项。
 */
function buildExampleSentence(item: ExtendedVocabItem): ExampleSentencePair {
  // 1. 优先使用数据内置例句（如果将来补充了）
  if (item.sentenceEn) {
    return {
      en: item.sentenceEn,
      zh:
        item.sentenceZh ??
        `例句中使用了「${item.word}」这个词，请注意它在句中的位置和用法。`,
    }
  }

  const baseWord = extractBaseWord(item.word)
  const translation = item.translation
  const lowerBase = baseWord.toLowerCase()

  // 2. 针对少数词给定固定的、更自然的例句
  if (lowerBase === 'arrive') {
    return {
      en: 'I arrived in Beijing yesterday morning.',
      zh: '我昨天早上抵达了北京。',
    }
  }

  const category = detectWordCategory(item.pos)

  // 3. 按类别选择安全模板句
  if (category === 'verb') {
    const verbPhrase = baseWord.replace(/one's/gi, 'my').trim()
    const sentenceEn = `I often ${verbPhrase} after school.`
    return {
      en: sentenceEn,
      zh: `例句在「放学后」这个熟悉场景中使用了动词短语「${verbPhrase}」，帮助你记住它表示「${translation}」。`,
    }
  }

  if (category === 'adjective') {
    const sentenceEn = `I feel very ${lowerBase} today.`
    return {
      en: sentenceEn,
      zh: `例句用形容词「${baseWord}」来描述一天的感受，帮助你记住它表示「${translation}」。`,
    }
  }

  if (category === 'noun') {
    const sentenceEn = `We talked about the ${lowerBase} in class today.`
    return {
      en: sentenceEn,
      zh: `例句把名词「${baseWord}」放在课堂讨论的语境中，帮助你在真实句子里记住它表示「${translation}」。`,
    }
  }

  if (category === 'phrase') {
    const sentenceEn = `This phrase "${baseWord}" is very useful in daily conversation.`
    return {
      en: sentenceEn,
      zh: `例句提醒你：短语「${baseWord}」在日常对话中非常常用，含义是「${translation}」。`,
    }
  }

  // 4. 兜底模板：保证语法正确，同时再次呈现该词
  const sentenceEn = `This sentence uses the word "${baseWord}".`
  return {
    en: sentenceEn,
    zh: `这个例句只是为了让你在完整句子中再次看到「${baseWord}」，巩固它表示「${translation}」。`,
  }
}

/**
 * 场景词汇跟读 / 发音练习卡片：
 * - 左侧：当前场景的核心词汇表
 * - 右侧：当前选中词的含义、简单例句 + 录音跟读
 */
export function ScenePronunciationCard(
  props: ScenePronunciationCardProps,
): JSX.Element {
  const { sceneId } = props

  // 当前场景下的全部词汇项。
  const sceneItems: VocabItem[] = useMemo(
    () => VOCAB_ITEMS.filter((item) => item.sceneId === sceneId),
    [sceneId],
  )

  // 当前高亮的词汇序号（使用 serial）。
  const [activeSerial, setActiveSerial] = useState<number | null>(null)

  // 选中的词汇项。
  const activeItem: VocabItem | null = useMemo(() => {
    if (sceneItems.length === 0) return null
    if (activeSerial == null) return sceneItems[0]
    return sceneItems.find((item) => item.serial === activeSerial) ?? sceneItems[0]
  }, [activeSerial, sceneItems])

  // 最近的跟读录音列表。
  const [recordings, setRecordings] = useState<PronunciationRecording[]>([])

  const {
    isRecording,
    durationMs,
    error,
    start,
    stop,
    reset,
  } = useAudioRecorder({
    onFinish: (result: RecordingResult) => {
      if (!activeItem) return
      const rec: PronunciationRecording = {
        ...result,
        word: activeItem.word,
        id: `${result.createdAt.getTime()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
      }
      setRecordings((prev) => {
        const next = [rec, ...prev]
        // 仅保留最近 5 条，避免列表过长。
        return next.slice(0, 5)
      })
    },
  })

  /**
   * 当前词条对应的中英例句（用于「完整句子跟读」）。
   */
  const exampleSentence: ExampleSentencePair | null = useMemo(() => {
    if (!activeItem) return null
    return buildExampleSentence(activeItem as ExtendedVocabItem)
  }, [activeItem])

  /**
   * 朗读当前词条的「单词」。
   *
   * @param item 词汇项。
   */
  const handlePlayWord = (item: VocabItem): void => {
    const phrase = extractBaseWord(item.word)
    speakEnglish(phrase)
  }

  /**
   * 朗读当前词条的完整例句。
   */
  const handlePlaySentence = (): void => {
    if (!exampleSentence) return
    speakEnglish(exampleSentence.en)
  }

  /**
   * 开始一次新的跟读录音。
   */
  const handleStartRecording = async (): Promise<void> => {
    reset()
    await start()
  }

  /**
   * 将毫秒转成保留 1 位小数的秒数字符串。
   *
   * @param ms 毫秒数。
   */
  const formatMsToSeconds = (ms: number): string => (ms / 1000).toFixed(1)

  if (sceneItems.length === 0) {
    return (
      <section
        aria-label="场景词汇跟读与发音练习"
        className="mt-4 rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
      >
        <header className="mb-1 flex items-center gap-2">
          <Mic className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            场景词汇跟读与发音练习
          </h2>
        </header>
        <p className="text-xs text-slate-500">
          当前场景暂未加载词汇数据，请稍后重试或选择其他场景。
        </p>
      </section>
    )
  }

  return (
    <section
      aria-label="场景词汇跟读与发音练习"
      className="mt-4 rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mic className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            场景词汇跟读与发音练习
          </h2>
        </div>
        <p className="text-[11px] text-slate-500">
          建议：先听示范朗读，再模仿跟读 3–5 遍，并记录自己的发音变化。
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* 左侧：场景词汇列表 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              本场景词汇（{sceneItems.length}）
            </span>
            <span className="text-[11px] text-slate-400">
              点击任意单词可切换右侧跟读内容
            </span>
          </div>

          <div className="max-h-52 overflow-y-auto pr-1 text-xs">
            <table className="min-w-full border-separate border-spacing-y-1 text-left text-[11px] text-slate-800">
              <thead>
                <tr className="text-[10px] text-slate-500">
                  <th className="px-2 py-1">单词 / 短语</th>
                  <th className="px-2 py-1">词性</th>
                  <th className="px-2 py-1">中文释义</th>
                </tr>
              </thead>
              <tbody>
                {sceneItems.map((item) => {
                  const isActive = activeItem?.serial === item.serial
                  return (
                    <tr
                      key={item.serial}
                      onClick={() => setActiveSerial(item.serial)}
                      className={`cursor-pointer rounded-lg align-top transition ${
                        isActive
                          ? 'bg-emerald-50/90 ring-1 ring-emerald-200'
                          : 'bg-white/80 hover:bg-slate-100/90'
                      }`}
                    >
                      <td className="px-2 py-1 font-medium text-slate-900">
                        {item.word}
                      </td>
                      <td className="px-2 py-1 text-[10px] text-slate-500">
                        {item.pos}
                      </td>
                      <td className="px-2 py-1 text-[11px] text-slate-700">
                        {item.translation}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 右侧：当前词条详情 + 示范朗读 + 跟读录音 */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 shadow-sm">
          {activeItem ? (
            <>
              <p className="mb-1 text-slate-800">
                当前跟读词：
                <span className="font-semibold text-slate-900">
                  {activeItem.word}
                </span>
                <span className="ml-1 text-[11px] text-emerald-700">
                  {activeItem.pos}
                </span>
              </p>
              <p className="mb-1 text-[11px] text-slate-600">
                中文：{activeItem.translation}
              </p>
              <p className="mb-2 text-[11px] text-slate-600">
                常用搭配 / 用法：{activeItem.collocation ?? '—'}
              </p>

              {/* 单词示范朗读 */}
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePlayWord(activeItem)}
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  听示范朗读（单词）
                </button>
                <span className="text-[11px] text-slate-500">
                  先听 1–2 遍，再录自己的跟读。
                </span>
              </div>

              {/* 完整例句跟读区域 */}
              {exampleSentence && (
                <div className="mb-3 rounded-lg bg-slate-50/90 p-2">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-800">
                      完整例句跟读
                    </span>
                    <span className="text-[11px] text-slate-500">
                      建议：先读例句含义，再跟读 3–5 遍。
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-900">
                    {exampleSentence.en}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    中文提示：{exampleSentence.zh}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlaySentence}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      听例句示范朗读
                    </button>
                    <span className="text-[11px] text-slate-500">
                      可以先跟读例句，再回到口语练习中把句型用进去。
                    </span>
                  </div>
                </div>
              )}

              {/* 跟读录音模块 */}
              <div className="rounded-lg bg-emerald-50/70 p-2">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Mic className="h-3.5 w-3.5 text-emerald-700" />
                    <span className="text-[11px] font-semibold text-slate-800">
                      语音跟读录音
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    建议：对同一个词或例句多录 2–3 次，对比发音。
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={isRecording ? stop : handleStartRecording}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium shadow-sm transition ${
                      isRecording
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    <Mic className="h-3 w-3" />
                    {isRecording ? '停止录音' : '开始录音跟读'}
                  </button>

                  <span className="text-[11px] text-slate-600">
                    本次录音时长：{formatMsToSeconds(durationMs)} s
                  </span>

                  {isRecording && (
                    <span className="text-[11px] text-emerald-700">录音中…</span>
                  )}
                </div>

                {error && (
                  <p className="mt-1 text-[11px] text-rose-600">{error}</p>
                )}

                {recordings.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] text-slate-700">
                      最近录音（最多保留 5 条，可反复回听对比）：
                    </p>
                    <ul className="space-y-1">
                      {recordings.map((rec, index) => (
                        <li
                          key={rec.id}
                          className="flex flex-col gap-1 rounded-md bg-white/80 px-2 py-1 text-[11px] text-slate-700 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium text-slate-800">
                              第 {recordings.length - index} 次 · {rec.word}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {formatMsToSeconds(rec.durationMs)} s ·{' '}
                              {rec.createdAt.toLocaleTimeString()}
                            </span>
                          </div>
                          <audio
                            controls
                            src={rec.url}
                            className="mt-1 w-full md:mt-0 md:w-40"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <p className="mt-3 text-[11px] text-slate-500">
                跟读步骤：1）先听示范朗读（单词 / 例句）；2）录制自己的发音并回听；
                3）对比多次录音的差异；4）再回到上方「场景口语练习」里，把这些词和句型用进你的回答。
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500">
              当前场景暂无可用词汇，请选择其他场景或稍后重试。
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
