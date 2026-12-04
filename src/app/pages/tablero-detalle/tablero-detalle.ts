import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TablerosService } from '../../services/tableros';

@Component({
  selector: 'app-tablero-detalle',
  imports: [RouterLink],
  templateUrl: './tablero-detalle.html',
  styleUrl: './tablero-detalle.css',
})
export class TableroDetalle {
  private readonly ruta = inject(ActivatedRoute);
  private readonly tablerosService = inject(TablerosService);

  private readonly id = this.ruta.snapshot.paramMap.get('id') ?? '';

  protected readonly tablero = computed(() => this.tablerosService.obtener(this.id));

  protected quitar(imagenId: number): void {
    this.tablerosService.quitarImagen(this.id, imagenId);
  }
}
