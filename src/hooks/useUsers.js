import { useState, useEffect } from 'react';
import { db, appId, collection, onSnapshot, doc, setDoc, getDoc } from '../firebase/config';

export const useUsers = (user) => {
  const [usersInfo, setUsersInfo] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Initialize user document if it doesn't exist
    const initializeUser = async () => {
      const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          displayName: user.displayName || `User_${user.uid.substring(0, 4)}`,
          photoURL: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
          skills: ['React', 'Design', 'Product'],
          savedPosts: [],
          role: 'Product Designer',
          bio: 'Exploring ideas and building beautiful digital experiences.',
          joinedAt: Date.now()
        });
      }
    };

    initializeUser();

    // Listen to all users
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const unsubscribeUsers = onSnapshot(usersRef, (snapshot) => {
      const usersMap = {};
      snapshot.docs.forEach(doc => {
        usersMap[doc.id] = doc.data();
      });
      setUsersInfo(usersMap);
      setLoading(false);
    }, (err) => {
      console.error("Users fetch error:", err);
      setLoading(false);
    });

    return () => unsubscribeUsers();
  }, [user]);

  return { usersInfo, loading };
};
