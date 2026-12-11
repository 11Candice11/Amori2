/**
 * Button — unified button system with three variants:
 * - primary: filled gold (no beveled edges)
 * - secondary: outlined with border
 * - ghost: text-only, no background or border
 */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'small' | 'medium' | 'large';

export type ButtonProps = {
  /** Button text */
  title: string;
  /** Press handler */
  onPress?: () => void;
  /** Button variant */
  variant?: ButtonVariant;
  /** Size variant */
  size?: ButtonSize;
  /** Loading state - shows spinner instead of text */
  loading?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Icon to show before the text */
  icon?: React.ReactNode;
  /** Accessibility label */
  accessibilityLabel?: string;
  /** Full width button */
  fullWidth?: boolean;
  /** Additional styles */
  style?: any;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  icon,
  accessibilityLabel,
  fullWidth = false,
  style,
}: ButtonProps) {
  const sizeStyles = {
    small: styles.buttonSmall,
    medium: styles.buttonMedium,
    large: styles.buttonLarge,
  };

  const textSizeStyles = {
    small: styles.textSmall,
    medium: styles.textMedium,
    large: styles.textLarge,
  };

  const variantStyles = {
    primary: styles.buttonPrimary,
    secondary: styles.buttonSecondary,
    ghost: styles.buttonGhost,
  };

  const textVariantStyles = {
    primary: styles.textPrimary,
    secondary: styles.textSecondary,
    ghost: styles.textGhost,
  };

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      style={[
        styles.button,
        sizeStyles[size],
        variantStyles[variant],
        disabled && styles.buttonDisabled,
        fullWidth && styles.fullWidth,
        style,
      ]}
      android_ripple={{
        color: variant === 'primary' 
          ? 'rgba(10,20,15,0.2)' 
          : variant === 'secondary'
          ? 'rgba(139,111,58,0.1)'
          : 'rgba(139,111,58,0.08)',
      }}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'primary' ? colors.ctaText : colors.gold} 
          size="small"
        />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text 
            style={[
              styles.text,
              textSizeStyles[size],
              textVariantStyles[variant],
              disabled && styles.textDisabled,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  buttonSmall: {
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
  },
  buttonMedium: {
    paddingVertical: 11,
    paddingHorizontal: spacing.lg,
  },
  buttonLarge: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  buttonPrimary: {
    backgroundColor: colors.ctaBackground,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginRight: -spacing.xs,
  },
  text: {
    ...typography.bodySemiBold,
    letterSpacing: 0.3,
  },
  textSmall: {
    fontSize: 13,
  },
  textMedium: {
    fontSize: 14,
  },
  textLarge: {
    fontSize: 15,
  },
  textPrimary: {
    color: colors.ctaText,
  },
  textSecondary: {
    color: colors.gold,
  },
  textGhost: {
    color: colors.neutral,
  },
  textDisabled: {
    opacity: 0.7,
  },
});
