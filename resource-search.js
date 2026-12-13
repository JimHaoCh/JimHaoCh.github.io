/* Cross-category search for Bioflumen & Xensor Lab.
   Standalone, no external JavaScript, no remote AI, no tracking and no account. */
(() => {
  "use strict";
  const GROUPS = [
    ["微流體", "微流道", "微流控", "微流", "microfluidics", "microfluidic", "microchannel", "microfluid"],
    ["壓降", "壓損", "流阻", "水力阻力", "壓差", "pressure drop", "hydraulic resistance", "flow resistance"],
    ["雷諾", "reynolds", "reynolds number", "層流", "laminar"],
    ["液滴", "droplet", "滴液", "微液滴", "乳化", "emulsion"],
    ["擴散", "diffusion", "混合", "mixing", "mixers"],
    ["白血球", "血球", "白血球分類", "wbc", "leukocyte", "blood cell", "hematology", "血液學"],
    ["菌落", "菌落計數", "細菌計數", "cfu", "colony", "colonies", "colony counting"],
    ["微生物", "細菌", "菌種", "病原菌", "microbiology", "bacteria", "bacterial"],
    ["藥敏", "抗藥性", "抗生素感受性", "ast", "antimicrobial susceptibility", "antibiotic resistance", "mic"],
    ["革蘭氏", "革蘭", "gram stain", "gram staining", "gram"],
    ["細胞計數", "cell counting", "counting chamber", "hemocytometer", "hemocytometre", "計數盤"],
    ["細胞存活率", "trypan blue", "viability", "台盼藍", "細胞活性"],
    ["pcr", "qPCR", "核酸擴增", "聚合酶連鎖", "擴增"],
    ["引子", "引子設計", "primer", "primers", "primer design", "寡核酸", "oligonucleotide"],
    ["核酸", "dna", "rna", "分子生物", "molecular biology"],
    ["蛋白質", "protein", "蛋白結構", "pdb", "alphafold"],
    ["比色", "顏色", "色彩", "colorimetry", "colorimetric", "rgb", "吸光度", "absorbance"],
    ["感測器", "感測", "sensor", "sensing", "biosensor", "生物感測"],
    ["電化學", "electrochemical", "electrochemistry", "電極", "electrode", "potentiostat"],
    ["光學", "螢光", "fluorescence", "optics", "optical", "顯微鏡", "顯微影像", "顯微", "影像分析", "microscopy", "imagej"],
    ["電泳", "凝膠", "gel", "electrophoresis", "lateral flow", "側向層析", "lfa"],
    ["海報", "學術海報", "poster", "模板", "template", "簡報", "presentation", "ppt"],
    ["國考", "考古題", "歷屆試題", "moex", "national exam", "licensing", "醫檢師"],
    ["3d cad", "cad", "機構設計", "微影", "製程", "光罩", "gds", "cnc", "mold"],
    ["遊戲", "game", "趣味", "解謎", "學遊"],
    ["細胞", "cell", "cell biology", "細胞器", "organelle"],
    ["細胞醫檢師", "細胞病理", "細胞診斷", "細胞學", "細胞抹片", "cytology", "cytopathology", "cytotechnologist", "pap smear"],
    ["胚胎師", "人工生殖", "胚胎培養", "試管嬰兒", "臨床胚胎", "embryology", "embryologist", "fertility", "ivf", "assisted reproduction"],
    ["數位病理", "組織病理", "組織學", "虛擬玻片", "digital pathology", "histology", "pathology", "whole slide"],
    ["輸血醫學", "血庫", "交叉試驗", "transfusion", "blood bank", "immunohematology"],
    ["流式細胞", "流式細胞儀", "免疫表型", "flow cytometry", "facs", "immunophenotyping"],
    ["臨床遺傳", "基因變異", "變異判讀", "clingen", "clinvar", "variant interpretation"],
    ["細胞遺傳", "染色體", "核型", "核型分析", "cytogenetics", "karyotype", "karyotyping", "fish"],
    ["組織技術", "組織染色", "組織切片", "histotechnology", "histotechnologist", "microtomy", "ihc"],
    ["睡眠技師", "睡眠檢查", "多項睡眠生理檢查", "睡眠", "sleep technologist", "psg", "polysomnography"],
    ["新生兒篩檢", "乾血點", "新生兒", "newborn screening", "dbs", "lc-ms/ms", "臨床質譜"],
    ["移植配對", "hLA", "組織相容", "移植免疫", "hla typing", "histocompatibility"],
    ["細胞治療", "細胞製備", "gmp", "cell therapy", "cell manufacturing", "car-t"],
    ["法醫", "鑑識", "法醫dna", "forensic dna", "str profiling", "human identification"],
    ["醫療器材法規", "醫材法規", "體外診斷", "臨床試驗", "ivd regulatory", "gcp", "clinical trial", "regulatory affairs"],
    ["心電圖", "心律", "心電圖判讀", "十二導程", "12導程", "ecg", "ekg", "electrocardiogram", "arrhythmia", "heart rhythm"],
    ["腦波", "腦電圖", "癲癇波形", "腦波判讀", "eeg", "electroencephalography", "seizure", "electrode montage"],
    ["肺功能", "肺功能檢查", "肺活量", "流量容積", "pft", "spirometry", "pulmonary function", "flow volume", "fev1", "fvc", "tlc"],
    ["動脈血氣", "血氣分析", "酸鹼", "abg", "arterial blood gas", "paco2", "bicarbonate"],
    ["聽力檢查", "聽力圖", "純音測聽", "聽力計", "audiometry", "audiogram", "hearing test", "pure tone"],
    ["基礎辨識", "入門練習", "初學者", "foundation", "foundations", "beginner", "beginner ecg", "basic ecg"],
    ["臨床案例", "案例判讀", "病例題", "cases", "clinical cases", "ecg quiz", "eeg quiz"],
    ["動態模擬", "互動模擬", "模擬器", "simulation", "simulator", "dynamic rhythm", "interactive eeg"],
    ["公開資料庫", "公開資料", "研究資料庫", "公開研究資料庫", "open database", "dataset", "datasets", "research data", "repository"],
    ["流式資料", "流式數據", "fcs", "flowrepository", "immport", "immunespace", "cytof", "cytometry data"],
    ["單細胞資料", "單細胞資料庫", "scRNA-seq", "h5ad", "cellxgene", "human cell atlas"],
    ["公開影像資料", "顯微影像資料", "bioimage archive", "image data resource", "idr", "tcia"],
    ["公開抗藥資料", "mic distribution", "antimicrobial resistance database", "ncbi ast", "card"],
    ["生理訊號資料庫", "波形資料", "physionet", "ptb-xl", "ecg dataset", "physiological signals"],
    ["血球影像資料庫", "紅血球影像", "白血球影像", "WBC dataset", "RBC segmentation", "raabin", "bbbc", "all-idb"],
    ["代謝體", "代謝物", "代謝體學", "metabolomics", "metabolome", "metabolites", "LC-MS", "GC-MS", "NMR"],
    ["高內涵影像", "cell painting", "cellpainting", "morphological profiling", "high content microscopy"],
    ["空間轉錄體", "空間多體", "spatial transcriptomics", "visium", "xenium", "hubmap"],
    ["藥物活性", "藥物靶點", "bioactivity", "drug target", "chembl", "ic50"],
    ["微生物群", "微生物群資料", "microbiome", "metagenomics", "silva", "mgnify"],
    ["腦波原始資料", "腦波資料庫", "openneuro", "nemar", "dandi", "bids", "nwb"],
    ["公共衛生抗藥性", "全球抗藥性", "who glass", "ecdc", "surveillance", "antibiotic use"]
  ];
  const CATEGORIES = {
    exam: "國考與專業學習", career: "專科職涯與進階學習", imaging: "顯微、細胞與影像分析",
    diagnostics: "微生物與檢驗判讀", clinical: "臨床專科技術與檢驗判讀", molecular: "分子檢驗與生物資訊", databases: "公開研究資料庫",
    engineering: "微流體與工程設計", templates: "簡報與海報",
    apps: "科學研究學遊App"
  };
  const TYPES = {
    web: "線上即用", app: "手機 App", software: "安裝軟體",
    reference: "專業資料", download: "下載資源"
  };
  const CATEGORY_EN = {
    exam: "Exam preparation", career: "Specialist careers", imaging: "Microscopy and imaging",
    diagnostics: "Microbiology and diagnostics", clinical: "Clinical techniques", molecular: "Molecular testing",
    databases: "Research databases", engineering: "Microfluidics and engineering", templates: "Research templates", apps: "Science apps"
  };
  const TYPE_EN = {web:"Web tools", app:"Mobile apps", software:"Software", reference:"References", download:"Downloads"};
  const norm = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, " ").trim();
  const safeURL = value => {
    const url = String(value || "").trim();
    return /^https:\/\//i.test(url) || /^\/(?!\/)/.test(url) ? url : "";
  };
  const stopWords = ["我想要", "我想", "我要", "幫我", "有沒有", "有什麼", "可以", "如何", "怎麼", "請問", "哪裡", "尋找", "請幫我", "推薦", "我要用", "想找", "想要找", "一個", "工具", "軟體", "網站", "我", "找", "用", "算"];
  const aliasGroups = GROUPS.map(terms => terms.map(norm));
  // Short scientific abbreviations must match whole tokens: AST must not match BLAST, MIC must not match microfluidics.
  const hasTerm = (text,term) => /^[a-z0-9]{2,4}$/.test(term) ? text.split(/[^a-z0-9]+/).includes(term) : text.includes(term);
  const keyParts = item => ({
    title: norm(item.title), subtitle: norm(item.subtitle), tags: norm(item.tags),
    description: norm(item.description) + " " + norm(item.description_en),
    provider: norm(item.provider)
  });
  function editDistanceOne(a,b) {
    if (Math.abs(a.length-b.length)>1 || Math.min(a.length,b.length)<4) return false;
    let i=0,j=0,errors=0;
    while(i<a.length && j<b.length) {
      if(a[i]===b[j]) {i++; j++; continue;}
      if(++errors>1) return false;
      if(a.length>b.length) i++;
      else if(a.length<b.length) j++;
      else {i++;j++;}
    }
    return true;
  }
  function searchScore(item, query, selectedCategory, selectedType) {
    if(selectedCategory!=="all" && item.category!==selectedCategory) return -1;
    if(selectedType!=="all" && item.type!==selectedType) return -1;
    if(!query) return 1;
    const q=norm(query), fields=item._searchParts;
    const exactSegments=[fields.title,fields.subtitle,fields.tags,fields.description,fields.provider];
    const clean=stopWords.reduce((v,w) => v.replaceAll(w," "),q).replace(/\s+/g," ").trim();
    let score=0;
    if(hasTerm(fields.title,q)) score+=170;
    if(hasTerm(fields.subtitle,q)) score+=120;
    if(hasTerm(fields.tags,q)) score+=80;
    if(hasTerm(fields.description,q)) score+=45;
    if(clean.length>=2 && clean!==q) {
      if(hasTerm(fields.title,clean)) score+=100;
      if(hasTerm(fields.subtitle,clean)) score+=80;
      if(hasTerm(fields.tags,clean)) score+=45;
      if(hasTerm(fields.description,clean)) score+=28;
    }
    const matchedGroups=aliasGroups.filter(group => group.some(term => term.length>=2 && (hasTerm(q,term) || (term.includes(q) && q.length>=3))));
    let hits=0;
    for (const group of matchedGroups) {
      let weight=0;
      for (const term of group) {
        if(term.length<2) continue;
        if(hasTerm(fields.title,term)) weight=Math.max(weight,75);
        if(hasTerm(fields.subtitle,term) || hasTerm(fields.tags,term)) weight=Math.max(weight,60);
        if(hasTerm(fields.description,term)) weight=Math.max(weight,28);
      }
      if(weight) {score+=weight;hits++;}
      const requested=group.filter(term=>term.length>=2 && hasTerm(q,term));
      let specific=0;
      for(const term of requested){
        if(hasTerm(fields.title,term))specific=Math.max(specific,34);
        else if(hasTerm(fields.subtitle,term) || hasTerm(fields.tags,term))specific=Math.max(specific,27);
        else if(hasTerm(fields.description,term))specific=Math.max(specific,10);
      }
      score+=specific;
    }
    if(matchedGroups.length>1) {
      score+=hits===matchedGroups.length ? 65 : -22*(matchedGroups.length-hits);
    }
    const englishTerms=(q.match(/[a-z][a-z0-9-]{2,}/g)||[]).filter(t=>!["the","for","and","app","how","what","tool","tools","use","find","with"].includes(t));
    for(const term of englishTerms) {
      if(hasTerm(fields.title,term))score+=55;
      else if(hasTerm(fields.subtitle,term)||hasTerm(fields.tags,term))score+=36;
      else if(hasTerm(fields.description,term))score+=14;
      else if(fields.title.split(/[^a-z0-9]+/).some(word=>editDistanceOne(term,word)))score+=20;
    }
    const hanChunks=(clean.match(/[\u3400-\u9fff]{2,}/g)||[]);
    for(const chunk of hanChunks) {
      if(fields.title.includes(chunk))score+=55;
      else if(fields.subtitle.includes(chunk) || fields.tags.includes(chunk))score+=36;
      else if(fields.description.includes(chunk))score+=16;
      else if(chunk.length>=4) {
        const grams=[...chunk].slice(0,-1).map((c,i)=>c+chunk[i+1]);
        const matched=grams.filter(g=>exactSegments.some(segment=>segment.includes(g))).length;
        if(matched>=2)score+=Math.min(28,matched*5);
      }
    }
    return score;
  }
  function create(tag,className,textValue) {
    const element=document.createElement(tag);
    if(className) element.className=className;
    if(textValue!==undefined)element.textContent=textValue;
    return element;
  }
  function link(label,url,extraClass) {
    const safe=safeURL(url);
    if(!safe)return null;
    const a=create("a",extraClass || "",label+" ↗");
    a.href=safe;
    if(safe.startsWith("https://")){a.target="_blank";a.rel="noopener noreferrer external";}
    return a;
  }
  function createCard(item) {
    const article=create("article","resource-search-card");
    const top=create("div","resource-search-card-top");
    top.append(create("span","resource-search-category",(CATEGORIES[item.category]||"線上資源")+" / "+(CATEGORY_EN[item.category]||"Resources")));
    top.append(create("span","resource-search-type",(TYPES[item.type]||"資源")+" / "+(TYPE_EN[item.type]||"Resources")));
    article.append(top);
    article.append(create("h3","resource-search-title",item.title));
    if(item.subtitle && norm(item.subtitle)!==norm(item.title))article.append(create("p","resource-search-subtitle",item.subtitle));
    if(item.description)article.append(create("p","resource-search-description",item.description));
    if(item.description_en && norm(item.description_en)!==norm(item.description)){
      const english=create("p","resource-search-description resource-search-description-en",item.description_en);
      english.lang="en";
      article.append(english);
    }
    if(item.provider)article.append(create("p","resource-search-provider",item.provider));
    const actions=create("div","resource-search-actions");
    if(item.type==="app"){
      if(item.android_url){const a=link("Google Play",item.android_url,"resource-search-action");if(a)actions.append(a);}
      if(item.ios_url){const a=link("App Store",item.ios_url,"resource-search-action");if(a)actions.append(a);}
      const related=link("查看 App 分類 / App category",item.path,"resource-search-secondary");
      if(related)actions.append(related);
    }else{
      const actionType={web:"開啟工具 / Open tool",software:"查看軟體 / View software",reference:"開啟資源 / Open resource",download:"取得資源 / Get resource"}[item.type] || "開啟 / Open";
      const primary=link(actionType,item.url,"resource-search-action");
      if(primary)actions.append(primary);
      if(item.path && item.path!==item.url){
        const secondary=link("查看分類 / Browse category",item.path,"resource-search-secondary");
        if(secondary)actions.append(secondary);
      }
    }
    article.append(actions);
    return article;
  }
  const init=async()=>{
    const input=document.getElementById("resource-search-input");
    const category=document.getElementById("resource-search-category");
    const type=document.getElementById("resource-search-type");
    const results=document.getElementById("resource-search-results");
    const status=document.getElementById("resource-search-status");
    const more=document.getElementById("resource-search-more");
    const clear=document.getElementById("resource-search-clear");
    const retry=document.getElementById("resource-search-retry");
    const suggestions=document.querySelectorAll("[data-resource-query]");
    if(!input||!category||!type||!results||!status||!more||!clear) return;
    let rows=[],shown=8,loadState="idle";
    function setStatus(zh,en){
      const english=create("span","",en);
      english.lang="en";
      status.replaceChildren(create("span","",zh),english);
    }
    function render(append=false){
      const query=input.value.trim();
      const active=!!query || category.value!=="all" || type.value!=="all";
      clear.hidden=!active;
      if(!append)results.replaceChildren();
      if(!append)more.hidden=true;
      results.setAttribute("aria-busy",String(loadState==="loading"));
      if(retry)retry.hidden=loadState!=="error";
      if(loadState==="error"){
        setStatus("搜尋資料暫時無法載入。可重試，或使用下方分類瀏覽。","Search data could not be loaded. Retry or browse the categories below.");
        return;
      }
      if(loadState!=="ready"){
        setStatus("正在載入檢索資料…","Loading search data…");
        return;
      }
      if(!active){
        setStatus("輸入需求，或點選下方常見搜尋範例。","Enter a task or choose an example search.");
        return;
      }
      const found=rows.map(item=>({item,score:searchScore(item,query,category.value,type.value)}))
        .filter(x=>query ? x.score>0 : x.score>=0)
        .sort((a,b)=>b.score-a.score || a.item.title.localeCompare(b.item.title,"zh-Hant"));
      if(found.length){
        setStatus("找到 "+found.length+" 項資源，顯示 "+Math.min(shown,found.length)+" 項，依相關性排序。",
          "Showing "+Math.min(shown,found.length)+" of "+found.length+" resources, ranked by relevance.");
      }else{
        setStatus("找不到符合目前條件的資源，請縮短關鍵字或調整分類。","No resources match the current filters. Try a shorter query or adjust the filters.");
      }
      const start=append?results.childElementCount:0;
      for(const entry of found.slice(start,shown))results.append(createCard(entry.item));
      more.hidden=found.length<=shown;
      if(!more.hidden)more.textContent="顯示更多 / Show more ("+(found.length-shown)+" 項 / remaining)";
    }
    const update=()=>{shown=8;render();};
    input.addEventListener("input",update);
    category.addEventListener("change",update);
    type.addEventListener("change",update);
    more.addEventListener("click",event=>{
      const nextIndex=results.childElementCount;
      const hadFocus=document.activeElement===more;
      shown+=8;
      render(true);
      // Retain existing cards and give keyboard users a route into the new results.
      const next=results.children[nextIndex];
      if(next && (event.detail===0 || (more.hidden && hadFocus))){
        next.tabIndex=-1;
        next.focus();
      }
    });
    clear.addEventListener("click",()=>{input.value="";category.value="all";type.value="all";update();input.focus();});
    suggestions.forEach(button=>button.addEventListener("click",()=>{
      input.value=button.dataset.resourceQuery || "";
      update();
    }));
    async function loadRows(){
      if(loadState==="loading")return;
      loadState="loading";
      render();
      try{
        const response=await fetch("/resources/search-index.json?v=20261102-databases2",{cache:"no-cache"});
        if(!response.ok)throw new Error("HTTP "+response.status);
        const data=await response.json();
        if(!Array.isArray(data))throw new Error("Search index malformed");
        const ids=new Set();
        rows=data.filter(x=>x && x.title && safeURL(x.url) && CATEGORIES[x.category] && TYPES[x.type])
          .filter(x=>{const id=String(x.id || x.url);if(ids.has(id))return false;ids.add(id);return true;})
          .map(x=>({...x,_searchParts:keyParts(x)}));
        loadState="ready";
      }catch(err){
        loadState="error";
      }
      render();
    }
    retry?.addEventListener("click",()=>{
      status.tabIndex=-1;
      status.focus({preventScroll:true});
      loadRows();
    });
    await loadRows();
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
