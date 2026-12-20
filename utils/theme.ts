// 화면 테마 (12-20 작성자 : 다크는 시안 A 뉴트럴 블랙, 프로필에서 시스템 기본·라이트·다크 고르기)
// 고른 값은 이 기기(브라우저) localStorage에만 저장. 색 값은 app/themes.css
export type ThemePref = "system" | "light" | "dark";
export const THEME_KEY = "theme";
export const DARK_THEME = "dark-a"; // 고른 다크 시안 (B·C는 /drafts/dark 비교용으로만 남김)

// 화면이 그려지기 전에 <head>에서 바로 실행 : 깜빡임 없이 테마를 붙이고, 휴대폰 설정이 바뀌면 따라감 (시스템 기본일 때)
// window.__setTheme(p) 로 바꿈 (프로필 테마 고르기)
export const THEME_SCRIPT = `(function(){try{
var K=${JSON.stringify(THEME_KEY)},D=${JSON.stringify(DARK_THEME)},h=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");
function pref(){var p=localStorage.getItem(K);return p==="light"||p==="dark"?p:"system"}
function apply(){var p=pref(),d=p==="dark"||(p==="system"&&m.matches);if(d)h.setAttribute("data-theme",D);else h.removeAttribute("data-theme");h.setAttribute("data-theme-pref",p)}
apply();
m.addEventListener("change",apply);
window.__setTheme=function(p){if(p==="system")localStorage.removeItem(K);else localStorage.setItem(K,p);apply()};
}catch(e){}})();`;
