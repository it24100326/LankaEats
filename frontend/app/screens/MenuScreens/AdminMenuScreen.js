import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
  Modal,
  TextInput,
  ScrollView,
  SafeAreaView,
  Image as RNImage,
} from 'react-native';
import api from '../../services/api';
import * as ImagePicker from 'expo-image-picker';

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

const CATEGORIES = ['Rice', 'Curry', 'Kottu', 'Hoppers', 'Seafood', 'Dessert', 'Drinks'];

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Rice',
  price: '',
  preparationTime: '',
  restaurant: '',
  image: '',
  isAvailable: true,
};

const AdminMenuScreen = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchMenu = useCallback(async () => {
    try {
      const res = await api.get('/menu');
      setMenuItems(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load menu items');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMenu(); }, [fetchMenu]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setSelectedImage(null);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: String(item.price),
      preparationTime: String(item.preparationTime),
      restaurant: item.restaurant,
      image: item.image || '',
      isAvailable: item.isAvailable,
    });
    setErrors({});
    setSelectedImage(null);
    setModalVisible(true);
  };

  const validateForm = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required';
    if (!form.description.trim()) e.description = 'Description required';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) e.price = 'Valid price required';
    if (!form.preparationTime || isNaN(form.preparationTime) || Number(form.preparationTime) <= 0)
      e.preparationTime = 'Valid prep time required';
    if (!form.restaurant.trim()) e.restaurant = 'Restaurant name required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
      setForm((f) => ({ ...f, image: '' }));
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        preparationTime: Number(form.preparationTime),
        restaurant: form.restaurant.trim(),
        image: form.image.trim() || undefined,
        isAvailable: form.isAvailable,
      };

      const formData = new FormData();
      Object.keys(payload).forEach((key) => {
        if (payload[key] !== undefined) formData.append(key, payload[key]);
      });

      if (selectedImage) {
        const uri = selectedImage.uri;
        const name = uri.split('/').pop();
        const match = /\.(\w+)$/.exec(name);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('image', { uri, name, type });
      }

      const config = {
        headers: selectedImage ? { 'Content-Type': 'multipart/form-data' } : {},
      };

      if (editing) {
        await api.put(`/menu/${editing._id}`, selectedImage ? formData : payload, config);
        Alert.alert('Success', 'Menu item updated!');
      } else {
        await api.post('/menu', selectedImage ? formData : payload, config);
        Alert.alert('Success', 'Menu item created!');
      }
      setModalVisible(false);
      fetchMenu();
    } catch (err) {
      console.error(err);
      Alert.alert('Error', err?.response?.data?.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/menu/${item._id}`);
              fetchMenu();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemInfo}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          <View style={[styles.availBadge, { backgroundColor: item.isAvailable ? '#D1FAE5' : '#FEE2E2' }]}>
            <Text style={[styles.availText, { color: item.isAvailable ? '#065F46' : '#991B1B' }]}>
              {item.isAvailable ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>
        <Text style={styles.itemMeta}>{item.category} · LKR {item.price} · {item.preparationTime}m</Text>
        <Text style={styles.itemRest} numberOfLines={1}>🏪 {item.restaurant}</Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(item)}>
          <Text style={styles.editBtnText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <Text style={styles.deleteBtnText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Menu Management</Text>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Text style={styles.addBtnText}>+ Add Item</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={menuItems}
            renderItem={renderItem}
            keyExtractor={(i) => i._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Item' : 'Add New Item'}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.modalContent}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            {[
              { key: 'name', label: 'Item Name', placeholder: 'e.g., Rice & Curry' },
              { key: 'description', label: 'Description', placeholder: 'Describe the dish...', multi: true },
              { key: 'price', label: 'Price (LKR)', placeholder: '450', keyboard: 'numeric' },
              { key: 'preparationTime', label: 'Prep Time (mins)', placeholder: '15', keyboard: 'numeric' },
              { key: 'restaurant', label: 'Restaurant Name', placeholder: 'e.g., Lak Sathosa' },
            ].map(({ key, label, placeholder, multi, keyboard }) => (
              <View key={key} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{label}</Text>
                <TextInput
                  style={[styles.input, multi && styles.textArea, errors[key] && styles.inputError]}
                  placeholder={placeholder}
                  placeholderTextColor={COLORS.muted}
                  value={form[key]}
                  onChangeText={(v) => { setForm((f) => ({ ...f, [key]: v })); setErrors((e) => ({ ...e, [key]: '' })); }}
                  multiline={multi}
                  numberOfLines={multi ? 3 : 1}
                  keyboardType={keyboard || 'default'}
                />
                {errors[key] ? <Text style={styles.errText}>{errors[key]}</Text> : null}
              </View>
            ))}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Food Image</Text>
              <View style={styles.imagePickerRow}>
                <TouchableOpacity style={styles.pickBtn} onPress={pickImage}>
                  <Text style={styles.pickBtnText}>📷 Select Image</Text>
                </TouchableOpacity>
                <View style={styles.imagePreview}>
                  {(selectedImage || form.image) ? (
                    <RNImage
                      source={{ uri: selectedImage?.uri || form.image }}
                      style={styles.previewImg}
                    />
                  ) : (
                    <Text style={styles.noImageText}>No image</Text>
                  )}
                </View>
              </View>
              <Text style={styles.orText}>— OR —</Text>
              <TextInput
                style={styles.input}
                placeholder="Paste Image URL here..."
                placeholderTextColor={COLORS.muted}
                value={form.image}
                onChangeText={(v) => { setForm((f) => ({ ...f, image: v })); setSelectedImage(null); }}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catPill, form.category === cat && styles.catPillActive]}
                    onPress={() => setForm((f) => ({ ...f, category: cat }))}
                  >
                    <Text style={[styles.catPillText, form.category === cat && styles.catPillTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.inputLabel}>Available for Order</Text>
              <Switch
                value={form.isAvailable}
                onValueChange={(v) => setForm((f) => ({ ...f, isAvailable: v }))}
                trackColor={{ false: '#D1D5DB', true: COLORS.accent + '88' }}
                thumbColor={form.isAvailable ? COLORS.accent : '#9CA3AF'}
              />
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.disabledBtn]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.saveBtnText}>{editing ? 'Update Item' : 'Create Item'}</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  loader: { marginTop: 40 },
  list: { padding: 16, paddingTop: 8 },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  itemInfo: { flex: 1, gap: 4 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  itemName: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  availBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  availText: { fontSize: 11, fontWeight: '700' },
  itemMeta: { fontSize: 12, color: COLORS.muted },
  itemRest: { fontSize: 12, color: COLORS.muted },
  itemActions: { flexDirection: 'row', gap: 8, marginLeft: 10 },
  editBtn: {
    width: 36,
    height: 36,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnText: { fontSize: 16 },
  deleteBtn: {
    width: 36,
    height: 36,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { fontSize: 16 },
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  closeBtn: { fontSize: 20, color: COLORS.muted, padding: 4 },
  modalContent: { flex: 1, padding: 20 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.card,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  inputError: { borderColor: COLORS.primary },
  errText: { color: COLORS.primary, fontSize: 12, marginTop: 4 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  catPillActive: { backgroundColor: COLORS.primary },
  catPillText: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
  catPillTextActive: { color: '#FFF' },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  disabledBtn: { opacity: 0.65 },
  saveBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  imagePickerRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 12 },
  pickBtn: {
    backgroundColor: '#F3F4F6',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flex: 1,
    alignItems: 'center',
  },
  pickBtnText: { fontWeight: '700', color: COLORS.text, fontSize: 14 },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImg: { width: '100%', height: '100%' },
  noImageText: { fontSize: 10, color: COLORS.muted },
  orText: { textAlign: 'center', fontSize: 11, fontWeight: '800', color: COLORS.muted, marginBottom: 10 },
});

export default AdminMenuScreen;
