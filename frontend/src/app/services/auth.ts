import { Injectable, inject, signal } from '@angular/core';
import {
  Auth as FirebaseAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User,
} from '@angular/fire/auth';
import {
  Firestore,
  doc,
  setDoc,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { ChatUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private firebaseAuth = inject(FirebaseAuth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isLoading = signal(true);

  constructor() {
    onAuthStateChanged(this.firebaseAuth, (user) => {
      this.currentUser.set(user);
      this.isLoading.set(false);
    });
  }

  async register(email: string, password: string, displayName: string) {
    const credential = await createUserWithEmailAndPassword(
      this.firebaseAuth,
      email,
      password
    );
    await updateProfile(credential.user, { displayName });
    await this.saveUserToFirestore(credential.user, displayName);
    this.router.navigate(['/rooms']);
  }

  async login(email: string, password: string) {
    await signInWithEmailAndPassword(this.firebaseAuth, email, password);
    this.router.navigate(['/rooms']);
  }

  async logout() {
    await signOut(this.firebaseAuth);
    this.router.navigate(['/login']);
  }

  async getIdToken(): Promise<string | null> {
    return this.currentUser()?.getIdToken() ?? null;
  }

  private async saveUserToFirestore(user: User, displayName: string) {
    const userRef = doc(this.firestore, `users/${user.uid}`);
    const data: ChatUser = {
      uid: user.uid,
      email: user.email!,
      displayName,
      createdAt: new Date(),
    };
    await setDoc(userRef, { ...data, createdAt: serverTimestamp() });
  }
}
