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
import { Cliente } from '../../../core/models/cliente.model';
import { ClienteService } from '../../../core/services/cliente.service';
import { UiService } from '../../../core/services/ui.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

addIcons({ addOutline, banOutline });

@Component({
  selector: 'app-cliente-list',
  templateUrl: './cliente-list.page.html',
  styleUrls: ['./cliente-list.page.scss'],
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
export class ClienteListPage implements OnInit {
  private readonly clienteService = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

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
      await this.uiService.runWithLoading(async () => {
        this.clientes = await this.clienteService.search(this.termoBusca);
      });
    } catch {
      await this.uiService.showToast('Erro ao carregar clientes.', 'danger');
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

    const confirmado = await this.uiService.confirmar(
      'Inativar cliente',
      `Deseja inativar o cliente "${cliente.nome}"?`,
      'Inativar',
      true
    );

    if (confirmado) {
      await this.inativar(cliente);
    }
  }

  private async inativar(cliente: Cliente): Promise<void> {
    if (!cliente.id) {
      return;
    }

    try {
      await this.clienteService.inativar(cliente.id);
      await this.uiService.showToast('Cliente inativado com sucesso.', 'success');
      await this.carregarClientes();
    } catch {
      await this.uiService.showToast('Erro ao inativar cliente.', 'danger');
    }
  }
}
