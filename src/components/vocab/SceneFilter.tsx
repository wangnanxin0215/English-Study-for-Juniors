/**
 * @file SceneFilter component for switching between vocabulary scenes.
 */

import type { Scene, SceneCategory } from './data'

interface SceneFilterProps {
  /** All available scenes. */
  scenes: Scene[]
  /** Currently selected scene id. */
  value: string
  /** Callback when user selects a new scene. */
  onChange: (sceneId: string) => void
}

/**
 * SceneFilter renders grouped buttons for 生活场景 / 学术场景 so that
 * students can quickly jump to a specific communicative context.
 */
export function SceneFilter({ scenes, value, onChange }: SceneFilterProps) {
  const grouped: Record<SceneCategory, Scene[]> = {
    生活场景: scenes.filter((s) => s.category === '生活场景'),
    学术场景: scenes.filter((s) => s.category === '学术场景'),
  }

  return (
    <div className="space-y-4">
      {(['生活场景', '学术场景'] as SceneCategory[]).map((category) => (
        <div key={category}>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">{category}</h3>
            <p className="text-xs text-slate-500">
              {category === '生活场景' ? 'L1-L12' : 'A1-A12'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {grouped[category].map((scene) => {
              const isActive = scene.id === value
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onChange(scene.id)}
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition ${
                    isActive
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600'
                  }`}
                >
                  <span className="mr-1 text-[10px] font-bold">{scene.id}</span>
                  <span>{scene.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}