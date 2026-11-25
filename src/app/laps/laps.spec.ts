import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Laps } from './laps';

describe('Laps', () => {
  let component: Laps;
  let fixture: ComponentFixture<Laps>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Laps],
    }).compileComponents();

    fixture = TestBed.createComponent(Laps);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
