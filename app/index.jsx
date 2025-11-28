import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Animated,
  TouchableWithoutFeedback,
  SafeAreaView,
  Dimensions,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');
const ICON_SIZE = 160;
const PARTICLE_COUNT = 20;

const onboardingSlides = [
  {
    key: '1',
    icon: '🕌',
    title: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    subtitle: 'পরম দয়ালু ও করুণাময় আল্লাহর নামে শুরু করছি',
    description: 'আপনার ইবাদত, সময় এবং আমল গুছিয়ে রাখতে আধুনিক ইসলামী অ্যাপ।',
  },
  {
    key: '2',
    icon: '🕋',
    title: 'الصلاة عماد الدين',
    subtitle: 'নামাজ দ্বীনের স্তম্ভ',
    description: 'আপনার অবস্থান অনুযায়ী সঠিক নামাজের সময়সূচী পান।',
  },
  {
    key: '3',
    icon: '📖',
    title: 'رَّبِّ زِدْنِي عِلْمًا',
    subtitle: 'হে আল্লাহ, আমাকে জ্ঞান বৃদ্ধি করুন',
    description: 'প্রতিদিন নতুন হাদিস, দোয়া এবং আমল শিখুন।',
  },
];

const OnboardingItem = ({ item, index, scrollX, theme }) => {
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

  const translateX = scrollX.interpolate({ inputRange, outputRange: [50, 0, -50], extrapolate: 'clamp' });
  const scale = scrollX.interpolate({ inputRange, outputRange: [0.85, 1, 0.85], extrapolate: 'clamp' });
  const opacity = scrollX.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });

  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2400, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const rotateX = float.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] });
  const rotateY = float.interpolate({ inputRange: [0, 1], outputRange: ['6deg', '-6deg'] });
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [-8, 8] });

  const iconStyle = {
    transform: [
      { perspective: 1200 },
      { rotateX },
      { rotateY },
      { translateY },
      { scale },
    ],
    opacity,
  };

  return (
    <View style={[styles.slide, { width }]}> 
      <Animated.View style={[styles.parallaxDecor, { transform: [{ translateX }], opacity }]} />
      <Animated.View style={[styles.iconContainer, iconStyle, theme === 'dark' ? styles.iconContainerDark : styles.iconContainerLight]}>
        <Text style={[styles.icon, theme === 'dark' ? styles.iconDark : styles.iconLight]}>{item.icon}</Text>
      </Animated.View>

      <Animated.Text style={[styles.arabic, { opacity }]}>{item.title}</Animated.Text>
      <Animated.Text style={[styles.subtitle, { opacity }]}>{item.subtitle}</Animated.Text>
      <Animated.Text style={[styles.description, { opacity }]}>{item.description}</Animated.Text>
    </View>
  );
};

const Pagination = ({ data, scrollX, theme }) => (
  <View style={styles.paginationContainer}>
    {data.map((_, idx) => {
      const inputRange = [(idx - 1) * width, idx * width, (idx + 1) * width];
      const opacity = scrollX.interpolate({ inputRange, outputRange: [0.25, 1, 0.25], extrapolate: 'clamp' });
      return <Animated.View key={idx.toString()} style={[styles.dot, { opacity, backgroundColor: '#B5FF33' }]} />;
    })}
  </View>
);

const OnboardingScreen = () => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? 'dark' : 'light';

  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const buttonScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonScale, { toValue: 1.08, duration: 700, useNativeDriver: true }),
        Animated.timing(buttonScale, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems[0]) setCurrentIndex(viewableItems[0].index);
  }).current;

  const scrollTo = () => {
    if (currentIndex < onboardingSlides.length - 1) {
      slidesRef.current.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#000000' }]}>
      <View style={styles.particlesWrap} pointerEvents="none">
        {[...Array(PARTICLE_COUNT)].map((_, i) => (
          <Animated.View key={i} style={[
            styles.particle,
            { left: Math.random() * width, top: Math.random() * height * 0.6, backgroundColor: '#B5FF33', width: 6 + Math.random() * 18, height: 6 + Math.random() * 18, borderRadius: (6 + Math.random() * 18)/2, opacity: Math.random() * 0.6 + 0.4 }
          ]} />
        ))}
      </View>

      <FlatList
        data={onboardingSlides}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onViewableItemsChanged={viewableItemsChanged}
        scrollEventThrottle={16}
        ref={slidesRef}
        renderItem={({ item, index }) => (
          <OnboardingItem item={item} index={index} scrollX={scrollX} theme={theme} />
        )}
      />

      <View style={styles.bottomContainer}>
        <Pagination data={onboardingSlides} scrollX={scrollX} theme={theme} />
        <TouchableWithoutFeedback onPress={scrollTo}>
          <Animated.View style={[styles.button, { transform: [{ scale: buttonScale }], backgroundColor: '#B5FF33', shadowColor: '#B5FF33' }]}>
            <View style={styles.buttonInner}>
              <Text style={[styles.buttonText, { color: '#000000' }]}>
                {currentIndex === onboardingSlides.length - 1 ? 'শুরু করুন' : 'পরবর্তী'}
              </Text>
            </View>
          </Animated.View>
        </TouchableWithoutFeedback>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  particlesWrap: { position: 'absolute', width: '100%', height: '100%' },
  particle: { position: 'absolute', elevation: 8 },
  slide: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60 },
  parallaxDecor: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(181,255,51,0.06)', top: 40, right: -30 },
  iconContainer: { width: ICON_SIZE, height: ICON_SIZE, borderRadius: ICON_SIZE / 2, justifyContent: 'center', alignItems: 'center', marginBottom: 28, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 18 },
  iconContainerDark: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 2, borderColor: 'rgba(181,255,51,0.12)' },
  iconContainerLight: { backgroundColor: 'rgba(0,0,0,0.06)', borderWidth: 2, borderColor: 'rgba(181,255,51,0.18)' },
  icon: { fontSize: 86 },
  iconDark: { color: '#B5FF33' },
  iconLight: { color: '#B5FF33' },
  arabic: { fontSize: 26, fontWeight: '800', color: '#B5FF33', textAlign: 'center', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  subtitle: { fontSize: 16, color: '#B5FF33', textAlign: 'center', marginBottom: 8 },
  description: { fontSize: 15, color: '#B5FF33', textAlign: 'center', lineHeight: 24, maxWidth: '85%' },
  bottomContainer: { position: 'absolute', bottom: 32, width: '100%', alignItems: 'center', paddingHorizontal: 28 },
  paginationContainer: { flexDirection: 'row', height: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  dot: { height: 10, borderRadius: 6, marginHorizontal: 6 },
  button: { width: '100%', maxWidth: 420, height: 56, borderRadius: 28, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.28, shadowRadius: 18, elevation: 16 },
  buttonInner: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontSize: 18, fontWeight: '800' },
});

export default OnboardingScreen;