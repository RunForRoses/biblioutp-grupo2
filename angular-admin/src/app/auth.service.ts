import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface RespuestaLogin {
  token: string;
  usuario: {
    id: number;
    nombre: string;
    correo: string;
    codigo: string;
    rol: 'admin' | 'estudiante';
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/auth/login';

  // Inicio de sesión de administrador
  login(identificador: string, password: string): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(this.apiUrl, { identificador, password }).pipe(
      tap((res) => {
        if (res.usuario.rol !== 'admin') {
          throw new Error('Esta cuenta es de estudiante. Ingresa por React (:5173).');
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('admin_token', res.token);
          localStorage.setItem('admin_usuario', JSON.stringify(res.usuario));
        }
      })
    );
  }

  // Cierre de sesión
  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_usuario');
    }
  }

  // Lectura del token guardado
  obtenerToken(): string | null {
    return typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  }

  // Verificación de sesión activa
  estaAutenticado(): boolean {
    return Boolean(this.obtenerToken());
  }
}
