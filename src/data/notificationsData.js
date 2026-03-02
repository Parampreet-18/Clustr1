export const mockNotifications = [
  {
    id: 1,
    type: 'skill_offer',
    name: 'Sarah Chen',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=sarah&backgroundColor=ffd5dc',
    action: 'offered to teach you',
    target: 'React & Framer Motion',
    time: '2m ago',
    read: false
  },
  {
    id: 2,
    type: 'skill_request',
    name: 'Mike Johnson',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=mike&backgroundColor=c0eb75',
    action: 'wants to learn from you',
    target: 'Node.js & Express',
    time: '15m ago',
    read: false
  },
  {
    id: 3,
    type: 'teach_match',
    name: 'Emily Davis',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=emily&backgroundColor=e8d5f0',
    action: 'accepted your teaching offer for',
    target: 'Figma Basics',
    time: '1h ago',
    read: false
  },
  {
    id: 4,
    type: 'learn_match',
    name: 'Alex Thompson',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=alex&backgroundColor=b4f0e0',
    action: 'agreed to teach you',
    target: 'Python Data Analysis',
    time: '2h ago',
    read: true
  },
  {
    id: 5,
    type: 'message',
    name: 'Lisa Wang',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=lisa&backgroundColor=d5e8ff',
    action: 'sent you a message about',
    target: 'Spanish lessons',
    time: '3h ago',
    read: true
  },
  {
    id: 6,
    type: 'following',
    name: 'David Kim',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=david&backgroundColor=fff0b3',
    action: 'started following you',
    target: '',
    time: '5h ago',
    read: true
  }
]
