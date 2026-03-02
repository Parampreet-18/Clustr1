// ─── Users ──────────────────────────────────────────────────────────────────
export const currentUser = {
  id: 'u0',
  name: 'Jakob Botosh',
  handle: '@jakobbtsh',
  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=jakob&backgroundColor=b6e3f4',
  verified: true,
  followers: '2.3k',
  following: 235,
  posts: 80,
  skills: ['React', 'Next.js', 'TypeScript'],
  seeking: ['Spanish', 'Photography'],
}

export const stories = [
  { id: 's1', name: 'Your Story', avatar: currentUser.avatar, isOwn: true },
  { id: 's2', name: 'Justin Rosser',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=justin&backgroundColor=ffd5dc' },
  { id: 's3', name: 'Davis Dorwart',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=davis&backgroundColor=c0eb75' },
  { id: 's4', name: 'Randy Saris',    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=randy&backgroundColor=b4f0e0' },
  { id: 's5', name: 'Charlie Press',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=charlie&backgroundColor=ffefd5' },
  { id: 's6', name: 'Zaire Herwitz',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=zaire&backgroundColor=e8d5f0' },
  { id: 's7', name: 'Talan Philips',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=talan&backgroundColor=d5e8ff' },
  { id: 's8', name: 'Corey Gouse',    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=corey&backgroundColor=fff0b3' },
]

// ─── Posts ───────────────────────────────────────────────────────────────────
// type: 'query' | 'teach' | 'discuss' | 'learn'
export const posts = [
  {
    id: 'p1',
    type: 'query',
    author: {
      name: 'Cameron Williamson',
      handle: '@cameronw',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=cameron&backgroundColor=ffd5dc',
      role: 'UI/UX Designer',
      verified: true,
    },
    title: 'Looking to learn Framer Motion animations for React — where do I start?',
    body: "I've been doing static UI for 2 years but want to add fluid animations. Tried a few tutorials but they felt outdated. Is there anyone here who's good at Framer Motion and would be happy to walk me through the basics? Happy to return the favour with Figma tips! 🎨",
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    ],
    skills: ['Framer Motion', 'React', 'Animations'],
    offering: ['Figma'],
    likes: 30,
    comments: 12,
    shares: 5,
    time: '14 Aug at 4:21 PM',
    liked: true,
    saved: false,
  },
  {
    id: 'p2',
    type: 'teach',
    author: {
      name: 'Terry Lipshutz',
      handle: '@terryl',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=terry&backgroundColor=c0eb75',
      role: 'Full-Stack Engineer · 8 yrs',
      verified: false,
    },
    title: "I'll teach Node.js + Express API design — free for 4 motivated beginners",
    body: '8 years building backends. Ready to do 4 weekly 1-hour sessions covering REST API design, middleware, auth with JWT, and deployment. Completely free. Just bring curiosity. Would love someone who can help me improve my public speaking / content creation in return 🙏',
    images: [
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    ],
    skills: ['Node.js', 'Express', 'REST APIs', 'JWT Auth'],
    seeking: ['Public Speaking'],
    likes: 47,
    comments: 23,
    shares: 18,
    time: '14 Aug at 4:21 PM',
    liked: false,
    saved: false,
  },
  {
    id: 'p3',
    type: 'discuss',
    author: {
      name: 'Priya Mehta',
      handle: '@priyam',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=priya&backgroundColor=e8d5f0',
      role: 'Product Designer at Notion',
      verified: true,
    },
    title: 'Is learning Figma still worth it in 2025, or should beginners skip to coding directly?',
    body: 'I keep seeing this debate online. As someone who teaches both, I think they serve different paths. But curious what you all think — especially those who recently made the switch or are self-teaching. Drop your experience below! 👇',
    images: [],
    skills: ['Figma', 'UI Design', 'Career Advice', 'Frontend'],
    likes: 91,
    comments: 64,
    shares: 32,
    time: '13 Aug',
    liked: false,
    saved: true,
  },
  {
    id: 'p4',
    type: 'learn',
    author: {
      name: 'James Obi',
      handle: '@jamesobi',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=james&backgroundColor=b4f0e0',
      role: 'Music Producer · Lagos',
      verified: false,
    },
    title: 'Trying to learn Python for data analysis — completely lost on where to begin',
    body: 'I have a music production background and understand logic and structure. But every Python tutorial I find online assumes I know what a terminal is. Can anyone recommend a resource or even mentor me for a few sessions? Can trade music production / beatmaking lessons!',
    images: [],
    skills: ['Python', 'Data Analysis'],
    offering: ['Music Production', 'Ableton'],
    likes: 34,
    comments: 19,
    shares: 7,
    time: '12 Aug',
    liked: false,
    saved: false,
  },
]

// ─── Messages ────────────────────────────────────────────────────────────────
export const messages = [
  { id: 'm1', name: 'Roger Korsgaard', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=roger&backgroundColor=b6e3f4',  preview: 'Sure! Let\'s schedule the React session', time: '2m',  unread: 2, online: false },
  { id: 'm2', name: 'Terry Torff',     avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=terry2&backgroundColor=ffd5dc', preview: 'Can you share the Figma file?',           time: '1h',  unread: 0, online: true  },
  { id: 'm3', name: 'Angel Bergson',   avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=angel&backgroundColor=c0eb75',  preview: 'Thanks for the Python tips! 🙏',          time: '3h',  unread: 0, online: true  },
  { id: 'm4', name: 'Emerson Gouse',   avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=emerson&backgroundColor=b4f0e0',preview: "When's the next session?",                time: '5h',  unread: 0, online: false },
  { id: 'm5', name: 'Corey Baptista',  avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=corey2&backgroundColor=ffefd5', preview: 'Loved the design walkthrough!',            time: '1d',  unread: 0, online: false },
]

// ─── Events ──────────────────────────────────────────────────────────────────
export const events = [
  { id: 'e1', icon: 'Monitor', title: 'Design System Collaboration', sub: 'Thu · Harpoon Mall, YK' },
  { id: 'e2', icon: 'Globe', title: 'Web Dev 2.0 Meetup',          sub: 'Yoshkar-Ola, Russia'    },
  { id: 'e3', icon: 'Cake', title: "Prada's Invitation Birthday", sub: 'Sat · Private event'    },
]

// ─── Suggested Teachers ──────────────────────────────────────────────────────
export const suggestedTeachers = [
  { id: 't1', name: 'Zain Culhane',   avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=zain&backgroundColor=e8d5f0',   skill: 'Python · Data Science · ML'  },
  { id: 't2', name: 'Randy Lipshutz', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=randyl&backgroundColor=b4f0e0', skill: 'Photography · Lightroom'      },
  { id: 't3', name: 'Craig Botosh',   avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=craig&backgroundColor=ffd5dc',  skill: 'Spanish · French · Linguistics'},
  { id: 't4', name: 'Lena Stanton',   avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=lena2&backgroundColor=fff0b3',  skill: 'Music Theory · Piano'         },
]

// ─── Nav Pages ───────────────────────────────────────────────────────────────
export const likedPages = [
  { id: 'pg1', icon: 'Palette', bg: '#EEF3FF', name: 'UI/UX Community'    },
  { id: 'pg2', icon: 'Code', bg: '#E6F9F2', name: 'Web Designer'       },
  { id: 'pg3', icon: 'Target', bg: '#FFF0EA', name: 'Dribbble Community' },
  { id: 'pg4', icon: 'Box', bg: '#F0EAFF', name: 'Behance'            },
]