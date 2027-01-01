// 數學探險營 頁面內報名表：收到收件端 ok 才顯示成功；失敗保留填寫內容並顯示電話。
(function(){
  var C = window.SIGNUP || {}, D = window.SITE_DATA || {};
  var form = document.getElementById('mform'); if (!form) return;
  var err = document.getElementById('mferr'), done = document.getElementById('mfdone');
  var tel = (C.phones || ['06-2085709']).join(' 或 ');
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };

  // 據點、路線選項來自網站資料，與上方介紹一致
  var loc = form.elements.loc;
  (D.locations || []).forEach(function(l){ loc.add(new Option(l.name + '｜' + l.address, l.name)); });
  var rt = D.routeInfo || {};
  document.getElementById('mroutes').innerHTML = ['A','B','C'].filter(function(k){ return rt[k]; }).map(function(k, i){
    var v = rt[k].name + '｜' + rt[k].title;
    return '<label class="mpill"><input type="radio" name="route" value="' + esc(v) + '"><span>' + esc(v) + '<small>' + esc(rt[k].range) + '</small></span></label>';
  }).join('') + '<label class="mpill"><input type="radio" name="route" value="還不確定，請老師推薦" checked><span>還不確定<small>請老師依年級推薦</small></span></label>';

  // 課程卡、據點卡的「報名」按鈕：捲到表單並帶入據點
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.formlink');
    if (!a) return;
    e.preventDefault();
    var m = document.getElementById('modal'); if (m && !m.hidden) { m.hidden = true; document.body.classList.remove('locked'); }
    var card = a.closest('.loccard');
    if (card) { var l = (D.locations || []).filter(function(x){ return x.key === card.getAttribute('data-key'); })[0]; if (l) loc.value = l.name; }
    document.getElementById('booking').scrollIntoView({behavior:'smooth'});
    setTimeout(function(){ form.elements.kid.focus({preventScroll:true}); }, 500);
  });

  function show(ok, title, msg){
    document.getElementById('mfdoneTitle').textContent = title;
    document.getElementById('mfdoneMsg').textContent = msg;
    done.classList.toggle('bad', !ok);
    done.hidden = false; form.hidden = !!ok;
    done.focus();
  }
  document.getElementById('mfagain').addEventListener('click', function(){ done.hidden = true; form.hidden = false; form.elements.kid.focus(); });
  form.addEventListener('input', function(e){ if (e.target.classList) e.target.classList.remove('bad'); err.hidden = true; });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var f = form.elements, bad = [];
    ['kid','grade','parent','phone','loc'].forEach(function(n){ var ok = f[n].value.trim() !== ''; f[n].classList.toggle('bad', !ok); if (!ok) bad.push(f[n]); });
    var digits = f.phone.value.replace(/\D/g, '').replace(/^886/, '0');
    if (f.phone.value.trim() && !/^(09\d{8}|0[2-8]\d{7,8})$/.test(digits)) { f.phone.classList.add('bad'); bad.push(f.phone); }
    if (bad.length) { err.textContent = '請填寫必填欄位，並確認電話正確（市話請加區碼）。'; err.hidden = false; bad[0].focus(); return; }
    if (!f.agree.checked) { err.textContent = '請勾選同意個人資料使用說明。'; err.hidden = false; f.agree.focus(); return; }
    err.hidden = true;
    var kind = form.querySelector('input[name=kind]:checked').value, route = form.querySelector('input[name=route]:checked').value;
    if (!C.endpoint) { show(false, '線上報名尚未開通', '資料沒有送出。請直接來電 ' + tel + '（週一至週五 14:00–22:00），您填的內容仍保留在表單上。'); return; }
    var data = {source:'math', kid:f.kid.value.trim(), grade:f.grade.value, parent:f.parent.value.trim(), phone:f.phone.value.trim(),
      branch:f.loc.value, item:[kind, route], contactTime:f.ctime.value, note:f.note.value.trim().slice(0, 1000),
      consent:C.consentVersion || '', website:f.website.value, page:location.pathname, ver:'math-signup-1'};
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = '送出中…';
    var ctl = window.AbortController ? new AbortController() : null, tmr = ctl && setTimeout(function(){ ctl.abort(); }, 15000);
    fetch(C.endpoint, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(data), signal: ctl ? ctl.signal : undefined})
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){
        if (!j || j.ok !== true) throw new Error(j && j.code || 'fail');
        show(true, '已收到你的報名！', '分校主任會電話和你確認' + (kind.indexOf('體驗') >= 0 ? '體驗時段' : '梯次') + '與據點；若 24 小時內沒有接到電話，請來電 ' + tel + '。');
        form.reset();
      })
      .catch(function(){ show(false, '沒有送出成功', '資料沒有送出，您填的內容仍保留在表單上。請稍後再試一次，或直接來電 ' + tel + '（週一至週五 14:00–22:00）。'); })
      .then(function(){ if (tmr) clearTimeout(tmr); btn.disabled = false; btn.textContent = '送出報名'; });
  });
})();
