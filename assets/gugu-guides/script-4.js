
/* GUGU feedback: show actionable service responses and provide normal-POST fallback. */
(function(){
  var form=document.getElementById('gugu-feedback-form');
  if(!form)return;
  var field=document.getElementById('gugu-feedback-message');
  var submit=document.getElementById('gugu-feedback-submit');
  var status=document.getElementById('gugu-feedback-status');
  var busy=false;
  function update(){submit.disabled=busy||field.value.trim().length<2;}
  function tell(message,error){status.style.color=error?'#a3293e':'#08704f';status.textContent=message;}
  field.addEventListener('input',update);
  var alternate=document.createElement('button');
  alternate.type='button';alternate.hidden=true;
  alternate.textContent='Open standard form';
  alternate.style.cssText='margin-top:9px;padding:8px 12px;border:1px solid #0d7ddb;border-radius:12px;background:#fff;color:#06456e;font:inherit;font-size:12px;font-weight:800;cursor:pointer';
  status.insertAdjacentElement('afterend',alternate);
  alternate.addEventListener('click',function(){
    if(field.value.trim().length<2)return;
    /* Ordinary browser form POST avoids AJAX restrictions and exposes FormSubmit activation page. */
    form.submit();
  });
  form.addEventListener('submit',async function(e){
    e.preventDefault();
    if(busy||field.value.trim().length<2)return;
    alternate.hidden=true;
    if(location.protocol==='file:'){
      tell('Please test the form on https://gugubasel.ch after uploading the file. Local HTML previews cannot submit.',true);
      return;
    }
    busy=true;update();
    status.style.color='#526f7d';status.textContent='Sending';
    try{
      var payload=Object.fromEntries(new FormData(form).entries());
      var response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
      var data=await response.json();
      if(!response.ok||String(data.success).toLowerCase()!=='true'){
        var reason=String(data.message||'');
        if(/activat|confirm/i.test(reason)){
          tell('Please check info@gugubasel.ch (including Junk) and click the FormSubmit activation link. This is required once before feedback emails can arrive.',true);
        }else if(/web server|html files|referer/i.test(reason)){
          tell('This form must be tested on the published website, not in a local preview.',true);
        }else{
          tell('Form service did not accept the message. Try the standard form below.',true);
          alternate.hidden=false;
        }
        return;
      }
      form.reset();
      tell('Thank you for helping GUGU grow! 🐥',false);
    }catch(err){
      tell('Connection to the form service failed. Try the standard form below.',true);
      alternate.hidden=false;
    }finally{busy=false;update();}
  });
  update();
})();
