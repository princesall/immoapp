import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ChevronLeft, Plus, Image as ImageIcon, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Property, PropertyType, ListingType } from '@/types';

const propertyTypes: { key: PropertyType; label: string }[] = [
  { key: 'apartment', label: 'Appartement' },
  { key: 'house', label: 'Maison' },
  { key: 'villa', label: 'Villa' },
  { key: 'land', label: 'Terrain' },
  { key: 'commercial', label: 'Commercial' },
];

const listingTypes: { key: ListingType; label: string }[] = [
  { key: 'sale', label: 'Vente' },
  { key: 'rent', label: 'Location' },
];

const defaultImages: Record<PropertyType, string> = {
  apartment: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop',
  house: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600&fit=crop',
  villa: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop',
  land: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop',
  commercial: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop',
};

export default function AddPropertyScreen() {
  const { user } = useAuth();
  const { addProperty } = useData();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<PropertyType>('apartment');
  const [listingType, setListingType] = useState<ListingType>('sale');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [rooms, setRooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [features, setFeatures] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const pickImage = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Veuillez autoriser l\'acces a la galerie pour ajouter des photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.7,
        selectionLimit: 5,
      });

      if (!result.canceled && result.assets.length > 0) {
        const newImages = result.assets.map(a => a.uri);
        setImages(prev => [...prev, ...newImages].slice(0, 5));
      }
    } catch (e) {
      console.log('Image picker error:', e);
    }
  }, []);

  const removeImage = useCallback((index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!title.trim() || !price.trim() || !address.trim() || !city.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires (titre, prix, adresse, ville).');
      return;
    }

    const finalImages = images.length > 0 ? images : [defaultImages[type]];

    const newProperty: Property = {
      id: `prop-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      price: parseInt(price.replace(/\D/g, ''), 10) || 0,
      type,
      listingType,
      status: 'available',
      address: address.trim(),
      city: city.trim(),
      area: parseInt(area, 10) || 0,
      rooms: parseInt(rooms, 10) || 0,
      bathrooms: parseInt(bathrooms, 10) || 0,
      images: finalImages,
      agencyId: user?.id ?? '',
      agencyName: user?.name ?? '',
      createdAt: new Date().toISOString().split('T')[0],
      features: features.split(',').map(f => f.trim()).filter(Boolean),
    };

    addProperty(newProperty);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Le bien a ete ajoute avec succes !', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }, [title, description, price, type, listingType, address, city, area, rooms, bathrooms, features, images, user, addProperty, router]);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Ajouter un bien',
          headerStyle: { backgroundColor: Colors.white },
          headerTitleStyle: { fontWeight: '700' as const, color: Colors.text },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
              <ChevronLeft size={24} color={Colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionHeader}>Photos</Text>
        <View style={styles.imageRow}>
          {images.map((uri, index) => (
            <View key={index} style={styles.imagePreview}>
              <Image source={{ uri }} style={styles.previewImg} contentFit="cover" />
              <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeImage(index)}>
                <X size={12} color={Colors.white} />
              </TouchableOpacity>
            </View>
          ))}
          {images.length < 5 && (
            <TouchableOpacity style={styles.addImageBtn} onPress={pickImage}>
              <ImageIcon size={24} color={Colors.textLight} />
              <Text style={styles.addImageText}>Ajouter</Text>
            </TouchableOpacity>
          )}
        </View>
        {images.length === 0 && (
          <Text style={styles.imageHint}>Une image par defaut sera utilisee si aucune photo n'est ajoutee</Text>
        )}

        <Text style={styles.sectionHeader}>Type d'annonce</Text>
        <View style={styles.chipRow}>
          {listingTypes.map(lt => (
            <TouchableOpacity
              key={lt.key}
              style={[styles.chip, listingType === lt.key && styles.chipActive]}
              onPress={() => setListingType(lt.key)}
            >
              <Text style={[styles.chipText, listingType === lt.key && styles.chipTextActive]}>{lt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionHeader}>Type de bien</Text>
        <View style={styles.chipRow}>
          {propertyTypes.map(pt => (
            <TouchableOpacity
              key={pt.key}
              style={[styles.chip, type === pt.key && styles.chipActive]}
              onPress={() => setType(pt.key)}
            >
              <Text style={[styles.chipText, type === pt.key && styles.chipTextActive]}>{pt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Titre *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ex: Villa moderne avec piscine"
          placeholderTextColor={Colors.textLight}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Decrivez le bien..."
          placeholderTextColor={Colors.textLight}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Prix (FCFA) *</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="Ex: 25000000"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Adresse *</Text>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Cocody Riviera"
              placeholderTextColor={Colors.textLight}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Ville *</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="Abidjan"
              placeholderTextColor={Colors.textLight}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.thirdField}>
            <Text style={styles.label}>Surface (m2)</Text>
            <TextInput
              style={styles.input}
              value={area}
              onChangeText={setArea}
              placeholder="120"
              placeholderTextColor={Colors.textLight}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.thirdField}>
            <Text style={styles.label}>Pieces</Text>
            <TextInput
              style={styles.input}
              value={rooms}
              onChangeText={setRooms}
              placeholder="3"
              placeholderTextColor={Colors.textLight}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.thirdField}>
            <Text style={styles.label}>SDB</Text>
            <TextInput
              style={styles.input}
              value={bathrooms}
              onChangeText={setBathrooms}
              placeholder="2"
              placeholderTextColor={Colors.textLight}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.label}>Caracteristiques (separees par des virgules)</Text>
        <TextInput
          style={styles.input}
          value={features}
          onChangeText={setFeatures}
          placeholder="Piscine, Garage, Climatisation"
          placeholderTextColor={Colors.textLight}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} testID="submit-property-btn">
          <Plus size={18} color={Colors.white} />
          <Text style={styles.submitBtnText}>Publier le bien</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBackBtn: {
    marginRight: 8,
  },
  form: {
    padding: 16,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 10,
    marginTop: 16,
  },
  imageRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImg: {
    width: 80,
    height: 80,
  },
  removeImgBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImageBtn: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addImageText: {
    fontSize: 10,
    color: Colors.textLight,
    fontWeight: '500' as const,
  },
  imageHint: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 6,
    fontStyle: 'italic',
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  chipTextActive: {
    color: Colors.white,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  thirdField: {
    flex: 1,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 24,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
