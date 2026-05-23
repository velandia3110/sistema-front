import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientesFrecuentes } from './clientes-frecuentes';

describe('ClientesFrecuentes', () => {
  let component: ClientesFrecuentes;
  let fixture: ComponentFixture<ClientesFrecuentes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientesFrecuentes],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientesFrecuentes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
