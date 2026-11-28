import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';
import { useAuth } from '../context/AuthContext';

import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import StatCard from '../components/StatCard';
import MonthlyVisitors from '../components/MonthlyVisitors';
import RecentActivities from '../components/RecentActivities';
import UsersTable from '../components/UsersTable';
import { useData } from '../context/DataContext';

export default function AdminDashboardScreen() {
  const navigation = useNavigation<any>();
  const { trips, users, sponsors, gallery, inquiries } = useData();
  const { userProfile, user: currentAuthUser } = useAuth() as any;

  const adminDisplayName =
    userProfile?.fullName ||
    currentAuthUser?.displayName ||
    (typeof window !== 'undefined' ? localStorage.getItem('aces_club_admin_name') : null) ||
    'Administrator';

  useEffect(() => {
    const isAuthSaved =
      typeof window !== 'undefined' && window.localStorage?.getItem('aces_admin_authenticated') === 'true';
    if (!isAuthSaved && !auth.currentUser) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'AdminLogin' }],
      });
      return;
    }

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      const stillAuthSaved =
        typeof window !== 'undefined' && window.localStorage?.getItem('aces_admin_authenticated') === 'true';
      if (!currentUser && !stillAuthSaved) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'AdminLogin' }],
        });
      }
    });
    return () => unsub();
  }, [navigation]);

  console.log('[ADMIN_USERS_READ_DEBUG] AdminDashboardScreen useData().users count:', users?.length, users);

  const stats = [
    {
      icon: '👥',
      value: users.length.toString(),
      label: 'REGISTERED USERS',
      change: `+${users.filter(u => u.status === 'VERIFIED' || u.status === 'ACTIVE' || u.emailVerified || u.isVerified).length} Active/Verified`,
    },
    {
      icon: '🏔️',
      value: trips.length.toString(),
      label: 'TOTAL EXPEDITIONS',
      change: `${trips.filter((t: any) => t.status === 'UPCOMING' || t.status === 'ACTIVE').length} Live`,
    },
    {
      icon: '🤝',
      value: sponsors.length.toString(),
      label: 'ACTIVE SPONSORS',
      change: `${sponsors.filter((s: any) => s.status === 'ACTIVE').length} Verified`,
    },
    {
      icon: '📸',
      value: gallery.length.toString(),
      label: 'GALLERY PHOTOS',
      change: `${gallery.length} Curated`,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      <View style={styles.sidebarContainer}>
        <Sidebar activeScreen="Dashboard" />
      </View>

      {/* Main Content */}
      <View style={styles.mainContainer}>
        <TopBar />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Consistent Hero Banner */}
          <View style={styles.heroBanner}>
            <View style={styles.heroLeft}>
              <View style={styles.heroBadgeRow}>
                <Text style={styles.heroBadgePill}>📊 CONSOLE OVERVIEW & ANALYTICS</Text>
              </View>
              <Text style={styles.welcomeTitle}>👋 Welcome Back, {adminDisplayName}</Text>
              <Text style={styles.welcomeText}>
                Aces Adventure Club Control Center. Connected to live website data, trips catalog, and real-time customer inquiries.
              </Text>
            </View>
          </View>

          {/* Statistics */}
          <View style={styles.statsRow}>
            {stats.map((stat) => (
              <StatCard
                key={stat.label}
                icon={stat.icon}
                value={stat.value}
                label={stat.label}
                change={stat.change}
              />
            ))}
          </View>

          {/* Chart + Activities */}
          <View style={styles.middleSection}>
            <MonthlyVisitors />

            <RecentActivities />
          </View>

          {/* Users Table */}
          <UsersTable />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
  },

  sidebarContainer: {
    width: 220,
    minHeight: '100%',
  },

  mainContainer: {
    flex: 1,
    minWidth: 0,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 36,
    paddingTop: 28,
    paddingBottom: 60,
    minWidth: 800,
  },

  heroBanner: {
    marginBottom: 24,
  },

  heroLeft: {
    flex: 1,
  },

  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  heroBadgePill: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0B5CAD',
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    letterSpacing: 0.5,
  },

  welcomeSection: {
    marginBottom: 24,
  },

  welcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },

  welcomeText: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 20,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },

  middleSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
});