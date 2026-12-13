/**
 * @file SceneSpeakingPractice.tsx
 * @description 场景口语练习组件：支持场景切换、随机话题、计时器、
 * 笔记区 + 语音回答录音，以及下方的场景词汇跟读与发音练习卡片。
 */

import { useEffect, useMemo, useState } from 'react'
import { Clock, Mic, RefreshCcw, StickyNote } from 'lucide-react'
import {
  SCENE_IDS_IN_ORDER,
  SCENE_NAME_BY_ID,
  SCENE_SPEAKING_TOPICS,
  type SceneId,
  type SceneSpeakingTopic,
} from './sceneSpeakingData'
import { ScenePronunciationCard } from './ScenePronunciationCard'
import {
  useAudioRecorder,
  type RecordingResult,
} from '../../hooks/useAudioRecorder'

/**
 * 简单的倒计时 Hook，用于口语练习计时。
 *
 * @param initialSeconds 初始秒数，只在第一次初始化时使用。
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
   * 以给定时长重启计时。
   *
   * @param duration 需要倒计时的秒数。
   */
  const start = (duration: number) => {
    setSeconds(duration)
    setRunning(true)
  }

  /**
   * 停止计时。
   */
  const stop = () => {
    setRunning(false)
  }

  return { seconds, running, start, stop }
}

/**
 * SceneSpeakingPractice 组件的 Props。
 */
export interface SceneSpeakingPracticeProps {
  /**
   * 外部传入的当前场景编码（如 L1、L2），用于与词汇列表联动。
   */
  activeSceneCode?: SceneId
}

/**
 * 场景口语练习组件。
 *
 * - 场景切换：L1 / L2 / ...
 * - 话题：按场景过滤，支持随机抽题
 * - 计时器：可选 30/60/90/120 秒
 * - 笔记区：记录要点
 * - 语音回答：在笔记区下方进行录音与回放
 * - 场景词汇跟读与发音练习：底部接入 ScenePronunciationCard
 */
export function SceneSpeakingPractice(
  props: SceneSpeakingPracticeProps,
): JSX.Element {
  const { activeSceneCode } = props

  const [scene, setScene] = useState<SceneId>(SCENE_IDS_IN_ORDER[0] ?? 'L1')
  const [currentTopic, setCurrentTopic] = useState<SceneSpeakingTopic | null>(
    null,
  )
  const [note, setNote] = useState<string>('')

  const [duration, setDuration] = useState<number>(60)
  const { seconds, running, start, stop } = useCountdown(duration)

  /**
   * 最近一次语音回答录音结果。
   */
  const [answerRecording, setAnswerRecording] =
    useState<RecordingResult | null>(null)

  const {
    isRecording: isAnswerRecording,
    durationMs: answerDurationMs,
    error: answerRecordError,
    start: startAnswerRecording,
    stop: stopAnswerRecording,
    reset: resetAnswerRecorder,
  } = useAudioRecorder({
    onFinish: (result) => {
      setAnswerRecording(result)
    },
  })

  /**
   * 如果外部传入 activeSceneCode，则与本地场景保持同步。
   */
  useEffect(() => {
    if (
      activeSceneCode &&
      activeSceneCode !== scene &&
      SCENE_IDS_IN_ORDER.includes(activeSceneCode)
    ) {
      setScene(activeSceneCode)
      setNote('')
      setAnswerRecording(null)
      resetAnswerRecorder()
    }
  }, [activeSceneCode, scene, resetAnswerRecorder])

  /**
   * 当前场景下可用的话题列表。
   */
  const sceneTopics = useMemo(
    () => SCENE_SPEAKING_TOPICS.filter((t) => t.sceneId === scene),
    [scene],
  )

  /**
   * 从当前场景中随机抽取一个话题。
   */
  const pickRandom = () => {
    if (sceneTopics.length === 0) return
    const index = Math.floor(Math.random() * sceneTopics.length)
    const topic = sceneTopics[index]
    setCurrentTopic(topic)
    setNote('')
    setAnswerRecording(null)
    resetAnswerRecorder()
  }

  /**
   * 场景变化时，如果当前话题不匹配，则自动抽取一个新话题。
   */
  useEffect(() => {
    if (!currentTopic || currentTopic.sceneId !== scene) {
      pickRandom()
    }
    // pickRandom 已引用 sceneTopics，会随 scene 更新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene])

  /**
   * 触发计时开始。
   */
  const handleStartTimer = () => {
    start(duration)
  }

  /**
   * 停止计时。
   */
  const handleStopTimer = () => {
    stop()
  }

  /**
   * 将秒数格式化为 mm:ss 字符串。
   *
   * @param value 需要格式化的秒数。
   */
  const formatSeconds = (value: number) => {
    const m = Math.floor(value / 60)
    const s = value % 60
    return `${m.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`
  }

  /**
   * 开始一轮新的语音回答录音，会重置上一次结果。
   */
  const handleStartAnswerRecording = async () => {
    resetAnswerRecorder()
    setAnswerRecording(null)
    await startAnswerRecording()
  }

  /**
   * 将毫秒转换为带一位小数的秒字符串。
   *
   * @param ms 毫秒数。
   */
  const formatMsToSeconds = (ms: number) => (ms / 1000).toFixed(1)

  return (
    <section
      aria-label="场景口语练习"
      className="mt-6 rounded-2xl bg-white/60 p-4 shadow-sm ring-1 ring-slate-200/60"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            场景听力 ＋ 口语练习
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            先根据当前场景回顾关键词，再用英文回答问题。练习时可以先默读题目，再开口作答，
            模拟 IELTS 口语的问答流程。
          </p>
        </div>

        {/* 场景切换 + 随机话题 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-slate-100 p-0.5 text-xs">
            {SCENE_IDS_IN_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setScene(id)}
                className={`rounded-full px-3 py-1 transition ${
                  id === scene
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {id} · {SCENE_NAME_BY_ID[id]}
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

      {/* 上半部分：话题卡片 + 计时器 + 笔记 + 语音回答 */}
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* 话题卡片 */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <header className="mb-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                场景 {scene} · {SCENE_NAME_BY_ID[scene]}
              </span>
              <span className="text-[11px] text-slate-400">
                话题数量：{sceneTopics.length}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              {currentTopic?.question ?? '点击“随机话题”开始练习'}
            </h3>
          </header>

          {currentTopic && (
            <div className="space-y-3 text-sm text-slate-800">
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

        {/* 右侧：计时器 + 笔记 + 语音回答录音 */}
        <div className="flex flex-col gap-3">
          {/* 计时器面板 */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-semibold text-slate-800">
                  练习计时器
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                建议：简短回答 45–60s，完整描述 90–120s
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-lg font-semibold text-slate-900">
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

          {/* 笔记区 + 语音回答录音 */}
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
              placeholder="在这里写下你要用到的关键词、句型或结构（开头-主体-结尾），然后根据提示开口作答。"
              className="min-h-[120px] w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 outline-none ring-blue-500 transition focus:bg-white focus:ring-2"
            />

            {/* 语音回答录音区 */}
            <div className="mt-3 rounded-lg bg-slate-50/80 p-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Mic className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-[11px] font-semibold text-slate-800">
                    语音回答（录音）
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  建议：先构思要点，再录 1–2 遍完整回答
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={
                    isAnswerRecording
                      ? stopAnswerRecording
                      : handleStartAnswerRecording
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium shadow-sm transition ${
                    isAnswerRecording
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <Mic className="h-3 w-3" />
                  {isAnswerRecording ? '停止录音' : '开始录音回答'}
                </button>

                <span className="text-[11px] text-slate-600">
                  时长：{formatMsToSeconds(answerDurationMs)} s
                </span>

                {isAnswerRecording && (
                  <span className="text-[11px] text-emerald-600">录音中…</span>
                )}
              </div>

              {answerRecordError && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {answerRecordError}
                </p>
              )}

              {answerRecording && (
                <div className="mt-2 space-y-1 text-[11px] text-slate-700">
                  <p>
                    最近一次录音：
                    {answerRecording.createdAt.toLocaleTimeString()} ·{' '}
                    {formatMsToSeconds(answerRecording.durationMs)} s
                  </p>
                  <audio
                    controls
                    src={answerRecording.url}
                    className="mt-1 w-full"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 下半部分：场景词汇跟读 / 发音练习卡片 */}
      <ScenePronunciationCard sceneId={scene} />
    </section>
  )
}
