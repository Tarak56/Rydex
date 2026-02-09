// Input Component for SAFRA App - Fixed Focus Issues

import React, { useState, useCallback, useRef, forwardRef } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

const Input = forwardRef(({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    error,
    iconName,  // Changed from icon (JSX) to iconName (string)
    rightIconName,
    onRightIconPress,
    editable = true,
    multiline = false,
    numberOfLines = 1,
    maxLength,
    style,
    inputStyle,
    containerStyle,
    autoFocus = false,
    returnKeyType,
    onSubmitEditing,
    blurOnSubmit = true,
}, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const inputRef = useRef(null);

    // Use forwarded ref or internal ref
    const actualRef = ref || inputRef;

    const handleFocus = useCallback(() => {
        setIsFocused(true);
    }, []);

    const handleBlur = useCallback(() => {
        setIsFocused(false);
    }, []);

    const togglePassword = useCallback(() => {
        setShowPassword(prev => !prev);
    }, []);

    const getBorderColor = () => {
        if (error) return Colors.error;
        if (isFocused) return Colors.primary;
        return Colors.gray300;
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <Pressable
                style={[
                    styles.inputContainer,
                    {
                        borderColor: getBorderColor(),
                        backgroundColor: editable ? Colors.white : Colors.gray100,
                    },
                    isFocused && styles.focused,
                    error && styles.errorBorder,
                    style,
                ]}
                onPress={() => actualRef?.current?.focus()}
            >
                {iconName && (
                    <View style={styles.iconLeft}>
                        <Ionicons name={iconName} size={20} color={Colors.gray500} />
                    </View>
                )}
                <TextInput
                    ref={actualRef}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.gray400}
                    secureTextEntry={secureTextEntry && !showPassword}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    editable={editable}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    maxLength={maxLength}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    autoFocus={autoFocus}
                    returnKeyType={returnKeyType}
                    onSubmitEditing={onSubmitEditing}
                    blurOnSubmit={blurOnSubmit}
                    style={[
                        styles.input,
                        iconName && styles.inputWithIcon,
                        (rightIconName || secureTextEntry) && styles.inputWithRightIcon,
                        multiline && styles.multilineInput,
                        inputStyle,
                    ]}
                />
                {secureTextEntry && (
                    <TouchableOpacity
                        onPress={togglePassword}
                        style={styles.iconRight}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={showPassword ? 'eye-off' : 'eye'}
                            size={20}
                            color={Colors.gray500}
                        />
                    </TouchableOpacity>
                )}
                {rightIconName && !secureTextEntry && (
                    <TouchableOpacity
                        onPress={onRightIconPress}
                        style={styles.iconRight}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name={rightIconName} size={20} color={Colors.gray500} />
                    </TouchableOpacity>
                )}
            </Pressable>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: 12,
        backgroundColor: Colors.white,
        minHeight: 52,
    },
    focused: {
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    errorBorder: {
        borderColor: Colors.error,
    },
    input: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: Colors.textPrimary,
    },
    inputWithIcon: {
        paddingLeft: 8,
    },
    inputWithRightIcon: {
        paddingRight: 8,
    },
    multilineInput: {
        textAlignVertical: 'top',
        minHeight: 100,
    },
    iconLeft: {
        paddingLeft: 16,
    },
    iconRight: {
        paddingRight: 16,
        paddingVertical: 10,
    },
    errorText: {
        color: Colors.error,
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
});

export default Input;
