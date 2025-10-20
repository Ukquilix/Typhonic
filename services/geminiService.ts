import { GoogleGenAI, Chat, Part } from "@google/genai";
import { SYSTEM_INSTRUCTION, DISTINCTION_PROMPT } from '../constants';
import { ChatMessage } from "../types";

let chat: Chat | null = null;

const getChat = (): Chat => {
  if (!chat) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("It seems the connection to the ancient archives is not configured. The Scribe's API Key is missing.");
    }
    const ai = new GoogleGenAI({ apiKey });
    chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }
  return chat;
};

export async function* sendMessageToGeminiStream(message: string, fileParts: Part[] = []): AsyncGenerator<string> {
  try {
    const chatInstance = getChat();
    
    const parts: (string | Part)[] = [message, ...fileParts];

    const stream = await chatInstance.sendMessageStream({ message: parts });
    for await (const chunk of stream) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    // Reset chat on error in case session is corrupted
    chat = null; 

    let userFriendlyMessage = "An unexpected disruption occurred. The connection to the scribe has been reset. Please try your request again.";

    if (error instanceof Error) {
        const lowerCaseErrorMessage = error.message.toLowerCase();
        
        if (lowerCaseErrorMessage.includes("scribe's api key is missing")) {
            userFriendlyMessage = error.message;
        } else if (lowerCaseErrorMessage.includes('api key not valid') || lowerCaseErrorMessage.includes('api_key_invalid')) {
            userFriendlyMessage = "The Scribe's credentials appear to be invalid. Please ensure the API key is configured correctly.";
        } else if (lowerCaseErrorMessage.includes('429') || lowerCaseErrorMessage.includes('quota')) {
            userFriendlyMessage = "The Scribe is currently overwhelmed with requests and needs a moment to recover. Please try again shortly.";
        } else if (lowerCaseErrorMessage.includes('safety') || lowerCaseErrorMessage.includes('blocked')) {
            userFriendlyMessage = "Your query was deemed inappropriate or unsafe by the ancient guardians. Please rephrase your message.";
        } else if (lowerCaseErrorMessage.includes('network') || lowerCaseErrorMessage.includes('fetch')) {
             userFriendlyMessage = "A disturbance in the ether has disrupted communication with the Scribe. Please check your network connection and try again.";
        } else if (lowerCaseErrorMessage.includes('resource has been exhausted')) {
            userFriendlyMessage = "The Scribe's resources are exhausted. Please wait a moment before trying again.";
        }
    }
    
    throw new Error(userFriendlyMessage);
  }
};

export async function* generateDistinctionFromGeminiStream(history: ChatMessage[]): AsyncGenerator<string> {
    try {
        const chatInstance = getChat();
        // We don't need to pass the history, as the chatInstance is stateful and already has it.
        const stream = await chatInstance.sendMessageStream({ message: DISTINCTION_PROMPT });
        for await (const chunk of stream) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error generating distinction:", error);
        // We don't want to throw a user-facing error here, so we'll just yield an empty string or nothing.
        // Let the calling function handle the error logging.
        throw error;
    }
}