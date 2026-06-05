import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-placeholder',
  templateUrl: './placeholder.page.html',
  styleUrls: ['./placeholder.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
  ],
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);

  readonly titulo = this.route.snapshot.data['titulo'] ?? 'Módulo';
  readonly descricao =
    this.route.snapshot.data['descricao'] ??
    'Este módulo será implementado nas próximas fases.';
}
