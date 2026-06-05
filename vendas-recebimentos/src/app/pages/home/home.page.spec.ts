import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let authService: { logout: jasmine.Spy; getUsuarioLogado: jasmine.Spy };
  let uiService: { confirmar: jasmine.Spy };

  beforeEach(async () => {
    authService = {
      getUsuarioLogado: jasmine.createSpy('getUsuarioLogado').and.returnValue({
        id: 1,
        nome: 'Administrador',
        usuario: 'admin',
        senha: '',
        situacao: 'ATIVO',
      }),
      logout: jasmine.createSpy('logout').and.returnValue(Promise.resolve()),
    };

    uiService = {
      confirmar: jasmine.createSpy('confirmar').and.returnValue(Promise.resolve(true)),
    };

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
        { provide: UiService, useValue: uiService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose all main menu items', () => {
    expect(component.itensMenu.length).toBe(6);
    expect(component.itensMenu.map((item) => item.titulo)).toEqual([
      'Usuários',
      'Clientes',
      'Produtos',
      'Vendas',
      'Receber',
      'Relatórios',
    ]);
  });

  it('should call logout when sair is confirmed', async () => {
    await component.sair();

    expect(uiService.confirmar).toHaveBeenCalled();
    expect(authService.logout).toHaveBeenCalled();
  });

  it('should not logout when sair is cancelled', async () => {
    uiService.confirmar.and.returnValue(Promise.resolve(false));

    await component.sair();

    expect(authService.logout).not.toHaveBeenCalled();
  });
});
