/**
 * @file SpeakingPractice component providing IELTS-style speaking practice:
 * random topic selection, part filter, timer and note-taking area.
 */

import { useEffect, useMemo, useState } from 'react'
import { Clock, RefreshCcw, StickyNote } from 'lucide-react'
import {
  SPEAKING_TOPICS,
  type SpeakingPart,
  type SpeakingTopic,
} from './data'

/**
 * Simple countdown timer hook for speaking practice.
 */
function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = useState<number>(initialSeconds)
  const [running, setRunning] = useState<boolean>(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  /**
   * Start or restart the countdown.
   */
  const start = (duration: number) => {
    setSeconds(duration)
    setRunning(true)
  }

  /**
   * Stop the countdown.
   */
  const stop = () => {
    setRunning(false)
  }

  return { seconds, running, start, stop }
}

/**
 * SpeakingPractice renders:
 * - part filter (Part 1/2/3)
 * - random topic selector
 * - countdown timer
 * - note-taking textarea
 */
export function SpeakingPractice() {
  const [part, setPart] = useState<SpeakingPart>('Part 2')
  const [currentTopic, setCurrentTopic] = useState<SpeakingTopic | null>(null)
  const [note, setNote] = useState<string>('')

  const [duration, setDuration] = useState<number>(60)
  const { seconds, running, start, stop } = useCountdown(duration)

  /**
   * Topics filtered by current speaking part.
   */
  const partTopics = useMemo(
    () => SPEAKING_TOPICS.filter((t) => t.part === part),
    [part],
  )

  /**
   * Pick a random topic from current part.
   */
  const pickRandom = () => {
    if (partTopics.length === 0) return
    const index = Math.floor(Math.random() * partTopics.length)
    const topic = partTopics[index]
    setCurrentTopic(topic)
    setNote('')
  }

  // Ensure a topic is shown when part changes.
  useEffect(() => {
    if (!currentTopic || currentTopic.part !== part) {
      pickRandom()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part])

  const handleStartTimer = () => {
    start(duration)
  }

  const handleStopTimer = () => {
    stop()
  }

  const formatSeconds = (value: number) => {
    const m = Math.floor(value / 60)
    const s = value % 60
    return `${m.toString().padStart(2, '0')}:${s.toString()
      .padStart(2, '0')}`
  }

  return (
    <section
      aria-label="IELTS 口语练习"
      className="rounded-2xl bg-white/60 p-4 shadow-sm ring-1 ring-slate-200/60"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            IELTS 口语模拟练习
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            选择 Part，随机抽题，配合计时器练习连贯表达。建议模仿真实考试流程（准备 &amp; 作答）。
          </p>
        </div>

        {/* Part selector + random button */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-slate-100 p-0.5 text-xs">
            {(['Part 1', 'Part 2', 'Part 3'] as SpeakingPart[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPart(p)}
                className={`rounded-full px-3 py-1 transition ${
                  p === part
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={pickRandom}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm transition hover:border-blue-500 hover:text-blue-600"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            随机话题
          </button>
        </div>
      </div>

      {/* Main content: topic + timer + notes */}
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* Topic card */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <header className="mb-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                {currentTopic?.part ?? part}
              </span>
              <span className="text-[11px] text-slate-400">
                话题数量：{partTopics.length}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              {currentTopic?.topic ?? '点击“随机话题”开始练习'}
            </h3>
          </header>

          {currentTopic && (
            <div className="space-y-3 text-sm text-slate-800">
              <p>{currentTopic.question}</p>
              {currentTopic.bullets && currentTopic.bullets.length > 0 && (
                <ul className="list-inside list-disc space-y-1 text-xs text-slate-700">
                  {currentTopic.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {currentTopic.tips && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  提示：{currentTopic.tips}
                </p>
              )}
            </div>
          )}
        </article>

        {/* Timer + notes */}
        <div className="flex flex-col gap-3">
          {/* Timer panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-semibold text-slate-800">
                  练习计时器
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                建议：Part 1/3 45–60s，Part 2 准备 1min + 作答 2min
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-mono font-semibold text-slate-900">
                  {formatSeconds(seconds)}
                </span>
                {running && (
                  <span className="text-[11px] text-emerald-600">计时中</span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label className="flex items-center gap-1 text-slate-600">
                  时长：
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value={30}>30s</option>
                    <option value={60}>60s</option>
                    <option value={90}>90s</option>
                    <option value={120}>120s</option>
                  </select>
                </label>

                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="rounded-md bg-blue-600 px-2 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
                >
                  开始
                </button>
                <button
                  type="button"
                  onClick={handleStopTimer}
                  className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700 transition hover:border-slate-400"
                >
                  停止
                </button>
              </div>
            </div>
          </div>

          {/* Notes area */}
          <div className="flex-1 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center gap-2">
              <StickyNote className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-semibold text-slate-800">
                笔记区（要点 / 关键词）
              </span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="在这里写下关键词、句型或结构（开头-主体-结尾）"
              className="min-h-[120px] w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 outline-none ring-blue-500 transition focus:bg-white focus:ring-2"
            />
          </div>
        </div>
      </div>
    </section>
  )
}