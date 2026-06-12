import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {
  private authService = inject(AuthService);

  email = '';
  password = '';
  displayName = '';
  error = signal('');
  loading = signal(false);

  async onSubmit() {
    this.error.set('');
    this.loading.set(true);
    try {
      await this.authService.register(this.email, this.password, this.displayName);
    } catch (e: any) {
      this.error.set(e.message ?? 'Error al registrarse');
    } finally {
      this.loading.set(false);
    }
  }
}
