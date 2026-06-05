import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
import { Recebimento } from '../../../core/models/recebimento.model';
import { RecebimentoService } from '../../../core/services/recebimento.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-recebimento-list',
  templateUrl: './recebimento-list.page.html',
  styleUrls: ['./recebimento-list.page.scss'],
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
export class RecebimentoListPage implements OnInit {
  private readonly recebimentoService = inject(RecebimentoService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

  recebimentos: Recebimento[] = [];
  filtroSituacao = '';
  carregando = false;

  readonly situacoes = Object.values(RecebimentoSituacao);

  ngOnInit(): void {
    void this.carregarRecebimentos();
  }

  async carregarRecebimentos(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        const filtro = this.filtroSituacao
          ? { situacao: this.filtroSituacao as RecebimentoSituacao }
          : undefined;

        this.recebimentos = await this.recebimentoService.getAll(filtro);
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar recebimentos.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  async onFiltroChange(): Promise<void> {
    await this.carregarRecebimentos();
  }

  abrir(recebimento: Recebimento): void {
    if (!recebimento.id) {
      return;
    }

    void this.router.navigate(['/recebimentos', recebimento.id]);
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
