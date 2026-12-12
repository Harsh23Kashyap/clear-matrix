import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {inspect,exportRecord} from './website/algebra.mjs';
const original=JSON.parse(fs.readFileSync('data/first-outcomes.json','utf8'));
const compressed=fs.readFileSync('website/study.json.gz'),meta=JSON.parse(fs.readFileSync('website/index.json','utf8'));
assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),meta.compressed_sha256);
assert.deepEqual(JSON.parse(zlib.gunzipSync(compressed)),original);
let count=0,exports=0,mutations=0;
for(const r of original.records) {
 const certificate=inspect(r.transmitted_matrix,r.transmitted_rhs);
 assert.equal(certificate.status,'reconstructed');assert.equal(certificate.mask_is_binary,true);
 assert.deepEqual(certificate.recovered_matrix,r.source_matrix);assert.deepEqual(certificate.recovered_rhs,r.source_rhs);assert.deepEqual(certificate.mixing_matrix,r.mixing_matrix);
 const e=JSON.parse(JSON.stringify(exportRecord(r.id,r.transmitted_matrix,r.transmitted_rhs,certificate,meta,'café\nReview the layout.')));
 assert.equal(e.manual_note,'café\nReview the layout.');assert.deepEqual(e.transmitted_matrix,r.transmitted_matrix);assert.deepEqual(e.certificate,certificate);assert.deepEqual(e.source_hashes,meta);count++;exports++;
}
for(const r of original.mutations) {
 const c=inspect(r.matrix,r.rhs);assert.equal(c.status==='reconstructed',r.certificate.status==='source_compatible');mutations++;
}
assert.throws(()=>inspect([],[]));assert.throws(()=>inspect([[1,2]],[]));assert.throws(()=>inspect([[1,1,1,1,Infinity]],[3]));assert.throws(()=>inspect([[1,1,1,1,1]],[3.5]));
const nonbinary=inspect([[2,2,2,2,2]],[6]);assert.equal(nonbinary.status,'reconstructed');assert.equal(nonbinary.mask_is_binary,false);
console.log(JSON.stringify({status:'pass',cases:count,mutations,export_records:exports,gzip_projection:'exact',nonbinary_mask:'explicitly labelled outside source choice'},null,2));
