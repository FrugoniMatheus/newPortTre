import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProdutoFormPage } from './produto-form.page';

describe('ProdutoFormPage', () => {
  let component: ProdutoFormPage;
  let fixture: ComponentFixture<ProdutoFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdutoFormPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProdutoFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
