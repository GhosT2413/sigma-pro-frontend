import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-impersonate',
  standalone: true,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-6">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-xl p-6 text-center space-y-3">
        @if (error()) {
          <p class="text-red-400 font-medium">{{ error() }}</p>
          <button
            type="button"
            (click)="irALogin()"
            class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
          >
            Ir al inicio de sesión
          </button>
        } @else {
          <p class="text-slate-300">Iniciando sesión en la cuenta seleccionada...</p>
        }
      </div>
    </div>
  `,
})
export class ImpersonateComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error.set('Falta el token de acceso.');
      return;
    }

    this.authService.impersonate(token).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'El enlace de acceso es inválido o expiró.');
      },
    });
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}
