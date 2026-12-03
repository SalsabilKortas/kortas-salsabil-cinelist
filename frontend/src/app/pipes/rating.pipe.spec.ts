import { RatingPipe } from './rating.pipe';

describe('RatingPipe', () => {
  const pipe = new RatingPipe();

  it('should convert 8 to 4 stars', () => {
    expect(pipe.transform(8)).toBe('★★★★☆ 8/10');
  });

  it('should convert 10 to 5 stars', () => {
    expect(pipe.transform(10)).toBe('★★★★★ 10/10');
  });

  it('should handle a missing rating', () => {
    expect(pipe.transform(null)).toBe('Pas de note');
  });
});