// 홈페이지 문의 양식의 첨부파일을 회사 메일로 보내는 구글 Apps Script.
// 받는 주소는 고정이라 다른 곳으로 메일을 보내는 데 쓸 수 없음.
var TO = 'info@control-bit.com';
var MAX_BYTES = 10 * 1024 * 1024;
var MAX_FILES = 5;
var MAX_PER_DAY = 40;
var ALLOWED = /\.(pdf|docx?|xlsx?|pptx?|hwpx?|txt|csv|jpe?g|png|gif|webp|heic|zip|dwg|dxf|step|stp|stl)$/i;

function doGet() { return reply({ ok: true }); }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.hp) return reply({ ok: false });
    var files = d.files || [], email = line(d.email, 120);
    if (!files.length || files.length > MAX_FILES) return reply({ ok: false, error: 'count' });
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply({ ok: false, error: 'email' });

    var size = 0, blobs = [];
    for (var i = 0; i < files.length; i++) {
      var name = line(files[i].name, 150).replace(/[\\\/:*?"<>|]/g, '_');
      if (!ALLOWED.test(name)) return reply({ ok: false, error: 'type' });
      var bytes = Utilities.base64Decode(files[i].data);
      size += bytes.length;
      if (!bytes.length || size > MAX_BYTES) return reply({ ok: false, error: 'size' });
      blobs.push(Utilities.newBlob(bytes, 'application/octet-stream', name));
    }
    if (!underLimit()) return reply({ ok: false, error: 'limit' });

    MailApp.sendEmail({
      to: TO,
      replyTo: email,
      name: '홈페이지 문의 첨부',
      subject: '[문의 첨부파일] ' + (line(d.name, 60) || email),
      body: '홈페이지 문의 양식으로 받은 첨부파일입니다. 문의 내용은 따로 온 메일에 있습니다.\n' +
        '모르는 사람이 보낸 파일일 수 있으니 열기 전에 확인하세요.\n\n' +
        '이메일: ' + email + '\n성함/회사명: ' + line(d.name, 100) + '\n연락처: ' + line(d.tel, 40) +
        '\n\n만들려는 제품:\n' + String(d.product || '').slice(0, 3000) +
        '\n\n파일:\n' + blobs.map(function (b) { return '- ' + b.getName(); }).join('\n'),
      attachments: blobs
    });
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });
  }
}

function line(v, n) { return String(v || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n); }

function underLimit() {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var c = CacheService.getScriptCache(), k = 'n' + Math.floor(Date.now() / 21600000);   // 6시간 단위
    var n = Number(c.get(k) || 0);
    if (n >= MAX_PER_DAY / 4) return false;
    c.put(k, String(n + 1), 21600);
    return true;
  } finally { lock.releaseLock(); }
}

function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
