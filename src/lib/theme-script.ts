export const KEY = "theme";
export const META = { dark: "#282828", light: "#ffffff" } as const;

/** Runs before first paint so a saved light choice never flashes dark. */
export const themeInitScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"){document.documentElement.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","${META.light}")}}catch(e){}`;
