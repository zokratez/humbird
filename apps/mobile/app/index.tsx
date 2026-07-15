import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

import { APP_NAME } from "../config/brand";

export default function HumSpikeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View
        style={styles.roll}
        accessibilityLabel="Live note roll placeholder"
      />
      <Text style={styles.title}>{APP_NAME}</Text>
      <Pressable accessibilityRole="button" style={styles.recordButton}>
        <Text style={styles.recordLabel}>Record</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    padding: 32,
    backgroundColor: "#f5f5f5",
  },
  roll: {
    width: "100%",
    flex: 1,
    marginVertical: 48,
    borderWidth: 1,
    borderColor: "#bdbdbd",
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 20,
    color: "#212121",
  },
  recordButton: {
    minWidth: 160,
    alignItems: "center",
    padding: 16,
    borderRadius: 999,
    backgroundColor: "#212121",
  },
  recordLabel: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
});
