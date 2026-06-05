import { Component, Input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  standalone: true,
  imports: [IonIcon],
})
export class EmptyStateComponent {
  @Input({ required: true }) mensagem!: string;
  @Input() icone?: string;
}
