import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';
import { Button, Input, CategoryChip } from '../components/ui';
import { videoApi, CATEGORIES } from '../services/api';
import { useAuthStore } from '../store/authStore';

const CAPABILITY_CODES = {
  MOBILE_CREATOR: 'mobile.creator',
  LIVE_CREATOR: 'live.creator',
  IMMERSIVE_CONTRIBUTOR: 'immersive.contributor',
};

export default function UploadScreen() {
  const router = useRouter();
  const { user, capabilities, isAuthenticated } = useAuthStore();
  const [step, setStep] = useState<'select' | 'metadata' | 'processing' | 'done'>('select');
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Metadata form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [place, setPlace] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isMobileCreator = isAuthenticated;
  // In production: capabilities.includes(CAPABILITY_CODES.MOBILE_CREATOR)

  const handleSelectVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (result.type === 'success') {
        setSelectedFile({
          name: result.name,
          size: result.size,
          uri: result.uri,
          mimeType: result.mimeType || 'video/mp4',
        });
        setStep('metadata');
      }
    } catch (error) {
      Alert.alert('Video selection failed', 'Please try again.');
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!place.trim()) newErrors.place = 'Place is required';
    if (!location.trim()) newErrors.location = 'Location (City, Country) is required';
    if (!category) newErrors.category = 'Please select a category';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpload = async () => {
    if (!validate()) return;

    if (!selectedFile) {
      Alert.alert('No video selected', 'Please choose a video file before uploading.');
      return;
    }

    setIsUploading(true);
    setStep('processing');

    try {
      const videoRecord = await videoApi.createVideo({
        title,
        description: description ? `${place} · ${location} · ${description}` : `${place} · ${location}`,
        place,
        location,
        category,
      });

      const formData = new FormData();
      formData.append('videoId', String(videoRecord.id || videoRecord.videoId || ''));
      formData.append('file', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.mimeType || 'video/mp4',
      } as any);

      await videoApi.uploadDirect(formData);
      setStep('done');
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Upload failed. Please try again.';
      Alert.alert('Upload Error', message);
      setStep('metadata');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setStep('select');
    setSelectedFile(null);
    setTitle('');
    setDescription('');
    setPlace('');
    setLocation('');
    setCategory('');
    setErrors({});
  };

  // ── Not logged in ──────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Upload</Text>
        </View>
        <View style={styles.centeredContent}>
          <Text style={styles.lockedIcon}>🔒</Text>
          <Text style={styles.lockedTitle}>Sign in required</Text>
          <Text style={styles.lockedSub}>Create an account to upload your Eye-POV experiences</Text>
          <Button title="Sign In" onPress={() => router.push('/auth/login')} style={{ marginTop: 24, minWidth: 160 }} />
          <Button title="Create Account" onPress={() => router.push('/auth/register')} variant="secondary" style={{ marginTop: 12, minWidth: 160 }} />
        </View>
      </View>
    );
  }

  // ── Step: Select Video ─────────────────────────────────────────────────────
  if (step === 'select') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Upload Eye-POV</Text>
          <Text style={styles.headerSub}>Share your perspective with the world</Text>
        </View>

        <ScrollView style={styles.content}>
          {/* Upload Area */}
          <TouchableOpacity style={styles.uploadArea} onPress={handleSelectVideo} activeOpacity={0.8}>
            <View style={styles.uploadIconContainer}>
              <Text style={styles.uploadIcon}>🎬</Text>
            </View>
            <Text style={styles.uploadTitle}>Select a video</Text>
            <Text style={styles.uploadSub}>MP4, MOV up to 500MB · Max 10 minutes</Text>
            <View style={styles.uploadButton}>
              <Text style={styles.uploadButtonText}>+ Choose Video</Text>
            </View>
          </TouchableOpacity>

          {/* Guidelines */}
          <View style={styles.guidelinesCard}>
            <Text style={styles.guidelinesTitle}>📋 Upload Guidelines</Text>
            {[
              { icon: '👁️', text: 'First-person Eye-POV perspective only' },
              { icon: '📍', text: 'Must be filmed at a real, identifiable location' },
              { icon: '🔊', text: 'Natural ambient audio preferred' },
              { icon: '📐', text: 'Vertical (9:16) or horizontal format accepted' },
              { icon: '⏱️', text: 'Between 15 seconds and 10 minutes' },
            ].map((item, idx) => (
              <View key={idx} style={styles.guidelineRow}>
                <Text style={styles.guidelineIcon}>{item.icon}</Text>
                <Text style={styles.guidelineText}>{item.text}</Text>
              </View>
            ))}
          </View>

          {/* Capability info */}
          <View style={styles.capabilityCard}>
            <Text style={styles.capabilityTitle}>🎓 Creator Capabilities</Text>
            <Text style={styles.capabilityText}>
              As a Mobile Creator, you can upload videos and earn from your content.
              Upgrade to Immersive Contributor for stitched 360° experiences and revenue sharing.
            </Text>
            <TouchableOpacity style={styles.learnMore}>
              <Text style={styles.learnMoreText}>Learn about capabilities →</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
    );
  }

  // ── Step: Metadata ─────────────────────────────────────────────────────────
  if (step === 'metadata') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('select')} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Video Details</Text>
          <Text style={styles.headerSub}>Add metadata to help viewers find your video</Text>
        </View>

        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          {/* Selected file info */}
          <View style={styles.fileCard}>
            <Text style={styles.fileIcon}>🎥</Text>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>{selectedFile?.name}</Text>
              <Text style={styles.fileSize}>
                {selectedFile?.size ? `${(selectedFile.size / 1000000).toFixed(1)} MB` : ''}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setStep('select')}>
              <Text style={styles.changeFile}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Metadata form */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>📝 Video Information</Text>

            <Input
              label="Title *"
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Tuk Tuk Ride @ Khao San Road"
              error={errors.title}
            />

            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Describe what viewers will experience..."
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Location metadata (matches backend: place, location) */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>📍 Location Metadata</Text>
            <Text style={styles.formSectionNote}>
              Metadata is displayed as: Place · City, Country
            </Text>

            <Input
              label="Place *"
              value={place}
              onChangeText={setPlace}
              placeholder="e.g. Chatuchak Market"
              error={errors.place}
            />

            <Input
              label="City, Country *"
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Bangkok, Thailand"
              error={errors.location}
            />

            <View style={styles.metadataPreview}>
              <Text style={styles.metadataPreviewLabel}>Preview:</Text>
              <Text style={styles.metadataPreviewPlace}>{place || 'Place Name'}</Text>
              <Text style={styles.metadataPreviewLocation}>{location || 'City, Country'}</Text>
            </View>
          </View>

          {/* Category */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>🏷️ Category *</Text>
            {errors.category && <Text style={styles.fieldError}>{errors.category}</Text>}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <CategoryChip
                  key={cat.id}
                  label={cat.label}
                  icon={cat.icon}
                  active={category === cat.label}
                  onPress={() => setCategory(cat.label)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Submit */}
          <View style={styles.submitSection}>
            <Button
              title={isUploading ? 'Uploading...' : 'Upload Video'}
              onPress={handleUpload}
              loading={isUploading}
              fullWidth
              size="lg"
            />
            <Text style={styles.submitNote}>
              By uploading, you confirm this is an Eye-POV video from a real location and you have rights to share it.
            </Text>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </View>
    );
  }

  // ── Step: Processing ───────────────────────────────────────────────────────
  if (step === 'processing') {
    return (
      <View style={[styles.container, styles.centeredContent]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.processingTitle}>Processing your video</Text>
        <Text style={styles.processingSub}>Uploading and preparing your Eye-POV experience...</Text>
        <View style={styles.processingSteps}>
          {['Uploading file', 'Processing metadata', 'AI location tagging', 'Preparing for viewers'].map((s, idx) => (
            <View key={idx} style={styles.processingStep}>
              <Text style={styles.processingStepDot}>●</Text>
              <Text style={styles.processingStepText}>{s}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // ── Step: Done ─────────────────────────────────────────────────────────────
  return (
    <View style={[styles.container, styles.centeredContent]}>
      <Text style={styles.doneEmoji}>🎉</Text>
      <Text style={styles.doneTitle}>Video Uploaded!</Text>
      <Text style={styles.doneSub}>
        Your Eye-POV experience "{title}" has been uploaded and is now being reviewed.
      </Text>
      <View style={styles.doneMetadata}>
        <Text style={styles.donePlace}>{place}</Text>
        <Text style={styles.doneLocation}>{location}</Text>
        <Text style={styles.doneCategory}>{category}</Text>
      </View>
      <Button title="Upload Another" onPress={handleReset} style={{ marginTop: 24, minWidth: 180 }} />
      <Button title="Go to Discovery" onPress={() => router.push('/discovery')} variant="ghost" style={{ marginTop: 12, minWidth: 180 }} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 0) + 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: Typography.display, fontWeight: Typography.heavy, color: Colors.textPrimary, letterSpacing: -0.5 },
  headerSub: { fontSize: Typography.small, color: Colors.textSecondary, marginTop: 4 },
  backBtn: { marginBottom: 8 },
  backBtnText: { fontSize: Typography.body, color: Colors.primary },
  content: { flex: 1 },
  centeredContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },

  // Select step
  uploadArea: {
    margin: Spacing.lg,
    padding: Spacing.xxl,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    alignItems: 'center',
  },
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  uploadIcon: { fontSize: 36 },
  uploadTitle: { fontSize: Typography.titleLg, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 6 },
  uploadSub: { fontSize: Typography.small, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20 },
  uploadButton: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: BorderRadius.full },
  uploadButtonText: { fontSize: Typography.body, fontWeight: Typography.bold, color: '#000' },

  guidelinesCard: {
    margin: Spacing.lg,
    marginTop: 0,
    padding: Spacing.lg,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  guidelinesTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 14 },
  guidelineRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  guidelineIcon: { fontSize: 16, marginRight: 10, width: 24 },
  guidelineText: { fontSize: Typography.body, color: Colors.textSecondary, flex: 1 },

  capabilityCard: {
    margin: Spacing.lg,
    marginTop: 0,
    padding: Spacing.lg,
    backgroundColor: Colors.primaryMuted,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  capabilityTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 8 },
  capabilityText: { fontSize: Typography.small, color: Colors.textSecondary, lineHeight: 20 },
  learnMore: { marginTop: 10 },
  learnMoreText: { fontSize: Typography.small, color: Colors.primary, fontWeight: Typography.semibold },

  // Locked
  lockedIcon: { fontSize: 56, marginBottom: 16 },
  lockedTitle: { fontSize: Typography.heading, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 8 },
  lockedSub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // Metadata step
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 12,
  },
  fileIcon: { fontSize: 28 },
  fileInfo: { flex: 1 },
  fileName: { fontSize: Typography.body, fontWeight: Typography.semibold, color: Colors.textPrimary },
  fileSize: { fontSize: Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  changeFile: { fontSize: Typography.small, color: Colors.primary, fontWeight: Typography.medium },

  formSection: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  formSectionTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 4 },
  formSectionNote: { fontSize: Typography.caption, color: Colors.textSecondary, marginBottom: 14, fontStyle: 'italic' },
  fieldError: { fontSize: Typography.caption, color: Colors.error, marginBottom: 8 },

  metadataPreview: {
    padding: 14,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 8,
  },
  metadataPreviewLabel: { fontSize: Typography.caption, color: Colors.textTertiary, marginBottom: 4 },
  metadataPreviewPlace: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary },
  metadataPreviewLocation: { fontSize: Typography.small, color: Colors.textSecondary },

  submitSection: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  submitNote: { fontSize: Typography.caption, color: Colors.textTertiary, textAlign: 'center', marginTop: 12, lineHeight: 18 },

  // Processing
  processingTitle: { fontSize: Typography.titleLg, fontWeight: Typography.bold, color: Colors.textPrimary, marginTop: 20, marginBottom: 8 },
  processingSub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  processingSteps: { width: '100%', maxWidth: 280 },
  processingStep: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  processingStepDot: { fontSize: 12, color: Colors.primary, marginRight: 10 },
  processingStepText: { fontSize: Typography.body, color: Colors.textSecondary },

  // Done
  doneEmoji: { fontSize: 72, marginBottom: 16 },
  doneTitle: { fontSize: Typography.heading, fontWeight: Typography.heavy, color: Colors.textPrimary, marginBottom: 8 },
  doneSub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  doneMetadata: {
    padding: 16,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    width: '100%',
    maxWidth: 280,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  donePlace: { fontSize: Typography.titleLg, fontWeight: Typography.bold, color: Colors.textPrimary },
  doneLocation: { fontSize: Typography.body, color: Colors.textSecondary, marginTop: 2 },
  doneCategory: { fontSize: Typography.small, color: Colors.primary, marginTop: 4, fontWeight: Typography.medium },
});
