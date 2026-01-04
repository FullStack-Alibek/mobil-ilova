import * as React from "react";
import { View, StyleSheet, Animated, FlatList, Dimensions } from "react-native";
import {
  Text,
  FAB,
  Portal,
  Modal,
  TextInput,
  Button,
  Menu,
} from "react-native-paper";
import * as Location from "expo-location";
import * as DocumentPicker from "expo-document-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LottieView from "lottie-react-native";

const options = [
  { value: "electric", label: "Elektr" },
  { value: "water", label: "Suv" },
  { value: "road", label: "Yo‘l" },
];

const typeLabel: any = {
  electric: "Elektr",
  water: "Suv",
  road: "Yo‘l",
};

const { height, width } = Dimensions.get("window");

export default function HomeScreen() {
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [tasks, setTasks] = React.useState<any[]>([]);
  const [visible, setVisible] = React.useState(false);
  const [taskType, setTaskType] = React.useState<string | null>(null);
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<any>(null);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const shakeAnim = React.useRef(new Animated.Value(0)).current;
  const locationCache = React.useRef<any>(null);

  /* 🔁 LOAD TASKS */
  React.useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("TASKS");
      if (saved) setTasks(JSON.parse(saved));
    })();
  }, []);

  /* 📍 LOCATION */
  const getLocation = async () => {
    if (locationCache.current) return locationCache.current;

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      showError("Joylashuvga ruxsat berilmadi");
      return null;
    }

    const loc = await Location.getCurrentPositionAsync({});
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };

    locationCache.current = coords;
    return coords;
  };

  /* 📎 FILE */
  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
    });

    if (!res.canceled) setFile(res.assets[0]);
  };

  const showError = (msg: string) => {
    setError(msg);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: false }),
    ]).start();
  };

  const submit = async () => {
    if (!taskType) return showError("Vazifa turini tanlang");
    if (!text.trim()) return showError("Murojaat matnini kiriting");

    setLoading(true);
    try {
      const location = await getLocation();
      if (!location) return;

      const newTask = {
        id: Date.now(),
        type: taskType,
        message: text,
        file: file
          ? { name: file.name, uri: file.uri }
          : null,
        location,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      const updated = [newTask, ...tasks];
      setTasks(updated);
      await AsyncStorage.setItem("TASKS", JSON.stringify(updated));

      setText("");
      setTaskType(null);
      setFile(null);
      setVisible(false);
    } catch (e: any) {
      showError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={tasks.length === 0 ? styles.emptyList : undefined}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            {/* TYPE */}
            <View style={styles.colType}>
              <Text style={styles.typeBadge}>{typeLabel[item.type]}</Text>
            </View>

            {/* MESSAGE */}
            <View style={styles.colMessage}>
              <Text numberOfLines={2} style={styles.taskText}>
                {item.message}
              </Text>
            </View>

            {/* FILE */}
            <View style={styles.colFile}>
              {item.file ? (
                <Text style={styles.fileLink}>Biriktirilgan</Text>
              ) : (
                <Text style={styles.muted}>Yo‘q</Text>
              )}
            </View>

            {/* LOCATION */}
            <View style={styles.colLocation}>
              <Text style={styles.locationIcon}>📍</Text>
            </View>
          </View>
        )}

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <LottieView
              source={require("@/assets/animation/Empty.json")}
              autoPlay
              loop
              style={{ width: width * 0.8, height: height * 0.3 }}
            />
            <Text style={styles.emptyText}>Hozircha murojaatlar yo‘q</Text>
          </View>
        }
      />

      <FAB icon="plus" color="white" style={styles.fab} onPress={() => setVisible(true)} />

      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>Yangi murojaat</Text>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            contentStyle={styles.menu}
            anchor={
              <TextInput
                label="Vazifa turi"
                mode="outlined"
                value={options.find(o => o.value === taskType)?.label || ""}
                editable={false}
                activeOutlineColor="#2563EB"
                outlineColor="#CBD5E1"
                right={
                  <TextInput.Icon
                    icon="chevron-down"
                    onPress={() => setMenuVisible(true)}
                  />
                }
              />
            }
          >
            {options.map(o => (
              <Menu.Item
                key={o.value}
                title={o.label}
                onPress={() => {
                  setTaskType(o.value);
                  setMenuVisible(false);
                }}
                style={styles.menuItem}
                titleStyle={styles.menuItemText}
              />
            ))}
          </Menu>

          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <TextInput
              label="Murojaat matni"
              multiline
              value={text}
              onChangeText={setText}
              style={styles.textArea}
            />
          </Animated.View>

          <Button mode="outlined" icon="paperclip" onPress={pickFile} style={styles.fileBtn}>
            Fayl biriktirish
          </Button>

          {file && <Text style={styles.fileName}>📄 {file.name}</Text>}

          <Button mode="contained" loading={loading} onPress={submit} style={styles.submitBtn}>
            Yuborish
          </Button>

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },

  emptyContainer: {
    alignItems: "center",
  },

  emptyText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },

  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    backgroundColor: "#2563EB",
    borderRadius: 16,
  },

  menu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 6,
    elevation: 8,

    // 🔥 WEB uchun chiroyli soya
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },

  menuItem: {
    borderRadius: 10,
    marginHorizontal: 8,
    marginVertical: 4,
  },

  menuItemText: {
    fontSize: 14,
    color: "#0F172A",
  },

  /* 🧾 TASK CARD */
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 6,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: "#2563EB", // hokimiyat belgisi
  },

  /* 🔹 COLUMNS */
  colType: {
    width: "18%",
  },

  colMessage: {
    width: "42%",
  },

  colFile: {
    width: "20%",
  },

  colLocation: {
    width: "20%",
    alignItems: "flex-end",
  },

  /* 🔖 TYPE BADGE */
  typeBadge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1E40AF",
    backgroundColor: "#DBEAFE",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignSelf: "flex-start",
  },

  taskText: {
    fontSize: 14,
    color: "#0F172A",
  },

  fileLink: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "500",
  },

  muted: {
    fontSize: 12,
    color: "#94A3B8",
  },

  locationIcon: {
    fontSize: 18,
  },

  /* 🪟 MODAL */
  modal: {
    backgroundColor: "#FFFFFF",
    margin: 20,
    padding: 20,
    borderRadius: 20,
  },

  modalTitle: {
    textAlign: "center",
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "600",
    color: "#0F172A",
  },

  menuContent: {
    width: "100%",              // ✅ to‘liq eni
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 6,
    elevation: 8,               // Android soya
  },

  menuItemTitle: {
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
  },


  textArea: {
    minHeight: 120,
    marginTop: 12,
  },

  error: {
    color: "#DC2626",
    marginTop: 6,
    textAlign: "center",
    fontSize: 13,
  },

  fileBtn: {
    marginTop: 14,
    borderColor: "#2563EB",
  },

  submitBtn: {
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: "#2563EB",
  },


  taskType: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
  },

  fileName: {
    fontSize: 12,
    color: "#334155",
  },

  coords: {
    fontSize: 11,
    color: "#64748B",
  },
});
