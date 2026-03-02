import { useState, useEffect } from 'react'
import { getUserProfile } from '@/lib/db'

export function useUserProfile(uid) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setLoading(false)
      return
    }

    async function loadProfile() {
      setLoading(true)
      const profileData = await getUserProfile(uid)
      setProfile(profileData)
      setLoading(false)
    }

    loadProfile()
  }, [uid])

  return { profile, loading }
}
