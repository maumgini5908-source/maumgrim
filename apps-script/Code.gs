/**
 * 마음그림연구소 — 홈페이지 신청서 → 구글 시트 저장 스크립트
 *
 * 사용법: docs/02_구글시트_연동가이드.md 참고
 *  1) 새 구글 스프레드시트 → 확장 프로그램 → Apps Script
 *  2) 이 파일 내용을 통째로 붙여넣고 저장
 *  3) 배포 → 새 배포 → 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자
 *  4) 나온 웹 앱 URL 을 js/config.js 의 formEndpoint 에 붙여넣기
 */

// 새 신청이 들어오면 시트 주인(나)에게 메일 알림 보내기 (끄려면 false)
const NOTIFY_BY_EMAIL = true;

// 알림 받을 메일 주소. 비워 두면('') 이 시트를 만든 구글 계정의 Gmail 로 갑니다.
// ※ 이 파일은 공개 저장소에 올라가므로 여기엔 비워 두고,
//   주소를 따로 적고 싶으면 Apps Script 편집기 안에서만 적어 주세요.
const NOTIFY_TO = '';

// 시트별 열 구성 — 홈페이지 폼의 name 과 같아야 합니다.
const SHEETS = {
  '회원': ['접수일시', '이름', '연락처', '이메일', '생년월일', '소속/직업', '관심분야', '가입경로',
           '마케팅수신', '개인정보동의', '상태', '메모'],
  '신청': ['접수일시', '구분', '신청항목', '이름', '연락처', '이메일', '상담대상', '희망일정', '내용',
           '개인정보동의', '상태', '메모']
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const p = (e && e.parameters) || {};
    const get = (k) => (p[k] || []).join(', ').trim();

    if (get('website')) return json_({ ok: true });            // 스팸 봇
    const sheetName = get('sheet');
    const headers = SHEETS[sheetName];
    if (!headers) return json_({ ok: false, error: 'unknown sheet' });
    if (!get('이름') || !get('연락처') || get('개인정보동의') !== '동의') {
      return json_({ ok: false, error: 'missing required' });
    }

    const sh = getSheet_(sheetName, headers);
    const row = headers.map((h) => {
      if (h === '접수일시') return new Date();
      if (h === '상태') return '신규';
      if (h === '메모') return '';
      return safe_(get(h).slice(0, 1000));
    });
    sh.appendRow(row);

    if (NOTIFY_BY_EMAIL) notify_(sheetName, headers, row);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 브라우저로 URL 을 열어 연결 확인용
function doGet() {
  return json_({ ok: true, message: '마음그림연구소 신청 접수 서버가 동작 중입니다.' });
}

function getSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f4ede3');
    sh.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
    // '상태' 열에 드롭다운
    const col = headers.indexOf('상태') + 1;
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['신규', '연락완료', '확정', '입금완료', '수료', '보류', '취소', '탈퇴'], true).build();
    sh.getRange(2, col, 1000, 1).setDataValidation(rule);
  }
  return sh;
}

// 수식 실행 방지 + 전화번호 앞자리 0 유지
function safe_(v) {
  if (/^[=+\-@]/.test(v) || /^[0-9\-\s]+$/.test(v)) return "'" + v;
  return v;
}

function notify_(sheetName, headers, row) {
  try {
    const to = NOTIFY_TO || Session.getEffectiveUser().getEmail();
    if (!to) return;
    const val = (h) => {
      const i = headers.indexOf(h);
      return i < 0 ? '' : String(row[i]).replace(/^'/, '');
    };
    const name = val('이름');
    const kind = sheetName === '회원' ? '회원가입' : '신청·문의';
    const item = sheetName === '신청' ? ' - ' + val('신청항목') : '';
    const body = '홈페이지로 새 ' + kind + '이(가) 들어왔습니다.\n\n' +
      headers.filter((h) => h !== '메모')
        .map((h, i) => h + ': ' + (h === '접수일시'
          ? Utilities.formatDate(row[0], 'Asia/Seoul', 'yyyy-MM-dd HH:mm') : val(h)))
        .join('\n') +
      '\n\n시트 열기: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() +
      (val('이메일') ? '\n\n※ 이 메일에 "답장"하면 신청자 이메일로 바로 답장됩니다.' : '');
    const opts = {};
    const email = val('이메일');
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) opts.replyTo = email;
    MailApp.sendEmail(to, '[마음그림연구소] 새 ' + kind + ': ' + name + item, body, opts);
  } catch (err) {
    console.error('메일 알림 실패', err);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// (선택) 처음 한 번 실행하면 시트 두 개를 미리 만들어 줍니다.
function setup() {
  Object.keys(SHEETS).forEach((n) => getSheet_(n, SHEETS[n]));
}
