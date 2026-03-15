import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing, Shadow } from '../theme';

// ─── Button Component ─────────────────────────────────────────────────────────
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  icon,
  fullWidth = false,
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return styles.btnPrimary;
      case 'secondary':
        return styles.btnSecondary;
      case 'ghost':
        return styles.btnGhost;
      case 'danger':
        return styles.btnDanger;
      default:
        return styles.btnPrimary;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return styles.btnSm;
      case 'lg':
        return styles.btnLg;
      default:
        return styles.btnMd;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'primary':
        return styles.btnTextPrimary;
      case 'secondary':
        return styles.btnTextSecondary;
      case 'ghost':
        return styles.btnTextGhost;
      case 'danger':
        return styles.btnTextDanger;
      default:
        return styles.btnTextPrimary;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        getVariantStyle(),
        getSizeStyle(),
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#000' : Colors.primary} size="small" />
      ) : (
        <>
          {icon && <View style={styles.btnIcon}>{icon}</View>}
          <Text style={[styles.btnText, getTextStyle()]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

// ─── Input Component ──────────────────────────────────────────────────────────
interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: any;
  multiline?: boolean;
  numberOfLines?: number;
  style?: ViewStyle;
  icon?: React.ReactNode;
  editable?: boolean;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  secureTextEntry,
  autoCapitalize = 'none',
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  style,
  icon,
  editable = true,
}) => {
  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        {icon && <View style={styles.inputIcon}>{icon}</View>}
        <TextInput
          style={[
            styles.input,
            icon && styles.inputWithIcon,
            multiline && styles.inputMultiline,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
        />
      </View>
      {error && <Text style={styles.inputError}>{error}</Text>}
    </View>
  );
};

// ─── Avatar Component ─────────────────────────────────────────────────────────
interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({ uri, name, size = 40, style }) => {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2 }, styles.avatarContainer, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      ) : (
        <Text style={[styles.avatarInitials, { fontSize: size * 0.38 }]}>{initials}</Text>
      )}
    </View>
  );
};

// ─── Badge Component ──────────────────────────────────────────────────────────
interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'primary', size = 'md', style }) => {
  const getVariantColors = () => {
    switch (variant) {
      case 'primary': return { bg: Colors.primaryMuted, text: Colors.primary, border: Colors.primary };
      case 'success': return { bg: 'rgba(74, 222, 128, 0.15)', text: Colors.success, border: Colors.success };
      case 'warning': return { bg: 'rgba(251, 191, 36, 0.15)', text: Colors.warning, border: Colors.warning };
      case 'danger': return { bg: 'rgba(248, 113, 113, 0.15)', text: Colors.error, border: Colors.error };
      default: return { bg: Colors.surfaceElevated, text: Colors.textSecondary, border: Colors.border };
    }
  };
  const colors = getVariantColors();
  return (
    <View style={[
      styles.badge,
      size === 'sm' && styles.badgeSm,
      { backgroundColor: colors.bg, borderColor: colors.border },
      style,
    ]}>
      <Text style={[styles.badgeText, size === 'sm' && styles.badgeTextSm, { color: colors.text }]}>{label}</Text>
    </View>
  );
};

// ─── CategoryChip Component ───────────────────────────────────────────────────
interface CategoryChipProps {
  label: string;
  icon?: string;
  active?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({ label, icon, active = false, onPress, style }) => (
  <TouchableOpacity
    style={[styles.chip, active && styles.chipActive, style]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    {icon && <Text style={styles.chipIcon}>{icon}</Text>}
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

// ─── Divider Component ────────────────────────────────────────────────────────
interface DividerProps {
  style?: ViewStyle;
  label?: string;
}

export const Divider: React.FC<DividerProps> = ({ style, label }) => (
  <View style={[styles.dividerContainer, style]}>
    <View style={styles.dividerLine} />
    {label && <Text style={styles.dividerLabel}>{label}</Text>}
    {label && <View style={styles.dividerLine} />}
  </View>
);

// ─── EmptyState Component ─────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, subtitle, action }) => (
  <View style={styles.emptyState}>
    {icon && <Text style={styles.emptyIcon}>{icon}</Text>}
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    {action && (
      <Button title={action.label} onPress={action.onPress} size="sm" style={{ marginTop: Spacing.lg }} />
    )}
  </View>
);

// ─── LoadingSpinner ───────────────────────────────────────────────────────────
interface LoadingProps { size?: 'small' | 'large'; color?: string; }
export const Loading: React.FC<LoadingProps> = ({ size = 'large', color = Colors.primary }) => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size={size} color={color} />
  </View>
);

// ─── SearchBar Component ──────────────────────────────────────────────────────
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText, placeholder = 'Search...', style }) => (
  <View style={[styles.searchBarContainer, style]}>
    <Text style={styles.searchIcon}>🔍</Text>
    <TextInput
      style={styles.searchInput}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={Colors.textTertiary}
      autoCapitalize="none"
    />
  </View>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Button
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.md },
  btnPrimary: { backgroundColor: Colors.primary },
  btnSecondary: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
  btnGhost: { backgroundColor: 'transparent' },
  btnDanger: { backgroundColor: Colors.error },
  btnSm: { paddingHorizontal: Spacing.md, paddingVertical: 8, minHeight: 36 },
  btnMd: { paddingHorizontal: Spacing.xl, paddingVertical: 12, minHeight: 48 },
  btnLg: { paddingHorizontal: Spacing.xxl, paddingVertical: 16, minHeight: 56 },
  btnDisabled: { opacity: 0.5 },
  btnText: { fontSize: Typography.body, fontWeight: Typography.semibold, letterSpacing: 0.3 },
  btnTextPrimary: { color: '#000' },
  btnTextSecondary: { color: Colors.primary },
  btnTextGhost: { color: Colors.textPrimary },
  btnTextDanger: { color: Colors.textPrimary },
  btnIcon: { marginRight: 6 },
  fullWidth: { width: '100%' },

  // Input
  inputContainer: { marginBottom: Spacing.lg },
  inputLabel: { fontSize: Typography.small, fontWeight: Typography.medium, color: Colors.textSecondary, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    minHeight: 52,
  },
  inputWrapperError: { borderColor: Colors.error },
  input: { flex: 1, paddingHorizontal: Spacing.lg, paddingVertical: 14, fontSize: Typography.body, color: Colors.textPrimary },
  inputWithIcon: { paddingLeft: 8 },
  inputMultiline: { paddingTop: 14, textAlignVertical: 'top', minHeight: 100 },
  inputIcon: { paddingLeft: Spacing.lg },
  inputError: { fontSize: Typography.caption, color: Colors.error, marginTop: 4, marginLeft: 4 },

  // Avatar
  avatarContainer: { backgroundColor: Colors.surfaceElevated, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: Colors.border },
  avatarInitials: { color: Colors.textPrimary, fontWeight: Typography.bold },

  // Badge
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, borderWidth: 1 },
  badgeSm: { paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: Typography.caption, fontWeight: Typography.semibold },
  badgeTextSm: { fontSize: 10 },

  // CategoryChip
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.chipBg,
    borderWidth: 1,
    borderColor: Colors.chipBorder,
    marginRight: Spacing.sm,
  },
  chipActive: { backgroundColor: Colors.chipActive, borderColor: Colors.chipActiveBorder },
  chipIcon: { fontSize: 14, marginRight: 5 },
  chipText: { fontSize: Typography.small, fontWeight: Typography.medium, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary },

  // Divider
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerLabel: { fontSize: Typography.caption, color: Colors.textTertiary, paddingHorizontal: Spacing.md },

  // EmptyState
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.lg },
  emptyTitle: { fontSize: Typography.title, fontWeight: Typography.semibold, color: Colors.textPrimary, textAlign: 'center', marginBottom: 8 },
  emptySubtitle: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // Loading
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // SearchBar
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: Typography.body, color: Colors.textPrimary },
});
