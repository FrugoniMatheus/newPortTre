import { Injectable } from '@angular/core';
import {
  AlertController,
  LoadingController,
  ToastController,
} from '@ionic/angular/standalone';

export type ToastColor = 'success' | 'danger' | 'warning' | 'medium';

@Injectable({
  providedIn: 'root',
})
export class UiService {
  private loadingRef: HTMLIonLoadingElement | null = null;

  constructor(
    private readonly toastController: ToastController,
    private readonly loadingController: LoadingController,
    private readonly alertController: AlertController
  ) {}

  async showToast(
    mensagem: string,
    color: ToastColor = 'medium'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2500,
      color,
      position: 'top',
    });

    await toast.present();
  }

  async showLoading(mensagem = 'Carregando...'): Promise<void> {
    if (this.loadingRef) {
      return;
    }

    this.loadingRef = await this.loadingController.create({
      message: mensagem,
      spinner: 'crescent',
    });

    await this.loadingRef.present();
  }

  async hideLoading(): Promise<void> {
    if (!this.loadingRef) {
      return;
    }

    await this.loadingRef.dismiss();
    this.loadingRef = null;
  }

  async runWithLoading<T>(
    operacao: () => Promise<T>,
    mensagem = 'Carregando...'
  ): Promise<T> {
    await this.showLoading(mensagem);

    try {
      return await operacao();
    } finally {
      await this.hideLoading();
    }
  }

  async confirmar(
    header: string,
    message: string,
    confirmText = 'Confirmar',
    destructive = false
  ): Promise<boolean> {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: confirmText,
          role: destructive ? 'destructive' : undefined,
        },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();

    return role !== 'cancel';
  }
}
