import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, banOutline } from 'ionicons/icons';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Produto } from '../../../core/models/produto.model';
import { ProdutoService } from '../../../core/services/produto.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

addIcons({ addOutline, banOutline });

@Component({
  selector: 'app-produto-list',
  templateUrl: './produto-list.page.html',
  styleUrls: ['./produto-list.page.scss'],
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    RouterLink,
    EmptyStateComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonBadge,
    IonFab,
    IonFabButton,
    IonIcon,
  ],
})
export class ProdutoListPage implements OnInit {
  private readonly produtoService = inject(ProdutoService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

  produtos: Produto[] = [];
  termoBusca = '';
  carregando = false;

  readonly situacaoRegistro = SituacaoRegistro;

  ngOnInit(): void {
    void this.carregarProdutos();
  }

  async carregarProdutos(): Promise<void> {
    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        this.produtos = await this.produtoService.search(this.termoBusca);
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar produtos.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  async onBuscaChange(): Promise<void> {
    await this.carregarProdutos();
  }

  editar(produto: Produto): void {
    void this.router.navigate(['/produtos', produto.id]);
  }

  estoqueBaixo(produto: Produto): boolean {
    return produto.quantidadeEstoque < produto.estoqueMinimo;
  }

  async confirmarInativacao(produto: Produto, event: Event): Promise<void> {
    event.stopPropagation();

    if (produto.situacao === SituacaoRegistro.INATIVO) {
      return;
    }

    const confirmado = await this.uiService.confirmar(
      'Inativar produto',
      `Deseja inativar o produto "${produto.nome}"?`,
      'Inativar',
      true
    );

    if (confirmado) {
      await this.inativar(produto);
    }
  }

  private async inativar(produto: Produto): Promise<void> {
    if (!produto.id) {
      return;
    }

    try {
      await this.produtoService.inativar(produto.id);
      await this.uiService.showToast('Produto inativado com sucesso.', 'success');
      await this.carregarProdutos();
    } catch {
      await this.uiService.showToast('Erro ao inativar produto.', 'danger');
    }
  }
}
