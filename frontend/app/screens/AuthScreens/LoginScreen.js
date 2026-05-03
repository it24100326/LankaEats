import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { showAlert } from '../../services/alert.js';
import { useAuth } from '../../context/AuthContext.js';

const COLORS = {
  primary: '#E63946',
  primaryDark: '#C62828',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  border: '#E5E7EB',
  inputBg: '#F9FAFB',
  cardBg: '#FFFFFF',
};

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const passwordRef = useRef(null);

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Enter a valid email';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      await login(email.trim().toLowerCase(), password);
    } catch (error) {
      const msg = error?.response?.data?.message || 'Login failed. Please try again.';
      showAlert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((e) => ({ ...e, [key]: '' }));
    }
  };

  const fillDemo = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    // Auto-login with demo credentials
    try {
      setLoading(true);
      await login(demoEmail, demoPassword);
    } catch (error) {
      const msg = error?.response?.data?.message || 'Demo login failed. Please try again.';
      showAlert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🍛</Text>
          </View>
          <Text style={styles.brand}>LankaEats</Text>
          <Text style={styles.tagline}>Authentic Sri Lankan Flavours,{'\n'}Delivered to Your Door</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.muted}
              value={email}
              onChangeText={(t) => { setEmail(t); clearError('email'); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              blurOnSubmit={false}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                ref={passwordRef}
                style={[styles.input, styles.flexInput, errors.password && styles.inputError]}
                placeholder="Your password"
                placeholderTextColor={COLORS.muted}
                value={password}
                onChangeText={(t) => { setPassword(t); clearError('password'); }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.disabledBtn]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.loginBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Hint */}
          <View style={styles.hintRow}>
            <Text style={styles.hintText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.hintLink}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Demo Credentials */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>🔑 Quick Login</Text>
          <TouchableOpacity
            style={styles.demoBtn}
            onPress={() => fillDemo('admin@admin.com', 'admin123')}
          >
            <Text style={styles.demoBtnIcon}>👨‍💼</Text>
            <View style={styles.demoBtnContent}>
              <Text style={styles.demoBtnLabel}>Admin Account</Text>
              <Text style={styles.demoBtnSub}>admin@admin.com</Text>
            </View>
            <Text style={styles.demoBtnArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.demoBtn}
            onPress={() => fillDemo('user@user.com', 'user123')}
          >
            <Text style={styles.demoBtnIcon}>👤</Text>
            <View style={styles.demoBtnContent}>
              <Text style={styles.demoBtnLabel}>User Account</Text>
              <Text style={styles.demoBtnSub}>user@user.com</Text>
            </View>
            <Text style={styles.demoBtnArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flexGrow: 1, padding: 24, paddingTop: 60, paddingBottom: 40 },
  hero: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  logoEmoji: { fontSize: 42 },
  brand: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 21,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 24,
  },
  inputGroup: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
  },
  inputError: { borderColor: COLORS.primary },
  flexInput: { flex: 1 },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: {
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.inputBg,
  },
  eyeText: { fontSize: 18 },
  errorText: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 5,
    fontWeight: '500',
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledBtn: { opacity: 0.65 },
  loginBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  hintRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  hintText: { fontSize: 14, color: COLORS.muted },
  hintLink: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  demoBox: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.accent,
    marginBottom: 12,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  demoBtnIcon: { fontSize: 24, marginRight: 12 },
  demoBtnContent: { flex: 1 },
  demoBtnLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  demoBtnSub: { fontSize: 12, color: COLORS.muted, marginTop: 1 },
  demoBtnArrow: { fontSize: 18, color: COLORS.accent, fontWeight: '700' },
});

export default LoginScreen;
