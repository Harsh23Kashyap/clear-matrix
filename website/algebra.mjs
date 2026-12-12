const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){const r=a%b;a=b;b=r;}return a;};
const rational=(a,b=1n)=>{if(b===0n)throw new Error('Zero denominator.');if(b<0n){a=-a;b=-b;}const g=gcd(a,b);return [a/g,b/g];};
const subtract=(a,b)=>rational(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
const times=(a,b)=>rational(a[0]*b[0],a[1]*b[1]);
const divide=(a,b)=>rational(a[0]*b[1],a[1]*b[0]);

export function inspect(matrix,rhs) {
  if(!Array.isArray(matrix)||!Array.isArray(rhs)||!matrix.length||matrix.length>12)throw new Error('Use 1 to 12 matrix rows.');
  const m=matrix.length,width=matrix[0]?.length,n=width-2*m;
  if(!Number.isInteger(width)||n<3||n>8||rhs.length!==m||matrix.some(row=>!Array.isArray(row)||row.length!==width))throw new Error('Use a rectangular matrix with n + 2m columns, 3 to 8 original variables, and one right-hand value per row.');
  if([...matrix.flat(),...rhs].some(v=>!Number.isSafeInteger(v)||Math.abs(v)>1000000))throw new Error('All entries must be integers from −1,000,000 to 1,000,000.');
  const unsupported=reason=>({status:'unsupported',reason,n,m,privacy:'Not assessed. Failure to reconstruct is not evidence of privacy.'});
  if(matrix.some(row=>Array.from({length:m},(_,i)=>row[n+2*i]!==row[n+2*i+1]).some(Boolean)))return unsupported('The presumed auxiliary-column pairs differ.');
  const anchor=matrix.map(row=>Array.from({length:m},(_,i)=>row[n+2*i]));
  const work=matrix.map((row,i)=>[...anchor[i],...row,rhs[i]].map(v=>rational(BigInt(v))));
  for(let k=0;k<m;k++) {
    const pivot=work.findIndex((row,i)=>i>=k&&row[k][0]!==0n);
    if(pivot<0)return unsupported('The selected auxiliary columns are singular.');
    [work[k],work[pivot]]=[work[pivot],work[k]];
    const factor=work[k][k];work[k]=work[k].map(v=>divide(v,factor));
    for(let i=0;i<m;i++)if(i!==k){const q=work[i][k];work[i]=work[i].map((v,j)=>subtract(v,times(q,work[k][j])));}
  }
  const recovered=work.map(row=>row.slice(m));
  if(recovered.flat().some(([,den])=>den!==1n))return unsupported('The reconstruction contains non-integer coefficients.');
  const a=recovered.map(row=>row.slice(0,-1).map(([num])=>Number(num))),b=recovered.map(row=>Number(row.at(-1)[0]));
  for(let i=0;i<m;i++) {
    if(a[i].slice(0,n).some(v=>![-1,0,1].includes(v))||a[i].slice(0,n).filter(v=>v!==0).length!==3)return unsupported('The recovered rows do not have three distinct signed literals.');
    if(b[i]!==3-a[i].slice(0,n).filter(v=>v===-1).length)return unsupported('The recovered right-hand side does not match the literal signs.');
    if(a[i].slice(n).some((v,j)=>v!==Number(Math.floor(j/2)===i)))return unsupported('The recovered auxiliary block is not the duplicated identity layout.');
  }
  const residual=matrix.every((row,i)=>row.every((v,j)=>BigInt(v)===anchor[i].reduce((sum,r,k)=>sum+BigInt(r)*BigInt(a[k][j]),0n)))&&rhs.every((v,i)=>BigInt(v)===anchor[i].reduce((sum,r,k)=>sum+BigInt(r)*BigInt(b[k]),0n));
  if(!residual)throw new Error('Reconstruction certificate failed.');
  return {status:'reconstructed',n,m,mixing_matrix:anchor,recovered_matrix:a,recovered_rhs:b,mask_is_binary:anchor.flat().every(v=>v===0||v===1),exact_reconstruction:true,
    scope:'Published auxiliary-column layout; no secret column permutation or combined transformations assessed.',
    privacy:'A valid equation reconstruction under these assumptions; not a claim about every implementation or a privacy certificate.'};
}

export function exportRecord(id,matrix,rhs,certificate,hashes,note='') {
  return {schema:1,case_id:id,transmitted_matrix:matrix,transmitted_rhs:rhs,certificate,source_hashes:hashes,
    manual_note:note.trim()?note:null,scope:'Local known-layout disclosure audit. Authored cases are not actual network configurations. Unsupported does not mean private.'};
}
