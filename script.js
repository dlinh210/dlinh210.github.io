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
}
