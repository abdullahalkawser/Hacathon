import { CalculationMethod, Madhab, PrayerTimes } from "adhan";
import dayjs from "dayjs";
import "dayjs/locale/bn";
import durationPlugin from "dayjs/plugin/duration";

import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

dayjs.extend(durationPlugin);
dayjs.locale("bn");

const cyberGreen = '#050805'; // Dark UI background
const prayerBlockBg = 'rgba(0,0,0,0.7)'; // Transparent black overlay
const borderColorGray = '#555'; // Gray border

const toBanglaNumber = (numStr) => {
  if (typeof numStr !== "string") numStr = String(numStr);
  const map = { "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯" };
  return numStr.replace(/[0-9]/g, (m) => map[m]);
};

export default function PrayerTimesComponent() {
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("লোকেশন লোড হচ্ছে...");
  const [times, setTimes] = useState([]);
  const [nextWaqt, setNextWaqt] = useState(null);
  const [currentWaqt, setCurrentWaqt] = useState(null);
  const [countdown, setCountdown] = useState("০০:০০:০০");
  const [coords, setCoords] = useState(null);
  const [forbiddenTimes, setForbiddenTimes] = useState([]);

  // Fetch location & calculate prayer times
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setCity("লোকেশন পাওয়া যায়নি");
        setLoading(false);
        return;
      }
      try {
        const loc = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = loc.coords;
        setCoords({ latitude, longitude });
        const place = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (place.length > 0) setCity(`${place[0].city}, ${place[0].country}`);

        const params = CalculationMethod.Karachi();
        params.madhab = Madhab.Hanafi;

        const today = new Date();
        const prayerTimes = new PrayerTimes({ latitude, longitude }, today, params);
        const tomorrow = new PrayerTimes({ latitude, longitude }, new Date(today.setDate(today.getDate() + 1)), params);

        const formattedTimes = [
          { name: "ফজর", startTime: dayjs(prayerTimes.fajr), endTime: dayjs(prayerTimes.sunrise) },
          { name: "যোহর", startTime: dayjs(prayerTimes.dhuhr), endTime: dayjs(prayerTimes.asr) },
          { name: "আসর", startTime: dayjs(prayerTimes.asr), endTime: dayjs(prayerTimes.maghrib) },
          { name: "মাগরিব", startTime: dayjs(prayerTimes.maghrib), endTime: dayjs(prayerTimes.isha) },
          { name: "এশা", startTime: dayjs(prayerTimes.isha), endTime: dayjs(tomorrow.fajr) },
        ];
        setTimes(formattedTimes);

        setForbiddenTimes([
          { name: "সূর্যোদয়", start: dayjs(prayerTimes.sunrise).subtract(5, "minutes"), end: dayjs(prayerTimes.sunrise).add(20, "minutes") },
          { name: "মধ্যাহ্ন", start: dayjs(prayerTimes.dhuhr).subtract(10, "minutes"), end: dayjs(prayerTimes.dhuhr) },
          { name: "সূর্যাস্ত", start: dayjs(prayerTimes.maghrib).subtract(15, "minutes"), end: dayjs(prayerTimes.maghrib) },
        ]);

        setLoading(false);
      } catch (err) {
        console.error(err);
        setCity("তথ্য পাওয়া যায়নি");
        setLoading(false);
      }
    })();
  }, []);

  // Countdown & current/next prayer
  useEffect(() => {
    if (times.length === 0 || !coords) return;
    const timer = setInterval(() => {
      const now = dayjs();
      const current = times.find(item => now.isAfter(item.startTime) && now.isBefore(item.endTime));
      const next = times.find(item => now.isBefore(item.startTime)) || times[0];
      setCurrentWaqt(current);
      setNextWaqt(next);

      const diff = next?.startTime?.diff(now) ?? current?.endTime?.diff(now) ?? 0;
      const duration = dayjs.duration(diff);
      setCountdown(
        `${toBanglaNumber(String(Math.floor(duration.asHours())).padStart(2,"০"))}:${toBanglaNumber(String(duration.minutes()).padStart(2,"০"))}:${toBanglaNumber(String(duration.seconds()).padStart(2,"০"))}`
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [times, coords]);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="white" />
      <Text style={{ marginTop: 10, color: "white" }}>তথ্য লোড হচ্ছে...</Text>
    </View>
  );

  const sunriseTime = times.find(t => t.name === 'ফজর')?.endTime;
  const sunsetTime = times.find(t => t.name === 'আসর')?.endTime;

  const PrayerTimeItem = ({ item }) => (
    <View style={styles.prayerItem}>
      <Text style={styles.prayerItemName}>{item.name}</Text>
      <Text style={styles.prayerItemTime}>
        {toBanglaNumber(item.startTime.format("h:mm A"))} - {toBanglaNumber(item.endTime.format("h:mm A"))}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Location */}
      <View style={styles.header}>
        <Icon name="map-marker-outline" size={16} color="white" />
        <Text style={styles.headerText}>{city}</Text>
      </View>

      {/* Countdown Card */}
      <View style={styles.gradientCard}>
        <Text style={{color:'black', fontSize:18, fontWeight:'600'}}>
          {currentWaqt ? `(${currentWaqt.name}) শেষ হতে` : nextWaqt ? `(${nextWaqt.name}) শুরু হতে` : 'সময় পাওয়া যায়নি'}
        </Text>
        <Text style={styles.countdownText}>{countdown}</Text>
        <Text style={{color:'black', fontSize:16}}>সেকেন্ড বাকি</Text>

        <View style={styles.sunInfoContainer}>
          <View style={styles.sunInfoItem}>
            <Icon name="weather-sunset-up" size={20} color='black' />
            <Text style={styles.sunInfoText}>সূর্যোদয়: {sunriseTime ? toBanglaNumber(sunriseTime.format("h:mm A")) : '...'}</Text>
          </View>
          <View style={styles.sunInfoItem}>
            <Icon name="weather-sunset-down" size={20} color='black' />
            <Text style={styles.sunInfoText}>সূর্যাস্ত: {sunsetTime ? toBanglaNumber(sunsetTime.format("h:mm A")) : '...'}</Text>
          </View>
        </View>
      </View>

      {/* Today's Prayer Times */}
      <View style={styles.prayerTimesSection}>
        <Text style={styles.cardTitle}>আজকের নামাজের সময়সূচী</Text>
        <View style={styles.prayerItemsContainer}>
          {times.map((item, idx) => <PrayerTimeItem key={idx} item={item} />)}
        </View>
      </View>

      {/* Forbidden Times */}
      <View style={styles.contentCard}>
        <Text style={styles.cardTitle}>নামাজের নিষিদ্ধ সময়</Text>
        <View style={styles.forbiddenItemsContainer}>
          {forbiddenTimes.map((item, idx) => (
            <View key={idx} style={styles.forbiddenCard}>
              <Text style={styles.forbiddenCardName}>{item.name}</Text>
              <Text style={styles.forbiddenCardTime}>
                {toBanglaNumber(item.start.format("h:mm A"))} - {toBanglaNumber(item.end.format("h:mm A"))}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cyberGreen },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: cyberGreen },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'center', padding:15 },
  headerText:{marginLeft:8, fontSize:14, fontWeight:'500', color:'white'},

  gradientCard: {
    borderRadius: 20, margin:15, padding:15,
    backgroundColor:'#B5FF33', shadowColor:'#000', shadowOffset:{width:0,height:4}, shadowOpacity:0.3, shadowRadius:6, elevation:5,
    alignItems:'center'
  },
  countdownText: { fontSize:40, fontWeight:'700', letterSpacing:2, color:'black' },

  sunInfoContainer:{flexDirection:'row', justifyContent:'space-between', width:'100%', marginTop:10, paddingTop:10, borderTopWidth:1, borderColor:'rgba(0,0,0,0.2)'},
  sunInfoItem:{flexDirection:'row', alignItems:'center'},
  sunInfoText:{fontSize:14, marginLeft:8, fontWeight:'500', color:'black'},

  prayerTimesSection:{ flex:1, borderRadius:15, padding:10, margin:10, backgroundColor:prayerBlockBg, borderWidth:1, borderColor:borderColorGray },
  prayerItemsContainer:{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between' },
  prayerItem:{ width:'48%', padding:10, borderRadius:12, alignItems:'center', backgroundColor:prayerBlockBg, borderWidth:1, borderColor:borderColorGray, marginBottom:10 },
  prayerItemName:{fontSize:14, fontWeight:'600', color:'white'},
  prayerItemTime:{fontSize:12, fontWeight:'500', color:'white'},

  contentCard:{ flex:1, borderRadius:15, padding:15, margin:10, backgroundColor:prayerBlockBg, borderWidth:1, borderColor:borderColorGray },
  cardTitle:{ fontSize:18, fontWeight:'600', marginBottom:15, color:'white'},

  forbiddenItemsContainer:{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between' },
  forbiddenCard:{width:'48%', padding:10, borderRadius:12, backgroundColor:prayerBlockBg, borderWidth:1, borderColor:borderColorGray, marginBottom:10 },
  forbiddenCardName:{fontSize:14, fontWeight:'600', color:'white'},
  forbiddenCardTime:{fontSize:12, fontWeight:'500', color:'white'},
});
