import React from 'react';
import { View, Text } from 'react-native';

export default function MessageBubble({ mine, text, status }){
  return (
    <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', backgroundColor: mine ? '#cdeffd' : '#eee', margin:6, padding:10, borderRadius:8, maxWidth: '80%' }}>
      <Text>{text}</Text>
      {mine && <Text style={{ fontSize:10, opacity:0.6, alignSelf:'flex-end' }}>{status === 'read' ? '✓✓' : status === 'delivered' ? '✓' : '•'}</Text>}
    </View>
  );
}
