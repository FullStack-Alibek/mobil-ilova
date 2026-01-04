import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Avatar, IconButton } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, Stack } from "expo-router";

export default function Profile() {
    const router = useRouter();
    const [avatar, setAvatar] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            const saved = await AsyncStorage.getItem("avatar");
            if (saved) setAvatar(saved);
        })();
    }, []);

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) return alert("Ruxsat berilmadi");

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            const uri = result.assets[0].uri;
            setAvatar(uri);
            await AsyncStorage.setItem("avatar", uri);
        }
    };

    return (
        <View style={styles.container}>
            <IconButton
                icon="arrow-left"
                size={26}
                onPress={() => router.back()}
            />

            {/* AVATAR */}
            <View style={styles.avatarWrapper}>
                {avatar ? (
                    <Avatar.Image size={110} source={{ uri: avatar }} />
                ) : (
                    <Avatar.Icon size={110} icon="account" />
                )}

                <IconButton
                    icon="camera-outline"
                    size={20}
                    onPress={pickImage}
                    style={styles.cameraBtn}
                    iconColor="#FFFFFF"
                />
            </View>

            <View style={styles.statsWrapper}>
                <View style={[styles.statCard, styles.pending]}>
                    <Text style={[styles.statNumber, styles.pendingText]}>12</Text>
                    <Text style={styles.statLabel}>Yuborilgan</Text>
                </View>

                <View style={[styles.statCard, styles.accepted]}>
                    <Text style={[styles.statNumber, styles.acceptedText]}>8</Text>
                    <Text style={styles.statLabel}>Qabul qilingan</Text>
                </View>

                <View style={[styles.statCard, styles.rejected]}>
                    <Text style={[styles.statNumber, styles.rejectedText]}>4</Text>
                    <Text style={styles.statLabel}>Qaytarilgan</Text>
                </View>
            </View>
            {/* ACTION BUTTONS */}
            <View style={styles.actionWrapper}>
                <View style={styles.actionBtn}>
                    <IconButton icon="account-outline" size={22} />
                    <Text style={styles.actionText}>Personal</Text>
                </View>

                <View style={styles.actionBtn}>
                    <IconButton icon="cog-outline" size={22} />
                    <Text style={styles.actionText}>Settings</Text>
                </View>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    topBar: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 6,
        backgroundColor: "#FFFFFF",
        elevation: 2,
    },

    topTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#0F172A",
    },

    avatarWrapper: {
        width: 110,
        height: 110,
        alignSelf: "center",
        marginTop: 24,
        position: "relative",
    },

    cameraBtn: {
        position: "absolute",
        bottom: -2,
        right: -2,
        backgroundColor: "#2563EB",
    },

    name: {
        marginTop: 12,
        fontSize: 18,
        fontWeight: "700",
        color: "#0F172A",
    },

    email: {
        marginTop: 4,
        fontSize: 13,
        color: "#64748B",
    },

    statsWrapper: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 16,
    },

    statCard: {
        width: "31%",
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: "center",
        elevation: 2,
    },

    statNumber: {
        fontSize: 20,
        fontWeight: "700",
    },

    statLabel: {
        marginTop: 4,
        fontSize: 12,
        color: "#64748B",
    },

    pending: {
        backgroundColor: "#FFF4CC"
    },

    accepted: {
        backgroundColor: "#E6F4EA"
    },

    rejected: {
        backgroundColor: "#FDECEA"
    },

    pendingText: {
        color: "#7A5C00"
    },

    acceptedText: {
        color: "#2E7D32"
    },

    rejectedText: {
        color: "#C62828"
    },

    actionWrapper: {
        marginTop: 10,
        paddingHorizontal: 16,
    },

    actionBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 14,
        marginBottom: 12,
        elevation: 1,
    },

    actionText: {
        marginLeft: 8,
        fontSize: 15,
        fontWeight: "500",
        color: "#0F172A",
    },

});