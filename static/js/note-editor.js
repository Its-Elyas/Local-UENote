(() => {
  const editor = document.getElementById('editor');
  const visual = document.getElementById('visualEditor');
  const preview = document.getElementById('preview');
  const form = document.getElementById('noteForm') || document.getElementById('editNoteForm');
  if (!editor || !visual || !preview || !form || !window.marked) return;

  const titleInput = form.querySelector('[name="title"], [name="new_title"]');
  const contentName = editor.name;
  const status = document.getElementById('editorStatus');
  const workspace = document.querySelector('.note-workspace');
  const slashMenu = document.getElementById('slashMenu');
  const draftKey = `uenote:draft:${location.pathname}`;
  const modeKey = 'uenote:editor-mode';
  const snippetKey = 'uenote:snippets:v1';
  let saveTimer, modernDirty = false, currentMode = 'classic', paletteIndex = 0;

  const templates = {
    code: `# Class / Function Name\n\n> **Purpose:** What does this code do?\n\n## Declaration (.h)\n\n\`\`\`cpp\n// declarations\n\`\`\`\n\n## Implementation (.cpp)\n\n\`\`\`cpp\n// implementation\n\`\`\`\n\n## Usage\n\n\`\`\`cpp\n// example\n\`\`\`\n\n## Important Notes\n- \n\n## Related\n- \n`,
    learning: `# Topic\n\n> **In one sentence:**\n\n## Concept\n\n## How it works\n1. \n\n## Example\n\n\`\`\`cpp\n// example\n\`\`\`\n\n## Common mistakes\n- \n\n## Key takeaways\n- [ ] \n`,
    command: `# Command / Setting\n\n## Command\n\n\`\`\`bash\n\n\`\`\`\n\n## What it does\n\n## Parameters\n| Parameter | Description |\n| --- | --- |\n| | |\n\n## Example\n\n## Notes\n- \n`,
    idea: `# Quick Idea\n\n**Idea:** \n\n**Why it matters:** \n\n**Next action:**\n- [ ] \n`,
    bug: `# Bug: Short title\n\n**Expected:** \n\n**Actual:** \n\n## Steps to reproduce\n1. \n\n## Cause\n\n## Fix\n\n\`\`\`cpp\n// relevant code\n\`\`\`\n\n## Prevention\n- \n`,
    meeting: `# Session / Meeting Notes\n\n**Date:** ${new Date().toLocaleDateString()}\n\n## Topics\n- \n\n## Decisions\n- \n\n## Action items\n- [ ] \n`,
    blank: ''
  };

  const snippets = {
    h1:'\n# Heading\n', h2:'\n## Heading\n', h3:'\n### Heading\n',
    bold:'**text**', italic:'*text*', strike:'~~text~~', inlineCode:'`code`',
    list:'\n- Item\n- Item\n', numbered:'\n1. First\n2. Second\n', checklist:'\n- [ ] Task\n- [ ] Task\n',
    quote:'\n> Quote\n', code:'\n```cpp\n// code\n```\n',
    table:'\n| Column | Description |\n| --- | --- |\n| Item | Details |\n',
    tip:'\n> [!TIP]\n> Useful tip\n', warning:'\n> [!WARNING]\n> Be careful\n', info:'\n> [!NOTE]\n> Additional information\n',
    details:'\n<details>\n<summary>Click to expand</summary>\n\nHidden details here.\n\n</details>\n',
    link:'[link text](https://)', image:'![alt text](image-url)', hr:'\n---\n'
  };

  function setStatus(message) { if (status) status.textContent = message; }
  function saveDraft() {
    setStatus('Unsaved changes…'); clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({title:titleInput?.value || '', content:editor.value, savedAt:Date.now()}));
        setStatus('✓ Draft saved locally');
      } catch (_) { setStatus('Draft could not be saved'); }
    }, 500);
  }
  function updateMetrics() {
    const text = editor.value.trim(), words = text ? text.split(/\s+/).length : 0;
    const w = document.getElementById('wordCount'), c = document.getElementById('charCount'), r = document.getElementById('readingTime');
    if (w) w.textContent = `${words} words`;
    if (c) c.textContent = `${editor.value.length} characters`;
    if (r) r.textContent = words ? `${Math.max(1, Math.ceil(words / 220))} min read` : 'Less than a minute';
  }
  function decorate(root) {
    root.querySelectorAll('a').forEach(a => { a.target='_blank'; a.rel='noopener noreferrer'; });
    root.querySelectorAll('pre code').forEach(block => {
      if (window.hljs && !block.dataset.highlighted) { try { hljs.highlightElement(block); } catch (_) {} }
      const pre = block.closest('pre');
      if (pre && !pre.querySelector('.code-copy-btn')) {
        const b = document.createElement('button'); b.type='button'; b.className='code-copy-btn'; b.textContent='⧉ Copy';
        b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(block.innerText); b.textContent='✓ Copied'; } catch (_) { b.textContent='Select code'; } setTimeout(()=>b.textContent='⧉ Copy',1300); });
        pre.appendChild(b);
      }
    });
    root.querySelectorAll('blockquote').forEach(q => { const t=q.textContent.trim().toLowerCase(); if(t.startsWith('[!tip]'))q.classList.add('callout-tip'); else if(t.startsWith('[!warning]'))q.classList.add('callout-warning'); else if(t.startsWith('[!note]'))q.classList.add('callout-info'); });
    root.querySelectorAll('input[type="checkbox"]').forEach(x => x.disabled = true);
  }
  function renderPreview() { preview.innerHTML = marked.parse(editor.value || ''); decorate(preview); updateMetrics(); }

  // A small Markdown serializer keeps the modern editor dependency-free and stores the same Markdown field.
  function inlineMarkdown(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue.replace(/\\/g, '\\\\');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag=node.tagName.toLowerCase(), inner=[...node.childNodes].map(inlineMarkdown).join('');
    if(tag==='strong'||tag==='b') return `**${inner}**`;
    if(tag==='em'||tag==='i') return `*${inner}*`;
    if(tag==='u') return `<u>${inner}</u>`;
    if(tag==='s'||tag==='del'||tag==='strike') return `~~${inner}~~`;
    if(tag==='code' && node.parentElement?.tagName.toLowerCase()!=='pre') return `\`${node.textContent.replace(/`/g,'\\`')}\``;
    if(tag==='a') return `[${inner}](${node.getAttribute('href')||''})`;
    if(tag==='img') return `![${node.getAttribute('alt')||''}](${node.getAttribute('src')||''})`;
    return inner;
  }
  function blockMarkdown(node) {
    if(node.nodeType===Node.TEXT_NODE) return node.nodeValue.trim() ? node.nodeValue : '';
    if(node.nodeType!==Node.ELEMENT_NODE) return '';
    const tag=node.tagName.toLowerCase();
    if(tag==='pre') { const code=node.querySelector('code'); const lang=(code?.className.match(/language-([\w+-]+)/)||[])[1]||''; return `\n\`\`\`${lang}\n${(code||node).textContent.replace(/\n+$/,'')}\n\`\`\`\n`; }
    if(tag==='ul'||tag==='ol') { const ordered=tag==='ol'; return [...node.children].map((li,i)=>`${ordered?`${i+1}. `:'- '}${li.querySelector(':scope > input[type=checkbox]') ? (li.querySelector(':scope > input[type=checkbox]').checked ? '[x] ' : '[ ] ') : ''}${[...li.childNodes].filter(n=>!(n.nodeType===Node.ELEMENT_NODE&&n.tagName.toLowerCase()==='input')).map(n=>n.nodeType===Node.ELEMENT_NODE&&['ul','ol'].includes(n.tagName.toLowerCase())?`\n${blockMarkdown(n).trim().split('\n').map(x=>'  '+x).join('\n')}`:inlineMarkdown(n)).join('').trim()}`).join('\n')+'\n'; }
    if(tag==='blockquote') return node.innerText.split('\n').map(x=>`> ${x}`).join('\n')+'\n';
    if(tag==='hr') return '\n---\n';
    if(tag==='table') { const rows=[...node.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim().replace(/\|/g,'\\|'))); if(!rows.length)return ''; const width=Math.max(...rows.map(r=>r.length)); const line=r=>'| '+Array.from({length:width},(_,i)=>r[i]||'').join(' | ')+' |'; return '\n'+line(rows[0])+'\n'+line(Array(width).fill('---'))+'\n'+rows.slice(1).map(line).join('\n')+'\n'; }
    if(tag==='details') { const summary=node.querySelector('summary')?.textContent||'Details'; const rest=[...node.childNodes].filter(n=>!(n.nodeType===1&&n.tagName.toLowerCase()==='summary')).map(blockMarkdown).join('\n'); return `\n<details>\n<summary>${summary}</summary>\n\n${rest.trim()}\n\n</details>\n`; }
    const content=[...node.childNodes].map(n=>n.nodeType===Node.ELEMENT_NODE?blockMarkdown(n):inlineMarkdown(n)).join('').trim();
    if(/^h[1-6]$/.test(tag)) return `${'#'.repeat(Number(tag[1]))} ${content}\n\n`;
    if(tag==='p'||tag==='div') return content+'\n\n';
    return content;
  }
  function visualToMarkdown() {
    const md=[...visual.childNodes].map(blockMarkdown).join('\n').replace(/\n{3,}/g,'\n\n').trim();
    editor.value=md; renderPreview();
  }
  function markdownToVisual() { visual.innerHTML=marked.parse(editor.value||''); decorate(visual); modernDirty=false; }
  function setMode(mode) {
    if(mode===currentMode)return;
    if(currentMode==='modern' && modernDirty) visualToMarkdown();
    if(mode==='modern') markdownToVisual();
    currentMode=mode;
    editor.hidden=mode==='modern'; visual.hidden=mode!=='modern';
    document.getElementById('modernToolbar').hidden=mode!=='modern';
    document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
    localStorage.setItem(modeKey,mode);
    setStatus(mode==='modern'?'Visual editor active':'Markdown editor active');
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));

  function insertMarkdown(text) {
    if(currentMode==='modern') { insertHTMLFromMarkdown(text); return; }
    const s=editor.selectionStart,e=editor.selectionEnd; editor.setRangeText(text,s,e,'end'); editor.focus(); renderPreview(); saveDraft();
  }
  function insertHTMLFromMarkdown(md) {
    const html=marked.parse(md); visual.focus(); document.execCommand('insertHTML',false,html); modernDirty=true; visualToMarkdown(); saveDraft();
  }
  function wrapMarkdown(before,after=before) {
    const s=editor.selectionStart,e=editor.selectionEnd,v=editor.value.slice(s,e)||'text'; editor.setRangeText(before+v+after,s,e,'select'); editor.focus(); renderPreview(); saveDraft();
  }
  document.querySelectorAll('[data-insert]').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.insert; if(currentMode==='modern') { if(['bold','italic','strike','inlineCode'].includes(k)){const cmd={bold:'bold',italic:'italic',strike:'strikeThrough',inlineCode:'insertHTML'}[k]; if(k==='inlineCode')document.execCommand('insertHTML',false,'<code>code</code>'); else document.execCommand(cmd); modernDirty=true; visualToMarkdown(); saveDraft();} else insertHTMLFromMarkdown(snippets[k]||''); return; }
    if(k==='bold')return wrapMarkdown('**'); if(k==='italic')return wrapMarkdown('*'); if(k==='strike')return wrapMarkdown('~~'); if(k==='inlineCode')return wrapMarkdown('`'); insertMarkdown(snippets[k]||'');
  }));
  document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.template;if(!(k in templates))return;if(editor.value.trim()&&!confirm('Replace current content with this template?'))return;editor.value=templates[k];if(k!=='blank'&&titleInput&&!titleInput.value.trim())titleInput.value=({code:'New Code Note',learning:'New Learning Note',command:'New Command Note',idea:'Quick Idea',bug:'Bug Report',meeting:'Session Notes'})[k]||'';renderPreview();if(currentMode==='modern')markdownToVisual();saveDraft();editor.focus();}));

  // Modern formatting controls.
  document.querySelectorAll('[data-rich]').forEach(btn=>btn.addEventListener('click',()=>{
    const action=btn.dataset.rich; visual.focus();
    if(['bold','italic','underline','insertUnorderedList','insertOrderedList'].includes(action))document.execCommand(action);
    else if(action==='insertChecklist')document.execCommand('insertHTML',false,'<ul><li>☐ Task</li></ul>');
    else if(action==='code')document.execCommand('insertHTML',false,'<pre><code>// code</code></pre><p><br></p>');
    else if(action==='quote')document.execCommand('formatBlock',false,'BLOCKQUOTE');
    else if(action==='hr')document.execCommand('insertHorizontalRule');
    else if(action==='link'){const url=prompt('Link URL:','https://');if(url)document.execCommand('createLink',false,url);}
    else if(action==='table'){const rows=Math.min(12,Math.max(2,Number(prompt('Number of rows (including header):','3'))||3));const cols=Math.min(8,Math.max(2,Number(prompt('Number of columns:','3'))||3));let html='<table><tbody>';for(let r=0;r<rows;r++){html+='<tr>';for(let c=0;c<cols;c++)html+=r===0?'<th>Heading</th>':'<td>Text</td>';html+='</tr>';}html+='</tbody></table><p><br></p>';document.execCommand('insertHTML',false,html);}
    modernDirty=true; visualToMarkdown(); saveDraft();
  }));
  document.getElementById('richBlockType')?.addEventListener('change',e=>{visual.focus();document.execCommand('formatBlock',false,e.target.value);modernDirty=true;visualToMarkdown();saveDraft();});
  visual.addEventListener('input',()=>{modernDirty=true;visualToMarkdown();saveDraft();});
  visual.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();document.execCommand('insertText',false,'    ');modernDirty=true;visualToMarkdown();saveDraft();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();form.requestSubmit();}});

  // Slash command menu for classic mode.
  const slashItems=[['Heading 1','h1'],['Heading 2','h2'],['Heading 3','h3'],['Code Block','code'],['Inline Code','inlineCode'],['Bullet List','list'],['Numbered List','numbered'],['Checklist','checklist'],['Quote','quote'],['Tip Callout','tip'],['Warning Callout','warning'],['Info Callout','info'],['Table','table'],['Link','link'],['Image','image'],['Divider','hr'],['Collapsible Details','details']];
  function showSlash(filter=''){if(!slashMenu)return;slashMenu.innerHTML='';slashItems.filter(x=>x[0].toLowerCase().includes(filter.toLowerCase())).forEach(([name,key])=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span>${name}</span><kbd>↵</kbd>`;b.onclick=()=>{const p=editor.selectionStart,l=editor.value.lastIndexOf('\n',p-1)+1;if(editor.value.slice(l,p).trim().startsWith('/'))editor.setRangeText('',l,p,'end');insertMarkdown(snippets[key]||'');slashMenu.classList.remove('show');};slashMenu.appendChild(b);});slashMenu.classList.toggle('show',slashMenu.children.length>0);}
  editor.addEventListener('keyup',()=>{const p=editor.selectionStart,l=editor.value.lastIndexOf('\n',p-1)+1,line=editor.value.slice(l,p);if(line.startsWith('/')&&!line.includes(' '))showSlash(line.slice(1));else slashMenu?.classList.remove('show');});
  editor.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;if(e.key==='Escape')slashMenu?.classList.remove('show');if(mod&&e.key.toLowerCase()==='b'){e.preventDefault();wrapMarkdown('**');}if(mod&&e.key.toLowerCase()==='i'){e.preventDefault();wrapMarkdown('*');}if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();form.requestSubmit();}if(mod&&e.shiftKey&&e.key==='7'){e.preventDefault();insertMarkdown('\n1. First\n2. Second\n');}if(e.key==='Tab'){e.preventDefault();insertMarkdown('    ');}});

  // Command palette: keyboard-first actions.
  const palette=document.getElementById('commandPalette'), paletteSearch=document.getElementById('paletteSearch'), paletteResults=document.getElementById('paletteResults');
  const commands=[
    ['Insert heading 1','heading title',()=>insertMarkdown(snippets.h1)],['Insert code block','code snippet',()=>insertMarkdown(snippets.code)],['Insert checklist','task todo',()=>insertMarkdown(snippets.checklist)],['Insert table','grid rows',()=>insertMarkdown(snippets.table)],['Insert tip callout','tip advice',()=>insertMarkdown(snippets.tip)],['Insert warning','warning caution',()=>insertMarkdown(snippets.warning)],['Insert current date','date today',()=>insertMarkdown(new Date().toLocaleDateString()+'\n')],['Insert timestamp','time now',()=>insertMarkdown(new Date().toLocaleString()+'\n')],['Toggle focus mode','focus distraction free',()=>document.getElementById('focusModeBtn')?.click()],['Switch editor mode','classic modern visual',()=>setMode(currentMode==='classic'?'modern':'classic')],['Download Markdown','export download md',()=>document.getElementById('downloadMarkdownBtn')?.click()],['Open snippets','saved code snippets',()=>openSnippets()]
  ];
  function runCommand(index){commands[index]?.[2]();closePalette();}
  function renderCommands(){if(!paletteResults)return;const q=(paletteSearch?.value||'').toLowerCase();paletteResults.innerHTML='';const matches=commands.map((c,i)=>({...c,index:i})).filter(c=>(c[0]+' '+c[1]).toLowerCase().includes(q));matches.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='palette-item'+(i===paletteIndex?' selected':'');b.innerHTML=`<span>${c[0]}</span><kbd>Enter</kbd>`;b.onclick=()=>runCommand(c.index);paletteResults.appendChild(b);});paletteIndex=0;}
  function openPalette(){if(!palette)return;palette.hidden=false;paletteSearch.value='';renderCommands();paletteSearch.focus();}
  function closePalette(){if(palette)palette.hidden=true;}
  document.getElementById('commandPaletteBtn')?.addEventListener('click',openPalette);document.getElementById('closePalette')?.addEventListener('click',closePalette);paletteSearch?.addEventListener('input',renderCommands);
  paletteSearch?.addEventListener('keydown',e=>{const items=[...paletteResults.querySelectorAll('button')];if(e.key==='ArrowDown'){e.preventDefault();paletteIndex=(paletteIndex+1)%Math.max(1,items.length);items.forEach((x,i)=>x.classList.toggle('selected',i===paletteIndex));}if(e.key==='ArrowUp'){e.preventDefault();paletteIndex=(paletteIndex-1+items.length)%Math.max(1,items.length);items.forEach((x,i)=>x.classList.toggle('selected',i===paletteIndex));}if(e.key==='Enter'){e.preventDefault();items[paletteIndex]?.click();}if(e.key==='Escape')closePalette();});
  document.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;if(mod&&e.key==='/'){e.preventDefault();openPalette();}if(e.key==='Escape'){closePalette();document.getElementById('snippetPanel').hidden=true;}});

  // Reusable personal code/text snippets saved locally.
  const snippetPanel=document.getElementById('snippetPanel'), snippetList=document.getElementById('snippetList');
  function getSnippets(){try{return JSON.parse(localStorage.getItem(snippetKey)||'[]');}catch(_){return [];}}
  function openSnippets(){if(!snippetPanel)return;snippetPanel.hidden=false;renderSnippets();}
  function renderSnippets(){if(!snippetList)return;snippetList.innerHTML='';const items=getSnippets();if(!items.length){snippetList.innerHTML='<p class="snippet-empty">No snippets yet. Select text or code, name it, then choose Save selection.</p>';return;}items.forEach((item,i)=>{const row=document.createElement('div');row.className='snippet-row';const meta=document.createElement('div');meta.innerHTML=`<strong></strong><small></small>`;meta.querySelector('strong').textContent=item.name;meta.querySelector('small').textContent=item.language+' · '+item.content.length+' chars';const insert=document.createElement('button');insert.type='button';insert.textContent='Insert';insert.onclick=()=>{insertMarkdown(item.language==='text'?item.content:`\n\`\`\`${item.language}\n${item.content}\n\`\`\`\n`);};const del=document.createElement('button');del.type='button';del.textContent='×';del.title='Delete snippet';del.onclick=()=>{const all=getSnippets();all.splice(i,1);localStorage.setItem(snippetKey,JSON.stringify(all));renderSnippets();};row.append(meta,insert,del);snippetList.appendChild(row);});}
  document.getElementById('snippetManagerBtn')?.addEventListener('click',openSnippets);document.getElementById('closeSnippets')?.addEventListener('click',()=>snippetPanel.hidden=true);
  document.getElementById('saveSnippet')?.addEventListener('click',()=>{const name=document.getElementById('snippetName').value.trim(),language=document.getElementById('snippetLanguage').value;let content='';if(currentMode==='classic')content=editor.value.slice(editor.selectionStart,editor.selectionEnd).trim();else content=window.getSelection()?.toString().trim()||'';if(!name||!content){alert('Enter a name and select some text or code first.');return;}const all=getSnippets();all.unshift({name,language,content,createdAt:Date.now()});localStorage.setItem(snippetKey,JSON.stringify(all.slice(0,100)));document.getElementById('snippetName').value='';renderSnippets();});

  document.querySelectorAll('[data-editor-tab]').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('[data-editor-tab]').forEach(t=>t.classList.toggle('active',t===tab));document.querySelector('.editor-pane')?.classList.toggle('mobile-hidden',tab.dataset.editorTab!=='write');document.querySelector('.preview-pane')?.classList.toggle('mobile-hidden',tab.dataset.editorTab!=='preview');}));
  document.getElementById('focusModeBtn')?.addEventListener('click',e=>{workspace?.classList.toggle('focus-mode');e.currentTarget.classList.toggle('active');e.currentTarget.textContent=workspace?.classList.contains('focus-mode')?'◎ Exit focus':'◉ Focus';});
  document.getElementById('fullscreenBtn')?.addEventListener('click',async e=>{try{if(!document.fullscreenElement)await workspace.requestFullscreen();else await document.exitFullscreen();}catch(_){workspace?.classList.toggle('expanded-editor');}e.currentTarget.classList.toggle('active',!!document.fullscreenElement);});
  document.getElementById('downloadMarkdownBtn')?.addEventListener('click',()=>{if(currentMode==='modern'&&modernDirty)visualToMarkdown();const blob=new Blob([editor.value],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a'),name=(titleInput?.value||'uenote-note').replace(/[^\w-]+/g,'-').replace(/^-|-$/g,'');a.href=url;a.download=`${name||'uenote-note'}.md`;a.click();URL.revokeObjectURL(url);});

  // Restore a recoverable draft without silently overwriting the database version.
  try{const saved=JSON.parse(localStorage.getItem(draftKey)||'null');if(saved&&(saved.content!==editor.value||(titleInput&&saved.title!==titleInput.value))){if(confirm('A local draft was found. Restore it?')){editor.value=saved.content||'';if(titleInput&&saved.title)titleInput.value=saved.title;}else localStorage.removeItem(draftKey);}}catch(_){}
  editor.addEventListener('input',()=>{renderPreview();saveDraft();});titleInput?.addEventListener('input',saveDraft);
  form.addEventListener('submit',()=>{if(currentMode==='modern'&&modernDirty)visualToMarkdown();if(titleInput&&!titleInput.value.trim()){const line=(editor.value.split('\n').find(x=>x.trim())||'Untitled Note').replace(/^#{1,6}\s*/,'').replace(/[*_`~]/g,'').trim();titleInput.value=line.slice(0,180)||'Untitled Note';}try{localStorage.removeItem(draftKey);}catch(_){} });
  // Local Code Studio: lightweight IntelliSense + reusable language snippets.
  const codeInput=document.getElementById('codeStudioEditor');
  const codeLanguage=document.getElementById('codeLanguage');
  const suggestionBox=document.getElementById('codeSuggestions');
  const checkButton=document.getElementById('codeCheckBtn');
  const checkOutput=document.getElementById('codeCheckOutput');
  const codeStatus=document.getElementById('codeStudioStatus');
  let suggestionItems=[], suggestionIndex=0;
  const codeCompletions={
    cpp:[['#include','Header include'],['#include <iostream>','Standard input/output'],['#include <vector>','Dynamic array'],['std::cout','Console output'],['std::cin','Console input'],['std::string','String type'],['std::vector','Vector container'],['class','Class declaration'],['struct','Struct declaration'],['public:','Public access section'],['private:','Private access section'],['virtual','Virtual method'],['override','Override a virtual method'],['const','Constant qualifier'],['nullptr','Null pointer'],['std::unique_ptr','Unique ownership'],['std::shared_ptr','Shared ownership'],['for','For loop'],['if','If statement'],['switch','Switch statement'],['UE_LOG','Unreal log macro'],['UCLASS()','Unreal reflected class'],['UFUNCTION()','Unreal reflected function'],['UPROPERTY()','Unreal reflected property'],['GENERATED_BODY()','Unreal generated body']],
    python:[['def','Function definition'],['class','Class definition'],['__init__','Constructor'],['self','Instance reference'],['if','If statement'],['for','For loop'],['while','While loop'],['try','Exception handling'],['with','Context manager'],['import','Import module'],['from','Import selected names'],['return','Return value'],['print','Print output'],['list','List type'],['dict','Dictionary type'],['async def','Async function'],['await','Await async result'],['@property','Property decorator'],['@dataclass','Dataclass decorator']],
    js:[['function','Function declaration'],['const','Constant binding'],['let','Mutable binding'],['class','Class declaration'],['constructor','Class constructor'],['async','Async function'],['await','Await promise'],['import','ES module import'],['export','ES module export'],['console.log','Console output'],['document.querySelector','Select DOM element'],['addEventListener','Event listener'],['=>','Arrow function'],['try','Exception handling'],['Promise','Promise API'],['fetch','HTTP request']],
    csharp:[['using','Namespace import'],['namespace','Namespace declaration'],['class','Class declaration'],['public','Public access modifier'],['private','Private access modifier'],['protected','Protected access modifier'],['static','Static member'],['void','Void return type'],['string','String type'],['int','Integer type'],['var','Implicit local type'],['async Task','Async method'],['await','Await task'],['get; set;','Auto property'],['Console.WriteLine','Console output'],['override','Override base member'],['interface','Interface declaration'],['record','Record declaration']]
  };
  const codeTemplates={
    cpp:'class MyClass {\npublic:\n    MyClass() = default;\n\n    void DoSomething();\n};\n',
    python:'class MyClass:\n    def __init__(self):\n        pass\n\n    def run(self):\n        pass\n',
    js:'class MyClass {\n  constructor() {\n  }\n\n  run() {\n  }\n}\n',
    csharp:'public class MyClass\n{\n    public MyClass()\n    {\n    }\n\n    public void Run()\n    {\n    }\n}\n'
  };
  function currentCodeToken(){const before=codeInput.value.slice(0,codeInput.selectionStart);return (before.match(/[A-Za-z_#][\w#.:]*(?:<[^>]*>)?$/)||[''])[0];}
  function hideCodeSuggestions(){if(suggestionBox)suggestionBox.hidden=true;}
  function insertCodeCompletion(value){const token=currentCodeToken(),start=codeInput.selectionStart-token.length,end=codeInput.selectionEnd;codeInput.setRangeText(value,start,end,'end');codeInput.focus();hideCodeSuggestions();}
  function showCodeSuggestions(force=false){if(!codeInput||!suggestionBox)return;const lang=codeLanguage.value,token=currentCodeToken();if(!force&&token.length<2){hideCodeSuggestions();return;}const all=codeCompletions[lang]||[];const matches=all.filter(([value])=>!token||value.toLowerCase().startsWith(token.toLowerCase())).slice(0,12);if(force&&!matches.length)matches.push(...all.slice(0,10));suggestionItems=matches;suggestionIndex=0;suggestionBox.innerHTML='';matches.forEach(([value,description],index)=>{const button=document.createElement('button');button.type='button';button.className='code-suggestion'+(index===0?' active':'');const label=document.createElement('span');label.textContent=value;const detail=document.createElement('small');detail.textContent=description;button.append(label,detail);button.addEventListener('mousedown',event=>event.preventDefault());button.addEventListener('click',()=>insertCodeCompletion(value));suggestionBox.appendChild(button);});if(matches.length){suggestionBox.hidden=false;}else hideCodeSuggestions();}
  function acceptCodeSuggestion(){if(suggestionItems[suggestionIndex])insertCodeCompletion(suggestionItems[suggestionIndex][0]);}
  if(codeInput){
    codeInput.value=codeTemplates.cpp;
    codeInput.addEventListener('input',()=>showCodeSuggestions(false));
    codeInput.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.code==='Space'){event.preventDefault();showCodeSuggestions(true);return;}if(!suggestionBox.hidden&&event.key==='ArrowDown'){event.preventDefault();suggestionIndex=Math.min(suggestionIndex+1,suggestionItems.length-1);}else if(!suggestionBox.hidden&&event.key==='ArrowUp'){event.preventDefault();suggestionIndex=Math.max(0,suggestionIndex-1);}else if(!suggestionBox.hidden&&event.key==='Enter'){event.preventDefault();acceptCodeSuggestion();}else if(event.key==='Escape')hideCodeSuggestions();else if(event.key==='Tab'){event.preventDefault();const a=codeInput.selectionStart,b=codeInput.selectionEnd;codeInput.setRangeText('    ',a,b,'end');}});
    codeInput.addEventListener('blur',()=>setTimeout(hideCodeSuggestions,140));
  }
  codeLanguage?.addEventListener('change',()=>{const labels={cpp:'// C++20 · g++ / Clang',python:'# Python · syntax check',js:'// JavaScript · Node.js',csharp:'// C# · csc / Mono'};codeInput.placeholder=labels[codeLanguage.value]||'Write code…';if(!codeInput.value.trim()||Object.values(codeTemplates).includes(codeInput.value))codeInput.value=codeTemplates[codeLanguage.value];hideCodeSuggestions();if(checkOutput)checkOutput.hidden=true;});
  document.getElementById('codeSuggestBtn')?.addEventListener('click',()=>{codeInput.focus();showCodeSuggestions(true);});
  checkButton?.addEventListener('click',async()=>{const language=codeLanguage.value,code=codeInput.value;checkButton.disabled=true;checkButton.textContent='Checking…';checkOutput.hidden=false;checkOutput.className='code-check-output';checkOutput.textContent='Running a local syntax check…';try{const response=await fetch('/api/code/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language,code})});const data=await response.json();checkOutput.classList.add(data.ok?'is-ok':'is-error');checkOutput.textContent=(data.ok?'✓ Syntax check passed':'✕ Syntax check failed')+(data.compiler?' · '+data.compiler:'')+'\n\n'+(data.output||'No compiler output.');if(codeStatus)codeStatus.textContent=data.ok?'Syntax check passed':'Check reported an issue';}catch(error){checkOutput.classList.add('is-error');checkOutput.textContent='Could not reach the local Flask syntax-check endpoint. Make sure UENote is running.';if(codeStatus)codeStatus.textContent='Compiler endpoint unavailable';}finally{checkButton.disabled=false;checkButton.textContent='✓ Check syntax';}});
  document.getElementById('insertCodeNoteBtn')?.addEventListener('click',()=>{const lang=codeLanguage.value,code=codeInput.value.trim();if(!code){alert('Write some code first.');return;}insertMarkdown(`\n\n\`\`\`${lang}\n${code}\n\`\`\`\n\n`);if(codeStatus)codeStatus.textContent='Code block inserted into note';});

  renderPreview();
  const preferred=localStorage.getItem(modeKey);if(preferred==='modern')setMode('modern');else setMode('classic');
  if(editor.value.trim())setStatus('Ready');
})();
