import { Component, inject, signal, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChatService } from '../../services/chat';
import { AuthService } from '../../services/auth';
import { Message } from '../../models/user.model';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  roomId = signal('');
  messages = signal<Message[]>([]);
  newMessage = '';
  private sub?: Subscription;

  currentUser = this.authService.currentUser;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.roomId.set(id);
    this.sub = this.chatService
      .getRoomMessages(id)
      .subscribe((msgs) => this.messages.set(msgs));
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  async sendMessage() {
    const text = this.newMessage.trim();
    if (!text) return;
    this.newMessage = '';
    await this.chatService.sendRoomMessage(this.roomId(), text);
  }

  goBack() {
    this.router.navigate(['/rooms']);
  }

  private scrollToBottom() {
    const el = this.messagesContainer?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
