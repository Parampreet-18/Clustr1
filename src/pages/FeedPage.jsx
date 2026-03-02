import StoriesBar from '@/components/feed/StoriesBar'
import Composer from '@/components/feed/Composer'
import SortBar from '@/components/feed/SortBar'
import PostCard from '@/components/feed/PostCard'
import { useFeed } from '@/hooks/useFeed'
import { useAuth } from '@/context/AuthContext'
import { toggleLike, toggleSavePost, createLikeNotification } from '@/lib/db'
import { Loader2, Sparkles } from 'lucide-react'

export default function FeedPage() {
  const { posts, loading } = useFeed()
  const { user, profile }  = useAuth()

  const handleLike = async (postId) => {
    if (!user) return
    const post    = posts.find(p => p.id === postId)
    const isLiked = post?.likes?.includes(user.uid)
    await toggleLike(postId, user.uid, isLiked)
    
    // Create notification for post author (if not liking own post and this is a new like)
    if (!isLiked && post?.author?.uid && post.author.uid !== user.uid) {
      await createLikeNotification({
        recipientId: post.author.uid,
        senderId: user.uid,
        senderName: profile?.displayName || user.displayName,
        senderPhoto: profile?.photoURL || user.photoURL,
        postId: post.id,
        postTitle: post.title || 'your post'
      })
    }
  }

  const handleSave = async (postId) => {
    if (!user || !profile) return
    const isSaved = profile?.savedPosts?.includes(postId)
    await toggleSavePost(user.uid, postId, isSaved)
  }

  return (
    <>
      <StoriesBar />
      <Composer />
      <SortBar />

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-brand-500" size={28} />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center mb-4">
            <Sparkles className="text-brand-500" size={24} />
          </div>
          <p className="font-display font-bold text-[18px] text-ink mb-1">No posts yet</p>
          <p className="text-ink-muted text-[14px]">Be the first to share something!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-4">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onLike={() => handleLike(post.id)}
              onSave={() => handleSave(post.id)}
              savedPostIds={profile?.savedPosts ?? []}
            />
          ))}
        </div>
      )}
    </>
  )
}