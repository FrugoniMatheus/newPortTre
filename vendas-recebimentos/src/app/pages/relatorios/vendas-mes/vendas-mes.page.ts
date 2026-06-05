import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import {
  RelatorioService,
  VendasMesResult,
} from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-vendas-mes',
  templateUrl: './vendas-mes.page.html',
  styleUrls: ['./vendas-mes.page.scss'],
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
    IonInput,
    IonButton,
  ],
})
export class VendasMesPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly toastController = inject(ToastController);

  mes = new Date().getMonth() + 1;
  ano = new Date().getFullYear();
  resultado: VendasMesResult | null = null;
  carregando = false;

  ngOnInit(): void {
    void this.consultar();
  }

  async consultar(form?: NgForm): Promise<void> {
    if (form?.invalid) {
      return;
    }

    this.carregando = true;

    try {
      this.resultado = await this.relatorioService.getVendasMes(
        Number(this.mes),
        Number(this.ano)
      );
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
