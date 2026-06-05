import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import { FormaPagamento } from '../../../core/enums/forma-pagamento.enum';
import { RecebimentoSituacao } from '../../../core/enums/recebimento-situacao.enum';
import { Recebimento } from '../../../core/models/recebimento.model';
import { RecebimentoService } from '../../../core/services/recebimento.service';

@Component({
  selector: 'app-recebimento-form',
  templateUrl: './recebimento-form.page.html',
  styleUrls: ['./recebimento-form.page.scss'],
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
    IonButton,
  ],
})
export class RecebimentoFormPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly recebimentoService = inject(RecebimentoService);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  recebimento: Recebimento | null = null;
  formaPagamento = '';
  carregando = false;
  salvando = false;
  podeExcluir = false;

  readonly formasPagamento = Object.values(FormaPagamento);
  readonly recebimentoSituacao = RecebimentoSituacao;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      void this.carregarRecebimento(Number(idParam));
    } else {
      void this.router.navigate(['/recebimentos']);
    }
  }

  get pendente(): boolean {
    return this.recebimento?.situacao === RecebimentoSituacao.PENDENTE;
  }

  get recebido(): boolean {
    return this.recebimento?.situacao === RecebimentoSituacao.RECEBIDO;
  }

  get cancelado(): boolean {
    return this.recebimento?.situacao === RecebimentoSituacao.CANCELADO;
  }

  async registrarRecebimento(form: NgForm): Promise<void> {
    if (!this.recebimento?.id || form.invalid || this.salvando || !this.pendente) {
      return;
    }

    this.salvando = true;

    try {
      await this.recebimentoService.registrarRecebimento(
        this.recebimento.id,
        this.formaPagamento as FormaPagamento
      );
      await this.exibirToast('Recebimento registrado com sucesso.', 'success');
      await this.router.navigate(['/recebimentos']);
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar o recebimento.';
      await this.exibirToast(mensagem, 'danger');
    } finally {
      this.salvando = false;
    }
  }

  async salvarFormaPagamento(form: NgForm): Promise<void> {
    if (!this.recebimento?.id || form.invalid || this.salvando || this.cancelado) {
      return;
    }

    this.salvando = true;

    try {
      await this.recebimentoService.alterarFormaPagamento(
        this.recebimento.id,
        this.formaPagamento as FormaPagamento
      );
      await this.exibirToast('Forma de pagamento atualizada.', 'success');
      await this.router.navigate(['/recebimentos']);
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar a forma de pagamento.';
      await this.exibirToast(mensagem, 'danger');
    } finally {
      this.salvando = false;
    }
  }

  async confirmarExclusao(): Promise<void> {
    if (!this.recebimento?.id || !this.podeExcluir) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Excluir recebimento',
      message: 'Deseja excluir este recebimento? Esta ação não pode ser desfeita.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            void this.excluir();
          },
        },
      ],
    });

    await alert.present();
  }

  private async excluir(): Promise<void> {
    if (!this.recebimento?.id) {
      return;
    }

    try {
      await this.recebimentoService.excluir(this.recebimento.id);
      await this.exibirToast('Recebimento excluído com sucesso.', 'success');
      await this.router.navigate(['/recebimentos']);
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir o recebimento.';
      await this.exibirToast(mensagem, 'danger');
    }
  }

  private async carregarRecebimento(id: number): Promise<void> {
    this.carregando = true;

    try {
      const recebimento = await this.recebimentoService.getById(id);

      if (!recebimento) {
        await this.exibirToast('Recebimento não encontrado.', 'danger');
        await this.router.navigate(['/recebimentos']);
        return;
      }

      this.recebimento = recebimento;
      this.formaPagamento = recebimento.formaPagamento ?? '';
      this.podeExcluir = await this.recebimentoService.podeExcluir(id);
    } catch {
      await this.exibirToast('Erro ao carregar recebimento.', 'danger');
      await this.router.navigate(['/recebimentos']);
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
