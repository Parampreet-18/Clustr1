import { useState, useCallback } from 'react'

/** Simple toggle hook */
export function useToggle(initial = false) {
  const [value, setValue] = useState(initial)
  const toggle = useCallback(() => setValue(v => !v), [])
  return [value, toggle]
}

/** Posts state hook — manages like & save toggles locally */
export function usePosts(initialPosts) {
  const [posts, setPosts] = useState(initialPosts)

  const toggleLike = useCallback((id) => {
    setPosts(prev => prev.map(p =>
      p.id === id
        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
        : p
    ))
  }, [])

  const toggleSave = useCallback((id) => {
    setPosts(prev => prev.map(p =>
      p.id === id ? { ...p, saved: !p.saved } : p
    ))
  }, [])

  return { posts, toggleLike, toggleSave }
}