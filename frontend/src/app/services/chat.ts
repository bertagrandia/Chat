import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  doc,
  getDoc,
  setDoc,
  query,
  orderBy,
  serverTimestamp,
  where,
  getDocs,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { AuthService } from './auth';
import { Message, Room, PrivateConversation } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  getRooms(): Observable<Room[]> {
    const roomsRef = collection(this.firestore, 'rooms');
    return collectionData(roomsRef, { idField: 'id' }) as Observable<Room[]>;
  }

  async createRoom(name: string, description: string) {
    const user = this.authService.currentUser();
    if (!user) throw new Error('Not authenticated');
    const roomsRef = collection(this.firestore, 'rooms');
    await addDoc(roomsRef, {
      name,
      description,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      members: [user.uid],
    });
  }

  getRoomMessages(roomId: string): Observable<Message[]> {
    const messagesRef = collection(
      this.firestore,
      `rooms/${roomId}/messages`
    );
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<Message[]>;
  }

  async sendRoomMessage(roomId: string, text: string) {
    const user = this.authService.currentUser();
    if (!user) throw new Error('Not authenticated');
    const messagesRef = collection(
      this.firestore,
      `rooms/${roomId}/messages`
    );
    await addDoc(messagesRef, {
      text,
      senderUid: user.uid,
      senderName: user.displayName ?? user.email,
      timestamp: serverTimestamp(),
      roomId,
    });
  }

  getPrivateConversationId(uid1: string, uid2: string): string {
    return [uid1, uid2].sort().join('_');
  }

  getPrivateMessages(conversationId: string): Observable<Message[]> {
    const messagesRef = collection(
      this.firestore,
      `conversations/${conversationId}/messages`
    );
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<Message[]>;
  }

  async sendPrivateMessage(toUid: string, text: string) {
    const user = this.authService.currentUser();
    if (!user) throw new Error('Not authenticated');
    const conversationId = this.getPrivateConversationId(user.uid, toUid);
    const convRef = doc(this.firestore, `conversations/${conversationId}`);
    await setDoc(
      convRef,
      {
        participants: [user.uid, toUid],
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
      },
      { merge: true }
    );
    const messagesRef = collection(
      this.firestore,
      `conversations/${conversationId}/messages`
    );
    await addDoc(messagesRef, {
      text,
      senderUid: user.uid,
      senderName: user.displayName ?? user.email,
      timestamp: serverTimestamp(),
    });
  }

  getUserConversations(): Observable<PrivateConversation[]> {
    const user = this.authService.currentUser();
    if (!user) return new Observable((obs) => obs.complete());
    const convsRef = collection(this.firestore, 'conversations');
    const q = query(convsRef, where('participants', 'array-contains', user.uid));
    return collectionData(q, { idField: 'id' }) as Observable<PrivateConversation[]>;
  }
}
