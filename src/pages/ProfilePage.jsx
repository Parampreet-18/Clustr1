import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Avatar, VerifiedIcon } from '@/components/shared'
import { useAuth } from '@/context/AuthContext'
import { getUserProfile, getUserStats, toggleFollow, checkIsFollowing, updateUserProfile } from '@/lib/db'
import { MessageCircle, X, Edit2, Save } from 'lucide-react'
import { updateProfile } from 'firebase/auth'
import { auth } from '@/firebase/config'

export default function ProfilePage() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user, profile: currentProfile, updateProfile } = useAuth()
  
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0 })
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editBio, setEditBio] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const targetUserId = userId || user?.uid
  const isOwnProfile = targetUserId === user?.uid

  useEffect(() => {
    if (!targetUserId) return
    
    async function loadProfile() {
      setLoading(true)
      const profileData = await getUserProfile(targetUserId)
      const statsData = await getUserStats(targetUserId)
      
      setProfile(profileData)
      setStats(statsData)
      
      if (!isOwnProfile && user) {
        const following = await checkIsFollowing(user.uid, targetUserId)
        setIsFollowing(following)
      }
      setLoading(false)
    }
    
    loadProfile()
  }, [targetUserId, user, isOwnProfile])

  const handleFollow = async () => {
    if (!user || isOwnProfile) return
    await toggleFollow(user.uid, targetUserId, isFollowing, currentProfile?.displayName || user.displayName, currentProfile?.photoURL || user.photoURL)
    setIsFollowing(!isFollowing)
    setStats(prev => ({
      ...prev,
      followers: isFollowing ? prev.followers - 1 : prev.followers + 1
    }))
  }

  const handleMessage = () => {
    if (!user || isOwnProfile) return
    navigate('/messages')
  }

  const handleEditProfile = () => {
    setEditName(profile.displayName || '')
    setEditBio(profile.bio || '')
    setIsEditModalOpen(true)
  }

  const handleSaveProfile = async () => {
    if (!user || !editName.trim()) return
    
    setIsSaving(true)
    try {
      // Update Firebase Auth profile
      await updateProfile(auth.currentUser, { displayName: editName.trim() })
      
      // Update Firestore profile
      const updatedProfile = await updateUserProfile(user.uid, {
        displayName: editName.trim(),
        bio: editBio.trim()
      })
      
      // Update local state
      setProfile(updatedProfile)
      updateProfile(updatedProfile)
      
      setIsEditModalOpen(false)
    } catch (error) {
      console.error('Failed to update profile:', error)
    }
    setIsSaving(false)
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink-muted text-[16px]">User not found</p>
      </div>
    )
  }

  const displayName = profile.displayName || 'User'
  const handle = profile.username ? `@${profile.username}` : profile.email || '@user'
  const photoURL = profile.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${targetUserId}&backgroundColor=b6e3f4`

  return (
    <div className="p-8">
      <div className="h-40 rounded-2xl bg-gradient-to-br from-brand-500 to-[#5B8FFF] mb-0" />
      <div className="bg-white border border-border rounded-b-card px-8 pb-8 -mt-1 shadow-card">
        <div className="flex justify-between items-end -mt-12 mb-4">
          <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg overflow-hidden">
            <img src={photoURL} alt={displayName} className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-2">
            {!isOwnProfile && (
              <>
                <button
                  onClick={handleMessage}
                  className="px-4 py-2 rounded-full border-[1.5px] border-brand-500 text-brand-500 text-[13.5px] font-bold hover:bg-brand-50 transition-colors flex items-center gap-2"
                >
                  <MessageCircle size={16} />
                  Message
                </button>
                <button
                  onClick={handleFollow}
                  className={`px-5 py-2 rounded-full border-[1.5px] text-[13.5px] font-bold transition-colors ${
                    isFollowing
                      ? 'border-border text-ink hover:bg-bg'
                      : 'border-brand-500 bg-brand-500 text-white hover:bg-brand-600'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </>
            )}
            {isOwnProfile && (
              <button 
                onClick={handleEditProfile}
                className="px-5 py-2 rounded-full border-[1.5px] border-border text-[13.5px] font-bold text-ink hover:bg-bg transition-colors flex items-center gap-2"
              >
                <Edit2 size={14} />
                Edit Profile
              </button>
            )}
          </div>
        </div>
        <h1 className="font-display font-extrabold text-[26px] text-ink flex items-center gap-2">
          {displayName} {profile.verified && <VerifiedIcon />}
        </h1>
        <p className="text-ink-muted text-[14px] mt-1">{handle}</p>
        
        {profile.bio && (
          <p className="text-ink text-[14px] mt-3">{profile.bio}</p>
        )}
        
        <div className="flex gap-8 mt-4 text-[14px] text-ink-muted">
          <span><strong className="text-ink font-display font-extrabold text-xl">{stats.followers}</strong> Followers</span>
          <span><strong className="text-ink font-display font-extrabold text-xl">{stats.following}</strong> Following</span>
          <span><strong className="text-ink font-display font-extrabold text-xl">{stats.posts}</strong> Posts</span>
        </div>
      </div>
      
      <div className="mt-6">
        <h2 className="font-display font-bold text-[18px] text-ink mb-4">Posts</h2>
        <p className="text-center text-ink-faint mt-8 text-[14px]">Posts will appear here</p>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-border shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="font-display font-bold text-[18px] text-ink">Edit Profile</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-bg flex items-center justify-center transition-colors"
              >
                <X size={18} className="text-ink-faint" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-2">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={50}
                  className="w-full bg-bg border-[1.5px] border-border rounded-[12px] px-4 py-3 text-[14px] text-ink placeholder:text-ink-faint outline-none focus:border-brand-500 focus:bg-white transition-all"
                />
              </div>
              
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-2">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell us about yourself"
                  maxLength={160}
                  rows={3}
                  className="w-full bg-bg border-[1.5px] border-border rounded-[12px] px-4 py-3 text-[14px] text-ink placeholder:text-ink-faint outline-none focus:border-brand-500 focus:bg-white transition-all resize-none"
                />
                <p className="text-[12px] text-ink-faint mt-1">{editBio.length}/160</p>
              </div>
              
              <div className="bg-[#FFF0F3] border border-danger/20 rounded-xl p-3">
                <p className="text-[12.5px] text-danger font-medium mb-1">Important:</p>
                <p className="text-[12px] text-ink-muted">Your User ID (@{profile.username}) will remain unchanged and unique. Only your display name can be changed.</p>
              </div>
            </div>
            
            <div className="flex gap-3 p-6 border-t border-border">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 px-4 py-2.5 rounded-full border-[1.5px] border-border text-[13.5px] font-bold text-ink hover:bg-bg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={!editName.trim() || isSaving}
                className="flex-1 px-4 py-2.5 rounded-full bg-brand-500 text-white text-[13.5px] font-bold hover:bg-brand-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}