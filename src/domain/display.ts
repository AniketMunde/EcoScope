type Known={value:string|number|null;missingReason:string|null};
export function displayKnown(field:Known,kind='value'):{status:'known'|'not_applicable'|'not_reported'|'unresolved';text:string} {
 if(field.value!==null){
  if(field.value==='not_applicable'||field.value==='not applicable')return {status:'not_applicable',text:'Not applicable'};
  if(field.value==='none')return {status:'known',text:kind==='transformation'?'No transformation reported':kind==='standardization'?'No standardization reported':'None reported'};
  return {status:'known',text:String(field.value)};
 }
 const reason=field.missingReason??'No reason supplied; unresolved.';
 // Ambiguous "not applicable or not specified" must stay unresolved.
 if(/^not applicable[.!]?$/.test(reason.toLowerCase()))return {status:'not_applicable',text:'Not applicable'};
 if(/^not reported\b/i.test(reason))return {status:'not_reported',text:'Not reported — '+reason};
 return {status:'unresolved',text:'Unresolved — '+reason};
}
