// src/screens/ChatScreen.js
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
  Keyboard,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DialogflowService from "../services/DialogflowService";

const { height: screenHeight } = Dimensions.get("window");

const ChatScreen = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const scrollViewRef = useRef();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Mensaje de bienvenida automático
    addMessage(
      "¡Hola! 😊 Soy tu compañero de bienestar emocional. Estoy aquí para escucharte y apoyarte sin juzgarte.\n\n¿Cómo te sientes hoy? Puedes contarme lo que sea.",
      false
    );

    // Listeners para detectar el teclado
    const keyboardWillShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (event) => {
        console.log("Keyboard height:", event.endCoordinates.height);
        setKeyboardHeight(event.endCoordinates.height);
        setIsKeyboardVisible(true);
        scrollToBottom();
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        console.log("Keyboard hidden");
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardWillShowListener?.remove();
      keyboardWillHideListener?.remove();
    };
  }, []);

  const addMessage = (text, isUser, intent = null) => {
    const newMessage = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date(),
      intent,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    setInputText("");
    setIsLoading(true);

    // Agregar mensaje del usuario
    addMessage(userMessage, true);

    try {
      const response = await DialogflowService.detectIntent(userMessage);

      addMessage(response.text, false, response.intent);

      // Verificar si es una intención de crisis
      if (response.intent === "Crisis_Emergencia") {
        setTimeout(() => {
          Alert.alert(
            "Recursos de Ayuda 🆘",
            "Recuerda: Si estás en peligro inmediato, contacta:\n\n• Línea de la Vida: 800 911 2000\n• SAPTEL: 55 5259-8121\n• Emergencias: 911\n\nTu vida es valiosa. No estás solo/a.",
            [{ text: "Entendido", style: "default" }]
          );
        }, 1000);
      }
    } catch (error) {
      console.error("Error enviando mensaje:", error);
      addMessage(
        "Disculpa, hay un problema técnico. ¿Podrías intentar de nuevo?",
        false
      );
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const renderMessage = (message) => {
    const isEmergencyIntent = message.intent === "Crisis_Emergencia";

    return (
      <View
        key={message.id}
        style={[
          styles.messageContainer,
          message.isUser ? styles.userMessage : styles.botMessage,
          isEmergencyIntent && styles.emergencyMessage,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            message.isUser ? styles.userMessageText : styles.botMessageText,
            isEmergencyIntent && styles.emergencyMessageText,
          ]}
        >
          {message.text}
        </Text>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString("es-MX", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  };

  // Calcular la posición del input basada en la altura del teclado
  const inputContainerStyle = {
    ...styles.inputContainer,
    position: "absolute",
    bottom: isKeyboardVisible ? keyboardHeight - insets.bottom : insets.bottom,
    left: 0,
    right: 0,
  };

  // Calcular el padding bottom del ScrollView para evitar que se tape el último mensaje
  const scrollViewPaddingBottom = isKeyboardVisible
    ? keyboardHeight + 80 // Altura del teclado + altura del input
    : 80; // Solo altura del input

  return (
    <View style={styles.container}>
      {/* ScrollView que se ajusta dinámicamente */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={[
          styles.messagesContent,
          { paddingBottom: scrollViewPaddingBottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map(renderMessage)}
        {isLoading && (
          <View
            style={[
              styles.messageContainer,
              styles.botMessage,
              styles.loadingContainer,
            ]}
          >
            <ActivityIndicator size="small" color="#4A90E2" />
            <Text style={styles.loadingText}>Escribiendo...</Text>
          </View>
        )}
      </ScrollView>

      {/* Input posicionado dinámicamente según la altura del teclado */}
      <View style={inputContainerStyle}>
        <TextInput
          style={[styles.textInput, { height: inputHeight }]}
          value={inputText}
          onChangeText={setInputText}
          onContentSizeChange={handleContentSizeChange}
          placeholder="Escribe tu mensaje..."
          placeholderTextColor="#999"
          multiline={true}
          maxLength={500}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={sendMessage}
          onFocus={() => {
            setTimeout(scrollToBottom, 300);
          }}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={styles.sendButtonText}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    flexGrow: 1,
  },
  messageContainer: {
    maxWidth: "85%",
    marginVertical: 20,
    padding: 12,
    borderRadius: 18,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#4A90E2",
  },
  botMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#E5E5EA",
  },
  emergencyMessage: {
    backgroundColor: "#FF6B6B",
    borderWidth: 2,
    borderColor: "#FF5252",
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: "white",
  },
  botMessageText: {
    color: "#000",
  },
  emergencyMessageText: {
    color: "white",
    fontWeight: "bold",
  },
  timestamp: {
    fontSize: 11,
    color: "#999",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingText: {
    color: "#666",
    fontStyle: "italic",
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "transparent", // Transparente como WhatsApp
    alignItems: "center",
    minHeight: 68,
  },
  textInput: {
    flex: 1,
    borderWidth: 0, // Sin borde visible
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
    marginBottom: 20,
    fontSize: 16,
    backgroundColor: "white",
    height: 44,
    elevation: 2, // Sombra sutil en Android
    shadowColor: "#000", // Sombra en iOS
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sendButton: {
    backgroundColor: "#4A90E2",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    width: 44, // Circular como WhatsApp
    height: 44,
    elevation: 3, // Más sombra para destacar
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    marginBottom: 20,
  },
  sendButtonDisabled: {
    backgroundColor: "#ccc",
    elevation: 1,
  },
  sendButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default ChatScreen;
