// Supplement a rejected publication check. The authoritative parsers still
// decide whether a document can be published, including pricing and media rights.
export function publicationIssuePaths(kind:string,document:unknown,failures:string[]){
  type Row=Record<string,unknown>;
  const row=(value:unknown):Row=>value&&typeof value==='object'&&!Array.isArray(value)?value as Row:{};
  const list=(value:unknown)=>Array.isArray(value)?value.map(row):[];
  const issues=new Set<string>();
  const text=(value:unknown)=>typeof value==='string'&&!!value.trim();
  function translated(value:unknown,path:string){
    const pair=row(value);
    if(!text(pair.vi)||!text(pair.ko))issues.add(path);
  }
  const d=row(document);
  if(!text(d.destination))issues.add('destination');
  translated(d.name,'name');
  if(kind!=='golf')translated(d.summary,'summary');
  translated(d.overview,'overview');
  if(!text(d.coverId))issues.add('coverId');
  if(kind==='daily'){
    const tour=row(d.dailyTour);
    if(!tour.durationMinutes)issues.add('durationMinutes');
    list(d.gallery).forEach((item,i)=>{
      translated(item.alt,'gallery.'+i+'.alt');
      if(!text(item.rightsProof))issues.add('gallery.'+i+'.rightsProof');
    });
    for(const name of ['highlights','includes','excludes']){
      list(tour[name]).forEach((item,i)=>translated(item,name+'.'+i));
    }
    const tiers=list(tour.tiers);
    if(!tiers.some(t=>t.active!==false&&t.role==='adult'&&Number(t.min)>=1))issues.add('tiers');
    for(const [name,keys] of Object.entries({itinerary:['title','description'],policies:['title','description'],
      faq:['question','answer'],tiers:['title','policy'],pickupZones:['title']})){
      list(tour[name]).forEach((item,i)=>{
        if(name==='tiers'&&item.active===false)return;
        for(const key of keys)translated(item[key],name+'.'+i+'.'+key);
      });
    }
  }
  if(kind==='golf'){
    const course=row(d.course),facts=row(course.facts);
    if(![9,18].includes(Number(facts.holes)))issues.add('facts.holes');
    if(!facts.par)issues.add('facts.par');
    translated(facts.terrain,'facts.terrain');
    translated(row(course.location).address,'location.address');
    list(course.facilities).forEach((item,i)=>translated(item.title,'facilities.'+i+'.title'));
    const packages=list(course.packages);
    if(!packages.some(item=>item.active!==false))issues.add('packages');
    packages.forEach((item,i)=>{
      if(item.active===false)return;
      translated(item.title,'packages.'+i+'.title');
      if(!row(item.price).amount)issues.add('packages.'+i+'.price');
      for(const key of ['includes','excludes'])list(item[key]).forEach((pair,j)=>translated(pair,'packages.'+i+'.'+key+'.'+j));
    });
    list(course.servicePolicy).forEach((item,i)=>{
      for(const key of ['title','description'])translated(item[key],'servicePolicy.'+i+'.'+key);
    });
    list(course.commonExclusions).forEach((pair,i)=>translated(pair,'commonExclusions.'+i));
  }
  for(const path of failures){
    if(kind==='golf'&&issues.size&&['translation','facts','cover','key'].includes(path))continue;
    issues.add(path);
  }
  return issues.size?[...issues]:['document'];
}
