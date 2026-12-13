/**
 * @file VocabList component for rendering vocabulary items as table or cards.
 */

import type { VocabItem } from './data'

type ViewMode = 'table' | 'cards'

interface VocabListProps {
  /** Items to display after scene &amp; search filters. */
  items: VocabItem[]
  /** Current view mode. */
  mode: ViewMode
  /** Whether to hide Chinese translations. */
  hideChinese: boolean
}

/**
 * VocabList presents vocabulary as either a compact table (for overview)
 * or responsive cards (for individual study).
 */
export function VocabList({ items, mode, hideChinese }: VocabListProps) {
  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
        当前场景下暂无匹配的词汇。请尝试清空搜索关键词，或切换到其他场景。
      </div>
    )
  }

  if (mode === 'cards') {
    return (
      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.serial}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <header className="mb-2 flex items-baseline justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{item.word}</h3>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                {item.pos}
              </span>
            </header>
            <div className="space-y-1 text-sm">
              <p className="text-slate-700">
                <span className="mr-1 text-xs text-slate-400">中文</span>
                {hideChinese ? (
                  <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                    已隐藏，点击卡片即可在记忆后查看。
                  </span>
                ) : (
                  item.translation
                )}
              </p>
              {item.collocation && (
                <p className="text-xs text-slate-600">
                  <span className="mr-1 font-medium text-slate-500">常用搭配</span>
                  {item.collocation}
                </p>
              )}
            </div>
            <footer className="mt-3 flex items-center justify-between text-[11px]">
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                {item.theme}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                {item.level}
              </span>
            </footer>
          </article>
        ))}
      </div>
    )
  }

  // Table mode
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="max-h-[520px] overflow-auto">
        <table className="min-w-full text-left text-xs">
          <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">序号</th>
              <th className="px-3 py-2 font-medium">单词 / 词组</th>
              <th className="px-3 py-2 font-medium">词性</th>
              <th className="px-3 py-2 font-medium">中文释义</th>
              <th className="px-3 py-2 font-medium">常用搭配 / 用法</th>
              <th className="px-3 py-2 font-medium">主题语境</th>
              <th className="px-3 py-2 font-medium">掌握层级</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700">
            {items.map((item) => (
              <tr key={item.serial} className="hover:bg-slate-50/80">
                <td className="whitespace-nowrap px-3 py-2 text-slate-500">
                  {item.serial}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-900">
                  {item.word}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                  {item.pos}
                </td>
                <td className="px-3 py-2 text-slate-800">
                  {hideChinese ? (
                    <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                      已隐藏（背单词模式）
                    </span>
                  ) : (
                    item.translation
                  )}
                </td>
                <td className="px-3 py-2 text-slate-600">
                  {item.collocation ?? '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-emerald-700">
                  {item.theme}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                  {item.level}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}