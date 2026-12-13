/**
 * @file StudyToolbar component with search and simple study-mode controls.
 */

import { Search, Table2, PanelsTopLeft } from 'lucide-react'

type ViewMode = 'table' | 'cards'

interface StudyToolbarProps {
  /** Current search keyword. */
  keyword: string
  /** Called when user types in the search box. */
  onKeywordChange: (value: string) => void
  /** Current view mode: table or card-based. */
  mode: ViewMode
  /** Called when user switches view mode. */
  onModeChange: (mode: ViewMode) => void
  /** Whether to hide Chinese translations for memory practice. */
  hideChinese: boolean
  /** Called when user toggles whether to hide Chinese. */
  onHideChineseChange: (value: boolean) => void
}

/**
 * StudyToolbar provides search, view-mode toggle, and "hide Chinese" switch
 * to support different learning habits.
 */
export function StudyToolbar({
  keyword,
  onKeywordChange,
  mode,
  onModeChange,
  hideChinese,
  onHideChineseChange,
}: StudyToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-2 md:flex-1">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="按英文单词或中文释义搜索，如 family / 家庭"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none ring-blue-500 transition focus:bg-white focus:ring-2"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 md:w-auto">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onModeChange('table')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
              mode === 'table'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            表格模式
          </button>
          <button
            type="button"
            onClick={() => onModeChange('cards')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
              mode === 'cards'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <PanelsTopLeft className="h-3.5 w-3.5" />
            卡片模式
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={hideChinese}
            onChange={(e) => onHideChineseChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>背单词模式（隐藏中文）</span>
        </label>
      </div>
    </div>
  )
}