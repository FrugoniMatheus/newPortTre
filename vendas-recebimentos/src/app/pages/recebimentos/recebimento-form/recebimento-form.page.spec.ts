import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RecebimentoFormPage } from './recebimento-form.page';

describe('RecebimentoFormPage', () => {
  let component: RecebimentoFormPage;
  let fixture: ComponentFixture<RecebimentoFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecebimentoFormPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RecebimentoFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
