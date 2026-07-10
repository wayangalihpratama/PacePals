import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, SafeAreaView,
  TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { Activity } from '../types';
import { loginUser, registerUser, syncActivities } from '../services/syncService';

interface HistoryScreenProps {
  activitiesList: Activity[];
  onSyncComplete?: () => void;
  token: string | null;
  setToken: (token: string | null) => void;
}

export default function HistoryScreen({
  activitiesList,
  onSyncComplete,
  token,
  setToken,
}: HistoryScreenProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [lastSyncCount, setLastSyncCount] = useState<number | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) return;
    setAuthLoading(true);
    try {
      let tok: string;
      if (authMode === 'register') {
        await registerUser(email, password);
        tok = await loginUser(email, password);
      } else {
        tok = await loginUser(email, password);
      }
      setToken(tok);
      setShowAuthModal(false);
      handleSync(tok);
    } catch (e: any) {
      Alert.alert('Authentication Error', e.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSync = async (authToken?: string) => {
    const tok = authToken ?? token;
    if (!tok) {
      setShowAuthModal(true);
      return;
    }
    setSyncing(true);
    try {
      const result = await syncActivities(tok);
      setLastSyncCount(result.syncedCount);
      if (result.success) {
        onSyncComplete?.();
      } else {
        if (result.status === 401 || result.status === 403) {
          setToken(null);
          Alert.alert('Session Expired', 'Please log in again.');
          setShowAuthModal(true);
        } else {
          Alert.alert('Sync Error', result.error || 'Unknown error');
        }
      }
    } catch (e: any) {
      Alert.alert('Sync Error', e.message);
    } finally {
      setSyncing(false);
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDistance = (m: number) => (m / 1000).toFixed(2);

  const formatPace = (secPerKm: number) => {
    if (isNaN(secPerKm) || secPerKm === Infinity || secPerKm === 0) return '0:00';
    const mins = Math.floor(secPerKm / 60);
    const secs = secPerKm % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const unsyncedCount = activitiesList.filter((a) => !a.isSynced).length;

  const syncStatusLabel = () => {
    if (lastSyncCount === null) return null;
    if (lastSyncCount === 0) return '✓ Everything is up to date';
    return `✓ ${lastSyncCount} workout${lastSyncCount === 1 ? '' : 's'} backed up`;
  };

  return (
    <SafeAreaView style={styles.screenWrapper}>
      {/* ── Page Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>PacePals</Text>
          <Text style={styles.headerSubtitle}>Workout History</Text>
        </View>
        <TouchableOpacity
          style={[styles.syncBtn, syncing && styles.syncBtnDisabled]}
          onPress={() => handleSync()}
          disabled={syncing}
          accessibilityLabel="Sync workouts to cloud"
        >
          {syncing
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.syncBtnText}>↑ Sync</Text>}
        </TouchableOpacity>
      </View>

      {/* ── Cloud Sync Banner ── */}
      {unsyncedCount > 0 && lastSyncCount === null && (
        <TouchableOpacity
          style={styles.syncBanner}
          onPress={() => handleSync()}
          disabled={syncing}
          activeOpacity={0.85}
        >
          <View style={styles.syncBannerLeft}>
            <View style={styles.syncBannerDot} />
            <View>
              <Text style={styles.syncBannerTitle}>
                {unsyncedCount} workout{unsyncedCount === 1 ? '' : 's'} not backed up
              </Text>
              <Text style={styles.syncBannerSub}>Tap to sync to cloud</Text>
            </View>
          </View>
          {syncing
            ? <ActivityIndicator size="small" color="#5CD2A1" />
            : <Text style={styles.syncBannerArrow}>›</Text>}
        </TouchableOpacity>
      )}

      {/* ── Sync Success Status ── */}
      {syncStatusLabel() !== null && (
        <View style={styles.syncSuccessBar}>
          <Text style={styles.syncSuccessText}>{syncStatusLabel()}</Text>
        </View>
      )}

      {/* ── Auth Modal ── */}
      <Modal visible={showAuthModal} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {/* Drag handle */}
            <View style={styles.dragHandle} />

            <View style={styles.modalIconRow}>
              <View style={styles.modalIcon}>
                <Text style={styles.modalIconEmoji}>☁</Text>
              </View>
            </View>

            <Text style={styles.modalTitle}>
              {authMode === 'login' ? 'Sign in to sync' : 'Create an account'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {authMode === 'login'
                ? 'Your workouts will be backed up securely.'
                : 'Start backing up your workout history to the cloud.'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#9CA3AF"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={[styles.modalPrimaryBtn, authLoading && { opacity: 0.7 }]}
              onPress={handleAuth}
              disabled={authLoading}
            >
              {authLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.modalPrimaryBtnText}>
                    {authMode === 'login' ? 'Sign In & Sync' : 'Register & Sync'}
                  </Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalToggleBtn}
              onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            >
              <Text style={styles.modalToggleText}>
                {authMode === 'login' ? 'No account? ' : 'Have an account? '}
                <Text style={styles.modalToggleLink}>
                  {authMode === 'login' ? 'Create one' : 'Sign In'}
                </Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowAuthModal(false)}>
              <Text style={styles.modalCancelText}>Maybe later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Activity List ── */}
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activitiesList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🏃</Text>
            <Text style={styles.emptyText}>No workouts recorded yet.</Text>
            <Text style={styles.emptyTextSub}>Start a workout and it'll appear here.</Text>
          </View>
        ) : (
          activitiesList.map((activity) => (
            <View key={activity.id} style={styles.historyItem}>
              <View style={styles.historyHeader}>
                <View style={styles.historyTypeRow}>
                  <View style={styles.activityDot} />
                  <Text style={styles.historyType}>{activity.type}</Text>
                </View>
                <Text style={styles.historyDate}>
                  {new Date(activity.startedAt).toLocaleDateString(undefined, {
                    month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </Text>
              </View>

              <View style={styles.historyStats}>
                <View style={styles.statItem}>
                  <Text style={styles.historyStatVal}>{formatDistance(activity.distance)}</Text>
                  <Text style={styles.historyStatLabel}>km</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.historyStatVal}>{formatDuration(activity.duration)}</Text>
                  <Text style={styles.historyStatLabel}>duration</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.historyStatVal}>{formatPace(activity.avgPace)}</Text>
                  <Text style={styles.historyStatLabel}>/km pace</Text>
                </View>
              </View>

              <View style={styles.badgeRow}>
                {activity.route && activity.route.length > 0 && (
                  <View style={styles.gpsPill}>
                    <Text style={styles.gpsPillText}>📍 GPS</Text>
                  </View>
                )}
                <View style={[styles.syncPill, activity.isSynced ? styles.syncPillSynced : styles.syncPillPending]}>
                  <Text style={[styles.syncPillText, activity.isSynced ? styles.syncPillTextSynced : styles.syncPillTextPending]}>
                    {activity.isSynced ? '☁ Backed up' : '○ Local only'}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8A8F98',
    marginTop: 2,
    fontWeight: '500',
  },
  syncBtn: {
    backgroundColor: '#1A1C1E',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    minWidth: 76,
    alignItems: 'center',
  },
  syncBtnDisabled: { opacity: 0.45 },
  syncBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.2,
  },

  // Sync banner
  syncBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#F0FBF7',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C8EFE0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  syncBannerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
  },
  syncBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1C1E',
  },
  syncBannerSub: {
    fontSize: 12,
    color: '#8A8F98',
    fontWeight: '500',
    marginTop: 1,
  },
  syncBannerArrow: {
    fontSize: 22,
    color: '#5CD2A1',
    fontWeight: '600',
  },

  // Sync success bar
  syncSuccessBar: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#F0FBF7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8EFE0',
  },
  syncSuccessText: {
    fontSize: 13,
    color: '#22A06B',
    fontWeight: '700',
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 28,
    paddingBottom: 44,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalIconRow: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0FBF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalIconEmoji: {
    fontSize: 26,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1C1E',
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#8A8F98',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 24,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A1C1E',
    marginBottom: 12,
    backgroundColor: '#FAFAFA',
  },
  modalPrimaryBtn: {
    backgroundColor: '#1A1C1E',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  modalPrimaryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  modalToggleBtn: {
    alignItems: 'center',
    marginBottom: 14,
  },
  modalToggleText: {
    fontSize: 14,
    color: '#8A8F98',
    fontWeight: '500',
  },
  modalToggleLink: {
    color: '#5CD2A1',
    fontWeight: '700',
  },
  modalCancelText: {
    textAlign: 'center',
    color: '#B0B7C3',
    fontSize: 13,
    fontWeight: '500',
  },

  // List
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    marginTop: 20,
  },
  emptyEmoji: {
    fontSize: 36,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#60656E',
    marginBottom: 6,
  },
  emptyTextSub: {
    fontSize: 13,
    color: '#8A8F98',
    fontWeight: '500',
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  historyTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#5CD2A1',
  },
  historyType: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1C1E',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  historyDate: {
    fontSize: 12,
    color: '#B0B7C3',
    fontWeight: '600',
  },
  historyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F6F8',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#F0F2F5',
  },
  historyStatVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: -0.3,
  },
  historyStatLabel: {
    fontSize: 11,
    color: '#B0B7C3',
    fontWeight: '600',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  gpsPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  gpsPillText: {
    fontSize: 11,
    color: '#60656E',
    fontWeight: '600',
  },
  syncPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  syncPillSynced: {
    backgroundColor: '#F0FBF7',
  },
  syncPillPending: {
    backgroundColor: '#FEF9EC',
  },
  syncPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  syncPillTextSynced: {
    color: '#22A06B',
  },
  syncPillTextPending: {
    color: '#D97706',
  },
});
