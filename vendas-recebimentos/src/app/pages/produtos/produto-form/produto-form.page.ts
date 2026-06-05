import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Produto } from '../../../core/models/produto.model';
import { ProdutoService } from '../../../core/services/produto.service';

@Component({
  selector: 'app-produto-form',
  templateUrl: './produto-form.page.html',
  styleUrls: ['./produto-form.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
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
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
  ],
})
export class ProdutoFormPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly produtoService = inject(ProdutoService);
  private readonly toastController = inject(ToastController);

  produto: Produto = this.criarProdutoVazio();
  modoEdicao = false;
  carregando = false;
  salvando = false;

  readonly situacoes = Object.values(SituacaoRegistro);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.modoEdicao = true;
      void this.carregarProduto(Number(idParam));
    }
  }

  async salvar(form: NgForm): Promise<void> {
    if (form.invalid || this.salvando) {
      return;
    }

    this.normalizarNumeros();
    this.salvando = true;

    try {
      if (this.modoEdicao) {
        await this.produtoService.update(this.produto);
        await this.exibirToast('Produto atualizado com sucesso.', 'success');
      } else {
        await this.produtoService.insert(this.produto);
        await this.exibirToast('Produto cadastrado com sucesso.', 'success');
      }

      await this.router.navigate(['/produtos']);
    } catch {
      await this.exibirToast(
        'Não foi possível salvar o produto. Verifique os dados.',
        'danger'
      );
    } finally {
      this.salvando = false;
    }
  }

  private async carregarProduto(id: number): Promise<void> {
    this.carregando = true;

    try {
      const produto = await this.produtoService.getById(id);

      if (!produto) {
        await this.exibirToast('Produto não encontrado.', 'danger');
        await this.router.navigate(['/produtos']);
        return;
      }

      this.produto = { ...produto };
    } catch {
      await this.exibirToast('Erro ao carregar produto.', 'danger');
      await this.router.navigate(['/produtos']);
    } finally {
      this.carregando = false;
    }
  }

  private criarProdutoVazio(): Produto {
    return {
      nome: '',
      valor: 0,
      quantidadeEstoque: 0,
      estoqueMinimo: 0,
      situacao: SituacaoRegistro.ATIVO,
    };
  }

  private normalizarNumeros(): void {
    this.produto.valor = Number(this.produto.valor);
    this.produto.quantidadeEstoque = Number(this.produto.quantidadeEstoque);
    this.produto.estoqueMinimo = Number(this.produto.estoqueMinimo);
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
