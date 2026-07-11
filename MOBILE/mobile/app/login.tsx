import {
  View, Text, TextInput, TouchableOpacity, Alert,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, API_BASE } from '../lib/api';
import { getStoredSession, saveSession } from '../lib/session';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    getStoredSession().then((session) => {
      if (session?.token) router.replace('/(tabs)');
    });
  }, [router]);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Form belum lengkap', 'Isi email dan password terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {

      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), password },
      });

      const sessionData = res.data ?? res;
      const userRole = sessionData?.user?.role;

      if (userRole === 'admin' || userRole === 'super_admin') {
        Alert.alert('Akses Ditolak', 'Aplikasi mobile khusus untuk warga. Gunakan dashboard web untuk admin.');
        return;
      }

      await saveSession(sessionData);
      router.replace('/(tabs)');

    } catch (err: any) {

      const msg = err?.response?.data?.message || err?.message || 'Email atau password tidak sesuai.';
      Alert.alert('Login Gagal', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>

        <View style={{ marginBottom: 36 }}>
          <View style={{
            width: 64, height: 64, borderRadius: 20,
            backgroundColor: '#10B981', justifyContent: 'center',
            alignItems: 'center', marginBottom: 18,
          }}>
            <Ionicons name="shield-checkmark" size={34} color="#FFFFFF" />
          </View>
          <Text style={{ fontSize: 30, fontWeight: '800', color: '#0F172A' }}>Masuk Akun</Text>
          <Text style={{ fontSize: 14, color: '#64748B', marginTop: 8, lineHeight: 20 }}>
            Gunakan email dan password yang sama seperti akun web Sistem Pengaduan.
          </Text>
        </View>

        <View style={{ gap: 16 }}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>Email</Text>
            <TextInput
              style={{
                backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
                borderRadius: 14, padding: 15, fontSize: 16, color: '#0F172A',
              }}
              placeholder="nama@email.com"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              editable={!loading}
            />
          </View>

          <View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>Password</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                style={{
                  backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
                  borderRadius: 14, padding: 15, paddingRight: 50, fontSize: 16, color: '#0F172A',
                }}
                placeholder="Masukkan password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                textContentType="password"
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(p => !p)}
                style={{ position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={{
              backgroundColor: loading ? '#94A3B8' : '#10B981',
              padding: 16, borderRadius: 14, alignItems: 'center',
              marginTop: 8, flexDirection: 'row', justifyContent: 'center', gap: 8,
            }}
            activeOpacity={0.8}
          >
            {loading && <ActivityIndicator size="small" color="#FFFFFF" />}
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>
              {loading ? 'Memproses...' : 'Masuk'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{
          marginTop: 28, borderRadius: 16, backgroundColor: '#ECFDF5',
          padding: 16, flexDirection: 'row', gap: 10, alignItems: 'flex-start',
        }}>
          <Ionicons name="information-circle-outline" size={16} color="#047857" style={{ marginTop: 1 }} />
          <Text style={{ flex: 1, color: '#047857', fontSize: 12, lineHeight: 18 }}>
            Akun admin dan super admin diarahkan ke dashboard web agar pengelolaan laporan dan user lebih lengkap.
          </Text>
        </View>

        {__DEV__ && (
          <Text style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: '#94A3B8' }}>
            🛠 Dev · API: {API_BASE}
          </Text>
        )}
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}