import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import contract from '../src/agent/contract.json' with { type: 'json' };
import type { AgentRole } from '../src/index.ts';

interface Schema {
  type?: string;
  enum?: readonly string[];
  properties?: Record<string, Schema>;
  required?: readonly string[];
  additionalProperties?: boolean;
  anyOf?: Schema[];
  items?: Schema;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
}

function assertClosed(schema: Schema, path: string): void {
  assert.ok(!Object.hasOwn(schema, '$ref'), path);
  if (schema.anyOf) {
    schema.anyOf.forEach((variant, index) => assertClosed(variant, path + ' option ' + index));
  } else if (schema.type === 'object') {
    assert.equal(schema.additionalProperties, false, path);
    assert.deepEqual(schema.required, Object.keys(schema.properties ?? {}), path);
    for (const [key, property] of Object.entries(schema.properties ?? {})) assertClosed(property, path + '.' + key);
  } else if (schema.type === 'array') {
    assert.ok(schema.items, path);
    assertClosed(schema.items, path + '[]');
  } else {
    assert.ok(['string', 'integer', 'boolean', 'null'].includes(schema.type ?? ''), path);
  }
}

function fits(value: unknown, schema: Schema): boolean {
  if (schema.anyOf) return schema.anyOf.some((variant) => fits(value, variant));
  if (schema.type === 'object') {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    const properties = schema.properties ?? {};
    return Object.keys(value).length === Object.keys(properties).length
      && Object.entries(properties).every(([key, shape]) => Object.hasOwn(value, key) && fits(Reflect.get(value, key), shape));
  }
  if (schema.type === 'array') {
    const items = schema.items;
    return items !== undefined && Array.isArray(value) && value.length <= (schema.maxItems ?? Infinity)
      && value.length >= (schema.minItems ?? 0) && value.every((entry: unknown) => fits(entry, items));
  }
  if (schema.type === 'integer') {
    return typeof value === 'number' && Number.isSafeInteger(value)
      && value >= (schema.minimum ?? -Infinity) && value <= (schema.maximum ?? Infinity);
  }
  if (schema.type === 'null') return value === null;
  if (schema.enum) return typeof value === 'string' && schema.enum.includes(value);
  return typeof value === schema.type;
}

test('the core and gateway share byte-identical contracts', () => {
  const local = readFileSync(new URL('../src/agent/contract.json', import.meta.url));
  const gateway = readFileSync(new URL('../../../services/api/app/agent/contract.json', import.meta.url));
  assert.deepEqual(local, gateway);
  assert.equal(contract.version, 'agent-1');
});

test('all schemas are closed and nonrecursive, and tools are scoped to their roles', () => {
  for (const shapes of [contract.tools, contract.records, contract.views]) {
    for (const [name, schema] of Object.entries(shapes)) assertClosed(schema, name);
  }
  const names = Object.keys(contract.tools);
  assert.ok(names.every((name) => !/^(send|pay|sign|submit|delete|open)(_|$)/.test(name)));
  const assigned = Object.values(contract.roles).flatMap(({ tools }) => tools);
  assert.deepEqual([...assigned].sort(), names.sort());
  assert.deepEqual(contract.roles.reader.tools, []);
  assert.deepEqual(contract.roles.writer.tools, []);
  assert.deepEqual(contract.roles.researcher.tools, ['web_search', 'web_read', 'report']);
});

test('every role has a request and an answer that fit its schemas', () => {
  const roles: AgentRole[] = ['reader', 'conductor', 'researcher', 'writer'];
  assert.deepEqual(Object.keys(contract.examples).sort(), roles.slice().sort());
  for (const role of roles) {
    const { request, answer } = contract.examples[role];
    assert.equal(request.contract, contract.version);
    assert.ok(fits(request.view, contract.views[role]), role);
    if ('record' in answer) {
      const schema = contract.roles[role].record;
      assert.ok(schema === 'paper' || schema === 'draft');
      assert.ok(fits(answer.record, contract.records[schema]), role);
    } else {
      const { tool, input } = answer.call;
      const allowed: readonly string[] = contract.roles[role].tools;
      assert.ok(allowed.includes(tool), role);
      assert.ok(fits(input, contract.tools[tool as keyof typeof contract.tools]), tool);
    }
  }
});

test('the same open record fits receipts, a Hindi notice, a utility bill and a warranty', () => {
  const main = contract.examples.reader;
  const fixtures = [{ view: main.request.view, record: main.answer.record }, ...Object.values(contract.readerExamples)];
  for (const { view, record } of fixtures) {
    assert.ok(fits(view, contract.views.reader), record.kind);
    assert.ok(fits(record, contract.records.paper), record.kind);
    assert.ok(!fits({ ...record, inventedProperty: true }, contract.records.paper));
    assert.ok(!fits({ ...record, fields: [{ raw: record.kind }] }, contract.records.paper));
  }
  assert.equal(new Set(fixtures.map(({ record }) => record.kind)).size, fixtures.length);
});
