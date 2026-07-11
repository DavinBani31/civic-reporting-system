import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { apiFetch } from '../../lib/api';
import { getStoredSession, clearSession } from '../../lib/session';
import { roleLabel } from '../../lib/report';

export default function ProfileScreen() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [userReports, setUserReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfileData = useCallback(async () => {
    const s = await getStoredSession();
    if (!s?.token) {
      router.replace('/login');
      return;
    }
    setSession(s);
    try {
      const reportsRes = await apiFetch('/reports?mine=1', { token: s.token });
      setUserReports(reportsRes.data.reports || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfileData();
  };

  const handleLogout = async () => {
    await clearSession();
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  const user = session?.user;
  const total = userReports.length;
  const pending = userReports.filter((report) => report.status === 'pending' || report.status === 'in_review').length;
  const resolved = userReports.filter((report) => report.status === 'approved' || report.status === 'resolved').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />}
      >
        <View style={{ backgroundColor: '#10B981', paddingTop: 60, paddingBottom: 40, paddingHorizontal: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 15 }}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>Profil</Text>
            </View>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', marginRight: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 }}>
              <Ionicons name="person" size={40} color="#10B981" />
            </View>
            <View>
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' }}>{user?.username || 'Warga'}</Text>
              <Text style={{ fontSize: 14, color: '#D1FAE5', marginTop: 4 }}>{roleLabel(user?.role)} - ID #{user?.id || '0000'}</Text>
            </View>
          </View>
        </View>

        <View style={{ padding: 20, marginTop: -20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#3B82F6', marginBottom: 20 }}>Informasi Personal</Text>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                <Ionicons name="call" size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={{ fontSize: 12, color: '#94A3B8', marginBottom: 2 }}>Nomor Telepon</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#1E293B' }}>{user?.phone || '+62 8XX-XXXX-XXXX'}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                <Ionicons name="mail" size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={{ fontSize: 12, color: '#94A3B8', marginBottom: 2 }}>Alamat Email</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#1E293B' }}>{user?.email || 'user@example.com'}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                <Ionicons name="location" size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={{ fontSize: 12, color: '#94A3B8', marginBottom: 2 }}>Lokasi Utama</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#1E293B' }}>Jawa Barat, Indonesia</Text>
              </View>
            </View>
          </View>

          {/* Contributions Card */}
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#3B82F6', marginBottom: 20 }}>Kontribusi Anda</Text>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ alignItems: 'center', flex: 1, backgroundColor: '#F8FAFC', padding: 15, borderRadius: 16, marginHorizontal: 4 }}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#3B82F6' }}>{total}</Text>
                <Text style={{ fontSize: 10, color: '#64748B', marginTop: 5, textAlign: 'center' }}>Total Laporan</Text>
              </View>

              <View style={{ alignItems: 'center', flex: 1, backgroundColor: '#FFFBEB', padding: 15, borderRadius: 16, marginHorizontal: 4 }}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#D97706' }}>{pending}</Text>
                <Text style={{ fontSize: 10, color: '#64748B', marginTop: 5, textAlign: 'center' }}>Pending</Text>
              </View>

              <View style={{ alignItems: 'center', flex: 1, backgroundColor: '#ECFCCB', padding: 15, borderRadius: 16, marginHorizontal: 4 }}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#10B981' }}>{resolved}</Text>
                <Text style={{ fontSize: 10, color: '#64748B', marginTop: 5, textAlign: 'center' }}>Selesai</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
