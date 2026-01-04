import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Text, TextInput, Card } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Login() {
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [secure, setSecure] = useState(true);
    const [formError, setFormError] = useState("");

    const router = useRouter();

    const formatPhone = (value: string) => {
        const digits = value.replace(/\D/g, "").slice(0, 9);

        let formatted = "";

        if (digits.length >= 1) formatted = digits.slice(0, 2);
        if (digits.length >= 3) formatted += " " + digits.slice(2, 5);
        if (digits.length >= 6) formatted += " " + digits.slice(5, 7);
        if (digits.length >= 8) formatted += " " + digits.slice(7, 9);

        setPhone(formatted);
    };

    const onLogin = async () => {
        if (!phone || !password) {
            setFormError("Telefon raqam va parolni kiriting");
            return;
        }

        try {
            setLoading(true);
            setFormError("");

            // 🔐 vaqtinchalik token (test uchun)
            await AsyncStorage.setItem("token", "test-token");

            router.replace("/(tabs)")
        } catch {
            setFormError("Telefon yoki parol noto'g'ri");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <Card style={styles.card}>
                <Card.Content>
                    <Text variant="titleLarge" style={styles.title}>
                        Tizimga kirish
                    </Text>

                    <Text variant="bodySmall" style={styles.subtitle}>
                        Uzun tuman hokimligi axborot tizimi
                    </Text>

                    {formError ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{formError}</Text>
                        </View>
                    ) : null}

                    <TextInput
                        label="Telefon raqam"
                        mode="outlined"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={formatPhone}
                        left={<TextInput.Affix text="+998" />}
                        placeholder="XX XXX XX XX"
                        style={styles.input}
                        activeOutlineColor="#2563EB"
                        outlineColor="#CBD5E1"
                        theme={{ colors: { primary: "#2563EB" } }}
                        maxLength={12}
                    />

                    <TextInput
                        label="Parol"
                        mode="outlined"
                        secureTextEntry={secure}
                        value={password}
                        onChangeText={setPassword}
                        style={styles.input}
                        activeOutlineColor="#2563EB"
                        outlineColor="#CBD5E1"
                        theme={{ colors: { primary: "#2563EB" } }}
                        right={
                            <TextInput.Icon
                                icon={secure ? "eye-off" : "eye"}
                                onPress={() => setSecure(!secure)}
                            />
                        }
                    />

                    <Button
                        mode="contained"
                        onPress={onLogin}
                        loading={loading}
                        disabled={loading}
                        icon="login"
                        contentStyle={styles.buttonContent}
                        style={styles.button}
                        labelStyle={styles.buttonLabel}
                    >
                        {loading ? "Kirilmoqda..." : "Tizimga kirish"}
                    </Button>
                </Card.Content>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        padding: 20,
    },

    card: {
        borderRadius: 20,
        paddingVertical: 12,
        backgroundColor: "#FFFFFF",
        elevation: 4,
    },

    title: {
        textAlign: "center",
        color: "#0F172A",
        marginBottom: 6,
        fontWeight: "700",
    },

    subtitle: {
        textAlign: "center",
        color: "#475569", // yumshoq kulrang
        marginBottom: 22,
    },

    input: {
        marginBottom: 12,
        backgroundColor: "#FFFFFF",
    },

    errorBox: {
        backgroundColor: "#FEE2E2",
        borderColor: "#DC2626",
        borderWidth: 1,
        padding: 10,
        borderRadius: 10,
        marginBottom: 12,
    },

    errorText: {
        color: "#991B1B",
        fontSize: 13,
        textAlign: "center",
    },

    button: {
        marginTop: 18,
        borderRadius: 14,
        backgroundColor: "#2563EB", // 🔥 asosiy hokimiyat ko‘k
        elevation: 4,
    },

    buttonContent: {
        height: 52,
    },

    buttonLabel: {
        fontSize: 16,
        fontWeight: "600",
        letterSpacing: 0.4,
        color: "#FFFFFF",
    },
});
