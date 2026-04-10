/**
 * 教师人格测试 — 海报生成
 */
(function () {
var T = window.TeacherTest;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  for (let i = 0; i < text.length; i++) {
    const testLine = line + text[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = text[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

const FONT = '-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';

T.generatePoster = function generatePoster(computeFn) {
  const canvas = document.getElementById('posterCanvas');
  const ctx = canvas.getContext('2d');
  const W = 750, H = 1334;
  canvas.width = W;
  canvas.height = H;

  const result = computeFn();
  const type = result.finalType;

  function drawPoster(avatarImg, qrImg) {
    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fefaf8');
    bg.addColorStop(0.35, '#fef5f0');
    bg.addColorStop(1, '#fae8e0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative shapes
    ctx.beginPath();
    ctx.arc(W - 40, 60, 100, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212,133,106,.06)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(40, 400, 60, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212,133,106,.04)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W - 60, H - 300, 45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212,133,106,.05)';
    ctx.fill();

    // ---- Header ----
    ctx.fillStyle = '#c06a4f';
    ctx.font = `500 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('🍎 我的教师人格报告', W / 2, 50);

    ctx.beginPath();
    ctx.moveTo(100, 72);
    ctx.lineTo(W - 100, 72);
    ctx.strokeStyle = '#f0e4de';
    ctx.lineWidth = 1;
    ctx.stroke();

    // ---- Avatar (large, centered) ----
    var avatarBottomY;
    if (avatarImg) {
      var imgSize = 300;
      var imgX = (W - imgSize) / 2;
      var imgY = 96;
      // Shadow
      ctx.save();
      ctx.shadowColor = 'rgba(192,106,79,.12)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#fff';
      roundRect(ctx, imgX - 4, imgY - 4, imgSize + 8, imgSize + 8, 28);
      ctx.fill();
      ctx.restore();
      // Clip & draw
      ctx.save();
      roundRect(ctx, imgX, imgY, imgSize, imgSize, 24);
      ctx.clip();
      ctx.drawImage(avatarImg, imgX, imgY, imgSize, imgSize);
      ctx.restore();
      avatarBottomY = imgY + imgSize + 28;
    } else {
      ctx.font = '140px serif';
      ctx.fillText(type.emoji, W / 2, 260);
      avatarBottomY = 300;
    }

    // ---- Type code (big) ----
    ctx.fillStyle = '#3a2e2e';
    ctx.font = `bold 62px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(type.code, W / 2, avatarBottomY + 14);

    // ---- Chinese name ----
    ctx.fillStyle = '#c06a4f';
    ctx.font = `600 36px ${FONT}`;
    ctx.fillText(type.cn, W / 2, avatarBottomY + 60);

    // ---- Badge ----
    ctx.font = `bold 20px ${FONT}`;
    var badgeText = result.badge;
    var badgeWidth = ctx.measureText(badgeText).width + 48;
    var badgeX = (W - badgeWidth) / 2;
    var badgeY = avatarBottomY + 82;
    ctx.fillStyle = '#fff';
    roundRect(ctx, badgeX, badgeY, badgeWidth, 38, 19);
    ctx.fill();
    ctx.strokeStyle = '#e8d5cc';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#c06a4f';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, W / 2, badgeY + 26);

    // ---- Description card ----
    var descY = badgeY + 58;
    var descBoxH = H - descY - 180;
    // Card shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.04)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#fff';
    roundRect(ctx, 50, descY, W - 100, descBoxH, 18);
    ctx.fill();
    ctx.restore();
    // Card border
    ctx.strokeStyle = '#f0e4de';
    ctx.lineWidth = 1;
    roundRect(ctx, 50, descY, W - 100, descBoxH, 18);
    ctx.stroke();

    // Intro quote (one-liner, muted)
    var introText = '\u300C' + type.intro + '\u300D';
    ctx.fillStyle = '#b89a8a';
    ctx.font = `italic 20px ${FONT}`;
    ctx.textAlign = 'left';
    wrapText(ctx, introText, 82, descY + 36, W - 164, 30);

    // Separator inside card
    var sepY = descY + 70;
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(82, sepY);
    ctx.lineTo(W - 82, sepY);
    ctx.strokeStyle = '#f0e4de';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Description text
    var descText = type.desc.replace(/\n/g, '').slice(0, 260) + '\u2026\u2026';
    ctx.fillStyle = '#4a3a3a';
    ctx.font = `22px/1.6 ${FONT}`;
    ctx.textAlign = 'left';
    wrapText(ctx, descText, 82, sepY + 32, W - 164, 34);

    // ---- Footer with QR code ----
    var footerY = H - 150;
    ctx.beginPath();
    ctx.moveTo(60, footerY);
    ctx.lineTo(W - 60, footerY);
    ctx.strokeStyle = '#f0e4de';
    ctx.lineWidth = 1;
    ctx.stroke();

    // QR code on the right
    var qrSize = 100;
    var qrX = W - 60 - qrSize;
    var qrY = footerY + 16;
    if (qrImg) {
      ctx.save();
      roundRect(ctx, qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, 8);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.restore();
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    }

    // Footer text on the left
    ctx.fillStyle = '#c06a4f';
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('你是哪种老师？', 60, footerY + 48);

    ctx.fillStyle = '#9e8e8e';
    ctx.font = `18px ${FONT}`;
    ctx.fillText('扫码测测 · 快发给你的同事看看', 60, footerY + 80);

    ctx.fillStyle = '#c8b0a4';
    ctx.font = `14px ${FONT}`;
    ctx.fillText('长按保存图片分享给好友', 60, footerY + 108);
  }

  // Load avatar + QR code, then draw
  var avatarLoaded = false, qrLoaded = false;
  var avatarImg = null, qrImg = null;

  function tryDraw() {
    if (avatarLoaded && qrLoaded) {
      drawPoster(avatarImg, qrImg);
    }
  }

  var img = new Image();
  img.onload = function() { avatarImg = img; avatarLoaded = true; tryDraw(); };
  img.onerror = function() { avatarImg = null; avatarLoaded = true; tryDraw(); };
  img.src = type.avatar;

  var qr = new Image();
  qr.onload = function() { qrImg = qr; qrLoaded = true; tryDraw(); };
  qr.onerror = function() { qrImg = null; qrLoaded = true; tryDraw(); };
  qr.src = 'images/qrcode.png';
}

T.initPosterEvents = function initPosterEvents(computeFn) {
  document.getElementById('sharePosterBtn').addEventListener('click', () => {
    T.generatePoster(computeFn);
    document.getElementById('posterOverlay').classList.add('show');
  });

  document.getElementById('closePosterBtn').addEventListener('click', () => {
    document.getElementById('posterOverlay').classList.remove('show');
  });

  document.getElementById('posterOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      document.getElementById('posterOverlay').classList.remove('show');
    }
  });

  document.getElementById('downloadPosterBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = '我的教师人格.png';
    a.href = document.getElementById('posterCanvas').toDataURL('image/png');
    a.click();
  });
};
})();
