import { TestBed } from '@angular/core/testing';
import {
  AlertController,
  LoadingController,
  ToastController,
} from '@ionic/angular/standalone';

import { UiService } from './ui.service';

describe('UiService', () => {
  let service: UiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UiService,
        {
          provide: ToastController,
          useValue: {
            create: jasmine
              .createSpy('create')
              .and.returnValue(Promise.resolve({ present: () => Promise.resolve() })),
          },
        },
        {
          provide: LoadingController,
          useValue: {
            create: jasmine
              .createSpy('create')
              .and.returnValue(
                Promise.resolve({ present: () => Promise.resolve(), dismiss: () => Promise.resolve() })
              ),
          },
        },
        {
          provide: AlertController,
          useValue: {
            create: jasmine.createSpy('create').and.returnValue(
              Promise.resolve({
                present: () => Promise.resolve(),
                onDidDismiss: () => Promise.resolve({ role: 'cancel' }),
              })
            ),
          },
        },
      ],
    });

    service = TestBed.inject(UiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('confirmar should return false when cancelled', async () => {
    const result = await service.confirmar('Título', 'Mensagem');
    expect(result).toBeFalse();
  });
});
