import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  arrayUnion, arrayRemove, serverTimestamp, query,
  orderBy, limit, onSnapshot, getDoc, setDoc, where, getDocs
} from '@/firebase/config'
import { ref, uploadBytesResumable, getDownloadURL } from '@/firebase/config'
import { db, storage } from '@/firebase/config'

export const postsCol = collection(db, 'posts')
export const usersCol = collection(db, 'users')
export const chatsCol = collection(db, 'chats')
export const notificationsCol = collection(db, 'notifications')
export const messagesCol = (chatId) => collection(db, 'chats', chatId, 'messages')

export async function checkUsernameAvailable(username) {
  const q = query(usersCol, where('username', '==', username.toLowerCase()))
  const snap = await getDocs(q)
  return snap.empty
}

export async function upsertUserProfile(firebaseUser, extraData = {}) {
  const ref = doc(db, 'users', firebaseUser.uid)
  const snap = await getDoc(ref)
  
  const profileData = {
    uid:         firebaseUser.uid,
    displayName: extraData.displayName || firebaseUser.displayName || 'User',
    username:    extraData.username || firebaseUser.displayName?.toLowerCase() || '',
    userId:      extraData.userId || firebaseUser.uid.slice(0, 8),
    photoURL:    firebaseUser.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${firebaseUser.uid}&backgroundColor=b6e3f4`,
    email:       firebaseUser.email || '',
    bio:         '',
    role:        '',
    skills:      [],
    seeking:     [],
    savedPosts:  [],
    createdAt:   serverTimestamp(),
  }
  
  if (!snap.exists()) {
    await setDoc(ref, profileData)
  } else if (extraData.displayName) {
    // Update displayName and username if provided (for new signups)
    await updateDoc(ref, { 
      displayName: extraData.displayName,
      username: extraData.username
    })
  }
  
  return (await getDoc(ref)).data()
}

export async function updateUserProfile(uid, updates) {
  const userRef = doc(db, 'users', uid)
  await updateDoc(userRef, updates)
  return (await getDoc(userRef)).data()
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { uid, ...snap.data() } : null
}

export async function getUserStats(uid) {
  // Get user's posts count
  const postsQuery = query(postsCol, where('author.uid', '==', uid))
  const postsSnap = await getDocs(postsQuery)
  const postsCount = postsSnap.size

  // Get user profile for followers/following
  const userSnap = await getDoc(doc(db, 'users', uid))
  const userData = userSnap.exists() ? userSnap.data() : {}
  
  const followers = userData.followers?.length || 0
  const following = userData.following?.length || 0

  return {
    followers,
    following,
    posts: postsCount
  }
}

export async function getUserByUsername(username) {
  const q = query(usersCol, where('username', '==', username.toLowerCase()))
  const snap = await getDocs(q)
  if (snap.empty) return null
  const doc = snap.docs[0]
  return { uid: doc.id, ...doc.data() }
}

export function subscribeFeed(callback) {
  const q = query(postsCol, orderBy('createdAt', 'desc'), limit(50))
  return onSnapshot(q, (snap) => {
    const posts = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(posts)
  })
}

export async function createPost({ author, content, title, type, skills, offering, seeking, imageFile }) {
  let imageUrl = null

  if (imageFile) {
    imageUrl = await uploadImage(imageFile, `posts/${Date.now()}_${imageFile.name}`)
  }

  await addDoc(postsCol, {
    author: {
      uid:         author.uid,
      photoURL:    author.photoURL,
      role:        author.role ?? '',
      verified:    author.verified ?? false,
    },
    title:    title?.trim()   ?? '',
    content:  content.trim(),
    type,
    skills:   skills   ?? [],
    offering: offering ?? [],
    seeking:  seeking  ?? [],
    imageUrl,
    likes:    [],
    comments: [],
    createdAt: serverTimestamp(),
  })
}

export async function toggleLike(postId, uid, isLiked) {
  const ref = doc(db, 'posts', postId)
  await updateDoc(ref, {
    likes: isLiked ? arrayRemove(uid) : arrayUnion(uid),
  })
}

export async function addComment(postId, { uid, displayName, photoURL, text }) {
  const ref = doc(db, 'posts', postId)
  await updateDoc(ref, {
    comments: arrayUnion({
      id:          crypto.randomUUID(),
      uid,
      displayName,
      photoURL,
      text,
      createdAt:   Date.now(),
    }),
  })
}

export async function toggleSavePost(uid, postId, isSaved) {
  const userRef = doc(db, 'users', uid)
  await updateDoc(userRef, {
    savedPosts: isSaved ? arrayRemove(postId) : arrayUnion(postId),
  })
}

export async function deletePost(postId) {
  await deleteDoc(doc(db, 'posts', postId))
}

export async function toggleFollow(currentUserId, targetUserId, isFollowing, currentUserName, currentUserPhoto) {
  const currentUserRef = doc(db, 'users', currentUserId)
  const targetUserRef = doc(db, 'users', targetUserId)
  
  if (isFollowing) {
    // Unfollow
    await updateDoc(currentUserRef, {
      following: arrayRemove(targetUserId)
    })
    await updateDoc(targetUserRef, {
      followers: arrayRemove(currentUserId)
    })
  } else {
    // Follow
    await updateDoc(currentUserRef, {
      following: arrayUnion(targetUserId)
    })
    await updateDoc(targetUserRef, {
      followers: arrayUnion(currentUserId)
    })
    
    // Create follow notification
    await addDoc(notificationsCol, {
      recipientId: targetUserId,
      senderId: currentUserId,
      senderName: currentUserName || 'Someone',
      senderPhoto: currentUserPhoto || `https://api.dicebear.com/7.x/notionists/svg?seed=${currentUserId}`,
      type: 'following',
      action: 'started following you',
      target: '',
      read: false,
      createdAt: serverTimestamp()
    })
  }
}

export async function checkIsFollowing(currentUserId, targetUserId) {
  const userSnap = await getDoc(doc(db, 'users', currentUserId))
  if (!userSnap.exists()) return false
  const userData = userSnap.data()
  return userData.following?.includes(targetUserId) || false
}

export async function createSkillNotification({ recipientId, senderId, senderName, senderPhoto, type, action, target, postId }) {
  await addDoc(notificationsCol, {
    recipientId,
    senderId,
    senderName,
    senderPhoto,
    type, // 'skill_offer', 'skill_request', 'teach_match', 'learn_match'
    action,
    target,
    postId,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export async function createCommentNotification({ recipientId, senderId, senderName, senderPhoto, postId, postTitle }) {
  await addDoc(notificationsCol, {
    recipientId,
    senderId,
    senderName,
    senderPhoto,
    type: 'comment',
    action: 'commented on your post',
    target: postTitle,
    postId,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export async function createFollowNotification({ recipientId, senderId, senderName, senderPhoto }) {
  await addDoc(notificationsCol, {
    recipientId,
    senderId,
    senderName,
    senderPhoto,
    type: 'following',
    action: 'started following you',
    target: '',
    read: false,
    createdAt: serverTimestamp(),
  })
}

export async function createLikeNotification({ recipientId, senderId, senderName, senderPhoto, postId, postTitle }) {
  await addDoc(notificationsCol, {
    recipientId,
    senderId,
    senderName,
    senderPhoto,
    type: 'like',
    action: 'liked your post',
    target: postTitle,
    postId,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export function subscribeToNotifications(uid, callback) {
  const q = query(
    notificationsCol,
    where('recipientId', '==', uid),
    limit(50)
  )
  return onSnapshot(q, (snap) => {
    const notifications = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(notifications)
  }, (error) => {
    console.error('Notification subscription error:', error)
  })
}

export async function markNotificationAsRead(notificationId) {
  await updateDoc(doc(db, 'notifications', notificationId), {
    read: true
  })
}

export async function acceptSkillMatch(notificationId) {
  const notifRef = doc(db, 'notifications', notificationId)
  const notifSnap = await getDoc(notifRef)
  if (!notifSnap.exists()) return
  
  const notif = notifSnap.data()
  
  // Update notification to show as accepted
  await updateDoc(notifRef, {
    type: notif.type === 'skill_offer' ? 'teach_match' : 'learn_match',
    action: notif.type === 'skill_offer' ? 'is now teaching you' : 'is now learning from you',
    read: false
  })
  
  // Create a chat between the users
  await createChat(notif.recipientId, notif.senderId)
}

export async function declineSkillMatch(notificationId) {
  await deleteDoc(doc(db, 'notifications', notificationId))
}

export function uploadImage(file, path) {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path)
    const task = uploadBytesResumable(storageRef, file)
    task.on('state_changed', null, reject, async () => {
      const url = await getDownloadURL(task.snapshot.ref)
      resolve(url)
    })
  })
}

// ─── Chat System ─────────────────────────────────────────────────────────────

export async function createChat(user1Uid, user2Uid) {
  const chatId = [user1Uid, user2Uid].sort().join('_')
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)
  
  if (!snap.exists()) {
    await setDoc(chatRef, {
      participants: [user1Uid, user2Uid],
      createdAt: serverTimestamp(),
      lastMessage: null,
      lastMessageAt: null,
    })
  }
  return chatId
}

export async function sendMessage(chatId, { senderUid, text }) {
  const msgRef = await addDoc(messagesCol(chatId), {
    senderUid,
    text,
    createdAt: serverTimestamp(),
    read: false,
  })
  
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
  })
  
  return msgRef.id
}

export function subscribeToMessages(chatId, callback) {
  const q = query(messagesCol(chatId), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => {
    const messages = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(messages)
  })
}

export function subscribeToUserChats(uid, callback) {
  const q = query(chatsCol, where('participants', 'array-contains', uid), orderBy('lastMessageAt', 'desc'))
  return onSnapshot(q, (snap) => {
    const chats = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    // Sort to put chats with messages first, but include all chats
    chats.sort((a, b) => {
      const aTime = a.lastMessageAt?.toMillis?.() || a.lastMessageAt || 0
      const bTime = b.lastMessageAt?.toMillis?.() || b.lastMessageAt || 0
      return bTime - aTime
    })
    callback(chats)
  }, (err) => {
    console.error('Error subscribing to chats:', err)
    callback([])
  })
}
