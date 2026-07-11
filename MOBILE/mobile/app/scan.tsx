import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as FileSystem from 'expo-file-system';
import { apiFetch } from '../lib/api';
import { getStoredSession } from '../lib/session';
import { priorityLabels } from '../lib/report';
import LeafletMap from '../components/LeafletMap';

const initialForm = {
  title: '',
  description: '',
  category_id: '',
  priority: 'normal',
  address: '',
  district: '',
  latitude: '',
  longitude: '',
};

export default function ScanScreen() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    apiFetch('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {})
      .finally(() => setBooting(false));
  }, []);

  // Photo Handlers
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan akses galeri untuk memilih foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan akses kamera untuk mengambil foto.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  //  GPS Handler 
  const useCurrentLocation = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Aplikasi memerlukan akses lokasi untuk mendapatkan koordinat GPS.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const lat = parseFloat(location.coords.latitude.toFixed(6)).toString();
      const lng = parseFloat(location.coords.longitude.toFixed(6)).toString();

      setForm((current) => ({ ...current, latitude: lat, longitude: lng }));
    } catch (err) {
      Alert.alert('Gagal', 'Tidak dapat mendapatkan lokasi GPS. Pastikan GPS aktif.');
    } finally {
      setGpsLoading(false);
    }
  };

  // Map Click Handler 
  const handleMapSelect = (lat: number, lng: number) => {
    setForm((current) => ({
      ...current,
      latitude: lat.toString(),
      longitude: lng.toString(),
    }));
  };

  // ── Image to Base64 ────────────────────────────────────
  const imageToBase64 = async (uri: string): Promise<string | null> => {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      // Detect extension from URI
      const ext = uri.split('.').pop()?.toLowerCase() || 'jpeg';
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      return `data:${mime};base64,${base64}`;
    } catch {
      return null;
    }
  };

  //  Submit 
  const submitReport = async () => {
    const session = await getStoredSession();
    if (!session?.token) {
      router.replace('/login');
      return;
    }

    if (!form.title.trim() || !form.description.trim()) {
      Alert.alert('Form belum lengkap', 'Judul dan deskripsi laporan wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      let imageDataUrl: string | null = null;
      if (imageUri) {
        imageDataUrl = await imageToBase64(imageUri);
      }

      await apiFetch('/reports', {
        method: 'POST',
        token: session.token,
        body: {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          category_id: form.category_id || null,
          latitude: form.latitude || null,
          longitude: form.longitude || null,
          image: imageDataUrl,
        },
      });

      Alert.alert('Laporan terkirim', 'Laporan Anda berhasil dikirim dan sedang menunggu verifikasi.', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/reports') },
      ]);
      setForm(initialForm);
      setImageUri(null);
    } catch (err: any) {
      Alert.alert('Gagal mengirim laporan', err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: '#0F172A',
  };

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', marginRight: 14 }}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: '#0F172A' }}>Buat Laporan</Text>
            <Text style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>Kirim isu warga ke petugas.</Text>
          </View>
        </View>

        <View style={{ gap: 16 }}>
          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Judul Laporan <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TextInput
              style={inputStyle}
              placeholder="Contoh: Jalan berlubang di dekat sekolah"
              placeholderTextColor="#94A3B8"
              value={form.title}
              onChangeText={(title) => setForm((current) => ({ ...current, title }))}
            />
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Deskripsi <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TextInput
              style={{ ...inputStyle, minHeight: 120, textAlignVertical: 'top' }}
              placeholder="Jelaskan masalah, dampak, dan lokasi singkat..."
              placeholderTextColor="#94A3B8"
              value={form.description}
              onChangeText={(description) => setForm((current) => ({ ...current, description }))}
              multiline
            />
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Kategori</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <TouchableOpacity
                onPress={() => setForm((current) => ({ ...current, category_id: '' }))}
                style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: form.category_id === '' ? '#10B981' : '#FFFFFF', borderWidth: 1, borderColor: form.category_id === '' ? '#10B981' : '#E2E8F0' }}
              >
                <Text style={{ color: form.category_id === '' ? '#FFFFFF' : '#475569', fontWeight: '800', fontSize: 12 }}>Umum</Text>
              </TouchableOpacity>
              {categories.map((category) => {
                const selected = String(category.id) === String(form.category_id);
                return (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setForm((current) => ({ ...current, category_id: String(category.id) }))}
                    style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: selected ? '#10B981' : '#FFFFFF', borderWidth: 1, borderColor: selected ? '#10B981' : '#E2E8F0' }}
                  >
                    <Text style={{ color: selected ? '#FFFFFF' : '#475569', fontWeight: '800', fontSize: 12 }}>{category.category_name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Prioritas</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['low', 'normal', 'high'].map((priority) => {
                const selected = form.priority === priority;
                return (
                  <TouchableOpacity
                    key={priority}
                    onPress={() => setForm((current) => ({ ...current, priority }))}
                    style={{ flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center', backgroundColor: selected ? '#0F172A' : '#FFFFFF', borderWidth: 1, borderColor: selected ? '#0F172A' : '#E2E8F0' }}
                  >
                    <Text style={{ color: selected ? '#FFFFFF' : '#475569', fontSize: 12, fontWeight: '800' }}>{priorityLabels[priority]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Foto Laporan</Text>

            {imageUri ? (
              <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Image source={{ uri: imageUri }} style={{ width: '100%', height: 200 }} resizeMode="cover" />
                <View style={{ flexDirection: 'row', gap: 8, padding: 10, backgroundColor: '#FFFFFF' }}>
                  <TouchableOpacity onPress={takePhoto} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#F8FAFC', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <Ionicons name="camera" size={16} color="#10B981" />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#475569' }}>Ganti Foto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setImageUri(null)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#FEF2F2', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#FECACA' }}>
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={takePhoto}
                  style={{ flex: 1, backgroundColor: '#FFFFFF', borderWidth: 2, borderStyle: 'dashed', borderColor: '#10B981', borderRadius: 16, paddingVertical: 24, alignItems: 'center', gap: 8 }}
                >
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="camera" size={24} color="#10B981" />
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>Ambil Foto</Text>
                  <Text style={{ fontSize: 11, color: '#94A3B8' }}>Buka kamera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={pickFromGallery}
                  style={{ flex: 1, backgroundColor: '#FFFFFF', borderWidth: 2, borderStyle: 'dashed', borderColor: '#3B82F6', borderRadius: 16, paddingVertical: 24, alignItems: 'center', gap: 8 }}
                >
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#DBEAFE', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="images" size={24} color="#3B82F6" />
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>Dari Galeri</Text>
                  <Text style={{ fontSize: 11, color: '#94A3B8' }}>Pilih file</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Alamat</Text>
            <TextInput
              style={inputStyle}
              placeholder="Contoh: Jl. Merdeka No. 12"
              placeholderTextColor="#94A3B8"
              value={form.address}
              onChangeText={(address) => setForm((current) => ({ ...current, address }))}
            />
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Kecamatan / Area</Text>
            <TextInput
              style={inputStyle}
              placeholder="Contoh: Sukmajaya"
              placeholderTextColor="#94A3B8"
              value={form.district}
              onChangeText={(district) => setForm((current) => ({ ...current, district }))}
            />
          </View>

          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>Pilih Lokasi di Peta</Text>
              <TouchableOpacity
                onPress={useCurrentLocation}
                disabled={gpsLoading}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#D1FAE5', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 }}
              >
                {gpsLoading ? (
                  <ActivityIndicator size="small" color="#10B981" />
                ) : (
                  <Ionicons name="locate" size={14} color="#10B981" />
                )}
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>
                  {gpsLoading ? 'Mencari...' : 'Lokasi Saya'}
                </Text>
              </TouchableOpacity>
            </View>

            <LeafletMap
              latitude={form.latitude ? Number(form.latitude) : undefined}
              longitude={form.longitude ? Number(form.longitude) : undefined}
              selectable
              onLocationSelect={handleMapSelect}
            />

            {form.latitude && form.longitude ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, backgroundColor: '#D1FAE5', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 }}>
                <Ionicons name="checkmark-circle" size={14} color="#059669" />
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669', fontVariant: ['tabular-nums'] }}>
                  Titik terpilih: {form.latitude}, {form.longitude}
                </Text>
              </View>
            ) : (
              <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>Ketuk peta untuk memilih lokasi, atau tekan "Lokasi Saya".</Text>
            )}
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Latitude</Text>
              <TextInput
                style={{ ...inputStyle, fontVariant: ['tabular-nums'] }}
                placeholder="-6.xxxxx"
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
                value={form.latitude}
                onChangeText={(latitude) => setForm((current) => ({ ...current, latitude }))}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Longitude</Text>
              <TextInput
                style={{ ...inputStyle, fontVariant: ['tabular-nums'] }}
                placeholder="106.xxxxx"
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
                value={form.longitude}
                onChangeText={(longitude) => setForm((current) => ({ ...current, longitude }))}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={submitReport}
            disabled={loading}
            style={{ marginTop: 8, backgroundColor: loading ? '#94A3B8' : '#10B981', padding: 16, borderRadius: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
            ) : null}
            <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginRight: 8 }}>{loading ? 'Mengirim...' : 'Kirim Laporan'}</Text>
            {!loading ? <Ionicons name="send" size={18} color="#FFFFFF" /> : null}
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
