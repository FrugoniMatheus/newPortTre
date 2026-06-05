import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import {
  RelatorioService,
  ValoresPendentesResult,
} from '../../../core/services/relatorio.service';
import { UiService } from '../../../core/services/ui.service';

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
  private readonly uiService = inject(UiService);

  resultado: ValoresPendentesResult | null = null;
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        this.resultado = await this.relatorioService.getValoresPendentes();
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }
}
