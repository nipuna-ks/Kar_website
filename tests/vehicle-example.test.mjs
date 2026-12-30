import assert from "node:assert/strict";
import test from "node:test";
import { repairExample, vehicleExample } from "../src/vehicle-example.js";

test("job card examples match detected markets and mask their plate suffixes", () => {
  const expected = {
    AU: ["Toyota HiLux", "AB 12 ••"],
    BR: ["Volkswagen Gol", "ABC1D••"],
    CA: ["Ford F-150", "ABCD •••"],
    DE: ["Volkswagen Golf", "B · AB 12••"],
    FR: ["Renault Clio", "AB-12•-CD"],
    GB: ["Ford Fiesta", "AB24 C••"],
    IN: ["Maruti Suzuki Alto", "MH 01 AB 12••"],
    JP: ["Honda N-BOX", "品川 580 あ 12-••"],
    LK: ["Toyota Vitz", "WP CAB-48••"],
    NZ: ["Toyota Corolla", "ABC 1••"],
    US: ["Ford F-150", "8ABC1••"],
    ZA: ["Toyota HiLux", "AB 12 •• GP"],
  };
  for (const [country, [model, plate]] of Object.entries(expected)) {
    assert.deepEqual([vehicleExample(country).model, vehicleExample(country).plate], [model, plate]);
  }
});

test("unknown and unsupported markets do not borrow another market’s registration", () => {
  for (const country of ["", "XX", "BT", "toString", undefined]) {
    assert.equal(vehicleExample(country), null);
  }
});

test("repair examples use the same country for the vehicle and sample amount", () => {
  const sriLanka = repairExample("LK");
  assert.equal(sriLanka.vehicle.model, "Toyota Vitz");
  assert.match(sriLanka.vehicle.plate, /^WP /);
  assert.equal(sriLanka.currency, "LKR");
  assert.equal(sriLanka.price, 48500);
  const uk = repairExample("GB");
  assert.equal(uk.vehicle.model, "Ford Fiesta");
  assert.equal(uk.currency, "GBP");
  assert.notEqual(uk.price, sriLanka.price);
  const unsupported = repairExample("BT");
  assert.equal(unsupported.vehicle, null);
  assert.equal(unsupported.currency, "BTN");
});
