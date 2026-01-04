import { Tabs, useRouter } from "expo-router";
import { Appbar } from "react-native-paper";
import { Image, StyleSheet, View } from "react-native";

export default function TabLayout() {
  const router = useRouter();

  return (
    <>
      <Appbar.Header>
        <View style={styles.gerbContainer}>
          <Image
            source={require("@/assets/icon/uz-gerb.png")}
            style={styles.gerb}
            resizeMode="contain"
          />
        </View>

        <Appbar.Content
          title="Uzun tumani hokimligi"
          style={{ alignItems: "center" }}
        />

        <Appbar.Action
          icon="account-circle"
          onPress={() => router.push("/profile")}
        />
      </Appbar.Header>

      <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="explore" />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  gerbContainer: {
    width: 44,
    height: 44,
    marginLeft: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  gerb: {
    width: "100%",
    height: "100%",
  },
});