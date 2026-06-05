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
} from '@ionic/angular/standalone';

import {
  ProdutoProximoFimItem,
  RelatorioService,
} from '../../../core/services/relatorio.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-produtos-proximos-fim',
  templateUrl: './produtos-proximos-fim.page.html',
  styleUrls: ['./produtos-proximos-fim.page.scss'],
  standalone: true,
  imports: [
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
  ],
})
export class ProdutosProximosFimPage implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly uiService = inject(UiService);

  itens: ProdutoProximoFimItem[] = [];
  carregando = false;

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        this.itens = await this.relatorioService.getProdutosProximosFim();
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar relatório.', 'danger');
    } finally {
      this.carregando = false;
    }
  }
}
