import { Component, OnInit, inject } from '@angular/core';
import {
  IonBackButton,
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

import {
  ProdutoProximoFimItem,
  RelatorioService,
} from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-produtos-proximos-fim',
  templateUrl: './produtos-proximos-fim.page.html',
  styleUrls: ['./produtos-proximos-fim.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
  ],
})
export class ProdutosProximosFimPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly toastController = inject(ToastController);

  itens: ProdutoProximoFimItem[] = [];
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      this.itens = await this.relatorioService.getProdutosProximosFim();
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
