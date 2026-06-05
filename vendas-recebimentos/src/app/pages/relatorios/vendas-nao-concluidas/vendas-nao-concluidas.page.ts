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
  ToastController,
} from '@ionic/angular/standalone';

import { VendaStatus } from '../../../core/enums/venda-status.enum';
import {
  RelatorioService,
  VendaNaoConcluidaItem,
} from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-vendas-nao-concluidas',
  templateUrl: './vendas-nao-concluidas.page.html',
  styleUrls: ['./vendas-nao-concluidas.page.scss'],
  standalone: true,
  imports: [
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
  ],
})
export class VendasNaoConcluidasPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly toastController = inject(ToastController);

  itens: VendaNaoConcluidaItem[] = [];
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      this.itens = await this.relatorioService.getVendasNaoConcluidas();
    } catch {
      await this.exibirToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  corStatus(status: VendaStatus): string {
    return status === VendaStatus.ABERTA ? 'warning' : 'medium';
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
