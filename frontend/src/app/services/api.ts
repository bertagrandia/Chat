import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getProfile() {
    return this.http.get(`${this.base}/api/profile`);
  }

  getUsers() {
    return this.http.get<{ uid: string; email: string; displayName: string }[]>(
      `${this.base}/api/users`
    );
  }

  verifyToken() {
    return this.http.get(`${this.base}/api/verify`);
  }
}
