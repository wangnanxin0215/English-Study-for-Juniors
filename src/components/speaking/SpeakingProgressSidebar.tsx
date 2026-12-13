/**
 * @file SpeakingProgressSidebar: right-side panel showing simple
 * progress indicators and review tips for IELTS speaking practice.
 */

import { Check, CircleHelp, Clock3, Flame, Sparkles } from 'lucide-react'

interface SpeakingProgressSidebarProps {
  /** Total number of words available in the IELTS vocab card. */
  totalWords: number
  /** Index (0-based) of current word in the vocab list. */
  currentWordIndex: number
  /** Number of words marked as mastered in this session. */
  masteredCount: number
}

/**
 * SpeakingProgressSidebar shows light-weight session stats and
 * a couple of structured review tips.
 */
export function SpeakingProgressSidebar({
  totalWords,
  currentWordIndex,
  masteredCount,
}: SpeakingProgressSidebarProps) {
  const progress = totalWords === 0 ? 0 : Math.round((masteredCount / totalWords) * 100)

  return (
    <aside
      aria-label="口语进度与复习建议"
      className="flex h-full flex-col gap-3 rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200/70"
    >
      <header className="flex items-center gap-2">
        <Clock3 className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-semibold text-slate-900">本次练习概览</h2>
      </header>

      <div className="space-y-3 text-xs text-slate-700">
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="flex items-center justify-between text-[11px] text-slate-600">
            <span>词汇掌握进度</span>
            <span className="font-medium text-slate-800">{progress}%</span>
          </p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-500 transition-[width]"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            已标记掌握 {masteredCount} / {totalWords} 个词。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-emerald-50 px-3 py-2 text-emerald-800">
            <div className="mb-1 flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              <span className="font-semibold">建议流程</span>
            </div>
            <ul className="space-y-1">
              <li>1）词汇卡刷 3–5 个核心词；</li>
              <li>2）切到 IELTS 题目进行输出；</li>
              <li>3）最后做 1 轮跟读练习。</li>
            </ul>
          </div>

          <div className="rounded-xl bg-slate-50 px-3 py-2 text-slate-800">
            <div className="mb-1 flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-semibold">当前进度</span>
            </div>
            <p>
              当前单词序号：<span className="font-medium">{currentWordIndex + 1}</span>
            </p>
            <p>本轮建议先保证理解，再尝试脱稿复述。</p>
          </div>
        </div>

        <div className="rounded-xl bg-indigo-50 px-3 py-2 text-[11px] text-indigo-900">
          <div className="mb-1 flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-semibold">口语小贴士</span>
          </div>
          <ul className="list-inside list-disc space-y-1">
            <li>优先保证句子完整，其次再追求复杂句型。</li>
            <li>每个题目至少说满 40–60 秒，避免一句话结束。</li>
            <li>用好连接词：firstly / besides / on the other hand 等。</li>
          </ul>
        </div>

        <div className="mt-1 flex items-start gap-2 text-[11px] text-slate-500">
          <CircleHelp className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          <p>
            说明：以上进度仅为本次打开页面时的本地统计，用于辅助学生自我感知，不会持久化保存。
          </p>
        </div>
      </div>
    </aside>
  )
}
