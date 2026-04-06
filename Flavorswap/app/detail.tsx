import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { commentAPI, favoritesAPI, recipeAPI } from '../services/api';

const storage = {
  getItem: async (key: string) => {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    const AS = require('@react-native-async-storage/async-storage').default;
    return AS.getItem(key);
  },
};

function IngredientTable({ data }) {
  if (!data || data.length === 0) return null;
  return (
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <Text style={[styles.tableCell, styles.tableHeaderText, { flex: 3 }]}>Ingredient</Text>
        <Text style={[styles.tableCell, styles.tableHeaderText, { flex: 1, textAlign: 'right' }]}>Amount</Text>
      </View>
      {data.map((row, i) => (
        <View key={row.id} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
          <Text style={[styles.tableCell, { flex: 3 }]}>{row.name}</Text>
          <Text style={[styles.tableCell, { flex: 1, textAlign: 'right', color: '#2D6A4F', fontWeight: '600' }]}>{row.amount}</Text>
        </View>
      ))}
    </View>
  );
}

function Comment({ comment, onLike, onReply }) {
  return (
    <View style={styles.commentBlock}>
      <View style={styles.commentRow}>
        <Text style={styles.commentAvatar}>🙂</Text>
        <View style={styles.commentContent}>
          <View style={styles.commentMeta}>
            <Text style={styles.commentUser}>{comment.username}</Text>
            <Text style={styles.commentTime}>{comment.created_at?.slice(0, 10)}</Text>
          </View>
          <Text style={styles.commentText}>{comment.text}</Text>
          <View style={styles.commentActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => onLike(comment.id)}>
              <Text style={styles.actionIcon}>♥</Text>
              <Text style={[styles.actionCount, { marginLeft: 4 }]}>{comment.likes}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => onReply(comment.username)}>
              <Text style={styles.actionIcon}>💬</Text>
              <Text style={[styles.actionCount, { marginLeft: 4 }]}>Reply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function DetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('original');
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [favorited, setFavorited] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    loadData();
    loadUser();
  }, [id]);

  const loadUser = async () => {
    const userStr = await storage.getItem('user');
    if (userStr) setCurrentUser(JSON.parse(userStr));
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [recipeData, commentsData, favoritesData] = await Promise.all([
        recipeAPI.getDetail(String(id)),
        commentAPI.getComments(String(id)),
        favoritesAPI.getAll(),
      ]);
      setRecipe(recipeData);
      setComments(commentsData);
      setFavorited(favoritesData.some((f: any) => String(f.id) === String(id)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (commentId) => {
    try {
      const res = await commentAPI.likeComment(String(commentId));
      setComments((prev) => prev.map((c) => c.id === commentId ? { ...c, likes: res.likes } : c));
    } catch (e) {
      console.error(e);
    }
  };

  const handleReply = (username) => {
    setReplyingTo(username);
    setCommentText(`@${username} `);
    inputRef.current?.focus();
  };

  const handleFavorite = async () => {
    try {
      if (favorited) {
        await favoritesAPI.remove(String(id));
      } else {
        await favoritesAPI.add(String(id));
      }
      setFavorited(!favorited);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;
    try {
      const newComment = await commentAPI.postComment(String(id), commentText.trim());
      setComments((prev) => [newComment, ...prev]);
      setCommentText('');
      setReplyingTo(null);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator size="large" color="#2D6A4F" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ textAlign: 'center', marginTop: 100, color: '#888' }}>Recipe not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#FAFAF7" />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>

          <View style={styles.imageContainer}>
            {recipe.image_url ? (
              <Image source={{ uri: recipe.image_url }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={[styles.image, { backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={{ fontSize: 80 }}>🍽️</Text>
              </View>
            )}
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.favoriteBtn} onPress={handleFavorite}>
              <Text style={[styles.favoriteIcon, favorited && styles.favoritedIcon]}>♥</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={styles.dishName}>{recipe.name}</Text>
            <Text style={styles.dishOrigin}>{recipe.origin}</Text>

            {/* Nutrition */}
            {(recipe.kcal || recipe.carbs || recipe.proteins || recipe.fats) && (
              <View style={styles.nutritionRow}>
                {recipe.kcal && <View style={styles.nutritionItem}><Text style={styles.nutritionValue}>{recipe.kcal}</Text><Text style={styles.nutritionLabel}>Kcal</Text></View>}
                {recipe.carbs && <View style={styles.nutritionItem}><Text style={styles.nutritionValue}>{recipe.carbs}g</Text><Text style={styles.nutritionLabel}>Carbs</Text></View>}
                {recipe.proteins && <View style={styles.nutritionItem}><Text style={styles.nutritionValue}>{recipe.proteins}g</Text><Text style={styles.nutritionLabel}>Protein</Text></View>}
                {recipe.fats && <View style={styles.nutritionItem}><Text style={styles.nutritionValue}>{recipe.fats}g</Text><Text style={styles.nutritionLabel}>Fats</Text></View>}
                {recipe.cooking_time && <View style={styles.nutritionItem}><Text style={styles.nutritionValue}>{recipe.cooking_time}</Text><Text style={styles.nutritionLabel}>Time</Text></View>}
              </View>
            )}

            {/* Ingredients */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.tabToggle}>
                <TouchableOpacity
                  style={[styles.toggleBtn, activeTab === 'original' && styles.toggleActive]}
                  onPress={() => setActiveTab('original')}
                >
                  <Text style={[styles.toggleText, activeTab === 'original' && styles.toggleTextActive]}>Original</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, activeTab === 'na' && styles.toggleActive]}
                  onPress={() => setActiveTab('na')}
                >
                  <Text style={[styles.toggleText, activeTab === 'na' && styles.toggleTextActive]}>Substitute</Text>
                </TouchableOpacity>
              </View>
              <IngredientTable data={activeTab === 'original' ? recipe.originalIngredients : recipe.naIngredients} />
            </View>

            {/* Instructions */}
            {recipe.instructions && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>Instructions</Text>
                <Text style={styles.description}>{recipe.instructions}</Text>
              </View>
            )}

            {/* Description */}
            {recipe.description && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>About This Recipe</Text>
                <Text style={styles.description}>{recipe.description}</Text>
              </View>
            )}

            {/* Comments */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Comments ({comments.length})</Text>
              {comments.length === 0 && (
                <Text style={{ color: '#AAA', fontSize: 13 }}>No comments yet. Be the first!</Text>
              )}
              {comments.map((comment) => (
                <Comment key={comment.id} comment={comment} onLike={handleLike} onReply={handleReply} />
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Comment Bar */}
        <View style={styles.commentBar}>
          {replyingTo && (
            <View style={styles.replyingBadge}>
              <Text style={styles.replyingText}>Replying to @{replyingTo}</Text>
              <TouchableOpacity onPress={() => { setReplyingTo(null); setCommentText(''); }}>
                <Text style={styles.replyingClose}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.commentInputRow}>
            <View style={styles.userAvatarSmall}>
              <Text style={styles.userAvatarText}>{currentUser?.username?.[0]?.toUpperCase() || '?'}</Text>
            </View>
            <TextInput
              ref={inputRef}
              style={styles.commentInput}
              placeholder="Add a comment…"
              placeholderTextColor="#AAA"
              value={commentText}
              onChangeText={setCommentText}
              maxLength={300}
            />
            <TouchableOpacity
              style={[styles.sendBtn, commentText.trim() && styles.sendBtnActive]}
              onPress={handleSubmitComment}
            >
              <Text style={styles.sendIcon}>↑</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF7' },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 280 },
  backBtn: {
    position: 'absolute', top: 16, left: 16,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 4,
  },
  backIcon: { fontSize: 28, color: '#1A1A1A', lineHeight: 32, marginLeft: -2 },
  favoriteBtn: {
    position: 'absolute', top: 16, right: 16,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 4,
  },
  favoriteIcon: { fontSize: 22, color: '#CCC' },
  favoritedIcon: { color: '#EF5350' },
  scroll: { flex: 1 },
  body: { padding: 20 },
  dishName: { fontSize: 28, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.5, marginTop: 8 },
  dishOrigin: { fontSize: 14, color: '#888', marginTop: 4, marginBottom: 16 },

  nutritionRow: {
    flexDirection: 'row', backgroundColor: '#F7FAF8', borderRadius: 12,
    padding: 14, marginBottom: 24, justifyContent: 'space-around',
  },
  nutritionItem: { alignItems: 'center' },
  nutritionValue: { fontSize: 15, fontWeight: '700', color: '#2D6A4F' },
  nutritionLabel: { fontSize: 11, color: '#888', marginTop: 2 },

  sectionBlock: { marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', marginBottom: 14 },

  tabToggle: {
    flexDirection: 'row', backgroundColor: '#EFEFEA',
    borderRadius: 12, padding: 4, marginBottom: 14,
  },
  toggleBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  toggleActive: { backgroundColor: '#2D6A4F' },
  toggleText: { fontSize: 13, fontWeight: '600', color: '#666' },
  toggleTextActive: { color: '#FFF' },

  table: { borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#EFEFEA' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#2D6A4F', paddingVertical: 10, paddingHorizontal: 14 },
  tableHeaderText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  tableRow: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 14, backgroundColor: '#FFF' },
  tableRowAlt: { backgroundColor: '#F7FAF8' },
  tableCell: { fontSize: 13, color: '#333' },

  description: { fontSize: 14, color: '#555', lineHeight: 22 },

  commentBlock: { marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0EC', paddingBottom: 16 },
  commentRow: { flexDirection: 'row' },
  commentAvatar: { fontSize: 28, marginRight: 10, marginTop: 2 },
  userAvatarSmall: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#4DB6AC', alignItems: 'center', justifyContent: 'center',
  },
  userAvatarText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
  commentContent: { flex: 1 },
  commentMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  commentUser: { fontSize: 13, fontWeight: '700', color: '#1A1A1A' },
  commentTime: { fontSize: 11, color: '#BBB' },
  commentText: { fontSize: 13, color: '#444', lineHeight: 19 },
  commentActions: { flexDirection: 'row', marginTop: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  actionIcon: { fontSize: 14, color: '#AAA' },
  actionCount: { fontSize: 12, color: '#AAA' },

  commentBar: {
    backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EFEFEA',
    paddingHorizontal: 14, paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
  },
  replyingBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#E8F5E9', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6, marginBottom: 8,
  },
  replyingText: { fontSize: 12, color: '#2D6A4F', fontWeight: '600' },
  replyingClose: { fontSize: 14, color: '#2D6A4F' },
  commentInputRow: { flexDirection: 'row', alignItems: 'center' },
  commentInput: {
    flex: 1, height: 38,
    backgroundColor: '#F4F4F0', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 0,
    fontSize: 14, color: '#1A1A1A', marginHorizontal: 8,
  },
  sendBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#DDD', alignItems: 'center', justifyContent: 'center' },
  sendBtnActive: { backgroundColor: '#2D6A4F' },
  sendIcon: { fontSize: 18, color: '#FFF', fontWeight: '700' },
});
