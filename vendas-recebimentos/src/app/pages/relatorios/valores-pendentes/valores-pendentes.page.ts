import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import {
  RelatorioService,
  ValoresPendentesResult,
} from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-valores-pendentes',
  templateUrl: './valores-pendentes.page.html',
  styleUrls: ['./valores-pendentes.page.scss'],
  standalone: true,
  imports: [
    CurrencyPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
  ],
})
export class ValoresPendentesPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly toastController = inject(ToastController);

  resultado: ValoresPendentesResult | null = null;
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      this.resultado = await this.relatorioService.getValoresPendentes();
    } catch {
      await this.exibirToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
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
