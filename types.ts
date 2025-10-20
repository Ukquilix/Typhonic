export interface ChatMessage {
  role: 'user' | 'model' | 'error' | 'distinction';
  parts: string;
  files?: { name: string }[];
}