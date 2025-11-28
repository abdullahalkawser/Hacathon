import { useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Animated,
  Easing,
} from 'react-native';
import PrayerTimesComponent from "../../components/PrayerTimesScreen";

const { width: WINDOW_WIDTH } = Dimensions.get('window');

// Main Colors
const NEON_GREEN = '#B5FF33';
const BLACK = '#000000';
const WHITE = '#FFFFFF';

const HADITHS = [ /* তোমার হাদিস ডাটা */ ];
const APP_SECTIONS = [ /* অ্যাপ সেকশন ডাটা */ ].map(item => ({ ...item, color: NEON_GREEN }));
const SUNNAHS = [ /* সুন্নাহ ডাটা */ ].map(item => ({ ...item, color: NEON_GREEN }));

const IslamicAppHome = () => {
  const router = useRouter();
  const [currentHadithIndex, setCurrentHadithIndex] = useState(0);
  const [userName] = useState('আব্দুল্লাহ আল কাওসার'); // Dynamic name

  // Animated glow
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHadithIndex(prev => (prev === HADITHS.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(glowAnim, { toValue: 0, duration: 1200, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
      ])
    ).start();
  }, []);

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(181,255,51,0.4)', 'rgba(181,255,51,1)'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={BLACK} barStyle="light-content" />

      {/* Modern Neon Header */}
      <View style={styles.header}>
        <Animated.Text style={[styles.greeting, { textShadowColor: glowColor }]}>
          আসসালামু আলাইকুম ওয়া রহমাতুল্লাহ
        </Animated.Text>
        <Animated.Text style={[styles.userName, { textShadowColor: glowColor }]}>
          {userName}
        </Animated.Text>
        <Text style={styles.date}>
          {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Prayer Times */}
        <View style={styles.prayerContainer}>
          <PrayerTimesComponent
            latitude={23.8103}
            longitude={90.4125}
            calculation="MuslimWorldLeague"
            madhab="Shafi"
            use12h={true}
          />
        </View>

        {/* Quick Access Cards */}
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/amol')}>
            <Text style={styles.quickIcon}>🌙</Text>
            <Text style={styles.quickTitle}>সকাল-সন্ধ্যার আমল</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/namj')}>
            <Text style={styles.quickIcon}>⏰</Text>
            <Text style={styles.quickTitle}>আজকের দৈনিক আমল</Text>
          </TouchableOpacity>
        </View>

        {/* App Sections Grid */}
        <View style={styles.grid}>
          {APP_SECTIONS.map(section => (
            <TouchableOpacity key={section.id} style={styles.gridCard} onPress={() => router.push(section.route)} activeOpacity={0.8}>
              <Text style={styles.gridIcon}>{section.icon}</Text>
              <Text style={styles.gridText}>{section.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sunnah Grid */}
        <Text style={styles.sectionTitle}>নবী (সাঃ)-এর প্রিয় সুন্নাহ</Text>
        <View style={styles.grid}>
          {SUNNAHS.map(sunnah => (
            <TouchableOpacity key={sunnah.id} style={styles.gridCard} activeOpacity={0.8}>
              <Text style={styles.gridIcon}>{sunnah.icon}</Text>
              <Text style={styles.gridText}>{sunnah.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BLACK },

  /* Neon Header Styles */
  header: {
    backgroundColor: NEON_GREEN,
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(181,255,51,0.3)',
    shadowColor: NEON_GREEN,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 6,
  },
  greeting: {
    color: NEON_GREEN,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 5,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 6,
  },
  userName: {
    color: WHITE,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 6,
  },
  date: {
    color: NEON_GREEN,
    fontSize: 16,
    opacity: 0.8,
    marginTop: 2,
    fontWeight: '500',
  },

  /* Prayer Container */
  prayerContainer: { marginVertical: 20, paddingHorizontal: 15 },

  /* Quick Access Cards */
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, marginVertical: 10 },
  quickCard: {
    backgroundColor: NEON_GREEN,
    width: '48%',
    height: 120,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: NEON_GREEN,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  quickIcon: { fontSize: 40, marginBottom: 8 },
  quickTitle: { color: BLACK, fontWeight: 'bold', fontSize: 16, textAlign: 'center' },

  /* Grid */
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', paddingHorizontal: 10, marginVertical: 15 },
  gridCard: {
    backgroundColor: NEON_GREEN,
    width: (WINDOW_WIDTH - 60) / 3,
    height: (WINDOW_WIDTH - 60) / 3,
    marginBottom: 15,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: NEON_GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  gridIcon: { fontSize: 36, marginBottom: 8 },
  gridText: { color: BLACK, fontWeight: 'bold', fontSize: 13, textAlign: 'center' },

  sectionTitle: { color: NEON_GREEN, fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 20 },
});

export default IslamicAppHome;
