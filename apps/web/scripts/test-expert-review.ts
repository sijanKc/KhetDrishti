import assert from "node:assert/strict";
import {
  isValidCasePhoto,
  MAX_CASE_PHOTO_BYTES,
} from "@/lib/case-photo-validation";
import { hasValidEmptyBody } from "@/lib/empty-body";
import { MaxHeap } from "@/lib/dsa/maxHeap";
import { priorityScore } from "@/lib/expert-queue";
import {
  answerReviewCaseSchema,
  expertHistoryQuerySchema,
  expertQueueQuerySchema,
} from "@/lib/validation";

function testTakingPendingCaseWithEmptyBody(): Promise<void> {
  const requestInit: RequestInit & { duplex: "half" } = {
    method: "POST",
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.close();
      },
    }),
    duplex: "half",
  };
  const takePendingCaseRequest = new Request(
    "http://localhost/api/expert/cases/case-1/take",
    requestInit
  );
  assert.equal(takePendingCaseRequest.headers.get("content-type"), null);
  return hasValidEmptyBody(takePendingCaseRequest).then((valid) =>
    assert.equal(valid, true)
  );
}

interface Item {
  id: number;
  priority: number;
}

const empty = new MaxHeap<Item>((item) => item.priority);
assert.equal(empty.size(), 0);
assert.equal(empty.isEmpty(), true);
assert.equal(empty.peek(), undefined);
assert.equal(empty.extractMax(), undefined);

const tied = new MaxHeap<Item>((item) => item.priority);
const first = { id: 1, priority: 3 };
const second = { id: 2, priority: 3 };
const lower = { id: 3, priority: 1 };
tied.insert(first);
tied.insert(second);
tied.insert(lower);
assert.equal(tied.peek(), first);
assert.equal(tied.extractMax(), first);
assert.equal(tied.extractMax(), second);
assert.equal(tied.extractMax(), lower);

let randomState = 0x5eed1234;
function random(): number {
  randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
  return randomState / 0x1_0000_0000;
}

const heap = new MaxHeap<Item>((item) => item.priority);
const inserted: Item[] = [];
for (let id = 0; id < 1000; id++) {
  const item = { id, priority: Math.floor(random() * 20) };
  inserted.push(item);
  heap.insert(item);
}
assert.equal(heap.size(), inserted.length);

const expected = [...inserted];
const actual: Item[] = [];
while (!heap.isEmpty()) {
  let bestIndex = 0;
  for (let index = 1; index < expected.length; index++) {
    const current = expected[index];
    const best = expected[bestIndex];
    if (
      current &&
      best &&
      (current.priority > best.priority ||
        (current.priority === best.priority && current.id < best.id))
    ) {
      bestIndex = index;
    }
  }
  const [best] = expected.splice(bestIndex, 1);
  if (best) {
    actual.push(best);
  }
  assert.equal(heap.extractMax(), best);
}
assert.equal(actual.length, 1000);
for (let index = 1; index < actual.length; index++) {
  const previous = actual[index - 1];
  const current = actual[index];
  assert.ok(previous && current);
  assert.ok(
    previous.priority > current.priority ||
      (previous.priority === current.priority && previous.id < current.id)
  );
}

const now = new Date("2026-12-24T12:00:00.000Z");
const newest = new Date("2026-12-24T11:00:00.000Z");
const oldest = new Date("2026-12-21T12:00:00.000Z");
const expectedScore = 0.5 * 0.2 + 0.3 * (1 / 48);
assert.ok(
  Math.abs(
    priorityScore(
      { modelConfidence: 0.8, cropMatch: 0.6, createdAt: newest },
      now
    ) - expectedScore
  ) < 1e-12
);
assert.ok(
  priorityScore(
    { modelConfidence: 0.2, cropMatch: 0.59, createdAt: oldest },
    now
  ) >
    priorityScore(
      { modelConfidence: 0.8, cropMatch: 0.6, createdAt: newest },
      now
    )
);

assert.equal(
  expertQueueQuerySchema.safeParse({
    page: "2",
    crop: "maize",
    priority: "high",
    waiting: "6h",
  }).success,
  true
);
assert.equal(
  expertQueueQuerySchema.safeParse({
    page: "1",
    crop: "all",
    priority: "all",
    waiting: "any",
    unexpected: "value",
  }).success,
  false
);
assert.equal(
  expertHistoryQuerySchema.safeParse({
    page: "1",
    crop: "all",
    agreement: "all",
    from: "",
    to: "",
  }).success,
  true
);
assert.equal(
  expertHistoryQuerySchema.safeParse({
    page: "1",
    crop: "all",
    agreement: "all",
    from: "2026-12-25",
    to: "2026-12-24",
  }).success,
  false
);
assert.equal(
  answerReviewCaseSchema.safeParse({
    label: "unknown",
    advice: "Please inspect the leaf again.",
    needMorePhotos: false,
    needMorePhotosReason: "The image is too dark.",
  }).success,
  false
);

assert.equal(
  isValidCasePhoto(
    new Uint8Array([0xff, 0xd8, 0xff, 0x00]),
    "image/jpeg"
  ),
  true
);
assert.equal(
  isValidCasePhoto(
    new Uint8Array([0xff, 0xd8, 0xff, 0x00]),
    "image/png"
  ),
  false
);
assert.equal(
  isValidCasePhoto(
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    "image/png"
  ),
  true
);
assert.equal(
  isValidCasePhoto(
    new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
    ]),
    "image/webp"
  ),
  true
);
assert.equal(
  isValidCasePhoto(
    new Uint8Array(MAX_CASE_PHOTO_BYTES + 1),
    "image/jpeg"
  ),
  false
);

testTakingPendingCaseWithEmptyBody()
  .then(() =>
    console.log("Expert review and empty take-body checks passed.")
  )
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
