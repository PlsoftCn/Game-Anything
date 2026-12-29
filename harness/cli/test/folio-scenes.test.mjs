import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const root = new URL('../../reuse/', import.meta.url);
const readJSON = url => JSON.parse(readFileSync(url, 'utf8'));
const {modules} = readJSON(new URL('community/index.json', root));

test('Folio visual components include a working entry, preview and verified local dependencies', async () => {
  const scenes = modules.filter(row => ['scene', 'illustration', 'effect', 'model'].includes(row.kind) && row.id.startsWith('folio-'));
  assert.ok(scenes.length);
  for (const row of scenes) {
    const receipt = new URL(row.provenance, root);
    const {files, sha256, license} = readJSON(receipt);
    assert.equal(license, row.license);
    assert.equal(sha256, files['index.mjs']);
    const verified = new Set();
    for (const [name, expected] of Object.entries(files)) {
      const url = new URL(name, receipt);
      assert.equal(createHash('sha256').update(readFileSync(url)).digest('hex'), expected, url.href);
      verified.add(url.href);
    }
    for (const path of [row.entry, row.demo, ...row.dependencies.filter(d => d.startsWith('community/'))]) {
      assert.ok(verified.has(new URL(path, root).href), path);
    }
    assert.equal(typeof (await import(new URL(row.entry, root))).create, 'function', row.id);
    const preview = readFileSync(new URL('community/previews/' + row.id + '.jpg', root));
    assert.equal(preview.readUInt16BE(), 0xffd8, row.id);
  }
});

test('Folio models animate finite meshes and toggle their action off again', async () => {
  const THREE = await import('../../../modes/guided/starters/3d/game/assets/three/three.module.js');
  const models = modules.filter(row => row.kind === 'model' && row.id.startsWith('folio-'));
  assert.ok(models.length);
  for (const {id, entry} of models) {
    const {create} = await import(new URL(entry, root));
    const model = create(THREE);
    function pose() {
      model.object.updateMatrixWorld(true);
      const matrices = [];
      model.object.traverse(node => {
        if (!node.isMesh) return;
        assert.ok(node.matrixWorld.elements.every(Number.isFinite), id);
        matrices.push(...node.matrixWorld.elements);
      });
      assert.ok(matrices.length > 0, id);
      const bounds = new THREE.Box3().setFromObject(model.object);
      assert.ok(!bounds.isEmpty() && Number.isFinite(bounds.getSize(new THREE.Vector3()).length()), id);
      return matrices;
    }
    try {
      model.update(0);
      const initial = pose();
      assert.equal(model.action(), true, id);
      for (let frame = 0; frame < 60; frame++) model.update(1 / 60);
      assert.notDeepEqual(pose(), initial, id);
      assert.equal(model.action(), false, id);
    } finally {
      model.dispose();
    }
  }
});
