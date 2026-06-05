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
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, banOutline } from 'ionicons/icons';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Usuario } from '../../../core/models/usuario.model';
import { UiService } from '../../../core/services/ui.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

addIcons({ addOutline, banOutline });

@Component({
  selector: 'app-usuario-list',
  templateUrl: './usuario-list.page.html',
  styleUrls: ['./usuario-list.page.scss'],
  standalone: true,
  imports: [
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
    IonBadge,
    IonFab,
    IonFabButton,
    IonIcon,
  ],
})
export class UsuarioListPage implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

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
      await this.uiService.runWithLoading(async () => {
        this.usuarios = await this.usuarioService.search(this.termoBusca);
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar usuários.', 'danger');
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

    const confirmado = await this.uiService.confirmar(
      'Inativar usuário',
      `Deseja inativar o usuário "${usuario.nome}"?`,
      'Inativar',
      true
    );

    if (confirmado) {
      await this.inativar(usuario);
    }
  }

  private async inativar(usuario: Usuario): Promise<void> {
    if (!usuario.id) {
      return;
    }

    try {
      await this.usuarioService.inativar(usuario.id);
      await this.uiService.showToast('Usuário inativado com sucesso.', 'success');
      await this.carregarUsuarios();
    } catch {
      await this.uiService.showToast('Erro ao inativar usuário.', 'danger');
    }
  }
}
