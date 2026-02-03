import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, deleteDoc, doc, serverTimestamp, query, orderBy, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from './firebase';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { FaTrash, FaHeart } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './App.css';

function App() {
  const [memos, setMemos] = useState([]);
  const [newMemo, setNewMemo] = useState('');
  const [userId, setUserId] = useState('');

  useEffect(() => {
    let currentUserId = localStorage.getItem('userId');
    if (!currentUserId) {
      currentUserId = uuidv4();
      localStorage.setItem('userId', currentUserId);
    }
    setUserId(currentUserId);

    const q = query(collection(db, 'memos'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const memosData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMemos(memosData);
    });
    return () => unsubscribe();
  }, []);

  const handleSaveMemo = async () => {
    if (newMemo.trim() === '') return;
    await addDoc(collection(db, 'memos'), {
      content: newMemo,
      timestamp: serverTimestamp(),
      likes: 0,
      likedBy: [],
    });
    setNewMemo('');
  };

  const handleDeleteMemo = async (id) => {
    await deleteDoc(doc(db, 'memos', id));
  };

  const handleLikeMemo = async (memoId) => {
    const memoRef = doc(db, 'memos', memoId);
    const currentMemo = memos.find(memo => memo.id === memoId);
    const userHasLiked = currentMemo.likedBy.some(like => like.userId === userId);

    if (userHasLiked) {
      const likeToRemove = currentMemo.likedBy.find(like => like.userId === userId);
      await updateDoc(memoRef, {
        likes: currentMemo.likes - 1,
        likedBy: arrayRemove(likeToRemove)
      });
    } else {
      await updateDoc(memoRef, {
        likes: currentMemo.likes + 1,
        likedBy: arrayUnion({ userId, timestamp: new Date() })
      });
    }
  };


  return (
    <div className="App">
      <h1>AI Memo</h1>
      <div className="memo-form">
        <textarea
          className="memo-textarea"
          value={newMemo}
          onChange={(e) => setNewMemo(e.target.value)}
          placeholder="新しいメモを入力..."
        />
        <motion.button
          onClick={handleSaveMemo}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          保存
        </motion.button>
      </div>
      <div className="memo-list">
        {memos.map((memo) => (
          <div key={memo.id} className="memo-card">
            <p className="memo-content">{memo.content}</p>
            <div className="memo-footer">
              <span>{memo.timestamp ? format(memo.timestamp.toDate(), 'yyyy/MM/dd HH:mm') : ''}</span>
              <div className="actions">
                <div className="like-section">
                  <motion.button
                    onClick={() => handleLikeMemo(memo.id)}
                    className={`like-button ${memo.likedBy.some(like => like.userId === userId) ? 'liked' : ''}`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <FaHeart />
                  </motion.button>
                  <span className="like-count">{memo.likes}</span>
                  <div className="tooltip">
                    <div className="tooltip-text">
                      {memo.likedBy.length > 0 ? (
                        memo.likedBy.map(like => (
                          <span key={like.userId}>
                            {`ID: ${like.userId.substring(0, 4)}...が ${format(like.timestamp.toDate(), 'MM/dd HH:mm')}にいいねしました`}
                          </span>
                        ))
                      ) : (
                        <span>まだいいねはありません</span>
                      )}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleDeleteMemo(memo.id)} className="delete-button">
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
