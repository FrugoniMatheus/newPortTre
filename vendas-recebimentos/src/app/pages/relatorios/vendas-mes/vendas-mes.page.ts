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
} from '@ionic/angular/standalone';

import {
  RelatorioService,
  VendasMesResult,
} from '../../../core/services/relatorio.service';
import { UiService } from '../../../core/services/ui.service';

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
  private readonly uiService = inject(UiService);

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
      await this.uiService.runWithLoading(async () => {
        this.resultado = await this.relatorioService.getVendasMes(
          Number(this.mes),
          Number(this.ano)
        );
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }
}
