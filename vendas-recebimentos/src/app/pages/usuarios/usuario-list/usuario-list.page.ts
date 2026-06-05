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
  IonNote,
  IonSearchbar,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, banOutline } from 'ionicons/icons';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Usuario } from '../../../core/models/usuario.model';
import { UsuarioService } from '../../../core/services/usuario.service';

addIcons({ addOutline, banOutline });

@Component({
  selector: 'app-usuario-list',
  templateUrl: './usuario-list.page.html',
  styleUrls: ['./usuario-list.page.scss'],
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
export class UsuarioListPage implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  usuarios: Usuario[] = [];
  termoBusca = '';
  carregando = false;

  readonly situacaoRegistro = SituacaoRegistro;

  ngOnInit(): void {
    void this.carregarUsuarios();
  }

  async carregarUsuarios(): Promise<void> {
    this.carregando = true;

    try {
      this.usuarios = await this.usuarioService.search(this.termoBusca);
    } catch {
      await this.exibirToast('Erro ao carregar usuários.', 'danger');
    } finally {
      this.carregando = false;
    }
  }

  async onBuscaChange(): Promise<void> {
    await this.carregarUsuarios();
  }

  editar(usuario: Usuario): void {
    void this.router.navigate(['/usuarios', usuario.id]);
  }

  async confirmarInativacao(usuario: Usuario, event: Event): Promise<void> {
    event.stopPropagation();

    if (usuario.situacao === SituacaoRegistro.INATIVO) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Inativar usuário',
      message: `Deseja inativar o usuário "${usuario.nome}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Inativar',
          role: 'destructive',
          handler: () => {
            void this.inativar(usuario);
          },
        },
      ],
    });

    await alert.present();
  }

  private async inativar(usuario: Usuario): Promise<void> {
    if (!usuario.id) {
      return;
    }

    try {
      await this.usuarioService.inativar(usuario.id);
      await this.exibirToast('Usuário inativado com sucesso.', 'success');
      await this.carregarUsuarios();
    } catch {
      await this.exibirToast('Erro ao inativar usuário.', 'danger');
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
