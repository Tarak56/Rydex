// Button Component for SAFRA App

import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients } from '../constants/Colors';

const Button = ({
    title,
    onPress,
    variant = 'primary', // primary, secondary, outline, sos, text

    size = 'medium', // small, medium, large
    loading = false,
    disabled = false,
    icon,
    iconPosition = 'left',
    style,
    textStyle,
    gradient,
}) => {
    const isDisabled = disabled || loading;

    const getSizeStyles = () => {
        switch (size) {
            case 'small':
                return { paddingVertical: 8, paddingHorizontal: 16 };
            case 'large':
                return { paddingVertical: 18, paddingHorizontal: 32 };
            default:
                return { paddingVertical: 14, paddingHorizontal: 24 };
        }
    };

    const getTextSize = () => {
        switch (size) {
            case 'small':
                return 14;
            case 'large':
                return 18;
            default:
                return 16;
        }
    };

    const getGradientColors = () => {
        if (gradient) return gradient;
        switch (variant) {
            case 'sos':
                return Gradients.sos;
            case 'secondary':
                return Gradients.secondary;
            default:
                return Gradients.primary;
        }
    };

    if (variant === 'outline') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={isDisabled}
                activeOpacity={0.7}
                style={[
                    styles.button,
                    styles.outlineButton,
                    getSizeStyles(),
                    isDisabled && styles.disabled,
                    style,
                ]}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.primary} />
                ) : (
                    <View style={styles.content}>
                        {icon && iconPosition === 'left' && (
                            <View style={styles.iconLeft}>{icon}</View>
                        )}
                        <Text style={[styles.outlineText, { fontSize: getTextSize() }, textStyle]}>
                            {title}
                        </Text>
                        {icon && iconPosition === 'right' && (
                            <View style={styles.iconRight}>{icon}</View>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        );
    }

    if (variant === 'text') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={isDisabled}
                activeOpacity={0.7}
                style={[styles.textButton, getSizeStyles(), style]}
            >
                <Text style={[styles.textButtonText, { fontSize: getTextSize() }, textStyle]}>
                    {title}
                </Text>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8}
            style={[isDisabled && styles.disabled, style]}
        >
            <LinearGradient
                colors={getGradientColors()}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.button, styles.gradientButton, getSizeStyles()]}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.white} />
                ) : (
                    <View style={styles.content}>
                        {icon && iconPosition === 'left' && (
                            <View style={styles.iconLeft}>{icon}</View>
                        )}
                        <Text style={[styles.buttonText, { fontSize: getTextSize() }, textStyle]}>
                            {title}
                        </Text>
                        {icon && iconPosition === 'right' && (
                            <View style={styles.iconRight}>{icon}</View>
                        )}
                    </View>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradientButton: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    outlineButton: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    textButton: {
        backgroundColor: 'transparent',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: Colors.white,
        fontWeight: '600',
    },
    outlineText: {
        color: Colors.primary,
        fontWeight: '600',
    },
    textButtonText: {
        color: Colors.primary,
        fontWeight: '500',
    },
    iconLeft: {
        marginRight: 8,
    },
    iconRight: {
        marginLeft: 8,
    },
    disabled: {
        opacity: 0.6,
    },
});

export default Button;
