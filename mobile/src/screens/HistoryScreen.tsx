import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Activity } from '../types';
import { loginUser, registerUser, syncActivities } from '../services/syncService';

interface HistoryScreenProps {
  activitiesList: Activity[];
  onSyncComplete?: () => void;
}

export default function HistoryScreen({ activitiesList, onSyncComplete }: HistoryScreenProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncCount, setLastSyncCount] = useState<number | null>(null);

  const handleAuth = async () => {
    if (!email || !password) return;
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
        Alert.alert('Sync Error', result.error || 'Unknown error');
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

  const formatDistance = (m: number) => {
    return (m / 1000).toFixed(2);
  };

  const formatPace = (secPerKm: number) => {
    if (isNaN(secPerKm) || secPerKm === Infinity || secPerKm === 0) return '0:00';
    const mins = Math.floor(secPerKm / 60);
    const secs = secPerKm % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.screenWrapper}>
      {/* Page Header */}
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
          {syncing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.syncBtnText}>☁ Sync</Text>
          )}
        </TouchableOpacity>
      </View>

      {lastSyncCount !== null && (
        <Text style={styles.syncStatus}>
          {lastSyncCount === 0 ? '✓ All activities synced' : `✓ ${lastSyncCount} activit${lastSyncCount === 1 ? 'y' : 'ies'} synced`}
        </Text>
      )}

      {/* Auth Modal */}
      <Modal visible={showAuthModal} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{authMode === 'login' ? 'Sign In' : 'Create Account'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Email"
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
            <TouchableOpacity style={styles.modalPrimaryBtn} onPress={handleAuth}>
              <Text style={styles.modalPrimaryBtnText}>{authMode === 'login' ? 'Sign In & Sync' : 'Register & Sync'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              <Text style={styles.modalToggleText}>
                {authMode === 'login' ? 'No account? Register' : 'Have an account? Sign In'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAuthModal(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activitiesList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No workouts recorded yet.</Text>
            <Text style={styles.emptyTextSub}>Your offline activities will be listed here.</Text>
          </View>
        ) : (
          activitiesList.map((activity) => (
            <View key={activity.id} style={styles.historyItem}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyType}>{activity.type}</Text>
                <Text style={styles.historyDate}>
                  {new Date(activity.startedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              <View style={styles.historyStats}>
                <View>
                  <Text style={styles.historyStatLabel}>Distance</Text>
                  <Text style={styles.historyStatVal}>{formatDistance(activity.distance)} km</Text>
                </View>
                <View>
                  <Text style={styles.historyStatLabel}>Duration</Text>
                  <Text style={styles.historyStatVal}>{formatDuration(activity.duration)}</Text>
                </View>
                <View>
                  <Text style={styles.historyStatLabel}>Pace</Text>
                  <Text style={styles.historyStatVal}>{formatPace(activity.avgPace)} /km</Text>
                </View>
              </View>

              {activity.route && activity.route.length > 0 && (
                <Text style={styles.gpsBadge}>📍 GPS Route Trace Saved</Text>
              )}
              {activity.isSynced ? (
                <Text style={styles.syncedBadge}>☁ Synced</Text>
              ) : (
                <Text style={styles.unsyncedBadge}>⟳ Not synced</Text>
              )}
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
    paddingBottom: 8,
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
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    marginTop: 20,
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
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyType: {
    fontSize: 13,
    fontWeight: '800',
    color: '#5CD2A1',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyDate: {
    fontSize: 13,
    color: '#8A8F98',
    fontWeight: '600',
  },
  historyStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
    paddingBottom: 12,
  },
  historyStatLabel: {
    fontSize: 11,
    color: '#8A8F98',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  historyStatVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1C1E',
  },
  gpsBadge: {
    fontSize: 12,
    color: '#8A8F98',
    fontWeight: '600',
  },
  syncedBadge: {
    fontSize: 11,
    color: '#5CD2A1',
    fontWeight: '700',
    marginTop: 4,
  },
  unsyncedBadge: {
    fontSize: 11,
    color: '#F59E0B',
    fontWeight: '700',
    marginTop: 4,
  },
  syncBtn: {
    backgroundColor: '#5CD2A1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncBtnDisabled: {
    opacity: 0.6,
  },
  syncBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  syncStatus: {
    fontSize: 12,
    color: '#5CD2A1',
    fontWeight: '600',
    paddingHorizontal: 24,
    marginBottom: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 28,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1C1E',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1C1E',
    marginBottom: 12,
  },
  modalPrimaryBtn: {
    backgroundColor: '#5CD2A1',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  modalPrimaryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  modalToggleText: {
    textAlign: 'center',
    color: '#5CD2A1',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 12,
  },
  modalCancelText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 13,
  },
});
