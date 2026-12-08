import { useEffect, useRef, useState } from 'react';
import './CornerToast.css';

const LEAVE_DURATION_MS = 300;

function CornerToast({ className, duration, onClose, children }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const timeoutId = setTimeout(() => setIsLeaving(true), duration);

    return () => clearTimeout(timeoutId);
  }, [duration]);

  useEffect(() => {
    if (!isLeaving) return;

    const timeoutId = setTimeout(
      () => onCloseRef.current(),
      LEAVE_DURATION_MS
    );

    return () => clearTimeout(timeoutId);
  }, [isLeaving]);

  return (
    <div
      className={`corner-toast ${className} ${
        isLeaving ? 'corner-toast-leaving' : ''
      }`}
      role="status"
    >
      {children(() => setIsLeaving(true))}
    </div>
  );
}

export default CornerToast;
