import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import { RecebimentoSituacao } from '../../../core/enums/recebimento-situacao.enum';
import {
  ContaReceberItem,
  RelatorioService,
} from '../../../core/services/relatorio.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-contas-receber',
  templateUrl: './contas-receber.page.html',
  styleUrls: ['./contas-receber.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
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
    IonSelect,
    IonSelectOption,
  ],
})
export class ContasReceberPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly uiService = inject(UiService);

  itens: ContaReceberItem[] = [];
  filtroSituacao = '';
  carregando = false;

  readonly situacoes = Object.values(RecebimentoSituacao);

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        const filtro = this.filtroSituacao
          ? (this.filtroSituacao as RecebimentoSituacao)
          : undefined;

        this.itens = await this.relatorioService.getContasReceber(filtro);
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  async onFiltroChange(): Promise<void> {
    await this.carregar();
  }

  corSituacao(situacao: RecebimentoSituacao): string {
    switch (situacao) {
      case RecebimentoSituacao.PENDENTE:
        return 'warning';
      case RecebimentoSituacao.RECEBIDO:
        return 'success';
      case RecebimentoSituacao.CANCELADO:
        return 'medium';
      default:
        return 'medium';
    }
  }
}
