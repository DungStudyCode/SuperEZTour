async (page) => {
  const origin = 'https://localhost:3443';
  if (new URL(page.url()).origin !== origin) throw Error('Open https://localhost:3443 first');
  const isolated = await page.context().browser().newContext();
  const customer = await isolated.newPage();
  await customer.goto(origin + '/account', {waitUntil:'commit'});
  await customer.locator('.ac-workspace').waitFor();
  await customer.evaluate(async () => {
    const deps = performance.getEntriesByType('resource').map(entry => entry.name);
    const dep = name => deps.find(url => url.includes('/deps/' + name + '.js?'));
    const {default:React} = await import(dep('react'));
    const {default:ReactDOM} = await import(dep('react-dom_client'));
    const {MemoryRouter,Routes,Route} = await import(dep('react-router-dom'));
    const {LanguageProvider,useLanguage} = await import(deps.find(url=>new URL(url).pathname==='/src/context/LanguageContext.jsx'));
    const {ConsultationProvider} = await import(deps.find(url=>new URL(url).pathname==='/src/context/ConsultationContext.jsx'));
    const {default:AccountWorkspace} = await import('/src/features/customer-account/AccountWorkspace.jsx');
    const {default:AccountDialog} = await import('/src/features/customer-account/AccountDialog.jsx');
    const {CustomerAccountProvider} = await import(deps.find(url=>new URL(url).pathname==='/src/features/customer-account/CustomerAccount.jsx'));
    const h = React.createElement;
    const tripId = 'auth01b-review-trip';
    const profile = {name:'Min Seo',email:'min.seo@example.invalid',phone:'+82 10 0000 0000',revision:1};
    const now = '2026-12-12T08:00:00Z';
    const seed = {id:tripId,name:'Đà Nẵng',updatedAt:new Date().toISOString(),items:[],destinationIds:[]};
    let confirmProfile = false;
    const adapter = {
      read:async () => state,
      perform:async (kind,data) => {
        if (kind !== 'profile' || !confirmProfile) throw Error('No customer operation confirmed');
        state = {...state,data:{...state.data,profile:{...state.data.profile,name:data.get('name'),phone:data.get('phone'),revision:state.data.profile.revision+1}}};
      },
    };
    let state = {kind:'ready',data:{
      profile, mergeEligibleIds:[tripId],
      sessions:[{id:'s1',device:'Chrome · Windows',current:true,lastActiveAt:now},{id:'s2',device:'Safari · iPhone',lastActiveAt:now}],
      requests:[{id:'r1',title:'Đà Nẵng · 4 ngày',statusLabel:'—',createdAt:now,summary:'Đà Nẵng – Hội An'}],
    }};
    let previousTripStorage;
    const storageKey = 'superez_my_trip_v1';
    function Review() {
      const {setLanguage} = useLanguage();
      const [revision,refresh] = React.useReducer(v=>v+1,0);
      const [screen,setScreen] = React.useState(null);
      window.auth01bCustomer = {
        language:setLanguage,
        screen:setScreen,
        state:kind=>{state={...state,kind};refresh();},
        confirmProfile:value=>{confirmProfile=value;},
        restore:()=>{if(previousTripStorage===null)localStorage.removeItem(storageKey);else localStorage.setItem(storageKey,previousTripStorage);},
      };
      return h(CustomerAccountProvider,{verifiedProfile:state.kind==='ready'?profile:null,onSignOut:()=>window.auth01bCustomer.state('guest')},
        h(Routes,{key:revision},h(Route,{path:'/account/:section?/:requestId?',element:h(AccountWorkspace,{adapter})})),
        screen && h(AccountDialog,{panel:screen,profile,email:profile.email,actions:{show:setScreen,close:()=>setScreen(null),signOut:()=>setScreen(null)}}));
    }
    previousTripStorage = localStorage.getItem(storageKey);
    const stored = JSON.parse(previousTripStorage || '{"schemaVersion":1,"activeTripId":null,"trips":[],"legacyImport":{"state":"pending","importedKeys":[]}}');
    stored.trips = [...stored.trips.filter(trip=>trip.id!==tripId),seed];
    localStorage.setItem(storageKey,JSON.stringify(stored));
    addEventListener('pagehide',()=>window.auth01bCustomer?.restore(),{once:true});
    const container=document.createElement('div');
    container.id='auth01b-customer-review';
    document.getElementById('root').hidden=true;
    document.body.append(container);
    ReactDOM.createRoot(container).render(h(MemoryRouter,{initialEntries:['/account/profile']},h(LanguageProvider,null,h(ConsultationProvider,null,h(Review)))));
  });
  const admin = await isolated.newPage();
  await admin.goto(origin + '/admin/customers', {waitUntil:'commit'});
  await admin.locator('h1').first().waitFor();
  await admin.evaluate(async () => {
    const deps = performance.getEntriesByType('resource').map(entry=>entry.name);
    const dep = name=>deps.find(url=>url.includes('/deps/'+name+'.js?'));
    const {default:React}=await import(dep('react'));
    const {default:ReactDOM}=await import(dep('react-dom_client'));
    const {MemoryRouter,Routes,Route}=await import(dep('react-router-dom'));
    const {QueryClient,QueryClientProvider}=await import(dep('@tanstack_react-query'));
    const {LocaleProvider,LanguageSwitcher,useLocale}=await import(deps.find(url=>new URL(url).pathname==='/admin/src/app/locale.tsx'));
    const {default:Customers}=await import('/admin/src/features/customers/Customers.tsx');
    const h=React.createElement;
    const now='2026-12-12T08:00:00Z';
    const data=[
      {id:'c1',name:'Min Seo',email:'min.seo@example.invalid',phone:'+82 10 0000 0000',method:'KAKAO',registeredAt:now,lastLoginAt:now,status:'active',emailVerified:true,canManage:true,
       trips:[{id:'t1',name:'Đà Nẵng',updatedAt:now}],consultationRequests:[{id:'r1',leadId:'r1',title:'Đà Nẵng · 4 ngày',createdAt:now}],history:[{id:'h1',description:'Đăng nhập',occurredAt:now}]},
      {id:'c2',name:'Ji Woo',method:'EMAIL',registeredAt:now,status:'locked',emailVerified:false,canManage:false},
    ];
    let savedActions=[];
    const adapter={
      cacheKey:'auth01b-ui-review',
      list:async ({search,status,method,verification,page})=>{
        const rows=data.filter(row=>(!search || [row.name,row.email,row.phone].some(value=>value?.toLowerCase().includes(search.toLowerCase())))
          && (!status || row.status===status) && (!method || row.method===method)
          && (!verification || row.emailVerified===(verification==='verified')));
        return {items:rows.slice(page-1,page),hasNext:rows.length>page};
      },
      detail:async id=>data.find(row=>row.id===id) || Promise.reject(Error('Unknown customer')),
      perform:async (id,action)=>{
        const row=data.find(item=>item.id===id);
        if(!row?.canManage || action.kind==='revoke') throw Error('No operation confirmed');
        savedActions=[...savedActions,action.kind];
        row.status=action.kind==='lock'?'locked':'active';
      },
    };
    const cache=new QueryClient({defaultOptions:{queries:{retry:false}}});
    function Review() {
      const {setLocale}=useLocale();
      window.auth01bAdmin={language:setLocale,actions:()=>savedActions};
      return h('main',{id:'auth01b-admin-review',className:'pad'},
        h(LanguageSwitcher),
        h(Routes,null,h(Route,{path:'/customers/:customerId?',element:h(Customers,{adapter})})));
    }
    const container=document.createElement('div');
    document.getElementById('root').hidden=true;
    document.body.append(container);
    ReactDOM.createRoot(container).render(h(QueryClientProvider,{client:cache},h(MemoryRouter,{initialEntries:['/customers']},h(LocaleProvider,null,h(Review)))));
  });
  await customer.locator(".ac-content").waitFor();
  await admin.locator("#auth01b-admin-review table").waitFor();
  return {customer:customer.url(),admin:admin.url()};
}

