import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { favoritesAPI } from '../services/api';

const storage = {
  getItem: async (key: string) => {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    const AS = require('@react-native-async-storage/async-storage').default;
    return AS.getItem(key);
  },
  removeItem: async (key: string) => {
    if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
    const AS = require('@react-native-async-storage/async-storage').default;
    return AS.removeItem(key);
  },
};

function FavoriteCard({ item, onUnlike }) {
  const router = useRouter();
  return (
    <TouchableOpacity style={styles.card} onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.cardImg} resizeMode="cover" />
      ) : (
        <View style={[styles.cardImg, { backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 40 }}>🍽️</Text>
        </View>
      )}
      <TouchableOpacity style={styles.heartBtn} onPress={() => onUnlike(item.id)}>
        <Text style={styles.heartIcon}>♥</Text>
      </TouchableOpacity>
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={2}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userStr = await storage.getItem('user');
      if (userStr) setUser(JSON.parse(userStr));
      const data = await favoritesAPI.getAll();
      setFavorites(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlike = async (recipeId) => {
    try {
      await favoritesAPI.remove(String(recipeId));
      setFavorites((prev) => prev.filter((f) => f.id !== recipeId));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    await storage.removeItem('token');
    await storage.removeItem('user');
    router.replace('/login');
  };

  const leftCol = favorites.filter((_, i) => i % 2 === 0);
  const rightCol = favorites.filter((_, i) => i % 2 !== 0);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarEmoji}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.username || 'User'}</Text>
            <Text style={styles.profileRole}>{user?.email || ''}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>My Favorites</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#4DB6AC" style={{ marginTop: 40 }} />
        ) : favorites.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💔</Text>
            <Text style={styles.emptyText}>No favorites yet</Text>
          </View>
        ) : (
          <View style={styles.masonry}>
            <View style={styles.col}>
              {leftCol.map((item) => (
                <FavoriteCard key={item.id} item={item} onUnlike={handleUnlike} />
              ))}
            </View>
            <View style={styles.col}>
              {rightCol.map((item) => (
                <FavoriteCard key={item.id} item={item} onUnlike={handleUnlike} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#EFEFEA', alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { fontSize: 26, color: '#1A1A1A', lineHeight: 30, marginLeft: -2 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#1A2E35', letterSpacing: -0.3 },
  logoutBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#F5F5F5', borderRadius: 8 },
  logoutText: { fontSize: 13, color: '#EF5350', fontWeight: '600' },
  scrollContent: { paddingBottom: 40 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 28,
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  profileAvatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#E0F2F1', alignItems: 'center', justifyContent: 'center',
    marginRight: 14, borderWidth: 2, borderColor: '#4DB6AC',
  },
  profileAvatarEmoji: { fontSize: 32 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontWeight: '700', color: '#1A2E35', marginBottom: 3 },
  profileRole: { fontSize: 13, color: '#9E9E9E' },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1A2E35', marginHorizontal: 20, marginBottom: 16 },
  masonry: { flexDirection: 'row', paddingHorizontal: 16 },
  col: { flex: 1, paddingHorizontal: 6 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
  },
  cardImg: { width: '100%', height: 140 },
  heartBtn: {
    position: 'absolute', top: 10, right: 10,
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center',
  },
  heartIcon: { fontSize: 16, color: '#EF5350' },
  cardInfo: { padding: 12 },
  cardName: { fontSize: 13, fontWeight: '700', color: '#1A2E35', lineHeight: 19 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#9E9E9E', fontWeight: '600' },
});
