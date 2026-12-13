import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ClienteService } from '../../../core/services/cliente.service';
import { VehiculoService } from '../../../core/services/vehiculo.service';
import { Cliente } from '../../../core/models/cliente.model';

// GET /clientes (agregado a clientes.controller.ts)
@Component({
  selector: 'sigma-cliente-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cliente-list.component.html',
  styleUrl: './cliente-list.component.scss',
})
export class ClienteListComponent {
  private readonly clienteService = inject(ClienteService);
  private readonly vehiculoService = inject(VehiculoService);

  readonly clientes = signal<Cliente[]>([]);
  readonly vehiculosPorCliente = signal<Record<number, number>>({});
  readonly cargando = signal(true);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      clientes: this.clienteService.listar(),
      vehiculos: this.vehiculoService.listar().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ clientes, vehiculos }) => {
        // Deduplicar por ID por si el backend devuelve duplicados
        const unicos = Array.from(new Map(clientes.map((c) => [c.id, c])).values());
        const conteo: Record<number, number> = {};
        for (const v of vehiculos) {
          if (v.clienteId) {
            conteo[v.clienteId] = (conteo[v.clienteId] ?? 0) + 1;
          }
        }
        this.vehiculosPorCliente.set(conteo);
        this.clientes.set(unicos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  eliminar(cliente: Cliente): void {
    if (!confirm(`¿Eliminar al cliente ${cliente.nombreCompleto}?`)) return;

    this.clienteService.eliminar(cliente.id).subscribe({
      next: () => {
        this.clientes.update((lista) => lista.filter((c) => c.id !== cliente.id));
      },
      error: (err) => {
        const msg = err?.error?.message || err?.message || 'No se pudo eliminar el cliente.';
        alert(msg);
      },
    });
  }
}
