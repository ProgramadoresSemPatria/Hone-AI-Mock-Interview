import { Pressable, StyleSheet, Text, View } from "react-native";

export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sem conexão</Text>
      <Text style={styles.body}>
        Não foi possível carregar o Hone. Verifique sua internet e tente novamente.
      </Text>
      <Pressable style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  title: { fontSize: 22, fontWeight: "700", color: "#111", marginBottom: 8 },
  body: { fontSize: 15, color: "#555", textAlign: "center", marginBottom: 24 },
  button: {
    backgroundColor: "#111",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
