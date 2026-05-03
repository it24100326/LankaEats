import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext.js';

// Cross-platform alert (Alert.alert doesn't work on web)
const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const COLORS = {
  primary: '#E63946',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
  border: '#E5E7EB',
};

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateProfile, isAdmin } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email';
    if (password && password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      const payload = { name: name.trim(), email: email.trim().toLowerCase() };
      if (password) payload.password = password;
      await updateProfile(payload);
      setPassword('');
      setEditing(false);
      showAlert('Updated!', 'Your profile has been updated successfully.');
    } catch (err) {
      showAlert('Error', err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout?')) {
        logout();
      }
    } else {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
      >
        {/* Avatar Hero */}
        <View style={styles.hero}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={[styles.roleBadge, isAdmin && styles.adminBadge]}>
            <Text style={[styles.roleText, isAdmin && styles.adminText]}>
              {isAdmin ? '👑 Admin' : '👤 Customer'}
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🛍️</Text>
            <Text style={styles.statLabel}>My Orders</Text>
            <TouchableOpacity onPress={() => navigation.navigate('OrdersTab')}>
              <Text style={styles.statLink}>View →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statLabel}>Reviews</Text>
            <Text style={styles.statSub}>Given</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>💳</Text>
            <Text style={styles.statLabel}>Payment</Text>
            <Text style={styles.statSub}>COD</Text>
          </View>
        </View>

        {/* Profile Form */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Profile Details</Text>
            {!editing && (
              <TouchableOpacity onPress={() => setEditing(true)}>
                <Text style={styles.editLink}>Edit ✏️</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled, errors.name && styles.inputError]}
              value={name}
              onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: '' })); }}
              editable={editing}
              placeholder="Your full name"
              placeholderTextColor={COLORS.muted}
            />
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled, errors.email && styles.inputError]}
              value={email}
              onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: '' })); }}
              editable={editing}
              placeholder="your@email.com"
              placeholderTextColor={COLORS.muted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {editing && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password (optional)</Text>
              <TextInput
                style={[styles.input, errors.password && styles.inputError]}
                value={password}
                onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: '' })); }}
                placeholder="Leave blank to keep current password"
                placeholderTextColor={COLORS.muted}
                secureTextEntry
                autoCapitalize="none"
              />
              {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            </View>
          )}

          {editing && (
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setEditing(false);
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                  setPassword('');
                  setErrors({});
                }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.disabledBtn]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Admin Quick Links */}
        {isAdmin && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Admin Panel</Text>
            <TouchableOpacity
              style={styles.adminLink}
              onPress={() => navigation.navigate('AdminMenu')}
            >
              <Text style={styles.adminLinkEmoji}>🍽️</Text>
              <Text style={styles.adminLinkText}>Manage Menu Items</Text>
              <Text style={styles.adminLinkArrow}>→</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.adminLink}
              onPress={() => navigation.navigate('AdminOrders')}
            >
              <Text style={styles.adminLinkEmoji}>📦</Text>
              <Text style={styles.adminLinkText}>Manage Orders</Text>
              <Text style={styles.adminLinkArrow}>→</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>LankaEats v1.0.0 · Made with ❤️ in Sri Lanka</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 50 },
  hero: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarText: { color: '#FFF', fontSize: 34, fontWeight: '900' },
  userName: { fontSize: 22, fontWeight: '900', color: COLORS.text, marginBottom: 4 },
  userEmail: { fontSize: 14, color: COLORS.muted, marginBottom: 10 },
  roleBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  adminBadge: { backgroundColor: COLORS.primary + '20' },
  roleText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  adminText: { color: COLORS.primary },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  statEmoji: { fontSize: 24, marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  statSub: { fontSize: 11, color: COLORS.muted },
  statLink: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  editLink: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 7 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: '#FAFAFA',
  },
  inputDisabled: { backgroundColor: '#F9FAFB', color: COLORS.muted },
  inputError: { borderColor: COLORS.primary },
  errorText: { color: COLORS.primary, fontSize: 12, marginTop: 4, fontWeight: '500' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.muted },
  saveBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: { opacity: 0.65 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  adminLinkEmoji: { fontSize: 22 },
  adminLinkText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  adminLinkArrow: { fontSize: 18, color: COLORS.muted },
  logoutBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoutText: { color: '#DC2626', fontSize: 16, fontWeight: '800' },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.muted },
});

export default ProfileScreen;
