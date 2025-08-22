import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Button, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from '../api';
import { store } from '../store';
import MessageBubble from '../components/MessageBubble';
import TypingDots from '../components/TypingDots';
import useTyping from '../hooks/useTyping';
import { v4 as uuid } from 'uuid';

export default function ChatScreen({ route }){
  const other = route.params.user;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const flatRef = useRef();

  useEffect(() => { (async () => {
    const { data } = await api.get(`/conversations/${other.id}/messages`);
    setMessages(data);
  })(); }, [other.id]);

  useEffect(() => {
    const s = store.socket;
    const onNew = (msg) => {
      if ((msg.from === other.id && msg.to === store.me.id) || (msg.from === store.me.id && msg.to === other.id)) {
        setMessages(prev => {
          const exists = prev.find(m => (m.id && msg.id && m.id === msg.id) || (m.clientId && msg.clientId && m.clientId === msg.clientId));
          if (exists) return prev.map(m => m.clientId === msg.clientId ? { ...m, id: msg.id, status: msg.status || m.status } : m);
          return [...prev, msg];
        });
      }
    };
    const onRead = ({ messageIds }) => {
      setMessages(prev => prev.map(m => messageIds.includes(m.id) ? { ...m, status: 'read' } : m));
    };
    const onTypingStart = ({ from }) => { if (from === other.id) setTyping(true); };
    const onTypingStop = ({ from }) => { if (from === other.id) setTyping(false); };
    s.on('message:new', onNew);
    s.on('message:read', onRead);
    s.on('typing:start', onTypingStart);
    s.on('typing:stop', onTypingStop);
    return () => { s.off('message:new', onNew); s.off('message:read', onRead); s.off('typing:start', onTypingStart); s.off('typing:stop', onTypingStop); };
  }, [other.id]);

  const typingStart = useTyping((on)=>{
    store.socket.emit(on ? 'typing:start' : 'typing:stop', { to: other.id });
  }, 1000);

  const send = () => {
    if (!text.trim()) return;
    const clientId = uuid();
    const optimistic = { id: null, clientId, from: store.me.id, to: other.id, text, status: 'sent', createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, optimistic]);
    store.socket.emit('message:send', { to: other.id, text, clientId });
    setText('');
    flatRef.current?.scrollToEnd({ animated: true });
  };

  const onChange = (t) => { setText(t); typingStart(); };

  useEffect(()=>{
    const unread = messages.filter(m => m.to === store.me.id && m.from === other.id && m.status !== 'read' && m.id);
    if (unread.length) {
      store.socket.emit('message:read', { messageIds: unread.map(m => m.id), from: other.id });
    }
  }, [messages]);

  return (
    <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m, idx)=> m.id || m.clientId || String(idx)}
        renderItem={({ item }) => (
          <MessageBubble mine={item.from === store.me.id} text={item.text} status={item.status} />
        )}
        onContentSizeChange={()=>flatRef.current?.scrollToEnd({ animated: true })}
      />
      {typing && <TypingDots/>}
      <View style={{ flexDirection:'row', padding:8, gap:8 }}>
        <TextInput value={text} onChangeText={onChange} placeholder="Type a message" style={{ flex:1, borderWidth:1, padding:10, borderRadius:8 }} />
        <Button title="Send" onPress={send} />
      </View>
    </KeyboardAvoidingView>
  );
}
