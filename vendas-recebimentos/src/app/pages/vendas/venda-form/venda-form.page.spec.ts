import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VendaFormPage } from './venda-form.page';

describe('VendaFormPage', () => {
  let component: VendaFormPage;
  let fixture: ComponentFixture<VendaFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendaFormPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VendaFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
