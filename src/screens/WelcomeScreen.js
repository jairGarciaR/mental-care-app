import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.appName}>MentalCare</Text>
          <Text style={styles.subtitle}>
            Tu compañero de bienestar emocional
          </Text>
        </View>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🧘‍♀️</Text>
            <Text style={styles.featureText}>
              Técnicas de respiración y mindfulness
            </Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>💙</Text>
            <Text style={styles.featureText}>Escucha empática sin juicios</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🌟</Text>
            <Text style={styles.featureText}>
              Apoyo emocional personalizado
            </Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🔒</Text>
            <Text style={styles.featureText}>
              Conversaciones privadas y seguras
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.startButton}
          onPress={() => navigation.navigate("Chat")}
        >
          <Text style={styles.startButtonText}>Comenzar Conversación</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Este asistente ofrece apoyo emocional, pero no reemplaza la ayuda
          profesional. En caso de emergencia, contacta el 911 o la Línea de la
          Vida: 800 911 2000
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 50,
  },
  appName: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#4A90E2",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  features: {
    marginBottom: 50,
    width: "100%",
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  featureIcon: {
    fontSize: 28,
    marginRight: 15,
  },
  featureText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  startButton: {
    backgroundColor: "#4A90E2",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 30,
  },
  startButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  disclaimer: {
    fontSize: 12,
    color: "#888",
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 16,
  },
});

export default WelcomeScreen;
