import { distanceM } from "../src/utils/location";

describe("distanceM", () => {
  test("returns zero for identical coordinates", () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4542,
      124.6319
    );

    expect(distance).toBeCloseTo(0, 5);
  });

  test("detects a location within 200 meters", () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4552,
      124.6319
    );

    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(200);
  });

  test("detects a location beyond 200 meters", () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4642,
      124.6319
    );

    expect(distance).toBeGreaterThan(200);
  });

  test("returns the same distance in either direction", () => {
    const forward = distanceM(
      8.4542,
      124.6319,
      8.4549,
      124.6325
    );

    const backward = distanceM(
      8.4549,
      124.6325,
      8.4542,
      124.6319
    );

    expect(forward).toBeCloseTo(backward, 5);
  });

  test("calculates approximately 111 meters for a 0.001 degree latitude change", () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4552,
      124.6319
    );

    expect(distance).toBeGreaterThan(110);
    expect(distance).toBeLessThan(112);
  });
});