import React, { useEffect } from 'react';

export default function Toast({ message, onClose }) {
  useEffect(() => {
    const id = setTimeout(onClose, 3000);
    return () => clearTimeout(id);
  }, [onClose]);
  if (!message) return null;
  return (
    <div style={{ position:'fixed', right:20, top:20, background:'#333', color:'#fff', padding:12, borderRadius:6, zIndex:1100 }}>
      {message}
    </div>
  );
}
