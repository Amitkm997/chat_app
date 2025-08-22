import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { api } from '../api';

export default function RegisterScreen({ navigation }){
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');

  const onSubmit = async () => {
    try {
      await api.post('/auth/register', { name, email, password });
      Alert.alert('Registered', 'You can now login');
      navigation.replace('Login');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    }
  };

  return (
    <View style={{ padding:16, gap:12 }}>
      <Text>Name</Text>
      <TextInput value={name} onChangeText={setName} style={{ borderWidth:1, padding:8 }} />
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={{ borderWidth:1, padding:8 }} autoCapitalize='none' />
      <Text>Password</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth:1, padding:8 }} />
      <Button title="Register" onPress={onSubmit} />
      <Text onPress={()=>navigation.replace('Login')}>Have an account? Login</Text>
    </View>
  );
}
