import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ClienteFormPage } from './cliente-form.page';

describe('ClienteFormPage', () => {
  let component: ClienteFormPage;
  let fixture: ComponentFixture<ClienteFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteFormPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ClienteFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
