// RFC8259 object filter, byte-exact
const fs=require('fs');
function validObject(b){
 let i=0;const n=b.length;
 const ws=()=>{while(i<n&&(b[i]==32||b[i]==9||b[i]==13))i++};
 function str(){if(b[i]!=34)return false;i++;while(i<n){const c=b[i++];if(c==34)return true;if(c<32)return false;if(c==92){if(i>=n)return false;const e=b[i++];if(e==117){for(let k=0;k<4;k++){if(i>=n||!/[0-9a-fA-F]/.test(String.fromCharCode(b[i++])))return false}}else if(!'"\\/bfnrt'.includes(String.fromCharCode(e)))return false}}return false}
 function num(){if(b[i]==45)i++;if(i>=n)return false;if(b[i]==48)i++;else if(b[i]>=49&&b[i]<=57){while(i<n&&b[i]>=48&&b[i]<=57)i++}else return false;if(b[i]==46){i++;if(!(b[i]>=48&&b[i]<=57))return false;while(i<n&&b[i]>=48&&b[i]<=57)i++}if(b[i]==101||b[i]==69){i++;if(b[i]==43||b[i]==45)i++;if(!(b[i]>=48&&b[i]<=57))return false;while(i<n&&b[i]>=48&&b[i]<=57)i++}return true}
 function lit(s){for(const ch of s){if(b[i++]!=ch.charCodeAt(0))return false}return true}
 // iterative parser, stack states: 0=value,1=objKeyOrEnd,2=objKey,3=colon,4=objAfter,5=arrFirst,6=arrAfter
 ws();if(b[i]!=123)return false;
 const st=[0];
 while(st.length){
  const s=st[st.length-1];ws();
  if(s==0){ // value
   st.pop();
   if(b[i]==123){i++;st.push(1)}
   else if(b[i]==91){i++;st.push(5)}
   else if(b[i]==34){if(!str())return false}
   else if(b[i]==116){if(!lit('true'))return false}
   else if(b[i]==102){if(!lit('false'))return false}
   else if(b[i]==110){if(!lit('null'))return false}
   else if(!num())return false;
  }else if(s==1){if(b[i]==125){i++;st.pop()}else{st[st.length-1]=3;if(!str())return false}}
  else if(s==2){st[st.length-1]=3;if(!str())return false}
  else if(s==3){if(b[i++]!=58)return false;st[st.length-1]=4;st.push(0)}
  else if(s==4){if(b[i]==44){i++;st[st.length-1]=2}else if(b[i]==125){i++;st.pop()}else return false}
  else if(s==5){if(b[i]==93){i++;st.pop()}else{st[st.length-1]=6;st.push(0)}}
  else if(s==6){if(b[i]==44){i++;st.push(0)}else if(b[i]==93){i++;st.pop()}else return false}
 }
 ws();return i==n;
}
const inp=fs.readdirSync(process.env.MAKEFUN_INPUT_DIR||'/input').filter(x=>x.endsWith('.in'))[0];
const data=fs.readFileSync((process.env.MAKEFUN_INPUT_DIR||'/input')+'/'+inp);
const out=[];
let start=0;
for(let i=0;i<=data.length;i++){
 if(i==data.length){if(start<i){const line=data.subarray(start,i);if(validObject(line))out.push(line,Buffer.from([10]))}break}
 if(data[i]==10){const line=data.subarray(start,i);if(validObject(line))out.push(line,Buffer.from([10]));start=i+1}
}
fs.mkdirSync(process.env.MAKEFUN_OUTPUT_DIR||'/output',{recursive:true});
fs.writeFileSync((process.env.MAKEFUN_OUTPUT_DIR||'/output')+'/'+inp.replace(/\.in$/,'.out'),Buffer.concat(out));

// rev2
