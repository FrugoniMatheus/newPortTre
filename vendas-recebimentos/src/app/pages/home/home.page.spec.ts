import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getUsuarioLogado: () => ({
              id: 1,
              nome: 'Administrador',
              usuario: 'admin',
              senha: '',
              situacao: 'ATIVO',
            }),
            logout: jasmine.createSpy('logout').and.returnValue(Promise.resolve()),
          },
        },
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

  it('should call logout on sair', () => {
    const authService = TestBed.inject(AuthService);
    component.sair();
    expect(authService.logout).toHaveBeenCalled();
  });
});
