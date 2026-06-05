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
import { Cliente } from '../../../core/models/cliente.model';
import { ClienteService } from '../../../core/services/cliente.service';

@Component({
  selector: 'app-cliente-form',
  templateUrl: './cliente-form.page.html',
  styleUrls: ['./cliente-form.page.scss'],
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
export class ClienteFormPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clienteService = inject(ClienteService);
  private readonly toastController = inject(ToastController);

  cliente: Cliente = this.criarClienteVazio();
  modoEdicao = false;
  carregando = false;
  salvando = false;

  readonly situacoes = Object.values(SituacaoRegistro);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.modoEdicao = true;
      void this.carregarCliente(Number(idParam));
    }
  }

  async salvar(form: NgForm): Promise<void> {
    if (form.invalid || this.salvando) {
      return;
    }

    this.salvando = true;

    try {
      if (this.modoEdicao) {
        await this.clienteService.update(this.cliente);
        await this.exibirToast('Cliente atualizado com sucesso.', 'success');
      } else {
        await this.clienteService.insert(this.cliente);
        await this.exibirToast('Cliente cadastrado com sucesso.', 'success');
      }

      await this.router.navigate(['/clientes']);
    } catch {
      await this.exibirToast(
        'Não foi possível salvar o cliente. Verifique os dados.',
        'danger'
      );
    } finally {
      this.salvando = false;
    }
  }

  private async carregarCliente(id: number): Promise<void> {
    this.carregando = true;

    try {
      const cliente = await this.clienteService.getById(id);

      if (!cliente) {
        await this.exibirToast('Cliente não encontrado.', 'danger');
        await this.router.navigate(['/clientes']);
        return;
      }

      this.cliente = { ...cliente };
    } catch {
      await this.exibirToast('Erro ao carregar cliente.', 'danger');
      await this.router.navigate(['/clientes']);
    } finally {
      this.carregando = false;
    }
  }

  private criarClienteVazio(): Cliente {
    return {
      nome: '',
      telefone: '',
      situacao: SituacaoRegistro.ATIVO,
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
