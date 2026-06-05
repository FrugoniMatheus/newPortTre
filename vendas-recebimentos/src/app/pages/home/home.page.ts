import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonItemGroup,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
  ViewWillEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  barChartOutline,
  cartOutline,
  cashOutline,
  cubeOutline,
  listOutline,
  logOutOutline,
  peopleOutline,
  personOutline,
} from 'ionicons/icons';

import { MENU_PRINCIPAL } from '../../core/constants/menu.constants';
import { MenuItem } from '../../core/models/menu-item.model';
import { Usuario } from '../../core/models/usuario.model';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';

addIcons({
  peopleOutline,
  personOutline,
  cubeOutline,
  cartOutline,
  listOutline,
  addCircleOutline,
  cashOutline,
  barChartOutline,
  logOutOutline,
});

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonItemGroup,
    IonItemDivider,
    IonItem,
    IonLabel,
    IonNote,
  ],
})
export class HomePage implements ViewWillEnter {
  private readonly authService = inject(AuthService);
  private readonly uiService = inject(UiService);

  usuarioLogado: Usuario | null = null;
  readonly itensMenu: MenuItem[] = MENU_PRINCIPAL;

  ionViewWillEnter(): void {
    this.atualizarUsuarioLogado();
  }

  async sair(): Promise<void> {
    const confirmado = await this.uiService.confirmar(
      'Encerrar sessão',
      'Deseja sair do sistema?',
      'Sair',
      true
    );

    if (confirmado) {
      await this.authService.logout();
    }
  }

  private atualizarUsuarioLogado(): void {
    this.usuarioLogado = this.authService.getUsuarioLogado();
  }
}
