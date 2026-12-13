/**
 * @file useAudioRecorder.ts
 * @description React hook 基于浏览器 MediaRecorder 提供简单的音频录制能力：
 * start / stop / 时长 / 错误状态，并通过回调返回录音结果。
 */

import { useEffect, useRef, useState } from 'react'

/**
 * 单次录音的结果信息。
 */
export interface RecordingResult {
  /** 用于 &lt;audio&gt; 播放的本地 URL。 */
  url: string
  /** 原始音频数据 Blob。 */
  blob: Blob
  /** 录音时长（毫秒）。 */
  durationMs: number
  /** 录音创建时间。 */
  createdAt: Date
}

/**
 * useAudioRecorder 的可选配置。
 */
export interface UseAudioRecorderOptions {
  /**
   * 每次录音结束时触发的回调。
   */
  onFinish?: (result: RecordingResult) => void
}

/**
 * 基于 MediaRecorder 的音频录制 Hook。
 *
 * - 不做网络上传，只在内存中保存录音 Blob。
 * - 暴露录音状态、时长和错误信息。
 * - 通过 start / stop 控制一次录音。
 *
 * @param options 可选配置项（结束回调等）。
 */
export function useAudioRecorder(
  options?: UseAudioRecorderOptions,
): {
  isRecording: boolean
  durationMs: number
  error: string | null
  start: () => Promise<void>
  stop: () => void
  reset: () => void
} {
  const [isRecording, setIsRecording] = useState(false)
  const [durationMs, setDurationMs] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const startTimeRef = useRef<number | null>(null)
  const timerRef = useRef<number | null>(null)

  /**
   * 开始一次新的录音，会请求麦克风权限。
   */
  const start = async (): Promise<void> => {
    if (isRecording) return

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setError('当前浏览器不支持麦克风录音（缺少 mediaDevices 支持）。')
      return
    }

    if (typeof MediaRecorder === 'undefined') {
      setError('当前浏览器不支持 MediaRecorder 接口，无法录音。')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      chunksRef.current = []
      startTimeRef.current = Date.now()
      setDurationMs(0)
      setError(null)

      /**
       * 收集 MediaRecorder 推送的音频数据片段。
       */
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onerror = () => {
        setError('录音过程中发生错误，请稍后重试。')
      }

      recorder.onstop = () => {
        // 停止所有轨道，释放麦克风。
        stream.getTracks().forEach((track) => track.stop())

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)

        const startedAt =
          startTimeRef.current != null ? startTimeRef.current : Date.now()
        const endedAt = Date.now()
        const totalDuration = Math.max(0, endedAt - startedAt)

        setDurationMs(totalDuration)

        const result: RecordingResult = {
          url,
          blob,
          durationMs: totalDuration,
          createdAt: new Date(),
        }

        if (options?.onFinish) {
          options.onFinish(result)
        }
      }

      recorder.start()
      setIsRecording(true)

      // 简单的时长计时器。
      timerRef.current = window.setInterval(() => {
        if (startTimeRef.current != null) {
          setDurationMs(Date.now() - startTimeRef.current)
        }
      }, 200)
    } catch {
      setError('无法访问麦克风，请检查浏览器权限设置。')
    }
  }

  /**
   * 停止当前录音。
   */
  const stop = (): void => {
    if (!isRecording) return

    const recorder = mediaRecorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    }

    setIsRecording(false)
    startTimeRef.current = null

    if (timerRef.current != null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  /**
   * 重置错误和时长显示，不会清空之前已产生的录音结果。
   */
  const reset = (): void => {
    setDurationMs(0)
    setError(null)
  }

  // 组件卸载时清理录音器和计时器。
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }
      if (timerRef.current != null) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  return {
    isRecording,
    durationMs,
    error,
    start,
    stop,
    reset,
  }
}