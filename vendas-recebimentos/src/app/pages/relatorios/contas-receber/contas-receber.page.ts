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
  ToastController,
} from '@ionic/angular/standalone';

import { RecebimentoSituacao } from '../../../core/enums/recebimento-situacao.enum';
import {
  ContaReceberItem,
  RelatorioService,
} from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-contas-receber',
  templateUrl: './contas-receber.page.html',
  styleUrls: ['./contas-receber.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    CurrencyPipe,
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
  private readonly toastController = inject(ToastController);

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
      const filtro = this.filtroSituacao
        ? (this.filtroSituacao as RecebimentoSituacao)
        : undefined;

      this.itens = await this.relatorioService.getContasReceber(filtro);
    } catch {
      await this.exibirToast('Erro ao carregar relatório.', 'danger');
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

  private async exibirToast(
    mensagem: string,
    color: 'success' | 'danger'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2500,
      color,
      position: 'top',
    });

    await toast.present();
  }
}
