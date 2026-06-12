export interface ChatUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
}

export interface Message {
  id?: string;
  text: string;
  senderUid: string;
  senderName: string;
  timestamp: Date;
  roomId?: string;
}

export interface Room {
  id?: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: Date;
  members: string[];
}

export interface PrivateConversation {
  id?: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: Date;
}
