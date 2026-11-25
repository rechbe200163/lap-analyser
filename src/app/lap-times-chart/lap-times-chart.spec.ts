import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LapTimesChart } from './lap-times-chart';

describe('LapTimesChart', () => {
  let component: LapTimesChart;
  let fixture: ComponentFixture<LapTimesChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LapTimesChart],
    }).compileComponents();

    fixture = TestBed.createComponent(LapTimesChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
