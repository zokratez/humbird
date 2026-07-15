import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { readMonoPcmWav } from "./wav.ts";
import { transcribeMonoPcm } from "./yin.ts";

const fixturesDirectory = fileURLToPath(
  new URL("../fixtures/", import.meta.url),
);
const fixtures = existsSync(fixturesDirectory)
  ? readdirSync(fixturesDirectory).filter((name) =>
      name.toLowerCase().endsWith(".wav"),
    )
  : [];

test(
  "real hum fixture inventory",
  {
    skip:
      fixtures.length > 0 ? false : "Sam's three hum recordings are pending",
  },
  async (context) => {
    assert.equal(
      fixtures.length,
      3,
      "exactly three committed hum fixtures are required",
    );

    for (const name of fixtures) {
      await context.test(name, () => {
        const fixture = readMonoPcmWav(`${fixturesDirectory}/${name}`);
        const notes = transcribeMonoPcm(fixture.samples, fixture.sampleRate);
        assert.ok(notes.length > 0, `${name} produced no voiced note events`);
        assert.ok(notes.every((note) => Number.isFinite(note.midiFloat)));
        assert.ok(
          notes.every(
            (note) =>
              note.tStart >= 0 && (note.tEnd ?? note.tStart) >= note.tStart,
          ),
        );
      });
    }
  },
);
