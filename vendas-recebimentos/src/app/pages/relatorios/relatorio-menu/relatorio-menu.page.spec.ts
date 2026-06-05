import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RelatorioMenuPage } from './relatorio-menu.page';

describe('RelatorioMenuPage', () => {
  let component: RelatorioMenuPage;
  let fixture: ComponentFixture<RelatorioMenuPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelatorioMenuPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RelatorioMenuPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
