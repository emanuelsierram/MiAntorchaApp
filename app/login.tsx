import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../src/constants/theme';
import { usePinLogin } from '../src/hooks/use-pin-login';
import { SessionService } from '../src/services/session.service';

const primaryColor = Colors.light.tint;

export default function LoginScreen() {
    const router = useRouter();
    const [telefono, setTelefono] = useState('');
    const { pin, setPin, loading } = usePinLogin(telefono);
    const pinInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const cardBackground = isDark ? '#10213b' : '#ffffff';
    const textColor = isDark ? '#f8fafc' : '#17243a';
    const mutedColor = isDark ? '#a7b6cc' : '#718096';
    const inputBackground = isDark ? '#172b48' : '#f5f8fc';
    const inputBorder = isDark ? '#2b4261' : '#e5ebf3';

    useEffect(() => {
        async function loadDefaultPhone() {
            const savedPhone = await SessionService.getLastPhone();
            if (savedPhone) {
                setTelefono(savedPhone);
            }
        }
        loadDefaultPhone();
    }, []);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.screen}
        >
            <LinearGradient
                colors={['#062557', primaryColor, '#1b5eb1']}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.gradient}
            >
                <View pointerEvents="none" style={styles.orbTop} />
                <View pointerEvents="none" style={styles.orbBottom} />

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    bounces={false}
                >
                    <View style={styles.hero}>
                        <LottieView
                            source={require('@/assets/animations/Mi_Antorcha_Flame_Loader_v1.json')}
                            autoPlay
                            loop
                            resizeMode="cover"
                            style={styles.flameAnimation}
                        />
                        <Text style={styles.welcomeText}>¡Qué gusto verte aquí!</Text>
                        <Text style={styles.welcomeSubtitle}>Inicia sesión y continúa donde lo dejaste.</Text>
                    </View>

                    <View style={[styles.formCard, { backgroundColor: cardBackground }]}>
                        <View style={[styles.fieldRow, { borderBottomColor: inputBorder }]}>
                            <FontAwesome name="phone" size={18} color={primaryColor} style={styles.phoneIcon} />
                            <TextInput
                                style={[styles.phoneInput, { color: textColor }]}
                                placeholder="Número de teléfono"
                                placeholderTextColor={mutedColor}
                                keyboardType="phone-pad"
                                value={telefono}
                                onChangeText={setTelefono}
                                editable={!loading}
                                accessibilityLabel="Número de teléfono"
                            />
                        </View>

                        <View style={styles.pinSection}>
                            <View style={styles.pinField}>
                                <FontAwesome name="lock" size={18} color={primaryColor} style={styles.phoneIcon} />
                                <Text style={[styles.pinLabel, { color: mutedColor }]}>PIN</Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={styles.pinContainer}
                                onPress={() => pinInputRef.current?.focus()}
                                accessibilityLabel="PIN de 4 dígitos"
                            >
                                {[0, 1, 2, 3].map((index) => (
                                    <View
                                        key={index}
                                        style={[
                                            styles.pinBox,
                                            { backgroundColor: inputBackground, borderColor: inputBorder },
                                            pin.length === index && styles.pinBoxActive,
                                        ]}
                                    >
                                        <Text style={[styles.pinText, { color: textColor }]}>
                                            {pin[index] ? '•' : ''}
                                        </Text>
                                    </View>
                                ))}
                                <TextInput
                                    ref={pinInputRef}
                                    style={styles.hiddenPinInput}
                                    value={pin}
                                    onChangeText={(text) => {
                                        const numericValue = text.replace(/[^0-9]/g, '');
                                        if (numericValue.length <= 4) {
                                            setPin(numericValue);
                                        }
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    editable={!loading}
                                    autoFocus={false}
                                    accessibilityLabel="Ingresa tu PIN"
                                />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.forgotPassword, { color: primaryColor }]}>Olvidé el Pin</Text>

                        <View style={[styles.buttonSeparator, { backgroundColor: inputBorder }]} />

                        <TouchableOpacity
                            style={styles.noUserButton}
                            onPress={() => router.push('/register')}
                            disabled={loading}
                            accessibilityRole="button"
                        >
                            <Text style={styles.noUserText}>Registrarse</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                <LoadingOverlay visible={loading} accessibilityLabel="Iniciando sesión" />
            </LinearGradient>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    gradient: { flex: 1, overflow: 'hidden' },
    scrollContent: {
        flexGrow: 1,
    },
    orbTop: {
        position: 'absolute',
        width: 270,
        height: 270,
        borderRadius: 135,
        backgroundColor: 'rgba(255,255,255,0.055)',
        top: -105,
        right: -100,
    },
    orbBottom: {
        position: 'absolute',
        width: 210,
        height: 210,
        borderRadius: 105,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.12)',
        bottom: 30,
        left: -135,
    },
    hero: {
        minHeight: 390,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        paddingHorizontal: 28,
        paddingTop: 36,
        paddingBottom: 28,
    },
    flameAnimation: {
        width: 350,
        height: 230,
        alignSelf: 'center',
        marginBottom: 28,
        transform: [{ translateY: 110 }],
    },
    welcomeText: {
        color: '#ffffff',
        fontSize: 23,
        fontWeight: '500',
        letterSpacing: -0.7,
    },
    welcomeSubtitle: {
        color: 'rgba(255,255,255,0.72)',
        fontSize: 14,
        marginTop: 8,
    },
    formCard: {
        width: '100%',
        flexGrow: 1,
        borderTopLeftRadius: 34,
        borderTopRightRadius: 34,
        marginTop: -22,
        paddingHorizontal: 28,
        paddingTop: 30,
        paddingBottom: 28,
        shadowColor: '#031632',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 8,
    },
    fieldRow: {
        minHeight: 58,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        marginBottom: 18,
    },
    phoneIcon: {
        width: 22,
        marginRight: 10,
        textAlign: 'center',
    },
    phoneInput: {
        flex: 1,
        height: '100%',
        fontSize: 15,
    },
    pinSection: {
        paddingBottom: 16,
    },
    pinField: {
        minHeight: 40,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    pinLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    pinContainer: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        position: 'relative',
    },
    pinBox: {
        flex: 1,
        height: 58,
        borderWidth: 1.5,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    pinBoxActive: {
        borderColor: primaryColor,
        borderWidth: 2,
    },
    pinText: {
        fontSize: 30,
        lineHeight: 34,
    },
    hiddenPinInput: {
        position: 'absolute',
        opacity: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        fontSize: 14,
        fontWeight: '600',
        paddingVertical: 14,
        marginBottom: 4,
    },
    buttonSeparator: {
        height: 1,
        width: '100%',
        marginBottom: 18,
    },
    noUserButton: {
        height: 52,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: '#e1e5eb',
        backgroundColor: '#f4f6f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    noUserText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#526071',
    },
});
