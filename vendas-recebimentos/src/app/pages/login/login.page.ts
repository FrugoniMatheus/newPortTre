import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonText,
  ],
})
export class LoginPage {
  credenciais = {
    usuario: '',
    senha: '',
  };

  mensagemErro = '';
  carregando = false;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastController: ToastController
  ) {}

  async entrar(form: NgForm): Promise<void> {
    if (form.invalid || this.carregando) {
      return;
    }

    this.mensagemErro = '';
    this.carregando = true;

    try {
      const autenticado = await this.authService.login(
        this.credenciais.usuario,
        this.credenciais.senha
      );

      if (autenticado) {
        await this.router.navigateByUrl('/home', { replaceUrl: true });
        return;
      }

      this.mensagemErro =
        'Usuário ou senha inválidos, ou usuário inativo.';
      await this.exibirToast(this.mensagemErro);
    } catch {
      this.mensagemErro = 'Não foi possível realizar o login. Tente novamente.';
      await this.exibirToast(this.mensagemErro);
    } finally {
      this.carregando = false;
    }
  }

  private async exibirToast(mensagem: string): Promise<void> {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 3000,
      color: 'danger',
      position: 'top',
    });

    await toast.present();
  }
}
