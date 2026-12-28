/**
 * Conferência do nome da conta. Roda com:
 *   npx tsx src/lib/conta.check.ts
 */

import assert from "node:assert/strict";

import { lerNomeDaConta, nomeDaConta, rotuloDaConta } from "./conta";

const c = { numero: "512-4471", tipo_conta: "Remunerada" };

assert.equal(rotuloDaConta({ ...c, nome: "Ylos principal" }), "Ylos principal · 512-4471");
assert.equal(rotuloDaConta({ ...c, nome: null }), "512-4471 · Remunerada");
assert.equal(nomeDaConta({ ...c, nome: "Ylos principal" }), "Ylos principal");
assert.equal(nomeDaConta({ ...c, nome: null }), "512-4471");

assert.deepEqual(lerNomeDaConta("  Ylos  "), { nome: "Ylos" });
// Só espaços ou campo apagado: a conta volta a não ter nome.
assert.deepEqual(lerNomeDaConta("   "), { nome: null });
assert.deepEqual(lerNomeDaConta(null), { nome: null });
assert.deepEqual(lerNomeDaConta("a".repeat(40)), { nome: "a".repeat(40) });
assert.deepEqual(lerNomeDaConta("a".repeat(41)), { erro: "O nome da conta pode ter até 40 caracteres." });

console.log("conta.check.ts: ok");
