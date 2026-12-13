/**
 * @file Data definitions for IELTS-style speaking practice topics.
 */

export type SpeakingPart = 'Part 1' | 'Part 2' | 'Part 3'

/**
 * Describes a single IELTS-style speaking prompt.
 */
export interface SpeakingTopic {
  /** Unique id. */
  id: string
  /** IELTS speaking part (1/2/3). */
  part: SpeakingPart
  /** Short topic name. */
  topic: string
  /** Main question or cue card content. */
  question: string
  /** Optional bullet points for Part 2 cue cards. */
  bullets?: string[]
  /** Optional tips for students. */
  tips?: string
}

/**
 * Example topics for speaking practice.
 * You can expand this list later according to your own topic set.
 */
export const SPEAKING_TOPICS: SpeakingTopic[] = [
  // Part 1 – warm-up questions
  {
    id: 'p1-home-1',
    part: 'Part 1',
    topic: 'Hometown',
    question: 'Where is your hometown? What do you like about it?',
    tips: '简单介绍城市位置、大小，再说 1–2 点你喜欢的方面，比如 food / people / environment。',
  },
  {
    id: 'p1-study-1',
    part: 'Part 1',
    topic: 'Study',
    question: 'What subjects are you studying at school? Which one is your favourite?',
    tips: '先列学的几门课，再重点说一门 favorite subject，并给出原因和例子。',
  },
  {
    id: 'p1-hobby-1',
    part: 'Part 1',
    topic: 'Hobbies',
    question: 'What do you usually do in your free time?',
    tips: '用 usually / sometimes 等频率副词，描述 2–3 个活动即可。',
  },

  // Part 2 – cue cards
  {
    id: 'p2-person-1',
    part: 'Part 2',
    topic: 'A person you admire',
    question: 'Describe a person you admire.',
    bullets: [
      'Who this person is',
      'How you know this person',
      'What he/she is like',
      'And explain why you admire him/her',
    ],
    tips: '注意时态通常用一般现在 + 一般过去，最后一段重点说 why you admire.',
  },
  {
    id: 'p2-place-1',
    part: 'Part 2',
    topic: 'A place you enjoy visiting',
    question: 'Describe a place you enjoy visiting in your free time.',
    bullets: [
      'Where it is',
      'How often you go there',
      'What you usually do there',
      'And explain why you enjoy going there',
    ],
  },
  {
    id: 'p2-experience-1',
    part: 'Part 2',
    topic: 'An exciting experience',
    question: 'Describe an exciting experience you had.',
    bullets: [
      'When and where it happened',
      'Who was with you',
      'What happened',
      'And explain why it was exciting',
    ],
  },

  // Part 3 – discussion questions
  {
    id: 'p3-education-1',
    part: 'Part 3',
    topic: 'Education',
    question:
      'Do you think students today face more pressure at school than in the past? Why or why not?',
    tips: '先给出 your opinion，再用 2–3 个理由展开，比如 exams / competition / parents',
  },
  {
    id: 'p3-technology-1',
    part: 'Part 3',
    topic: 'Technology',
    question:
      'How has technology changed the way people communicate with each other?',
  },
  {
    id: 'p3-environment-1',
    part: 'Part 3',
    topic: 'Environment',
    question:
      'What can schools do to help students develop a sense of responsibility for the environment?',
  },
]