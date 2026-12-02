import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="login-wrap">
      <div class="login-card">
        <p class="eyebrow">PANEL ADMINISTRADOR</p>
        <h1>Iniciar Sesión</h1>
        <p class="sub">Ingresa con tu cuenta de administrador para gestionar BiblioUTP.</p>

        @if (error) {
          <div class="alert">{{ error }}</div>
        }

        <form (ngSubmit)="ingresar()">
          <label>
            <span>Correo o Código</span>
            <input type="text" [(ngModel)]="identificador" name="identificador" required />
          </label>
          <label>
            <span>Contraseña</span>
            <input type="password" [(ngModel)]="password" name="password" required />
          </label>
          <button type="submit" [disabled]="cargando">
            {{ cargando ? 'Verificando...' : 'Entrar al Panel' }}
          </button>
        </form>
      </div>
    </section>
  `,
  styles: [`
    .login-wrap { max-width: 440px; margin: 60px auto; padding: 0 20px; }
    .login-card { background: #fff; border: 1px solid #e4eae5; border-radius: 16px; padding: 32px; box-shadow: 0 12px 30px #183b2410; }
    .eyebrow { margin: 0 0 8px; color: #16834b; font-size: 11px; font-weight: 750; letter-spacing: 0.14em; }
    h1 { margin: 0 0 6px; font-size: 26px; color: #1d2b25; }
    .sub { margin: 0 0 20px; color: #738078; font-size: 14px; }
    .alert { background: #fdecec; color: #a33333; padding: 10px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }
    form { display: grid; gap: 16px; }
    label { display: grid; gap: 6px; font-size: 13px; font-weight: 600; color: #34443a; }
    input { padding: 10px 12px; border: 1px solid #dce4de; border-radius: 9px; font: inherit; font-size: 14px; }
    button { padding: 12px; border: 0; border-radius: 9px; background: #167344; color: #fff; font: inherit; font-weight: 650; cursor: pointer; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
  `],
})
export class LoginAdminComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  identificador = 'admin1@utp.edu.pe';
  password = 'admin123';
  cargando = false;
  error = '';

  ingresar(): void {
    this.cargando = true;
    this.error = '';

    this.authService.login(this.identificador, this.password).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/libros']);
      },
      error: (err) => {
        this.cargando = false;
        this.error = err?.error?.mensaje || err?.error?.error || err?.message || 'Credenciales inválidas.';
        this.cdr.detectChanges();
      },
    });
  }
}
