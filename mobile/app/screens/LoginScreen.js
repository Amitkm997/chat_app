import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { api } from '../api';
import * as SecureStore from 'expo-secure-store';
import { initSocket, store } from '../store';

export default function LoginScreen({ navigation }){
  const [email,setEmail] = useState('alice@test.com');
  const [password,setPassword] = useState('alice123');

  const onLogin = async () => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      await SecureStore.setItemAsync('token', data.token);
      store.me = data.user;
      await initSocket();
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    }
  };

  return (
    <View style={{ padding:16, gap:12 }}>
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={{ borderWidth:1, padding:8 }} autoCapitalize='none' />
      <Text>Password</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth:1, padding:8 }} />
      <Button title="Login" onPress={onLogin} />
      <Text onPress={()=>navigation.replace('Register')}>Create account</Text>
    </View>
  );
}
