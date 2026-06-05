import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline } from 'ionicons/icons';

import { VendaStatus } from '../../../core/enums/venda-status.enum';
import { Venda } from '../../../core/models/venda.model';
import { UiService } from '../../../core/services/ui.service';
import { VendaService } from '../../../core/services/venda.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

addIcons({ addOutline });

@Component({
  selector: 'app-venda-list',
  templateUrl: './venda-list.page.html',
  styleUrls: ['./venda-list.page.scss'],
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    EmptyStateComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonFab,
    IonFabButton,
    IonIcon,
  ],
})
export class VendaListPage implements OnInit {
  private readonly vendaService = inject(VendaService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

  vendas: Venda[] = [];
  carregando = false;

  readonly vendaStatus = VendaStatus;

  ngOnInit(): void {
    void this.carregarVendas();
  }

  async carregarVendas(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        this.vendas = await this.vendaService.getAll();
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar vendas.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  abrir(venda: Venda): void {
    if (!venda.id) {
      return;
    }

    void this.router.navigate(['/vendas', venda.id]);
  }

  corStatus(status: VendaStatus): string {
    switch (status) {
      case VendaStatus.ABERTA:
        return 'warning';
      case VendaStatus.CONCLUIDA:
        return 'success';
      case VendaStatus.CANCELADA:
        return 'medium';
      default:
        return 'medium';
    }
  }
}
