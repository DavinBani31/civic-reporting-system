import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, resolveAssetUrl } from '../../lib/api';
import { getStoredSession } from '../../lib/session';
import { formatDate, getStatusStyle, priorityLabels, statusLabels } from '../../lib/report';

export default function ReportDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [report, setReport] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchDetail = useCallback(async () => {
    const session = await getStoredSession();
    if (!session?.token) {
      router.replace('/login');
      return;
    }

    try {
      const res = await apiFetch(`/reports/${id}`, { token: session.token });
      setReport(res.data.report);
      setComments(res.data.comments || []);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Gagal memuat detail laporan.');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (id) fetchDetail();
  }, [id, fetchDetail]);

  const submitComment = async () => {
    const session = await getStoredSession();
    if (!session?.token) {
      router.replace('/login');
      return;
    }

    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch(`/reports/${id}/comments`, {
        method: 'POST',
        token: session.token,
        body: { comment_text: commentText.trim() },
      });
      setComments((current) => [...current, res.data.comment]);
      setCommentText('');
    } catch (err: any) {
      Alert.alert('Gagal mengirim komentar', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (error || !report) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 24 }}>
        <Ionicons name="alert-circle-outline" size={44} color="#DC2626" />
        <Text style={{ color: '#DC2626', fontWeight: '800', fontSize: 16, textAlign: 'center', marginTop: 12 }}>{error || 'Laporan tidak ditemukan.'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20, backgroundColor: '#0F172A', borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusStyle = getStatusStyle(report.status);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingTop: 54, paddingHorizontal: 20, paddingBottom: 18, backgroundColor: '#FFFFFF' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 18 }}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <View style={{ backgroundColor: statusStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
              <Text style={{ color: statusStyle.text, fontSize: 10, fontWeight: '800' }}>{statusLabels[report.status] || report.status}</Text>
            </View>
            <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
              <Text style={{ color: '#047857', fontSize: 10, fontWeight: '800' }}>{report.category_name || 'Pengaduan'}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#0F172A', lineHeight: 32 }}>{report.title}</Text>
          <Text style={{ marginTop: 8, color: '#64748B', fontSize: 12 }}>{report.username || 'Anonim'} - {formatDate(report.created_at)}</Text>
        </View>

        {report.image_url ? (
          <Image source={{ uri: resolveAssetUrl(report.image_url) }} style={{ width: '100%', height: 230 }} resizeMode="cover" />
        ) : null}

        <View style={{ padding: 20, gap: 16 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', marginBottom: 8 }}>Deskripsi</Text>
            <Text style={{ color: '#475569', fontSize: 14, lineHeight: 22 }}>{report.description}</Text>
          </View>

          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#E2E8F0', gap: 12 }}>
            <InfoRow icon="location" label="Lokasi" value={report.address || report.district || 'Tidak disebutkan'} />
            <InfoRow icon="flag" label="Prioritas" value={priorityLabels[report.priority] || report.priority || 'Normal'} />
            {report.latitude && report.longitude ? (
              <InfoRow icon="map" label="Koordinat" value={`${Number(report.latitude).toFixed(5)}, ${Number(report.longitude).toFixed(5)}`} />
            ) : null}
          </View>

          {report.admin_response ? (
            <View style={{ backgroundColor: '#ECFDF5', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#A7F3D0' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Ionicons name="shield-checkmark" size={18} color="#047857" />
                <Text style={{ marginLeft: 8, color: '#047857', fontSize: 13, fontWeight: '900' }}>Tanggapan Resmi</Text>
              </View>
              <Text style={{ color: '#065F46', fontSize: 14, lineHeight: 21 }}>{report.admin_response}</Text>
            </View>
          ) : null}

          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#0F172A' }}>Diskusi ({comments.length})</Text>
            <View style={{ marginTop: 16, gap: 12 }}>
              {comments.map((comment) => (
                <View key={comment.id} style={{ backgroundColor: comment.role === 'admin' || comment.role === 'super_admin' ? '#FFFBEB' : '#F8FAFC', borderRadius: 14, padding: 12 }}>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: '#0F172A' }}>{comment.username || 'User'}</Text>
                  <Text style={{ marginTop: 6, fontSize: 13, lineHeight: 19, color: '#475569' }}>{comment.comment_text}</Text>
                </View>
              ))}
              {comments.length === 0 ? (
                <Text style={{ color: '#94A3B8', fontSize: 13 }}>Belum ada komentar.</Text>
              ) : null}
            </View>

            <View style={{ marginTop: 16, flexDirection: 'row', gap: 10 }}>
              <TextInput
                style={{ flex: 1, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 }}
                placeholder="Tulis komentar..."
                value={commentText}
                onChangeText={setCommentText}
                multiline
              />
              <TouchableOpacity onPress={submitComment} disabled={submitting} style={{ width: 48, borderRadius: 14, backgroundColor: submitting ? '#94A3B8' : '#10B981', justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="send" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center', marginRight: 12 }}>
        <Ionicons name={icon} size={17} color="#10B981" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '800' }}>{label}</Text>
        <Text style={{ color: '#0F172A', fontSize: 13, fontWeight: '700', marginTop: 2 }}>{value}</Text>
      </View>
    </View>
  );
}
