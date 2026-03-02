import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as firebaseSignOut, updateProfile } from 'firebase/auth'
import { auth } from '@/firebase/config'
import { upsertUserProfile, checkUsernameAvailable } from '@/lib/db'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profileData = await upsertUserProfile(firebaseUser)
        setUser(firebaseUser)
        setProfile(profileData)
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signIn = (email, password) => signInWithEmailAndPassword(auth, email, password)
  
  const signUp = async (email, password, displayName, userId) => {
    const username = displayName?.toLowerCase().replace(/[^a-z0-9]/g, '')
    const isAvailable = await checkUsernameAvailable(username)
    if (!isAvailable) {
      throw new Error('Username is already taken')
    }
    
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName })
    const profileData = await upsertUserProfile(cred.user, { username, displayName, userId })
    
    // Update the profile state immediately
    setProfile(profileData)
    
    return cred.user
  }
  
  const signOut = () => firebaseSignOut(auth)

  const updateProfile = (newProfile) => {
    setProfile(newProfile)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
