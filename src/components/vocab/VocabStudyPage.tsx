/**
 * @file VocabStudyPage.tsx
 * @description Main scene-based vocabulary learning page. It shows a
 * simple scene selector, core vocabulary list and a scene-based
 * speaking practice card that shares the same interaction pattern as
 * the IELTS speaking practice.
 */

import { useMemo, useState } from 'react'
import { SceneSpeakingPractice } from './SceneSpeakingPractice'
import type { SceneId } from './sceneSpeakingData'

/**
 * Describes a single vocabulary scene.
 */
interface SceneMeta {
  /** Scene code, e.g. L1. */
  code: SceneId
  /** Chinese scene name. */
  name: string
  /** Brief description or teaching focus. */
  description: string
}

/**
 * Describes a single vocabulary item tied to a scene.
 */
interface SceneWord {
  /** Unique id. */
  id: string
  /** Scene code this word belongs to. */
  sceneCode: SceneId
  /** English word or phrase. */
  term: string
  /** Part of speech, e.g. n., v., adj. */
  pos: string
  /** Chinese meaning. */
  meaningZh: string
  /** Optional usage tip or collocation. */
  tip?: string
}

/**
 * Example scenes (subset aligned with the official scene classification).
 */
const SCENES: SceneMeta[] = [
  {
    code: 'L1',
    name: '家庭与日常起居',
    description: '家庭成员、房间与日常作息（get up, clean, cook 等）。',
  },
  {
    code: 'L2',
    name: '饮食、餐饮与购物',
    description: '食物、饮料、餐馆与购物表达（order, price, cheap 等）。',
  },
  {
    code: 'L3',
    name: '衣着、外貌与个人物品',
    description: '衣服、外貌与个人物品（uniform, glasses, wear 等）。',
  },
  {
    code: 'L4',
    name: '交通出行与旅游',
    description: '交通方式、出行与旅游（bus, ticket, travel 等）。',
  },
]

/**
 * Example vocabulary items (small subset from the official list).
 * You can later replace / extend this using your own data module.
 */
const WORDS: SceneWord[] = [
  // L1 家庭与日常起居
  {
    id: 'family',
    sceneCode: 'L1',
    term: 'family',
    pos: 'n.',
    meaningZh: '家庭；家人',
    tip: 'family member / family tree',
  },
  {
    id: 'parent',
    sceneCode: 'L1',
    term: 'parent',
    pos: 'n.',
    meaningZh: '父亲（或母亲）；家长',
    tip: "parents' meeting",
  },
  {
    id: 'bedroom',
    sceneCode: 'L1',
    term: 'bedroom',
    pos: 'n.',
    meaningZh: '卧室',
    tip: 'tidy the bedroom',
  },

  // L2 饮食、餐饮与购物
  {
    id: 'breakfast',
    sceneCode: 'L2',
    term: 'breakfast',
    pos: 'n.',
    meaningZh: '早餐',
    tip: 'have breakfast',
  },
  {
    id: 'restaurant',
    sceneCode: 'L2',
    term: 'restaurant',
    pos: 'n.',
    meaningZh: '餐馆',
    tip: 'a Chinese restaurant',
  },
  {
    id: 'cheap',
    sceneCode: 'L2',
    term: 'cheap',
    pos: 'adj.',
    meaningZh: '便宜的',
    tip: 'cheap but good',
  },

  // L3 衣着、外貌与个人物品
  {
    id: 'uniform',
    sceneCode: 'L3',
    term: 'school uniform',
    pos: 'n.',
    meaningZh: '校服',
    tip: 'wear school uniform',
  },
  {
    id: 'trousers',
    sceneCode: 'L3',
    term: 'trousers',
    pos: 'n. (pl.)',
    meaningZh: '裤子',
    tip: 'a pair of trousers',
  },
  {
    id: 'glasses',
    sceneCode: 'L3',
    term: 'glasses',
    pos: 'n. (pl.)',
    meaningZh: '眼镜',
    tip: 'wear a pair of glasses',
  },

  // L4 交通出行与旅游
  {
    id: 'bus',
    sceneCode: 'L4',
    term: 'bus',
    pos: 'n.',
    meaningZh: '公共汽车',
    tip: 'by bus / take a bus',
  },
  {
    id: 'ticket',
    sceneCode: 'L4',
    term: 'ticket',
    pos: 'n.',
    meaningZh: '票',
    tip: 'a train ticket / book a ticket',
  },
  {
    id: 'travel',
    sceneCode: 'L4',
    term: 'travel',
    pos: 'v. / n.',
    meaningZh: '旅行；出行',
    tip: 'travel around / a school trip',
  },
]

/**
 * VocabStudyPage brings together:
 * - scene selector
 * - core vocabulary list for the selected scene
 * - scene-based speaking practice card sharing the same pattern
 *   as the IELTS speaking practice.
 */
export function VocabStudyPage() {
  const [sceneCode, setSceneCode] = useState<SceneId>('L1')

  /**
   * Find meta of current scene.
   */
  const currentScene = useMemo(
    () => SCENES.find((s) => s.code === sceneCode) ?? SCENES[0],
    [sceneCode],
  )

  /**
   * Filter words for current scene.
   */
  const sceneWords = useMemo(
    () => WORDS.filter((w) => w.sceneCode === sceneCode),
    [sceneCode],
  )

  return (
    <section
      aria-label="场景词汇学习与口语练习"
      className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/70"
    >
      {/* Header and scene selector */}
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            场景词汇学习
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            先按场景集中记忆核心词，再在下方进行场景口语练习，
            形成「输入词汇 → 输出表达」的闭环。
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-full bg-slate-100 p-1 text-xs">
          {SCENES.map((scene) => (
            <button
              key={scene.code}
              type="button"
              onClick={() => setSceneCode(scene.code)}
              className={`rounded-full px-3 py-1 transition ${
                scene.code === sceneCode
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              {scene.code} · {scene.name}
            </button>
          ))}
        </div>
      </header>

      {/* Scene description + vocab list */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Left: vocabulary table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                本场景词汇（示例）
              </h3>
              <p className="mt-1 text-[11px] text-slate-500">
                场景：{currentScene.name} ·{' '}
                <span className="text-slate-400">{currentScene.description}</span>
              </p>
            </div>
            <span className="text-[11px] text-slate-400">
              词汇数量：{sceneWords.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-1 text-left text-xs text-slate-800">
              <thead>
                <tr className="text-[11px] text-slate-500">
                  <th className="px-2 py-1">单词 / 词组</th>
                  <th className="px-2 py-1">词性</th>
                  <th className="px-2 py-1">中文释义</th>
                  <th className="px-2 py-1">搭配 / 用法提示</th>
                </tr>
              </thead>
              <tbody>
                {sceneWords.map((word) => (
                  <tr
                    key={word.id}
                    className="rounded-lg bg-slate-50/70 align-top hover:bg-blue-50/60"
                  >
                    <td className="px-2 py-1 font-medium text-slate-900">
                      {word.term}
                    </td>
                    <td className="px-2 py-1 text-[11px] text-slate-500">
                      {word.pos}
                    </td>
                    <td className="px-2 py-1">{word.meaningZh}</td>
                    <td className="px-2 py-1 text-[11px] text-slate-600">
                      {word.tip ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            建议：先圈出你不熟悉的单词，尝试用它们造 1–2 个与本场景相关的句子，
            然后在下方的口语练习中尽量使用这些词。
          </p>
        </div>

        {/* Right: quick tips card */}
        <aside className="flex flex-col justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-700">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              场景学习小贴士
            </h3>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>按场景记忆词汇，更容易在真实情境中直接调用。</li>
              <li>把单词放进句子：谁（who）＋在什么场景（where）＋做什么（do）。</li>
              <li>在口语练习中刻意使用新词，可以加深记忆。</li>
            </ul>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            进阶练习：尝试用本场景的 3–5 个单词，讲一个 30–60
            秒的小故事，然后再扩展到 90–120 秒。
          </p>
        </aside>
      </div>

      {/* Scene-based speaking practice, same pattern as IELTS module */}
      <SceneSpeakingPractice activeSceneCode={sceneCode} />
    </section>
  )
}