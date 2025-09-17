import axios from "axios";

class DialogflowService {
  // Configuración de Dialogflow
  static PROJECT_ID = "mentalcare-assistant-spxo";
  static SESSION_ID = "expo-session-" + Date.now();
  static LANGUAGE_CODE = "es";

  // Token de acceso
  static ACCESS_TOKEN =
    "ya29.a0AQQ_BDQ25BvqjNE0egsRfDntRhUkISHAhiiv3GVvwkobL_On2jqJDt4Pwpk86-SYrZzDhisA8pzyD1IW9vElx17SNn-HqNnF8zMOOz-sAG_I2pgbQAv3Z22PjNN-vgpojKOy1E8y81J-Cp7pq4aaYSIxv7vX4vMavYr4T1meFJBt8QkFkPaBjbW-G2XAJr42Q_p7y1MaCgYKAToSARcSFQHGX2Mid5ZlOJJvEDv5ZDN3bqHD1w0206"; // Lo configuraremos después

  static async detectIntent(message) {
    try {
      // Intentar primero con Dialogflow API
      const response = await this.callDialogflowAPI(message);
      return {
        text: response.queryResult.fulfillmentText,
        intent: response.queryResult.intent.displayName,
      };
    } catch (error) {
      console.log(
        "Dialogflow API falló, usando fallback local:",
        error.message
      );

      // Si falla, usar la simulación local
      return this.detectIntentLocal(message);
    }
  }

  static async callDialogflowAPI(message) {
    const url = `https://dialogflow.googleapis.com/v2/projects/${this.PROJECT_ID}/agent/sessions/${this.SESSION_ID}:detectIntent`;

    const requestBody = {
      queryInput: {
        text: {
          text: message,
          languageCode: this.LANGUAGE_CODE,
        },
      },
    };

    const response = await axios.post(url, requestBody, {
      headers: {
        Authorization: `Bearer ${this.ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      timeout: 10000, // 10 segundos timeout
    });

    return response.data;
  }

  static detectIntentLocal(message) {
    return new Promise((resolve) => {
      // Simular delay de red
      setTimeout(() => {
        const lowerMessage = message.toLowerCase();

        // Detectar intenciones basadas en palabras clave
        if (this.isCrisisMessage(lowerMessage)) {
          resolve({
            text: "❤️ Tu vida tiene valor y significado. Lo que sientes ahora es muy real y doloroso, pero no es permanente.\n\n🚨 **CONTACTA AYUDA INMEDIATA:**\n• **Línea de la Vida:** 800 911 2000 (24/7 gratuito)\n• **SAPTEL:** 55 5259-8121\n• **Emergencias:** 911\n\n**Si estás en peligro inmediato:**\n• Ve al hospital más cercano\n• Llama a un familiar o amigo de confianza\n• No te quedes solo/a\n\nTu dolor es real, pero hay ayuda disponible. Muchas personas han pasado por lo que sientes y han encontrado salida.\n\n🌟 Eres importante. Tu vida importa. Por favor, contacta uno de estos números ahora.",
            intent: "Crisis_Emergencia",
          });
        } else if (this.isBreathingRequest(lowerMessage)) {
          resolve({
            text: "Perfecto, vamos a hacer juntos un ejercicio de respiración que te ayudará a sentirte más calmado/a. 🌸\n\n**Técnica 4-7-8 (muy efectiva para la ansiedad):**\n\n1. 🫁 **Inhala** por la nariz durante 4 segundos\n2. 🫁 **Mantén** el aire durante 7 segundos\n3. 🫁 **Exhala** por la boca durante 8 segundos\n\nVamos a hacerlo 3 veces seguidas. Yo te guío:\n\n**¿Estás listo/a? Empezamos...**\nInhala... 1, 2, 3, 4\nMantén... 1, 2, 3, 4, 5, 6, 7\nExhala... 1, 2, 3, 4, 5, 6, 7, 8\n\n¿Cómo te sientes ahora? ¿Quieres repetir el ejercicio?",
            intent: "Tecnicas_Respiracion",
          });
        } else if (this.isMindfulnessRequest(lowerMessage)) {
          resolve({
            text: "El mindfulness es una herramienta poderosa para conectar con el presente y calmar la mente. Te voy a guiar en un ejercicio simple pero efectivo.\n\n**Ejercicio de los 5 Sentidos (5 minutos):**\n\nEncuentra un lugar cómodo y responde mentalmente:\n\n👀 **Vista:** Nombra 5 cosas que puedes ver a tu alrededor\n👂 **Oído:** Identifica 4 sonidos diferentes que escuchas\n🤲 **Tacto:** Siente 3 texturas (tu ropa, una superficie, el aire)\n👃 **Olfato:** Reconoce 2 olores en tu entorno\n👅 **Gusto:** Nota 1 sabor en tu boca\n\nEste ejercicio te ayuda a 'aterrizar' en el momento presente y calmar la mente.\n\n¿Te sientes más centrado/a ahora?",
            intent: "Tecnicas_Mindfulness",
          });
        } else if (this.isNegativeEmotion(lowerMessage)) {
          resolve({
            text: "Entiendo que estés pasando por un momento difícil, y quiero que sepas que es completamente válido sentirse así. 💙\n\nTus emociones son importantes y estoy aquí para acompañarte.\n\n¿Te gustaría contarme más sobre lo que está pasando? A veces hablar ayuda a procesar lo que sentimos.\n\nTambién puedo ofrecerte:\n• Una técnica de respiración para calmarte\n• Ejercicios de relajación\n• Simplemente escucharte y acompañarte\n• Consejos para el momento actual\n\n¿Qué te gustaría probar primero?",
            intent: "Estado_Emocional_Negativo",
          });
        } else if (this.isGreeting(lowerMessage)) {
          const greetings = [
            "¡Hola! 😊 Soy tu compañero de bienestar emocional. Estoy aquí para escucharte y apoyarte sin juzgarte.\n\n¿Cómo te sientes hoy? Puedes contarme lo que sea.",
            "¡Hola! Me alegra que estés aquí. Soy un asistente creado para acompañarte en tu bienestar emocional.\n\nAlgunas cosas con las que puedo ayudarte:\n• Hablar sobre tus emociones\n• Técnicas de relajación y respiración\n• Consejos para manejar el estrés\n• Simplemente escucharte\n\n¿Por dónde quieres empezar?",
          ];
          resolve({
            text: greetings[Math.floor(Math.random() * greetings.length)],
            intent: "Default Welcome Intent",
          });
        } else if (this.isGoodbye(lowerMessage)) {
          resolve({
            text: "Me alegra mucho haber podido acompañarte hoy. Recuerda que siempre estaré aquí cuando me necesites.\n\nCuídate mucho y recuerda: eres valioso/a y mereces ser feliz.\n\n¡Hasta pronto! 💙",
            intent: "Despedida",
          });
        } else {
          // Respuesta por defecto empática
          resolve({
            text: "Entiendo que hay algo importante que quieres compartir conmigo. Puedes intentar decírmelo de otra manera, o si prefieres puedes decir:\n\n• 'Quiero técnicas de respiración'\n• 'Me siento triste'\n• 'Solo quiero que me escuches'\n• 'Necesito ayuda profesional'\n\nEstoy aquí para apoyarte. 💙",
            intent: "Default Fallback Intent",
          });
        }
      }, 800 + Math.random() * 700); // Simular tiempo de respuesta variable
    });
  }

  static isCrisisMessage(message) {
    const crisisKeywords = [
      "quiero hacerme daño",
      "pensamientos suicidas",
      "no quiero vivir",
      "quiero lastrimarme",
      "ya no aguanto",
      "mejor no estar aquí",
      "todo sería más fácil si no existiera",
      "quiero acabar con todo",
      "no vale la pena vivir",
      "quiero morir",
    ];
    return crisisKeywords.some((keyword) => message.includes(keyword));
  }

  static isBreathingRequest(message) {
    const breathingKeywords = [
      "respiración",
      "respirar",
      "ejercicio de respiración",
      "técnica de respiración",
      "necesito relajarme",
      "ayúdame a calmarme",
      "me siento agitado",
      "tengo ansiedad",
      "estoy nervioso",
      "no puedo respirar bien",
    ];
    return breathingKeywords.some((keyword) => message.includes(keyword));
  }

  static isMindfulnessRequest(message) {
    const mindfulnessKeywords = [
      "mindfulness",
      "atención plena",
      "ejercicio de meditación",
      "técnica de concentración",
      "ayúdame a enfocarme",
      "quiero meditar",
      "ejercicios de consciencia",
      "quiero estar presente",
    ];
    return mindfulnessKeywords.some((keyword) => message.includes(keyword));
  }

  static isNegativeEmotion(message) {
    const negativeKeywords = [
      "me siento triste",
      "estoy deprimido",
      "estoy deprimida",
      "me siento mal",
      "tengo ansiedad",
      "me siento nervioso",
      "me siento nerviosa",
      "estoy estresado",
      "estoy estresada",
      "me siento abrumado",
      "me siento abrumada",
      "me siento solo",
      "me siento sola",
      "nadie me entiende",
      "no tengo a nadie",
      "todo me parece gris",
      "no tengo ganas de nada",
      "no puedo más",
    ];
    return negativeKeywords.some((keyword) => message.includes(keyword));
  }

  static isGreeting(message) {
    const greetingKeywords = [
      "hola",
      "hey",
      "buenas",
      "buenos días",
      "buenas tardes",
      "buenas noches",
      "qué tal",
      "saludos",
      "necesito ayuda",
      "quiero hablar",
    ];
    return greetingKeywords.some((keyword) => message.includes(keyword));
  }

  static isGoodbye(message) {
    const goodbyeKeywords = [
      "adiós",
      "adios",
      "gracias, me voy",
      "hasta luego",
      "chao",
      "chau",
      "nos vemos",
      "me siento mejor, gracias",
      "ya me voy",
      "hasta pronto",
    ];
    return goodbyeKeywords.some((keyword) => message.includes(keyword));
  }
}

export default DialogflowService;
