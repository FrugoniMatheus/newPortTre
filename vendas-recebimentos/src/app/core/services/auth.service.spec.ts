import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { AuthService } from './auth.service';
import { DatabaseService } from './database.service';

describe('AuthService', () => {
  let service: AuthService;
  let databaseService: jasmine.SpyObj<DatabaseService>;

  beforeEach(() => {
    databaseService = jasmine.createSpyObj('DatabaseService', ['select']);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: databaseService },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        {
          provide: NavController,
          useValue: { navigateRoot: jasmine.createSpy('navigateRoot') },
        },
      ],
    });

    localStorage.clear();
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('login should return false for invalid credentials', async () => {
    databaseService.select.and.returnValue(Promise.resolve([]));

    const result = await service.login('invalid', 'invalid');

    expect(result).toBeFalse();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('login should authenticate active user', async () => {
    databaseService.select.and.returnValue(
      Promise.resolve([
        {
          id: 1,
          nome: 'Admin',
          usuario: 'admin',
          senha: 'admin',
          situacao: SituacaoRegistro.ATIVO,
        },
      ])
    );

    const result = await service.login('admin', 'admin');

    expect(result).toBeTrue();
    expect(service.getUsuarioLogado()?.usuario).toBe('admin');
  });

  it('validateSession should return false without logged user', async () => {
    const result = await service.validateSession();
    expect(result).toBeFalse();
  });
});
