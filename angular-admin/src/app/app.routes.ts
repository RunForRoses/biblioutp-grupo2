import { Routes, Router, CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { LibroFormComponent } from './libro-form/libro-form.component';
import { LibrosListaComponent } from './libros-lista/libros-lista.component';
import { PrestamosListaComponent } from './prestamos-lista/prestamos-lista';
import { LoginAdminComponent } from './login-admin/login-admin';
import { AuthService } from './auth.service';

// Guardián de rutas privadas
const adminGuard: CanActivateFn = () => {
  if (typeof window === 'undefined') return true;
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estaAutenticado() ? true : router.createUrlTree(['/login']);
};

// Rutas del panel administrador
export const routes: Routes = [
  { path: 'login', component: LoginAdminComponent },
  { path: 'libros', component: LibrosListaComponent, canActivate: [adminGuard] },
  { path: 'libros/nuevo', component: LibroFormComponent, canActivate: [adminGuard] },
  { path: 'prestamos', component: PrestamosListaComponent, canActivate: [adminGuard] },
  { path: 'libros/:id/editar', component: LibroFormComponent, canActivate: [adminGuard] },
  { path: '', redirectTo: '/libros', pathMatch: 'full' },
  { path: '**', redirectTo: '/libros' },
];
