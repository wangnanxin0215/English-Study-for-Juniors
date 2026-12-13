/**
 * @file Home page
 * @description 首页：聚焦「初中英语场景词汇学习」入口，取消单独的 IELTS 口语练习板块。
 */

import { VocabStudyPage } from '../components/vocab/VocabStudyPage'

/**
 * Home
 * @description 渲染首页横幅介绍区域，以及唯一的「场景词汇学习」主功能板块。
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Hero section */}
        <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              初中英语 · 场景词汇输入 ＋ 口语输出一体化练习
            </h1>
            <p className="mt-3 text-sm text-slate-600">
              以课标「生活场景 / 学术场景」为主线，从家庭、饮食、校园到信息技术与全球议题，帮助学生在真实语境中系统掌握核心词汇。
            </p>
            <p className="mt-2 text-xs text-slate-500">
              使用建议：先在「场景词汇学习」中集中记忆一个场景的关键词，再用页面中的跟读、口语答题卡进行输出练习，形成输入-输出闭环。
            </p>
          </div>
          <div className="hidden h-40 w-full max-w-xs overflow-hidden rounded-2xl bg-slate-900/90 md:block">
            <img
              src="https://pub-cdn.sider.ai/u/U0O9HAL5LKN/web-coder/6b1d5977b5590f88593fad78/resource/ac8959ed-06ce-4a52-9ceb-d511a1fc6f5b.jpg"
              className="h-full w-full object-cover opacity-70"
              alt="Student studying English vocabulary at a desk"
            />
          </div>
        </header>

        {/* 仅保留场景词汇学习板块，去掉 IELTS 口语练习入口 */}
        <div className="mt-8">
          <VocabStudyPage />
        </div>
      </main>
    </div>
  )
}