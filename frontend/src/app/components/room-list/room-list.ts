import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatService } from '../../services/chat';
import { AuthService } from '../../services/auth';
import { ApiService } from '../../services/api';
import { Room } from '../../models/user.model';

@Component({
  selector: 'app-room-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './room-list.html',
  styleUrl: './room-list.scss',
})
export class RoomListComponent implements OnInit {
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private router = inject(Router);

  rooms = signal<Room[]>([]);
  users = signal<{ uid: string; email: string; displayName: string }[]>([]);
  showCreateRoom = signal(false);
  newRoomName = '';
  newRoomDescription = '';

  currentUser = this.authService.currentUser;

  ngOnInit() {
    this.chatService.getRooms().subscribe((rooms) => this.rooms.set(rooms));
    this.apiService.getUsers().subscribe((users) => this.users.set(users));
  }

  openRoom(roomId: string) {
    this.router.navigate(['/rooms', roomId]);
  }

  openPrivateChat(uid: string) {
    this.router.navigate(['/chat', uid]);
  }

  async createRoom() {
    if (!this.newRoomName.trim()) return;
    await this.chatService.createRoom(this.newRoomName, this.newRoomDescription);
    this.newRoomName = '';
    this.newRoomDescription = '';
    this.showCreateRoom.set(false);
  }

  logout() {
    this.authService.logout();
  }
}
