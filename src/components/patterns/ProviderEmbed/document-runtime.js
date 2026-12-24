export const RESIZE_MESSAGE_TYPE = 'microlink-embed-resize'

const JAVASCRIPT_TYPE =
  '^((application|text)/(x-)?(ecma|java)script|text/(javascript1\\.[0-5]|jscript|livescript))?$'

const LOAD_MISSING_SCRIPTS = `var classic=new RegExp(${JSON.stringify(
  JAVASCRIPT_TYPE
)},'i');var runs=function(s){return /^module$/i.test(s.type)||(!s.noModule&&classic.test(s.type.trim()))};var address=function(src){try{return new URL(src,document.baseURI).href.replace(/^https?:/,'')}catch(e){return src}};var loaded=[].filter.call(document.scripts,function(s){return s.getAttribute('src')&&runs(s)}).map(function(s){return address(s.getAttribute('src'))});scripts.forEach(function(item){if(!item||!item.src||loaded.indexOf(address(item.src))>-1)return;var s=document.createElement('script');s.src=item.src;s.async=!!item.async;if(item.charset)s.setAttribute('charset',item.charset);document.body.appendChild(s)});`

const REPORT_HEIGHT = `var post=function(){try{parent.postMessage({type:'${RESIZE_MESSAGE_TYPE}',height:document.body.scrollHeight},'*')}catch(e){}};post();if(typeof ResizeObserver!=='undefined'){new ResizeObserver(post).observe(document.documentElement);new ResizeObserver(post).observe(document.body)}setTimeout(post,500);setTimeout(post,1500);setTimeout(post,3500);`

const inlineJson = value => JSON.stringify(value).replace(/</g, '\\u003c')

export const documentRuntime = scripts =>
  `document.addEventListener('DOMContentLoaded',function(){var scripts=${inlineJson(
    [].concat(scripts ?? [])
  )};${LOAD_MISSING_SCRIPTS}${REPORT_HEIGHT}});`
