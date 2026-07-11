import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, resolveAssetUrl } from '../../lib/api';
import { getStoredSession } from '../../lib/session';
import { formatDate, getStatusStyle, statusLabels } from '../../lib/report';

export default function ReportsScreen() {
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
      const res = await apiFetch('/reports?mine=1', { token: session.token });
      setReports(res.data.reports || []);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Gagal memuat laporan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const deleteReport = async (id: number) => {
    const session = await getStoredSession();
    if (!session?.token) return;

    Alert.alert('Hapus laporan?', 'Laporan yang dihapus tidak bisa dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiFetch(`/reports/${id}`, { method: 'DELETE', token: session.token });
            setReports((current) => current.filter((report) => report.id !== id));
          } catch (err: any) {
            Alert.alert('Gagal menghapus', err.message);
          }
        },
      },
    ]);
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
        contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReports(); }} colors={['#10B981']} />}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <View>
            <Text style={{ fontSize: 26, fontWeight: '800', color: '#0F172A' }}>Laporan Saya</Text>
            <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>Pantau status dan balasan petugas.</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/scan')} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={{ backgroundColor: '#FEF2F2', borderRadius: 16, padding: 14, marginBottom: 16 }}>
            <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '600' }}>{error}</Text>
          </View>
        ) : null}

        {reports.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 22, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Ionicons name="document-text-outline" size={44} color="#CBD5E1" />
            <Text style={{ marginTop: 14, fontSize: 17, fontWeight: '800', color: '#0F172A' }}>Belum ada laporan</Text>
            <Text style={{ marginTop: 6, fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 19 }}>
              Buat laporan pertama dari tombol tambah atau tab tengah.
            </Text>
          </View>
        ) : (
          reports.map((report) => {
            const statusStyle = getStatusStyle(report.status);
            return (
              <View key={report.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A' }} numberOfLines={2}>{report.title}</Text>
                    <Text style={{ marginTop: 5, fontSize: 12, color: '#94A3B8' }}>{formatDate(report.created_at)}</Text>
                  </View>
                  <View style={{ backgroundColor: statusStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
                    <Text style={{ color: statusStyle.text, fontSize: 10, fontWeight: '800' }}>{statusLabels[report.status] || report.status}</Text>
                  </View>
                </View>

                <Text style={{ marginTop: 12, fontSize: 13, color: '#475569', lineHeight: 19 }} numberOfLines={3}>{report.description}</Text>

                {report.image_url ? (
                  <Image source={{ uri: resolveAssetUrl(report.image_url) }} style={{ width: '100%', height: 150, borderRadius: 14, marginTop: 14 }} resizeMode="cover" />
                ) : null}

                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14 }}>
                  <Ionicons name="location" size={14} color="#10B981" />
                  <Text style={{ marginLeft: 5, flex: 1, fontSize: 12, color: '#64748B' }} numberOfLines={1}>
                    {report.address || report.district || 'Lokasi tersimpan'}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <TouchableOpacity onPress={() => router.push({ pathname: '/report/[id]', params: { id: String(report.id) } })} style={{ flex: 1, backgroundColor: '#0F172A', borderRadius: 14, paddingVertical: 12, alignItems: 'center' }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>Detail</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteReport(report.id)} style={{ borderWidth: 1, borderColor: '#FECACA', backgroundColor: '#FEF2F2', borderRadius: 14, paddingHorizontal: 16, justifyContent: 'center' }}>
                    <Ionicons name="trash-outline" size={18} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
