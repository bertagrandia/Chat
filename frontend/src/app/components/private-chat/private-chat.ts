import { Component, inject, signal, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChatService } from '../../services/chat';
import { AuthService } from '../../services/auth';
import { Message } from '../../models/user.model';

@Component({
  selector: 'app-private-chat',
  imports: [CommonModule, FormsModule],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss',
})
export class PrivateChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  toUid = signal('');
  conversationId = signal('');
  messages = signal<Message[]>([]);
  newMessage = '';
  private sub?: Subscription;

  currentUser = this.authService.currentUser;

  ngOnInit() {
    const uid = this.route.snapshot.paramMap.get('uid')!;
    this.toUid.set(uid);
    const myUid = this.authService.currentUser()?.uid ?? '';
    const convId = this.chatService.getPrivateConversationId(myUid, uid);
    this.conversationId.set(convId);
    this.sub = this.chatService
      .getPrivateMessages(convId)
      .subscribe((msgs) => this.messages.set(msgs));
  }

  ngAfterViewChecked() {
    const el = this.messagesContainer?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }

  async sendMessage() {
    const text = this.newMessage.trim();
    if (!text) return;
    this.newMessage = '';
    await this.chatService.sendPrivateMessage(this.toUid(), text);
  }

  goBack() {
    this.router.navigate(['/rooms']);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
