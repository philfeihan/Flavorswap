import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity
} from 'react-native';
import { authAPI } from '../services/api';

const storage = {
  setItem: async (key: string, value: string) => {
    if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
    const AS = require('@react-native-async-storage/async-storage').default;
    return AS.setItem(key, value);
  },
};

export default function LoginScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password || (mode === 'register' && !username)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    try {
      setLoading(true);
      if (mode === 'register') {
        await authAPI.register(username, email, password);
        Alert.alert('Success', 'Account created! Please log in.');
        setMode('login');
      } else {
        const data = await authAPI.login(email, password);
        await storage.setItem('token', data.token);
        await storage.setItem('user', JSON.stringify(data.user));
        router.replace('/(tabs)');
      }
    } catch (e) {
      Alert.alert('Error', mode === 'login' ? 'Invalid email or password' : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <Image 
          source={require('../assets/images/FlavorSwap.png')} 
          style={styles.logoImage}
        />
        <Text style={styles.logo}>Flavorswap</Text>
        <Text style={styles.subtitle}>{mode === 'login' ? 'Welcome back!' : 'Create an account'}</Text>

        {mode === 'register' && (
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#AAA"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        )}
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#AAA"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#AAA"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Register'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
          <Text style={styles.switchText}>
            {mode === 'login' ? "Don't have an account? Register" : 'Already have an account? Log In'}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF7' },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  logo: { fontSize: 32, fontWeight: '800', color: '#1A1A1A', textAlign: 'center', marginBottom: 8 },
  logoImage: {
  width: 100,
  height: 100,
  resizeMode: 'contain',
  marginBottom: 10,
  alignSelf: 'center', 

},
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center', marginBottom: 36 },
  input: {
    backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#1A1A1A', marginBottom: 14,
    borderWidth: 1, borderColor: '#EFEFEA',
  },
  btn: {
    backgroundColor: '#4DB6AC', borderRadius: 12, paddingVertical: 16,
    alignItems: 'center', marginTop: 8, marginBottom: 20,
  },
  btnText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  switchText: { fontSize: 14, color: '#4DB6AC', textAlign: 'center', fontWeight: '600' },
});
