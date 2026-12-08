// Before the first paint, keep the startup screen in the selected appearance.
try{
 const value=localStorage.getItem('pathomaster-appearance');
 const theme=value==='dark'||value==='light'?value:'system';
 document.documentElement.dataset.pmTheme=theme;
 if(theme==='dark'||theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]').setAttribute('content','#101821');
}catch{}
