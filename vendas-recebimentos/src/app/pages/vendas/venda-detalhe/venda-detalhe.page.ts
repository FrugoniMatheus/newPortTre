import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ViewWillEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  trashOutline,
} from 'ionicons/icons';

import { RecebimentoSituacao } from '../../../core/enums/recebimento-situacao.enum';
import { VendaStatus } from '../../../core/enums/venda-status.enum';
import { ItemVenda } from '../../../core/models/item-venda.model';
import { Produto } from '../../../core/models/produto.model';
import { Recebimento } from '../../../core/models/recebimento.model';
import { Venda } from '../../../core/models/venda.model';
import { ProdutoService } from '../../../core/services/produto.service';
import { RecebimentoService } from '../../../core/services/recebimento.service';
import { UiService } from '../../../core/services/ui.service';
import { VendaService } from '../../../core/services/venda.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

addIcons({
  addOutline,
  trashOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
});

@Component({
  selector: 'app-venda-detalhe',
  templateUrl: './venda-detalhe.page.html',
  styleUrls: ['./venda-detalhe.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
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
    IonNote,
    IonBadge,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
  ],
})
export class VendaDetalhePage implements ViewWillEnter {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vendaService = inject(VendaService);
  private readonly produtoService = inject(ProdutoService);
  private readonly recebimentoService = inject(RecebimentoService);
  private readonly uiService = inject(UiService);

  venda: Venda | null = null;
  recebimento: Recebimento | null = null;
  produtos: Produto[] = [];

  novoProdutoId: number | null = null;
  novaQuantidade = 1;

  carregando = false;
  processando = false;

  readonly vendaStatus = VendaStatus;
  readonly recebimentoSituacao = RecebimentoSituacao;

  ionViewWillEnter(): void {
    void this.carregarVenda();
  }

  get vendaAberta(): boolean {
    return this.venda?.status === VendaStatus.ABERTA;
  }

  async adicionarItem(): Promise<void> {
    if (!this.venda?.id || !this.novoProdutoId || this.novaQuantidade <= 0) {
      await this.uiService.showToast('Selecione um produto e quantidade válida.', 'danger');
      return;
    }

    this.processando = true;

    try {
      await this.vendaService.adicionarItem(
        this.venda.id,
        this.novoProdutoId,
        this.novaQuantidade
      );
      await this.uiService.showToast('Item adicionado.', 'success');
      this.novoProdutoId = null;
      this.novaQuantidade = 1;
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao adicionar item.';
      await this.uiService.showToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }

  async alterarQuantidade(item: ItemVenda, quantidade: number): Promise<void> {
    if (!item.id || quantidade <= 0) {
      return;
    }

    this.processando = true;

    try {
      await this.vendaService.alterarQuantidade(item.id, quantidade);
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao alterar quantidade.';
      await this.uiService.showToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }

  async confirmarRemocao(item: ItemVenda): Promise<void> {
    if (!item.id) {
      return;
    }

    const confirmado = await this.uiService.confirmar(
      'Remover item',
      `Deseja remover "${item.produto?.nome ?? 'item'}" da venda?`,
      'Remover',
      true
    );

    if (confirmado) {
      await this.removerItem(item.id);
    }
  }

  async confirmarConclusao(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    const confirmado = await this.uiService.confirmar(
      'Concluir venda',
      'A venda será concluída, o estoque será baixado e um recebimento pendente será gerado. Continuar?',
      'Concluir'
    );

    if (confirmado) {
      await this.concluir();
    }
  }

  async confirmarCancelamento(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    const mensagem =
      this.venda.status === VendaStatus.CONCLUIDA
        ? 'A venda será cancelada e o estoque será devolvido. O recebimento pendente também será cancelado. Continuar?'
        : 'Deseja cancelar esta venda?';

    const confirmado = await this.uiService.confirmar(
      'Cancelar venda',
      mensagem,
      'Sim, cancelar',
      true
    );

    if (confirmado) {
      await this.cancelar();
    }
  }

  corStatus(status: VendaStatus): string {
    switch (status) {
      case VendaStatus.ABERTA:
        return 'warning';
      case VendaStatus.CONCLUIDA:
        return 'success';
      case VendaStatus.CANCELADA:
        return 'medium';
      default:
        return 'medium';
    }
  }

  private async carregarVenda(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      await this.router.navigate(['/vendas']);
      return;
    }

    this.carregando = true;

    try {
      await this.uiService.runWithLoading(async () => {
        const venda = await this.vendaService.getById(Number(idParam));

        if (!venda) {
          await this.uiService.showToast('Venda não encontrada.', 'danger');
          await this.router.navigate(['/vendas']);
          return;
        }

        this.venda = venda;

        if (venda.status === VendaStatus.CONCLUIDA && venda.id) {
          this.recebimento = await this.recebimentoService.getByVendaId(venda.id);
        } else {
          this.recebimento = null;
        }

        if (this.vendaAberta) {
          this.produtos = await this.produtoService.getAtivos();
        }
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar venda.', 'danger');
      await this.router.navigate(['/vendas']);
    } finally {
      this.carregando = false;
    }
  }

  private async removerItem(itemId: number): Promise<void> {
    this.processando = true;

    try {
      await this.vendaService.removerItem(itemId);
      await this.uiService.showToast('Item removido.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao remover item.';
      await this.uiService.showToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }

  private async concluir(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    this.processando = true;

    try {
      await this.vendaService.concluir(this.venda.id);
      await this.uiService.showToast('Venda concluída com sucesso.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao concluir venda.';
      await this.uiService.showToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }

  private async cancelar(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    this.processando = true;

    try {
      await this.vendaService.cancelar(this.venda.id);
      await this.uiService.showToast('Venda cancelada.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao cancelar venda.';
      await this.uiService.showToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }
}
