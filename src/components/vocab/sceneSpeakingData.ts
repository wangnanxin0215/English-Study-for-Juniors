/**
 * @file sceneSpeakingData.ts
 * @description Scene-based speaking prompt definitions used by
 * SceneSpeakingPractice so that scene learning can share the same
 * practice pattern as the IELTS speaking module.
 */

export type SceneId = 'L1' | 'L2' | 'L3' | 'L4'

/**
 * Describes a single scene-based speaking prompt.
 */
export interface SceneSpeakingTopic {
  /** Unique id. */
  id: string
  /** Scene code, e.g. L1 家庭与日常起居. */
  sceneId: SceneId
  /** Human-readable scene name. */
  sceneName: string
  /** Main question learner should answer. */
  question: string
  /** Optional bullet points to guide the answer. */
  bullets?: string[]
  /** Optional tips or scaffolding in Chinese. */
  tips?: string
}

/**
 * Example prompts for several key scenes.
 * You can extend this list later according to your own teaching plan.
 */
export const SCENE_SPEAKING_TOPICS: SceneSpeakingTopic[] = [
  // L1 家庭与日常起居
  {
    id: 'l1-daily-1',
    sceneId: 'L1',
    sceneName: '家庭与日常起居',
    question: 'Can you describe a usual morning in your family?',
    bullets: [
      'What time do you usually get up?',
      'What do you do after you get up?',
      'What does your family do in the morning?',
    ],
    tips: '尽量用一般现在时（I usually..., My parents often...），多用 first, then, after that 来连句。',
  },
  {
    id: 'l1-daily-2',
    sceneId: 'L1',
    sceneName: '家庭与日常起居',
    question: 'Who do you live with? What do you like doing with them at home?',
    bullets: [
      'Who are your family members?',
      'What activities do you usually do together?',
      'Explain why you enjoy doing these things.',
    ],
  },

  // L2 饮食、餐饮与购物
  {
    id: 'l2-food-1',
    sceneId: 'L2',
    sceneName: '饮食、餐饮与购物',
    question: 'What do you usually have for breakfast?',
    bullets: [
      'Talk about food or drinks you have.',
      'Is it healthy? Why or why not?',
      'Who makes breakfast for you?',
    ],
    tips: '可以用 first / usually / sometimes 等频率副词，也可以补充 at weekend 的不同吃法。',
  },
  {
    id: 'l2-food-2',
    sceneId: 'L2',
    sceneName: '饮食、餐饮与购物',
    question: 'Describe a restaurant you like.',
    bullets: [
      'Where it is',
      'What kind of food it serves',
      'Who you usually go there with',
      'Why you like this restaurant',
    ],
  },

  // L3 衣着、外貌与个人物品
  {
    id: 'l3-clothes-1',
    sceneId: 'L3',
    sceneName: '衣着、外貌与个人物品',
    question: 'What do you usually wear to school?',
    bullets: [
      'Talk about your school uniform or usual clothes.',
      'Do you like them? Why / why not?',
      'What do your classmates usually wear?',
    ],
  },
  {
    id: 'l3-clothes-2',
    sceneId: 'L3',
    sceneName: '衣着、外貌与个人物品',
    question: 'Describe your favourite clothes or shoes.',
    bullets: [
      'What they look like (colour, size, style)',
      'When you usually wear them',
      'Why they are your favourite',
    ],
    tips: '注意用一般现在时和一些形容词（comfortable, beautiful, cheap, expensive 等）。',
  },

  // L4 交通出行与旅游
  {
    id: 'l4-travel-1',
    sceneId: 'L4',
    sceneName: '交通出行与旅游',
    question: 'How do you usually go to school?',
    bullets: [
      'Do you walk, ride a bike, or take a bus?',
      'How long does it take?',
      'Do you like your way to school? Why / why not?',
    ],
  },
  {
    id: 'l4-travel-2',
    sceneId: 'L4',
    sceneName: '交通出行与旅游',
    question: 'Describe a trip you enjoyed.',
    bullets: [
      'Where you went',
      'Who you went with',
      'How you traveled (by bus, by train, etc.)',
      'What you did there and how you felt',
    ],
    tips: '可以用一般过去时（went, saw, had 等），最后一两句说感受（excited, relaxed, tired but happy 等）。',
  },
]

/**
 * Distinct scene ids in stable display order.
 */
export const SCENE_IDS_IN_ORDER: SceneId[] = Array.from(
  new Set(SCENE_SPEAKING_TOPICS.map((t) => t.sceneId)),
) as SceneId[]

/**
 * Helper map from scene id to its display name.
 */
export const SCENE_NAME_BY_ID: Record<SceneId, string> = SCENE_SPEAKING_TOPICS.reduce(
  (acc, topic) => {
    if (!acc[topic.sceneId]) {
      acc[topic.sceneId] = topic.sceneName
    }
    return acc
  },
  {} as Record<SceneId, string>,
)