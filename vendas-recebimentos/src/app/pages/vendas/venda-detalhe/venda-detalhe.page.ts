import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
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
  ToastController,
  ViewWillEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, checkmarkCircleOutline, closeCircleOutline, trashOutline } from 'ionicons/icons';

import { VendaStatus } from '../../../core/enums/venda-status.enum';
import { ItemVenda } from '../../../core/models/item-venda.model';
import { Produto } from '../../../core/models/produto.model';
import { Recebimento } from '../../../core/models/recebimento.model';
import { Venda } from '../../../core/models/venda.model';
import { ProdutoService } from '../../../core/services/produto.service';
import { RecebimentoService } from '../../../core/services/recebimento.service';
import { VendaService } from '../../../core/services/venda.service';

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
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  venda: Venda | null = null;
  recebimento: Recebimento | null = null;
  produtos: Produto[] = [];

  novoProdutoId: number | null = null;
  novaQuantidade = 1;

  carregando = false;
  processando = false;

  readonly vendaStatus = VendaStatus;

  ionViewWillEnter(): void {
    void this.carregarVenda();
  }

  get vendaAberta(): boolean {
    return this.venda?.status === VendaStatus.ABERTA;
  }

  async adicionarItem(): Promise<void> {
    if (!this.venda?.id || !this.novoProdutoId || this.novaQuantidade <= 0) {
      await this.exibirToast('Selecione um produto e quantidade válida.', 'danger');
      return;
    }

    this.processando = true;

    try {
      await this.vendaService.adicionarItem(
        this.venda.id,
        this.novoProdutoId,
        this.novaQuantidade
      );
      await this.exibirToast('Item adicionado.', 'success');
      this.novoProdutoId = null;
      this.novaQuantidade = 1;
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao adicionar item.';
      await this.exibirToast(mensagem, 'danger');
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
      await this.exibirToast(mensagem, 'danger');
    } finally {
      this.processando = false;
    }
  }

  async confirmarRemocao(item: ItemVenda): Promise<void> {
    if (!item.id) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Remover item',
      message: `Deseja remover "${item.produto?.nome ?? 'item'}" da venda?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            void this.removerItem(item.id!);
          },
        },
      ],
    });

    await alert.present();
  }

  async confirmarConclusao(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Concluir venda',
      message:
        'A venda será concluída, o estoque será baixado e um recebimento pendente será gerado. Continuar?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Concluir',
          handler: () => {
            void this.concluir();
          },
        },
      ],
    });

    await alert.present();
  }

  async confirmarCancelamento(): Promise<void> {
    if (!this.venda?.id) {
      return;
    }

    const mensagem =
      this.venda.status === VendaStatus.CONCLUIDA
        ? 'A venda será cancelada e o estoque será devolvido. O recebimento pendente também será cancelado. Continuar?'
        : 'Deseja cancelar esta venda?';

    const alert = await this.alertController.create({
      header: 'Cancelar venda',
      message: mensagem,
      buttons: [
        { text: 'Não', role: 'cancel' },
        {
          text: 'Sim, cancelar',
          role: 'destructive',
          handler: () => {
            void this.cancelar();
          },
        },
      ],
    });

    await alert.present();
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
      const venda = await this.vendaService.getById(Number(idParam));

      if (!venda) {
        await this.exibirToast('Venda não encontrada.', 'danger');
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
    } catch {
      await this.exibirToast('Erro ao carregar venda.', 'danger');
      await this.router.navigate(['/vendas']);
    } finally {
      this.carregando = false;
    }
  }

  private async removerItem(itemId: number): Promise<void> {
    this.processando = true;

    try {
      await this.vendaService.removerItem(itemId);
      await this.exibirToast('Item removido.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao remover item.';
      await this.exibirToast(mensagem, 'danger');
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
      await this.exibirToast('Venda concluída com sucesso.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao concluir venda.';
      await this.exibirToast(mensagem, 'danger');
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
      await this.exibirToast('Venda cancelada.', 'success');
      await this.carregarVenda();
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Erro ao cancelar venda.';
      await this.exibirToast(mensagem, 'danger');
    } finally {
      this.processando = false;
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
