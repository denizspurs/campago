/**
 * Body render'dan önce çalışır. `localStorage.theme` varsa onu kullanır;
 * yoksa sistem tercihine saygı gösterir. Bu sayede sayfa ilk açıldığında
 * "önce beyaz, sonra koyu" (FOUC) yanıp sönme yaşanmaz.
 *
 * Bu dosya Server Component olarak kalır; sadece bir <script> tag'i
 * render eder, herhangi bir client bundle'a girmez.
 */
export default function ThemeScript() {
  const code = `
    (function() {
      try {
        var stored = localStorage.getItem('theme');
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var theme = stored === 'dark' || stored === 'light'
          ? stored
          : (prefersDark ? 'dark' : 'light');
        var root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
      } catch (_) {}
    })();
  `;
  return (
    <script
      // Bu script çok küçük ve güvenli bir string; next/script'in stratejileri
      // body başında çalışmayı geciktirdiği için düz <script> kullanıyoruz.
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
