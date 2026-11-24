import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
function load(relative) {
  const source = readFileSync(path.join(root, relative), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  runInNewContext(output, { exports: mod.exports });
  return mod.exports;
}

test('la aceptación se ofrece tras la emisión y no después de aceptarla', () => {
  const { canRecordAcceptance } = load('src/lib/types/cotizacion.ts');
  assert.equal(canRecordAcceptance({ estado: 'EMITIDA', fecha_emision: '2026-11-23' }), true);
  assert.equal(canRecordAcceptance({ estado: 'APROBADA', fecha_emision: null }), false);
  assert.equal(canRecordAcceptance({ estado: 'ACEPTADA_CLIENTE', fecha_emision: '2026-11-23' }), false);
});

test('la entrega solo se ofrece cuando Fase 2 del Acta está confirmada', () => {
  const { nextEstadoAction } = load('src/lib/types/logistica.ts');
  assert.equal(nextEstadoAction('PROCESADO', 2), null);
  assert.deepEqual({ ...nextEstadoAction('PROCESADO', 3) }, { label: 'Marcar Entregado', next: 'ENTREGADO' });
});
