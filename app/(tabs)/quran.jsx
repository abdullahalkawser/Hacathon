// QuranApp.jsx
import React, { useState } from 'react';
import { View, Text, FlatList, SafeAreaView, Dimensions, Pressable, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import surahData from '../../assets/data.json';

const { width } = Dimensions.get('window');
const cardWidth = (width - 64) / 3;

export default function QuranApp() {
  const [selectedSurah, setSelectedSurah] = useState(null);

  // Surah detail screen
  if (selectedSurah) {
    const ayahs = selectedSurah.verses;

    return (
      <SafeAreaView style={styles.container}>
        {/* Back Button */}
        <Pressable onPress={() => setSelectedSurah(null)} style={styles.backButton}>
          <Ionicons name="arrow-back-circle" size={40} color="#00FF00" />
        </Pressable>

        {/* Surah Details */}
        <Text style={styles.surahTitle}>{selectedSurah.name} ({selectedSurah.transliteration})</Text>
        <Text style={styles.surahInfo}>আয়াত: {selectedSurah.total_verses} | ধরন: {selectedSurah.type}</Text>

        {/* Ayahs List */}
        <FlatList
          data={ayahs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <LinearGradient
              colors={['#111', '#222']}
              start={[0,0]} end={[1,1]}
              style={styles.ayahContainer}
            >
              <Text style={styles.arabicText}>{item.text}</Text>
              <Text style={styles.banglaText}>{item.translation}</Text>
              <Text style={styles.numberText}>আয়াত: {item.id}</Text>
            </LinearGradient>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </SafeAreaView>
    );
  }

  // Surah list screen
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.mainTitle}>সূরা তালিকা</Text>

      <FlatList
        data={surahData}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        renderItem={({ item }) => {
          const scale = new Animated.Value(1);
          return (
            <Pressable
              onPress={() => setSelectedSurah(item)}
              onPressIn={() => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start()}
              onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
              style={{ margin: 8 }}
            >
              <Animated.View style={{ transform: [{ scale }] }}>
                <LinearGradient
                  colors={['#373333ff', '#58a860ff']}
                  start={[0,0]}
                  end={[1,1]}
                  style={[styles.surahCard, { width: cardWidth }]}
                >
                  <Text style={styles.surahName}>{item.name}</Text>
                  <Text style={styles.surahTrans}>{item.transliteration}</Text>
                  <Text style={styles.surahInfo}>{item.type} | আয়াত: {item.total_verses}</Text>
                </LinearGradient>
              </Animated.View>
            </Pressable>
          );
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000', padding:160 },
  mainTitle: { fontSize:26, fontWeight:'bold', color:'#00FF00', marginBottom:16, marginTop:40, textAlign:'center' },
  surahCard: {
    borderRadius:14,
    padding:12,
    alignItems:'center',
    justifyContent:'center',
    shadowColor:'#00FF00',
    shadowOpacity:0.5,
    shadowRadius:10,
    shadowOffset:{ width:0, height:5 },
    height:160,
  },
  surahName: { fontSize:22, fontWeight:'bold', color:'#fff', marginBottom:4, textAlign:'center' },
  surahTrans: { fontSize:16, color:'#eee', marginBottom:4, textAlign:'center' },
  surahInfo: { fontSize:13, color:'#ccc', textAlign:'center' },
  ayahContainer: {
    marginBottom:16,
    padding:18,
    borderRadius:14,
    backgroundColor:'#111',
    shadowColor:'#00FF00',
    shadowOpacity:0.5,
    shadowRadius:10,
    shadowOffset:{ width:0, height:5 }
  },
  arabicText: { fontSize:28, fontWeight:'bold', textAlign:'right', color:'#fff', marginBottom:10 },
  banglaText: { fontSize:18, color:'#fff', marginBottom:6 }, // Bangla uccharon boro font
  numberText: { fontSize:14, color:'#b0ffc0', marginBottom:4 },
  surahTitle: { fontSize:28, fontWeight:'bold', color:'#fff', marginVertical:12, textAlign:'center' },
  backButton: { marginTop:50, marginBottom:12 },
});
