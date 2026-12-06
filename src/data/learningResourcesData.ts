export type LearningCategory =
  | 'Coding & CS'
  | 'Cloud & Data'
  | 'Courses & MOOCs'
  | 'Math, Science & History'
  | 'Languages'
  | 'Music, Arts & Visuals'
  | 'Skills & Reference'

export interface LearningResourceItem {
  name: string
  url: string
  description: string
  category: LearningCategory
}

export const LEARNING_RESOURCES_LIST: LearningResourceItem[] = [
  {
    name: 'Kaggle Learn',
    url: 'https://www.kaggle.com/learn',
    description: 'Practical, no-cost micro-courses to apply data science and machine learning skills immediately.',
    category: 'Cloud & Data',
  },
  {
    name: 'Google Skills',
    url: 'https://www.skills.google/',
    description: 'Free hands-on training, labs, and certifications for Google Cloud partners and beginners.',
    category: 'Cloud & Data',
  },
  {
    name: 'AWS Educate',
    url: 'https://aws.amazon.com/pt/education/awseducate/',
    description: 'Hundreds of hours of free, self-paced cloud skills training and hands-on AWS resources.',
    category: 'Cloud & Data',
  },
  {
    name: 'Wolfram|Alpha',
    url: 'https://www.wolframalpha.com/',
    description: 'Computational knowledge engine for computing step-by-step answers across math, science, engineering, and finance.',
    category: 'Math, Science & History',
  },
  {
    name: 'The Odin Project',
    url: 'https://www.theodinproject.com/',
    description: 'Free, open-source, project-based full-stack web development curriculum.',
    category: 'Coding & CS',
  },
  {
    name: 'edX',
    url: 'https://www.edx.org/',
    description: 'Online courses, certificates, and degrees from leading institutions like Harvard, MIT, Google, and Amazon.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'Roadmap.sh',
    url: 'https://roadmap.sh/',
    description: 'Community-driven career roadmaps, best practices, articles, and guides for developers.',
    category: 'Coding & CS',
  },
  {
    name: 'Exercism',
    url: 'https://exercism.org/tracks',
    description: 'Free coding practice and human mentoring across more than 50 programming languages.',
    category: 'Coding & CS',
  },
  {
    name: 'VisuAlgo',
    url: 'https://visualgo.net/en',
    description: 'Visualizes data structures and algorithms through interactive animations for self-paced CS learning.',
    category: 'Coding & CS',
  },
  {
    name: 'GeeksforGeeks',
    url: 'https://www.geeksforgeeks.org/',
    description: 'Computer science and programming articles, quizzes, and competitive/interview practice questions.',
    category: 'Coding & CS',
  },
  {
    name: 'Class Central',
    url: 'https://www.classcentral.com/',
    description: 'Search engine and review aggregator for online courses and MOOCs from top universities.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'OpenLearn',
    url: 'https://www.open.edu/openlearn/',
    description: 'Free short courses, articles, and videos from The Open University offering digital badges and certificates.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'Open Culture',
    url: 'https://www.openculture.com/',
    description: 'Directory of free cultural and educational media, including audiobooks, MOOCs, eBooks, and classic films.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'PhET Interactive Simulations',
    url: 'https://phet.colorado.edu/',
    description: 'Free interactive physics, chemistry, biology, earth science, and math simulations from CU Boulder.',
    category: 'Math, Science & History',
  },
  {
    name: 'Seeing Theory',
    url: 'https://seeing-theory.brown.edu/',
    description: 'Interactive visual introduction to probability and statistics created at Brown University.',
    category: 'Math, Science & History',
  },
  {
    name: 'BioDigital Human',
    url: 'https://human.biodigital.com/',
    description: 'Interactive 3D web platform visualizing human anatomy, diseases, and medical treatments.',
    category: 'Math, Science & History',
  },
  {
    name: 'QuickRef.ME',
    url: 'https://quickref.me/',
    description: 'Clean, searchable quick references and cheat sheets for programming languages and developer tools.',
    category: 'Coding & CS',
  },
  {
    name: 'Learn Anything',
    url: 'https://learn-anything.xyz/',
    description: 'Interactive knowledge graph connecting learners to curated resources across any subject.',
    category: 'Skills & Reference',
  },
  {
    name: 'iFixit',
    url: 'https://www.ifixit.com/',
    description: 'Community-written free repair guides and teardowns for electronics and everyday items.',
    category: 'Skills & Reference',
  },
  {
    name: 'The Pudding',
    url: 'https://pudding.cool/',
    description: 'Visual journalism publication explaining cultural and data-driven ideas through interactive essays.',
    category: 'Music, Arts & Visuals',
  },
  {
    name: 'Chronas',
    url: 'https://chronas.org/',
    description: 'Interactive historical map application with over 50 million interconnected historical data points.',
    category: 'Math, Science & History',
  },
  {
    name: 'Old Maps Online',
    url: 'https://www.oldmapsonline.org/en/history/',
    description: 'Platform for exploring world history and shifting borders through digitized historical maps.',
    category: 'Math, Science & History',
  },
  {
    name: 'My Great Learning',
    url: 'https://www.mygreatlearning.com/',
    description: 'Professional learning programs and free courses in Data Science, AI, Cloud Computing, and software.',
    category: 'Cloud & Data',
  },
  {
    name: 'Digital Defynd',
    url: 'https://digitaldefynd.com/',
    description: 'Curated directory for discovering top online courses, certifications, and tutorials.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'Mind Luster',
    url: 'https://www.mindluster.com/',
    description: 'Free certified online courses across programming, design, accounting, languages, and technology.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'LearnVern',
    url: 'https://www.learnvern.com/',
    description: 'Free online technology and business courses taught in Hindi and other Indian vernacular languages.',
    category: 'Courses & MOOCs',
  },
  {
    name: 'Coddy.Tech',
    url: 'https://coddy.tech/',
    description: 'Interactive online platform for practicing diverse programming languages with daily coding challenges.',
    category: 'Coding & CS',
  },
  {
    name: 'Cheatography',
    url: 'https://cheatography.com/',
    description: 'Huge library of free, downloadable programming, software, and study cheat sheets.',
    category: 'Skills & Reference',
  },
  {
    name: 'SoBrief',
    url: 'https://sobrief.com/',
    description: 'Free 10-minute fiction and non-fiction book summaries with audio in 40 languages.',
    category: 'Skills & Reference',
  },
  {
    name: 'Hooktheory',
    url: 'https://www.hooktheory.com/',
    description: 'Interactive learning material and software for writing melodies and understanding chord progressions.',
    category: 'Music, Arts & Visuals',
  },
  {
    name: 'Musicca',
    url: 'https://www.musicca.com/',
    description: 'Free interactive music theory exercises and tools for reading, writing, and playing music.',
    category: 'Music, Arts & Visuals',
  },
  {
    name: 'Muted.io',
    url: 'https://muted.io/',
    description: 'Interactive online music theory tools and piano references for notes, keys, chords, and scales.',
    category: 'Music, Arts & Visuals',
  },
  {
    name: 'Photoskop',
    url: 'https://photoskop.com/',
    description: 'Interactive online photography lessons and hands-on camera simulator courses.',
    category: 'Music, Arts & Visuals',
  },
  {
    name: 'Lingo Looper',
    url: 'https://www.lingolooper.com/',
    description: 'AI-powered language learning game for practicing real-life spoken conversation scenarios.',
    category: 'Languages',
  },
  {
    name: 'Little Language Lessons',
    url: 'https://labs.google/lll/',
    description: 'Google Labs experimental mini-lessons for learning practical phrases in a new language.',
    category: 'Languages',
  },
  {
    name: 'Loecsen',
    url: 'https://www.loecsen.com/',
    description: 'Accessible free online language lessons focused on speaking practical expressions from day one.',
    category: 'Languages',
  },
  {
    name: 'LingoHut',
    url: 'https://www.lingohut.com/pt',
    description: 'Free online vocabulary and pronunciation lessons across dozens of languages.',
    category: 'Languages',
  },
  {
    name: 'Staying.Fun',
    url: 'http://staying.fun/zh',
    description: 'Online Chinese language learning resource for interactive study and practice.',
    category: 'Languages',
  },
  {
    name: 'Keybr',
    url: 'https://www.keybr.com/',
    description: 'Adaptive touch-typing practice lessons that target weak keys to build speed and accuracy.',
    category: 'Skills & Reference',
  },
  {
    name: 'EdClub',
    url: 'https://www.edclub.com/',
    description: 'Interactive online learning platform featuring structured typing and foundational digital courses.',
    category: 'Skills & Reference',
  },
  {
    name: 'TypingBird',
    url: 'https://typingbird.com/',
    description: 'Free online typing games designed to build keyboard speed and accuracy.',
    category: 'Skills & Reference',
  },
  {
    name: 'DAREBEE',
    url: 'https://darebee.com/',
    description: 'Library of over 2,300 free, ad-free home workouts, exercise programs, and fitness guides.',
    category: 'Skills & Reference',
  },
]

