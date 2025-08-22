import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { api } from '../api';
import { store } from '../store';

export default function HomeScreen({ navigation }){
  const [users, setUsers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    const { data } = await api.get('/users');
    setUsers(data);
    setRefreshing(false);
  };

  useEffect(()=>{ load(); },[]);

  const renderItem = ({ item }) => {
    const isOnline = store.online.has(item.id);
    return (
      <TouchableOpacity onPress={()=>navigation.navigate('Chat', { user: item })} style={{ padding:16, borderBottomWidth:1 }}>
        <Text style={{ fontWeight:'bold' }}>{item.name} {isOnline ? '• online' : ''}</Text>
        <Text>{item.email}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex:1 }}>
      <FlatList
        data={users}
        keyExtractor={(u)=>u.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
      />
    </View>
  );
}
