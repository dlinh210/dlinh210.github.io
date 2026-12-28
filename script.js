{
  const all = (s) => [...document.querySelectorAll(s)];

  // Đánh dấu mục đang xem trên thanh điều hướng
  const links = all('nav a');
  const targets = links.map((a) => document.querySelector(a.hash));
  const mark = () => {
    let now = -1;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * 0.35) now = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = targets.length - 1;
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();

  // Độ tương phản theo công thức WCAG
  const lum = (css) => {
    const [r, g, b] = css.match(/[\d.]+/g).slice(0, 3).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const background = (el) => {
    for (; el; el = el.parentElement) {
      const c = getComputedStyle(el).backgroundColor;
      if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c;
    }
    return 'rgb(255, 255, 255)';
  };
  const contrast = (el) => {
    const [a, b] = [lum(getComputedStyle(el).color), lum(background(el))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };

  // Mỗi test trả về [đạt hay không, kết quả thực tế]
  const tests = [
    ['Hình ảnh hiển thị', 'Tất cả ảnh tải được', async () => {
      const im = all('img');
      const ok = (await Promise.all(im.map((i) => i.decode().then(() => 1, () => 0)))).filter(Boolean).length;
      return [ok === im.length, `${ok}/${im.length} ảnh tải được`];
    }],
    ['Liên kết trong trang', 'Mọi liên kết có đích đến', () => {
      const a = all('a[href^="#"]');
      const ok = a.filter((x) => document.getElementById(x.hash.slice(1))).length;
      return [ok === a.length, `${ok}/${a.length} liên kết có đích`];
    }],
    ['Vừa màn hình', 'Không tràn ngang', () => {
      const w = document.documentElement.clientWidth;
      const over = all('main h1, main h2, main h3, main p, main li, main img, main td, main a')
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1); }).length;
      return [over === 0, `${over} phần tử tràn ở bề rộng ${w}px`];
    }],
    ['Mô tả ảnh', 'Ảnh nào cũng có mô tả thay thế', () => {
      const im = all('img');
      const ok = im.filter((i) => i.alt.trim()).length;
      return [ok === im.length, `${ok}/${im.length} ảnh có mô tả`];
    }],
    ['Độ tương phản chữ', 'Từ 4,5:1 trở lên', () => {
      const min = Math.min(...all('main p, main li, main h2, main h3, main dt, main dd, nav a, .btn, .cards b').map(contrast));
      return [min >= 4.5, `Thấp nhất ${(Math.floor(min * 10) / 10).toLocaleString('vi-VN')}:1`];
    }],
    ['Thông tin liên hệ', 'Email và số điện thoại đúng định dạng', () => {
      const mail = /^mailto:[^@\s]+@[^@\s]+\.\w+$/.test(document.querySelector('a[href^="mailto:"]')?.getAttribute('href'));
      const tel = /^tel:\+84\d{9}$/.test(document.querySelector('a[href^="tel:"]')?.getAttribute('href'));
      return [mail && tel, `Email ${mail ? 'đúng' : 'sai'}, số điện thoại ${tel ? 'đúng' : 'sai'}`];
    }],
  ];

  const labels = ['Kiểm tra', 'Mong đợi', 'Thực tế', 'Kết quả'];
  const run = async () => {
    const rows = [];
    let passed = 0;
    for (const [name, want, fn] of tests) {
      let ok = false, got;
      try { [ok, got] = await fn(); } catch (e) { got = 'Không chạy được'; }
      if (ok) passed++;
      const tr = document.createElement('tr');
      [name, want, got, ok ? 'PASS' : 'FAIL'].forEach((text, i) => {
        const td = tr.insertCell();
        td.dataset.l = labels[i];
        if (i < 3) { td.textContent = text; return; }
        const s = document.createElement('span');
        s.className = ok ? 'pass' : 'fail';
        s.textContent = text;
        td.append(s);
      });
      rows.push(tr);
    }
    document.getElementById('cases').replaceChildren(...rows);
    document.getElementById('sum').textContent =
      `${passed}/${tests.length} đạt, chạy lúc ${new Date().toLocaleTimeString('vi-VN')}`;
  };
  document.getElementById('run').addEventListener('click', run);
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
}
