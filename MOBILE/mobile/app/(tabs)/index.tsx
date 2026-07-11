import { View, Text, ScrollView, Image, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { apiFetch, resolveAssetUrl } from '../../lib/api';
import { getStoredSession } from '../../lib/session';
import { formatDate, getStatusStyle, statusLabels } from '../../lib/report';

export default function HomeScreen() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    const s = await getStoredSession();
    if (!s?.token) {
      router.replace('/login');
      return;
    }
    setSession(s);
    try {
      const res = await apiFetch('/reports', { token: s.token });
      setReports(res.data.reports || []);
      setError('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView 
        contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />}
      >

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
              <Ionicons name="person" size={24} color="#94A3B8" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1E293B' }}>Halo, {session?.user?.username || 'Warga'}!</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Ionicons name="location" size={14} color="#10B981" />
                <Text style={{ fontSize: 12, color: '#64748B', marginLeft: 4 }} numberOfLines={1}>Lokasi Anda</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 }}>
            <Ionicons name="notifications-outline" size={20} color="#1E293B" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          onPress={() => router.push('/scan')}
          style={{ backgroundColor: '#10B981', borderRadius: 16, padding: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginRight: 10 }}>Buat Laporan Cepat</Text>
          <Ionicons name="document-text" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 20 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
          <Text style={{ color: '#94A3B8', fontSize: 12, marginHorizontal: 10 }}>atau</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
        </View>

        <TouchableOpacity onPress={() => router.push('/(tabs)/reports')} style={{ alignItems: 'center', marginBottom: 30 }}>
          <Text style={{ color: '#3B82F6', fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' }}>Lacak Laporan Saya</Text>
        </TouchableOpacity>

        {error ? (
          <View style={{ backgroundColor: '#FEF2F2', borderRadius: 16, padding: 14, marginBottom: 18 }}>
            <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '600' }}>{error}</Text>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1E293B' }}>Laporan di Sekitarmu</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/community')}>
            <Text style={{ color: '#3B82F6', fontSize: 14, fontWeight: '500' }}>Lihat semua</Text>
          </TouchableOpacity>
        </View>

        {reports.length === 0 && !error ? (
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Ionicons name="leaf-outline" size={42} color="#10B981" />
            <Text style={{ marginTop: 14, fontSize: 16, fontWeight: 'bold', color: '#0F172A' }}>Belum ada laporan publik</Text>
            <Text style={{ marginTop: 6, fontSize: 13, color: '#64748B', textAlign: 'center' }}>Jadilah yang pertama membuat laporan warga.</Text>
          </View>
        ) : null}

        {reports.map((report) => {
          const statusStyle = getStatusStyle(report.status);
          return (
            <View key={report.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 12 }}>
                    <Ionicons name="person" size={18} color="#94A3B8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#1E293B' }}>{report.username || 'Anonim'}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                      <Ionicons name="time-outline" size={12} color="#94A3B8" />
                      <Text style={{ fontSize: 12, color: '#94A3B8', marginLeft: 4 }}>{formatDate(report.created_at)}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ backgroundColor: statusStyle.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ color: statusStyle.text, fontSize: 10, fontWeight: 'bold' }}>{statusLabels[report.status] || report.status}</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <View style={{ backgroundColor: '#D1FAE5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ color: '#059669', fontSize: 10, fontWeight: 'bold' }}>{report.category_name || 'Umum'}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="location" size={12} color="#10B981" />
                  <Text style={{ fontSize: 12, color: '#64748B', marginLeft: 4 }}>{report.district || report.address || 'Lokasi Terlampir'}</Text>
                </View>
              </View>

              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 8 }}>{report.title}</Text>
              <Text style={{ fontSize: 14, color: '#475569', lineHeight: 20, marginBottom: 15 }} numberOfLines={3}>{report.description}</Text>

              {report.image_url && (
                <Image 
                  source={{ uri: resolveAssetUrl(report.image_url) }} 
                  style={{ width: '100%', height: 180, borderRadius: 12, marginBottom: 15 }} 
                  resizeMode="cover"
                />
              )}

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 15 }}>
                <View style={{ flexDirection: 'row', gap: 20 }}>
                  <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="thumbs-up-outline" size={20} color="#3B82F6" />
                    <Text style={{ fontSize: 14, color: '#64748B', marginLeft: 6, fontWeight: '500' }}>0</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="chatbubble-outline" size={20} color="#94A3B8" />
                    <Text style={{ fontSize: 14, color: '#64748B', marginLeft: 6, fontWeight: '500' }}>0</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => router.push({ pathname: '/report/[id]', params: { id: String(report.id) } })} style={{ borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }}>
                  <Text style={{ color: '#475569', fontSize: 12, fontWeight: '600' }}>Lihat Detail</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
