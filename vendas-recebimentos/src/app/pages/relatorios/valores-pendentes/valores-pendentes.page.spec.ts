import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ValoresPendentesPage } from './valores-pendentes.page';

describe('ValoresPendentesPage', () => {
  let component: ValoresPendentesPage;
  let fixture: ComponentFixture<ValoresPendentesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValoresPendentesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ValoresPendentesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
