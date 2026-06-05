import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import { VendaStatus } from '../../../core/enums/venda-status.enum';
import {
  RelatorioService,
  VendaNaoConcluidaItem,
} from '../../../core/services/relatorio.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-vendas-nao-concluidas',
  templateUrl: './vendas-nao-concluidas.page.html',
  styleUrls: ['./vendas-nao-concluidas.page.scss'],
  standalone: true,
  imports: [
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
  ],
})
export class VendasNaoConcluidasPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly uiService = inject(UiService);

  itens: VendaNaoConcluidaItem[] = [];
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        this.itens = await this.relatorioService.getVendasNaoConcluidas();
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  corStatus(status: VendaStatus): string {
    return status === VendaStatus.ABERTA ? 'warning' : 'medium';
  }
}
