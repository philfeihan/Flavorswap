import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { recipeAPI } from '../../services/api';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all',       label: 'For You' },
  { id: 'asian',     label: 'Asian' },
  { id: 'african',   label: 'African' },
  { id: 'mexican',   label: 'Mexican' },
  { id: 'caribbean', label: 'Caribbean' },
  { id: 'indian',    label: 'Indian' },
];

function RecipeCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.cardImg} resizeMode="cover" />
      ) : (
        <View style={[styles.cardImg, { backgroundColor: '#F0F0F0' }]}>
          <Text style={styles.cardEmoji}>🍽️</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={2}>{item.name}</Text>
        {item.kcal ? (
          <View style={styles.kcalRow}>
            <Text style={styles.kcalIcon}>🔥</Text>
            <Text style={styles.kcalText}>{item.kcal} Kcal</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

function MasonryGrid({ recipes, onPressCard }) {
  const leftCol = recipes.filter((_, i) => i % 2 === 0);
  const rightCol = recipes.filter((_, i) => i % 2 !== 0);
  return (
    <View style={styles.masonry}>
      <View style={styles.col}>
        {leftCol.map((item) => (
          <RecipeCard key={item.id} item={item} onPress={() => onPressCard(item)} />
        ))}
      </View>
      <View style={styles.col}>
        {rightCol.map((item) => (
          <RecipeCard key={item.id} item={item} onPress={() => onPressCard(item)} />
        ))}
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState('all');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecipes();
  }, [activeCategory]);

  const loadRecipes = async () => {
    try {
      setLoading(true);
      const data = await recipeAPI.getAll(activeCategory);
      setRecipes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePressCard = (item) => {
    router.push({ pathname: '/detail', params: { id: item.id } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <View style={styles.headerSide} />
        <Text style={styles.logoText}>Flavorswap</Text>
        <TouchableOpacity style={styles.avatarWrap} onPress={() => router.push('/account')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsContent} style={styles.pillsScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.pill, activeCategory === cat.id && styles.pillActive]}
              onPress={() => setActiveCategory(cat.id)}
            >
              <Text style={[styles.pillText, activeCategory === cat.id && styles.pillTextActive]}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator size="large" color="#4DB6AC" style={{ marginTop: 60 }} />
        ) : recipes.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>No recipes yet</Text>
          </View>
        ) : (
          <MasonryGrid recipes={recipes} onPressCard={handlePressCard} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14,
  },
  headerSide: { width: 44 },
  logoText: { fontSize: 22, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.3 },
  avatarWrap: { zIndex: 999 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E0E0E0', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#4DB6AC',
  },
  avatarEmoji: { fontSize: 24 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 110 },
  pillsScroll: { marginBottom: 20 },
  pillsContent: { paddingHorizontal: 20 },
  pill: {
    paddingHorizontal: 22, paddingVertical: 10,
    borderRadius: 50, backgroundColor: '#F2F2F2', marginRight: 10,
  },
  pillActive: { backgroundColor: '#4DB6AC' },
  pillText: { fontSize: 14, fontWeight: '600', color: '#555' },
  pillTextActive: { color: '#FFFFFF' },
  masonry: { flexDirection: 'row', paddingHorizontal: 16 },
  col: { flex: 1, paddingHorizontal: 6 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 4,
  },
  cardImg: { width: '100%', height: 160, alignItems: 'center', justifyContent: 'center' },
  cardEmoji: { fontSize: 52 },
  cardInfo: { padding: 12 },
  cardName: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', lineHeight: 20, marginBottom: 6 },
  kcalRow: { flexDirection: 'row', alignItems: 'center' },
  kcalIcon: { fontSize: 13, marginRight: 4 },
  kcalText: { fontSize: 13, color: '#9E9E9E', fontWeight: '500' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#9E9E9E', fontWeight: '600' },
});
