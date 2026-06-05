import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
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
  IonSearchbar,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, banOutline } from 'ionicons/icons';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Cliente } from '../../../core/models/cliente.model';
import { ClienteService } from '../../../core/services/cliente.service';

addIcons({ addOutline, banOutline });

@Component({
  selector: 'app-cliente-list',
  templateUrl: './cliente-list.page.html',
  styleUrls: ['./cliente-list.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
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
    IonBadge,
    IonFab,
    IonFabButton,
    IonIcon,
  ],
})
export class ClienteListPage implements OnInit {
  private readonly clienteService = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  clientes: Cliente[] = [];
  termoBusca = '';
  carregando = false;

  readonly situacaoRegistro = SituacaoRegistro;

  ngOnInit(): void {
    void this.carregarClientes();
  }

  async carregarClientes(): Promise<void> {
    this.carregando = true;

    try {
      this.clientes = await this.clienteService.search(this.termoBusca);
    } catch {
      await this.exibirToast('Erro ao carregar clientes.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  async onBuscaChange(): Promise<void> {
    await this.carregarClientes();
  }

  editar(cliente: Cliente): void {
    void this.router.navigate(['/clientes', cliente.id]);
  }

  async confirmarInativacao(cliente: Cliente, event: Event): Promise<void> {
    event.stopPropagation();

    if (cliente.situacao === SituacaoRegistro.INATIVO) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Inativar cliente',
      message: `Deseja inativar o cliente "${cliente.nome}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Inativar',
          role: 'destructive',
          handler: () => {
            void this.inativar(cliente);
          },
        },
      ],
    });

    await alert.present();
  }

  private async inativar(cliente: Cliente): Promise<void> {
    if (!cliente.id) {
      return;
    }

    try {
      await this.clienteService.inativar(cliente.id);
      await this.exibirToast('Cliente inativado com sucesso.', 'success');
      await this.carregarClientes();
    } catch {
      await this.exibirToast('Erro ao inativar cliente.', 'danger');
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
