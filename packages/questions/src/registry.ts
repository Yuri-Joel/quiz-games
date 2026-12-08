import type { Level, Topic } from "@kamba/shared";
import type { Template } from "./define-template";

import arrayPushLength from "../templates/ndengue/array-push-length";
import looseVsStrictEquality from "../templates/ndengue/loose-vs-strict-equality";
import stringPlusNumber from "../templates/ndengue/string-plus-number";
import typeofValue from "../templates/ndengue/typeof-value";

import closureCounter from "../templates/kamba/closure-counter";
import loopBug from "../templates/kamba/loop-bug";
import mapFilterLength from "../templates/kamba/map-filter-length";
import varHoisting from "../templates/kamba/var-hoisting";

import arrowThis from "../templates/mais-velho/arrow-this";
import completeReduce from "../templates/mais-velho/complete-reduce";
import eventLoopBasics from "../templates/mais-velho/event-loop-basics";
import spreadShallowCopy from "../templates/mais-velho/spread-shallow-copy";

import asyncAwaitOrder from "../templates/kota/async-await-order";
import missingAwait from "../templates/kota/missing-await";
import promiseAllReject from "../templates/kota/promise-all-reject";
import varInLoopTimeout from "../templates/kota/var-in-loop-timeout";

import coercionQuirks from "../templates/soba/coercion-quirks";
import generatorYield from "../templates/soba/generator-yield";
import nestedEventLoop from "../templates/soba/nested-event-loop";
import prototypeShadowing from "../templates/soba/prototype-shadowing";

export const templates: readonly Template[] = [
  arrayPushLength,
  looseVsStrictEquality,
  stringPlusNumber,
  typeofValue,
  closureCounter,
  loopBug,
  mapFilterLength,
  varHoisting,
  arrowThis,
  completeReduce,
  eventLoopBasics,
  spreadShallowCopy,
  asyncAwaitOrder,
  missingAwait,
  promiseAllReject,
  varInLoopTimeout,
  coercionQuirks,
  generatorYield,
  nestedEventLoop,
  prototypeShadowing,
];

const byId = new Map(templates.map((t) => [t.id, t]));

export function getTemplate(id: string): Template | undefined {
  return byId.get(id);
}

export function findTemplates(filter: { topic?: Topic; level?: Level }): Template[] {
  return templates.filter(
    (t) =>
      (filter.topic === undefined || t.topic === filter.topic) &&
      (filter.level === undefined || t.level === filter.level),
  );
}
