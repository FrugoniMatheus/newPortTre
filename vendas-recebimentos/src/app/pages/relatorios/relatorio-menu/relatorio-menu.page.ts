import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  calendarOutline,
  cashOutline,
  removeCircleOutline,
  walletOutline,
  warningOutline,
} from 'ionicons/icons';

import { RELATORIO_MENU } from '../../../core/constants/relatorio-menu.constants';

addIcons({
  walletOutline,
  alertCircleOutline,
  calendarOutline,
  cashOutline,
  removeCircleOutline,
  warningOutline,
});

@Component({
  selector: 'app-relatorio-menu',
  templateUrl: './relatorio-menu.page.html',
  styleUrls: ['./relatorio-menu.page.scss'],
  standalone: true,
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonNote,
  ],
})
export class RelatorioMenuPage {
  readonly itens = RELATORIO_MENU;
}
