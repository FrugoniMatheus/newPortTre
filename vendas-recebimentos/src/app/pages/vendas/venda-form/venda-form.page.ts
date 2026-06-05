import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline } from 'ionicons/icons';

import { Cliente } from '../../../core/models/cliente.model';
import { Produto } from '../../../core/models/produto.model';
import { AuthService } from '../../../core/services/auth.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { ProdutoService } from '../../../core/services/produto.service';
import { VendaService } from '../../../core/services/venda.service';

addIcons({ addOutline, trashOutline });

interface ItemRascunho {
  produtoId: number | null;
  quantidade: number;
}

@Component({
  selector: 'app-venda-form',
  templateUrl: './venda-form.page.html',
  styleUrls: ['./venda-form.page.scss'],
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
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonIcon,
  ],
})
export class VendaFormPage implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly clienteService = inject(ClienteService);
  private readonly produtoService = inject(ProdutoService);
  private readonly vendaService = inject(VendaService);
  private readonly toastController = inject(ToastController);

  clientes: Cliente[] = [];
  produtos: Produto[] = [];
  clienteId: number | null = null;
  itens: ItemRascunho[] = [this.criarItemVazio()];

  carregando = false;
  salvando = false;

  ngOnInit(): void {
    void this.carregarDados();
  }

  adicionarItem(): void {
    this.itens.push(this.criarItemVazio());
  }

  removerItem(indice: number): void {
    if (this.itens.length === 1) {
      this.itens[0] = this.criarItemVazio();
      return;
    }

    this.itens.splice(indice, 1);
  }

  obterProduto(produtoId: number | null): Produto | undefined {
    if (!produtoId) {
      return undefined;
    }

    return this.produtos.find((produto) => produto.id === produtoId);
  }

  calcularSubtotal(item: ItemRascunho): number {
    const produto = this.obterProduto(item.produtoId);
    if (!produto || item.quantidade <= 0) {
      return 0;
    }

    return produto.valor * item.quantidade;
  }

  calcularTotal(): number {
    return this.itens.reduce(
      (total, item) => total + this.calcularSubtotal(item),
      0
    );
  }

  formularioValido(): boolean {
    if (!this.clienteId) {
      return false;
    }

    return this.itens.every(
      (item) =>
        item.produtoId !== null &&
        item.quantidade > 0 &&
        this.obterProduto(item.produtoId) !== undefined
    );
  }

  async salvar(form: NgForm): Promise<void> {
    if (form.invalid || !this.formularioValido() || this.salvando) {
      await this.exibirToast('Preencha o cliente e todos os itens.', 'danger');
      return;
    }

    const usuario = this.authService.getUsuarioLogado();
    if (!usuario?.id) {
      await this.exibirToast('Sessão inválida. Faça login novamente.', 'danger');
      return;
    }

    this.salvando = true;

    try {
      const vendaId = await this.vendaService.criar(this.clienteId!, usuario.id);

      for (const item of this.itens) {
        await this.vendaService.adicionarItem(
          vendaId,
          item.produtoId!,
          item.quantidade
        );
      }

      await this.exibirToast('Venda criada com sucesso.', 'success');
      await this.router.navigate(['/vendas', vendaId]);
    } catch (error) {
      const mensagem =
        error instanceof Error ? error.message : 'Não foi possível criar a venda.';
      await this.exibirToast(mensagem, 'danger');
    } finally {
      this.salvando = false;
    }
  }

  private async carregarDados(): Promise<void> {
    this.carregando = true;

    try {
      [this.clientes, this.produtos] = await Promise.all([
        this.clienteService.getAtivos(),
        this.produtoService.getAtivos(),
      ]);
    } catch {
      await this.exibirToast('Erro ao carregar dados para nova venda.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  private criarItemVazio(): ItemRascunho {
    return {
      produtoId: null,
      quantidade: 1,
    };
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
