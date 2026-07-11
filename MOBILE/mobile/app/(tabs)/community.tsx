import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../lib/api';
import { getStoredSession } from '../../lib/session';
import { formatDate, getStatusStyle, statusLabels } from '../../lib/report';

export default function CommunityScreen() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchReports = useCallback(async () => {
    const session = await getStoredSession();
    if (!session?.token) {
      router.replace('/login');
      return;
    }

    try {
      const res = await apiFetch('/reports', { token: session.token });
      setReports(res.data.reports || []);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Gagal memuat laporan publik.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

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
        contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReports(); }} colors={['#10B981']} />}
      >
        <View style={{ marginBottom: 22 }}>
          <Text style={{ fontSize: 26, fontWeight: '800', color: '#0F172A' }}>Laporan Publik</Text>
          <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>Pantau isu warga dan perkembangan statusnya.</Text>
        </View>

        {error ? (
          <View style={{ backgroundColor: '#FEF2F2', borderRadius: 16, padding: 14, marginBottom: 16 }}>
            <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '600' }}>{error}</Text>
          </View>
        ) : null}

        {reports.map((report) => {
          const statusStyle = getStatusStyle(report.status);
          return (
            <TouchableOpacity
              key={report.id}
              onPress={() => router.push({ pathname: '/report/[id]', params: { id: String(report.id) } })}
              style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A' }} numberOfLines={2}>{report.title}</Text>
                  <Text style={{ marginTop: 4, fontSize: 12, color: '#94A3B8' }}>
                    {report.username || 'Anonim'} - {formatDate(report.created_at)}
                  </Text>
                </View>
                <View style={{ backgroundColor: statusStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
                  <Text style={{ color: statusStyle.text, fontSize: 10, fontWeight: '800' }}>{statusLabels[report.status] || report.status}</Text>
                </View>
              </View>

              <Text style={{ marginTop: 12, fontSize: 13, color: '#475569', lineHeight: 19 }} numberOfLines={3}>{report.description}</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                <Ionicons name="location" size={14} color="#10B981" />
                <Text style={{ marginLeft: 5, flex: 1, fontSize: 12, color: '#64748B' }} numberOfLines={1}>
                  {report.address || report.district || 'Lokasi tersimpan'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {reports.length === 0 && !error ? (
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 22, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Ionicons name="people-outline" size={42} color="#CBD5E1" />
            <Text style={{ marginTop: 14, fontSize: 16, fontWeight: '800', color: '#0F172A' }}>Belum ada laporan publik</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
