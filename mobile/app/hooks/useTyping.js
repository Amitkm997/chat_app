import { useRef } from 'react';
export default function useTyping(cb, delay=800){
  const to = useRef(null);
  const start = () => {
    cb(true);
    if (to.current) clearTimeout(to.current);
    to.current = setTimeout(()=>cb(false), delay);
  };
  return start;
}
