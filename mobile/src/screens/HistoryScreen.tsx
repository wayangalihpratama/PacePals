import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, SafeAreaView,
  TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator, Platform
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Activity } from '../types';
import { loginUser, registerUser, syncActivities } from '../services/syncService';
import { formatDistance, formatDuration, formatPace } from '../utils/formatters';
import { AnimatedTrace } from '../components';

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
  const [inputFocused, setInputFocused] = useState<'email' | 'password' | null>(null);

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

  const unsyncedCount = activitiesList.filter((a) => !a.isSynced).length;

  const syncStatusLabel = () => {
    if (lastSyncCount === null) return null;
    if (lastSyncCount === 0) return 'Everything is up to date';
    return `${lastSyncCount} workout${lastSyncCount === 1 ? '' : 's'} backed up`;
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
          activeOpacity={0.8}
        >
          {syncing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={styles.syncBtnContent}>
              <Feather name="refresh-cw" size={12} color="#FFFFFF" style={styles.syncBtnIcon} />
              <Text style={styles.syncBtnText}>Sync</Text>
            </View>
          )}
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
          {syncing ? (
            <ActivityIndicator size="small" color="#10B981" />
          ) : (
            <Feather name="chevron-right" size={16} color="#10B981" />
          )}
        </TouchableOpacity>
      )}

      {/* ── Sync Success Status ── */}
      {syncStatusLabel() !== null && (
        <View style={styles.syncSuccessBar}>
          <Feather name="check-circle" size={14} color="#10B981" style={styles.successIcon} />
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
                <Feather name="cloud" size={24} color="#10B981" />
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
              style={[styles.input, inputFocused === 'email' && styles.inputActive]}
              placeholder="Email address"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              onFocus={() => setInputFocused('email')}
              onBlur={() => setInputFocused(null)}
            />
            <TextInput
              style={[styles.input, inputFocused === 'password' && styles.inputActive]}
              placeholder="Password"
              placeholderTextColor="#9CA3AF"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              onFocus={() => setInputFocused('password')}
              onBlur={() => setInputFocused(null)}
            />

            <TouchableOpacity
              style={[styles.modalPrimaryBtn, authLoading && { opacity: 0.7 }]}
              onPress={handleAuth}
              disabled={authLoading}
              activeOpacity={0.8}
            >
              {authLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.modalPrimaryBtnText}>
                  {authMode === 'login' ? 'Sign In & Sync' : 'Register & Sync'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalToggleBtn}
              onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              activeOpacity={0.7}
            >
              <Text style={styles.modalToggleText}>
                {authMode === 'login' ? 'No account? ' : 'Have an account? '}
                <Text style={styles.modalToggleLink}>
                  {authMode === 'login' ? 'Create one' : 'Sign In'}
                </Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowAuthModal(false)} activeOpacity={0.7}>
              <Text style={styles.modalCancelText}>Maybe later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Activity List ── */}
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activitiesList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="calendar" size={32} color="#9CA3AF" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No workouts recorded yet.</Text>
            <Text style={styles.emptyTextSub}>Start a workout and it'll appear here.</Text>
          </View>
        ) : (
          activitiesList.map((activity) => (
            <View key={activity.id} style={styles.historyItem}>
              <View style={styles.historyCardContent}>
                {/* Left Column: Stats & details */}
                <View style={styles.historyLeftCol}>
                  <View style={styles.historyHeader}>
                    <View style={styles.historyTypeRow}>
                      <Feather
                        name={activity.type === 'RUN' ? 'zap' : 'wind'}
                        size={14}
                        color={activity.type === 'RUN' ? '#10B981' : '#3B82F6'}
                      />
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
                      <Text style={styles.historyStatLabel}>dur</Text>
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
                        <Feather name="map-pin" size={10} color="#4B5563" style={styles.pillIcon} />
                        <Text style={styles.gpsPillText}>GPS</Text>
                      </View>
                    )}
                    <View style={[styles.syncPill, activity.isSynced ? styles.syncPillSynced : styles.syncPillPending]}>
                      <Feather
                        name={activity.isSynced ? 'check' : 'cloud-off'}
                        size={10}
                        color={activity.isSynced ? '#10B981' : '#D97706'}
                        style={styles.pillIcon}
                      />
                      <Text style={[styles.syncPillText, activity.isSynced ? styles.syncPillTextSynced : styles.syncPillTextPending]}>
                        {activity.isSynced ? 'Backed up' : 'Local only'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Right Column: Skia thumbnail route trace */}
                {activity.route && activity.route.length >= 2 && (
                  <View style={styles.miniMapCol}>
                    <AnimatedTrace
                      route={activity.route}
                      width={80}
                      height={80}
                      color={activity.type === 'RUN' ? '#10B981' : '#3B82F6'}
                      isStatic={true}
                    />
                  </View>
                )}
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
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '600',
  },
  syncBtn: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncBtnIcon: {
    marginRight: 6,
  },
  syncBtnDisabled: { opacity: 0.5 },
  syncBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.2,
  },

  // Sync banner
  syncBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  syncBannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
  },
  syncBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  syncBannerSub: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: '600',
    marginTop: 1,
  },

  // Sync success bar
  syncSuccessBar: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  successIcon: {
    marginRight: 6,
  },
  syncSuccessText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '700',
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalIconRow: {
    alignItems: 'center',
    marginBottom: 12,
  },
  modalIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 20,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
    backgroundColor: '#F9FAFB',
  },
  inputActive: {
    borderColor: '#111827',
    backgroundColor: '#FFFFFF',
  },
  modalPrimaryBtn: {
    backgroundColor: '#111827',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  modalPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  modalToggleBtn: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalToggleText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  modalToggleLink: {
    color: '#10B981',
    fontWeight: '700',
  },
  modalCancelText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
  },

  // List
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  emptyContainer: {
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginTop: 16,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4B5563',
    marginBottom: 4,
  },
  emptyTextSub: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  historyTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historyType: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyDate: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  historyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#F3F4F6',
  },
  historyStatVal: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.3,
  },
  historyStatLabel: {
    fontSize: 10,
    color: '#9CA3AF',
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillIcon: {
    marginRight: 4,
  },
  gpsPillText: {
    fontSize: 10,
    color: '#4B5563',
    fontWeight: '600',
  },
  syncPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncPillSynced: {
    backgroundColor: '#ECFDF5',
  },
  syncPillPending: {
    backgroundColor: '#FFFBEB',
  },
  syncPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  syncPillTextSynced: {
    color: '#10B981',
  },
  syncPillTextPending: {
    color: '#D97706',
  },
  historyCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyLeftCol: {
    flex: 1,
  },
  miniMapCol: {
    width: 80,
    height: 80,
    marginLeft: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

