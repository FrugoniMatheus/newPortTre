import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import { SituacaoRegistro } from '../../../core/enums/situacao-registro.enum';
import { Usuario } from '../../../core/models/usuario.model';
import { UsuarioService } from '../../../core/services/usuario.service';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.page.html',
  styleUrls: ['./usuario-form.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
  ],
})
export class UsuarioFormPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usuarioService = inject(UsuarioService);
  private readonly toastController = inject(ToastController);

  usuario: Usuario = this.criarUsuarioVazio();
  modoEdicao = false;
  carregando = false;
  salvando = false;

  readonly situacoes = Object.values(SituacaoRegistro);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.modoEdicao = true;
      void this.carregarUsuario(Number(idParam));
    }
  }

  async salvar(form: NgForm): Promise<void> {
    if (form.invalid || this.salvando) {
      return;
    }

    this.salvando = true;

    try {
      if (this.modoEdicao) {
        await this.usuarioService.update(this.usuario);
        await this.exibirToast('Usuário atualizado com sucesso.', 'success');
      } else {
        await this.usuarioService.insert(this.usuario);
        await this.exibirToast('Usuário cadastrado com sucesso.', 'success');
      }

      await this.router.navigate(['/usuarios']);
    } catch {
      await this.exibirToast(
        'Não foi possível salvar o usuário. Verifique os dados.',
        'danger'
      );
    } finally {
      this.salvando = false;
    }
  }

  private async carregarUsuario(id: number): Promise<void> {
    this.carregando = true;

    try {
      const usuario = await this.usuarioService.getById(id);

      if (!usuario) {
        await this.exibirToast('Usuário não encontrado.', 'danger');
        await this.router.navigate(['/usuarios']);
        return;
      }

      this.usuario = { ...usuario };
    } catch {
      await this.exibirToast('Erro ao carregar usuário.', 'danger');
      await this.router.navigate(['/usuarios']);
    } finally {
      this.carregando = false;
    }
  }

  private criarUsuarioVazio(): Usuario {
    return {
      nome: '',
      usuario: '',
      senha: '',
      situacao: SituacaoRegistro.ATIVO,
    };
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
