import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { UsuarioFormPage } from './usuario-form.page';

describe('UsuarioFormPage', () => {
  let component: UsuarioFormPage;
  let fixture: ComponentFixture<UsuarioFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsuarioFormPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UsuarioFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
