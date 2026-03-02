import { useEffect, useState } from 'react'
import { subscribeFeed, toggleLike, toggleSavePost } from '@/lib/db'
import { useAuth } from '@/context/AuthContext'

export function useFeed() {
  const { user, profile } = useAuth()
  const [posts, setPosts]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeFeed((livePosts) => {
      setPosts(livePosts)
      setLoading(false)
    })
    return unsub
  }, [])

  const handleToggleLike = async (postId) => {
    if (!user) return
    const post   = posts.find(p => p.id === postId)
    const isLiked = post?.likes?.includes(user.uid)
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, likes: isLiked ? p.likes.filter(id => id !== user.uid) : [...(p.likes ?? []), user.uid] }
        : p
    ))
    await toggleLike(postId, user.uid, isLiked)
  }

  const handleToggleSave = async (postId) => {
    if (!user || !profile) return
    const isSaved = profile?.savedPosts?.includes(postId)
    await toggleSavePost(user.uid, postId, isSaved)
  }

  return { posts, loading, handleToggleLike, handleToggleSave }
}
