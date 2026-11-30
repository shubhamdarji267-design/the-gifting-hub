(()=>{var e={};e.id=3,e.ids=[3],e.modules={2934:e=>{"use strict";e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{"use strict";e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{"use strict";e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},7704:(e,t,r)=>{"use strict";r.r(t),r.d(t,{GlobalError:()=>a.a,__next_app__:()=>u,originalPathname:()=>p,pages:()=>c,routeModule:()=>h,tree:()=>d}),r(5871),r(7372),r(5866);var s=r(3191),n=r(8716),i=r(7922),a=r.n(i),o=r(5231),l={};for(let e in o)0>["default","tree","pages","GlobalError","originalPathname","__next_app__","routeModule"].indexOf(e)&&(l[e]=()=>o[e]);r.d(t,l);let d=["",{children:["admin",{children:["__PAGE__",{},{page:[()=>Promise.resolve().then(r.bind(r,5871)),"C:\\Users\\test\\Downloads\\New\\the-gifting-hub-launch-prep\\tgh-launch-prep\\app\\admin\\page.tsx"]}]},{metadata:{icon:[],apple:[],openGraph:[],twitter:[],manifest:"/manifest.webmanifest"}}]},{layout:[()=>Promise.resolve().then(r.bind(r,7372)),"C:\\Users\\test\\Downloads\\New\\the-gifting-hub-launch-prep\\tgh-launch-prep\\app\\layout.tsx"],"not-found":[()=>Promise.resolve().then(r.t.bind(r,5866,23)),"next/dist/client/components/not-found-error"],metadata:{icon:[],apple:[],openGraph:[],twitter:[],manifest:"/manifest.webmanifest"}}],c=["C:\\Users\\test\\Downloads\\New\\the-gifting-hub-launch-prep\\tgh-launch-prep\\app\\admin\\page.tsx"],p="/admin/page",u={require:r,loadChunk:()=>Promise.resolve()},h=new s.AppPageRouteModule({definition:{kind:n.x.APP_PAGE,page:"/admin/page",pathname:"/admin",bundlePath:"",filename:"",appPaths:[]},userland:{loaderTree:d}})},3390:(e,t,r)=>{Promise.resolve().then(r.bind(r,4062))},7006:(e,t,r)=>{Promise.resolve().then(r.bind(r,6968)),Promise.resolve().then(r.bind(r,4054))},8033:(e,t,r)=>{Promise.resolve().then(r.t.bind(r,2994,23)),Promise.resolve().then(r.t.bind(r,6114,23)),Promise.resolve().then(r.t.bind(r,9727,23)),Promise.resolve().then(r.t.bind(r,9671,23)),Promise.resolve().then(r.t.bind(r,1868,23)),Promise.resolve().then(r.t.bind(r,4759,23))},6968:(e,t,r)=>{"use strict";r.d(t,{default:()=>i});var s=r(326),n=r(7577);function i(){let[e,t]=(0,n.useState)([]),[r,i]=(0,n.useState)(""),[a,o]=(0,n.useState)("");async function l(e){o(e.id),i("");try{let r=await fetch("/api/admin/inventory",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:e.id,stock:e.stock,reason:"Admin stock adjustment"})}),s=await r.json();if(!r.ok)throw Error(s.error);t(t=>t.map(t=>t.id===e.id?s.product:t))}catch(e){i(e.message)}finally{o("")}}return(0,s.jsxs)("section",{className:"card",style:{marginTop:22},children:[s.jsx("h2",{children:"Inventory Management"}),s.jsx("p",{className:"muted",children:"Update available stock. Products at 5 units or below are low-stock items."}),r&&s.jsx("p",{style:{color:"#ff9b8f"},children:r}),e.map(e=>(0,s.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 90px 90px",gap:10,alignItems:"center",padding:"12px 0",borderBottom:"1px solid #382c1c"},children:[(0,s.jsxs)("div",{children:[s.jsx("strong",{children:e.name}),(0,s.jsxs)("div",{className:"muted",children:["₹",e.price," \xb7 ",e.stock<=5?"LOW STOCK":"In stock"]})]}),s.jsx("input",{"aria-label":"Stock for "+e.name,className:"field",style:{margin:0},type:"number",min:"0",value:e.stock,onChange:r=>t(t=>t.map(t=>t.id===e.id?{...t,stock:Number(r.target.value)}:t))}),s.jsx("button",{className:"btn",disabled:a===e.id,onClick:()=>l(e),children:a===e.id?"…":"Save"})]},e.id))]})}},4054:(e,t,r)=>{"use strict";r.d(t,{default:()=>c});var s=r(326),n=r(7577),i=r(7389);let a=["NEW","ACCEPTED","PROCESSING","SHIPPED","DELIVERED","CANCELLED"];function o(e){return String(e??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]||e)}function l(e){let t=(Array.isArray(e.items)?e.items:[]).map((e,t)=>`
    <tr>
      <td>${t+1}</td>
      <td>
        <strong>${o(e.name||e.slug||"Product")}</strong>
        ${e.message?`<br><small>Message: ${o(e.message)}</small>`:""}
      </td>
      <td>1</td>
      <td>₹${Number(e.price||0).toFixed(2)}</td>
    </tr>
  `).join(""),r=e.created_at?new Date(e.created_at).toLocaleDateString("en-IN"):new Date().toLocaleDateString("en-IN"),s=window.open("","_blank","width=900,height=750");if(!s){alert("Please allow pop-ups to print the invoice.");return}s.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${o(e.order_number)}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: Arial, sans-serif;
          color: #222;
          margin: 0;
          padding: 35px;
          background: #fff;
        }
        .invoice {
          max-width: 800px;
          margin: auto;
          border: 1px solid #ddd;
          padding: 35px;
        }
        .header {
          background: #111;
          color: #d6b46a;
          padding: 25px;
          text-align: center;
        }
        .brand {
          font-size: 27px;
          font-weight: bold;
          letter-spacing: 3px;
        }
        .tagline {
          font-size: 11px;
          color: #fff;
          margin-top: 8px;
          letter-spacing: 2px;
        }
        h2 { margin-top: 28px; }
        .gold-line {
          height: 3px;
          background: #c7a45b;
          margin: 20px 0;
        }
        .details {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          margin: 25px 0;
        }
        .details div { width: 50%; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 25px;
        }
        th {
          background: #171717;
          color: #e0bd72;
          text-align: left;
        }
        th, td {
          padding: 12px 10px;
          border: 1px solid #ddd;
          font-size: 13px;
        }
        .total {
          text-align: right;
          margin-top: 25px;
          font-size: 20px;
          font-weight: bold;
        }
        .footer {
          text-align: center;
          margin-top: 55px;
          border-top: 1px solid #ddd;
          padding-top: 20px;
          color: #777;
          font-size: 12px;
        }
        small { color: #666; }
        @media print {
          body { padding: 0; }
          .invoice { border: none; }
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <div class="brand">THE GIFTING HUB</div>
          <div class="tagline">PERSONALISED GIFTS • MADE WITH LOVE</div>
        </div>

        <h2>INVOICE</h2>
        <div class="gold-line"></div>

        <div class="details">
          <div>
            <strong>Bill To:</strong><br><br>
            ${o(e.customer_name)}<br>
            ${o(e.customer_phone)}<br>
            ${o(e.customer_email)}<br>
            ${o(e.shipping_address)}<br>
            ${o(e.city)} - ${o(e.pincode)}
          </div>
          <div>
            <strong>Invoice No:</strong> ${o(e.order_number)}<br><br>
            <strong>Invoice Date:</strong> ${o(r)}<br><br>
            <strong>Payment Method:</strong> ${o(e.payment_method)}<br><br>
            <strong>Payment Status:</strong> ${o(e.payment_status)}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product Description</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>${t}</tbody>
        </table>

        <div class="total">
          Grand Total: ₹${Number(e.total_amount||0).toFixed(2)}
        </div>

        <div class="footer">
          <strong>Thank You For Shopping With Us!</strong><br><br>
          THE GIFTING HUB<br>
          Personalised Gifts • Made With Love
        </div>
      </div>
      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `),s.document.close()}function d(e){let t=String(e.customer_phone||"").replace(/\D/g,"");if(10===t.length&&(t="91"+t),t.length<10||t.length>15){alert("Customer mobile number is not valid.");return}let r=Array.isArray(e.items)?e.items.map(e=>e.name||e.slug||"Product").join(", "):"Order Products",s=`Hello ${e.customer_name||"Customer"}!

Thank you for shopping with THE GIFTING HUB.

Your order has been received successfully.

Order Number: ${e.order_number||"-"}
Products: ${r}
Total Amount: ₹${Number(e.total_amount||0).toLocaleString("en-IN")}
Order Status: ${e.order_status||"NEW"}

Thank you!
THE GIFTING HUB
Personalised Gifts • Made With Love`;window.open("https://wa.me/"+t+"?text="+encodeURIComponent(s),"_blank")}function c({initialOrders:e}){(0,i.useRouter)();let[t,r]=(0,n.useState)(e),[o,c]=(0,n.useState)(""),[p,u]=(0,n.useState)(""),[h,m]=(0,n.useState)(null),[g,x]=(0,n.useState)(""),[b,f]=(0,n.useState)("ALL"),[y,v]=(0,n.useState)(!1),[j,w]=(0,n.useState)("");async function N(){if(!("Notification"in window)){u("Browser notifications are not supported.");return}try{let e=await Notification.requestPermission();"granted"===e?(v(!0),u("New order notifications enabled!")):u("Please allow notifications in your browser settings.")}catch(e){u("Could not enable browser notifications.")}}(0,n.useRef)(new Set(e.map(e=>e.id)));let C=t.filter(e=>{let t=g.toLowerCase().trim(),r=!t||String(e.order_number||"").toLowerCase().includes(t)||String(e.id||"").toLowerCase().includes(t)||String(e.customer_name||"").toLowerCase().includes(t)||String(e.customer_phone||"").toLowerCase().includes(t),s="ALL"===b||String(e.order_status||"").toUpperCase()===b;return r&&s});async function S(e,s){let n=t.find(t=>t.id===e);if(n){if(String(n.order_status||"").toUpperCase()===s)return;c(e),u("");try{let t="/api/admin/orders/"+encodeURIComponent(e),i=await fetch(t,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_status:s})}),a=await i.json();if(!i.ok)throw Error(a.error||"Update failed");r(t=>t.map(t=>t.id===e?{...t,order_status:s}:t)),h?.id===e&&m({...h,order_status:s}),u("Order status updated successfully."),function(e,t){let r=String(e.customer_phone||"").replace(/\D/g,"");if(10===r.length&&(r="91"+r),r.length<10||r.length>15){alert("Order updated, but customer mobile number is not valid.");return}let s=`Hello ${e.customer_name||"Customer"}!

${{NEW:"Your order has been received successfully.",ACCEPTED:"Your order has been confirmed successfully.",PROCESSING:"Your order is now being prepared.",SHIPPED:"Great news! Your order has been dispatched.",DELIVERED:"Your order has been delivered successfully. Thank you!",CANCELLED:"Your order has been cancelled."}[t]||"Your order status has been updated."}

Order Number: ${e.order_number||"-"}
Order Status: ${t}
Total Amount: ₹${Number(e.total_amount||0).toLocaleString("en-IN")}

Thank you for shopping with THE GIFTING HUB.

Personalised Gifts • Made With Love`;window.open("https://wa.me/"+r+"?text="+encodeURIComponent(s),"_blank")}(n,s)}catch(e){u(e.message||"Something went wrong.")}finally{c("")}}}async function _(){await fetch("/api/admin/logout",{method:"POST"}),location.href="/admin/login"}return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"},children:[s.jsx("p",{className:"muted",children:"Latest 100 orders \xb7 Auto refresh: 15 seconds"}),(0,s.jsxs)("div",{style:{display:"flex",gap:10,flexWrap:"wrap"},children:[s.jsx("button",{className:"btn",onClick:N,children:y?"Notifications Enabled ✓":"Enable Notifications \uD83D\uDD14"}),s.jsx("button",{className:"btn secondary",onClick:_,children:"Logout"})]})]}),p&&s.jsx("p",{role:"status",children:p}),j&&(0,s.jsxs)("div",{className:"card",style:{border:"1px solid #c7a45b",padding:15,marginBottom:15},children:["\uD83D\uDD14 ",j,s.jsx("button",{className:"btn secondary",style:{marginLeft:12},onClick:()=>w(""),children:"Dismiss"})]}),(0,s.jsxs)("div",{className:"card",children:[s.jsx("h2",{children:"Search & Filter Orders"}),s.jsx("input",{className:"field",type:"text",placeholder:"Search Order ID, Customer Name or Mobile...",value:g,onChange:e=>x(e.target.value),style:{marginBottom:12}}),s.jsx("label",{children:"Filter by Order Status"}),(0,s.jsxs)("select",{className:"field",value:b,onChange:e=>f(e.target.value),style:{marginBottom:12},children:[s.jsx("option",{value:"ALL",children:"All Orders"}),a.map(e=>s.jsx("option",{value:e,children:e},e))]}),s.jsx("button",{className:"btn secondary",onClick:function(){x(""),f("ALL")},children:"Clear Filters"})]}),(0,s.jsxs)("div",{className:"card",children:[(0,s.jsxs)("h2",{children:["Recent Orders (",C.length,")"]}),0===C.length&&s.jsx("p",{className:"muted",children:"No matching orders found."}),C.map(e=>(0,s.jsxs)("div",{style:{padding:"16px 0",borderBottom:"1px solid #493a25"},children:[s.jsx("b",{children:e.order_number})," \xb7 ",e.customer_name," \xb7 ₹",e.total_amount,(0,s.jsxs)("p",{className:"muted",children:[e.customer_phone," \xb7 ",e.city," \xb7 ",e.payment_method," / ",e.payment_status]}),(0,s.jsxs)("p",{className:"muted",children:[e.shipping_address,", ",e.pincode]}),(0,s.jsxs)("div",{style:{display:"flex",gap:10,flexWrap:"wrap",margin:"10px 0"},children:[s.jsx("button",{className:"btn secondary",onClick:()=>m(e),children:"View Details"}),s.jsx("button",{className:"btn",onClick:()=>l(e),children:"Download / Print Invoice PDF"}),s.jsx("button",{className:"btn",style:{background:"#25D366",color:"#fff"},onClick:()=>d(e),children:"WhatsApp Confirmation"})]}),s.jsx("label",{children:"Order Status"}),(0,s.jsxs)("select",{className:"field",value:e.order_status,disabled:o===e.id,onChange:t=>S(e.id,t.target.value),children:[!a.includes(String(e.order_status||"").toUpperCase())&&s.jsx("option",{value:e.order_status,children:e.order_status}),a.map(e=>s.jsx("option",{value:e,children:e},e))]})]},e.id))]}),h&&s.jsx("div",{onClick:()=>m(null),style:{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:1e3,display:"flex",alignItems:"center",justifyContent:"center",padding:16},children:(0,s.jsxs)("div",{className:"card",onClick:e=>e.stopPropagation(),style:{width:"100%",maxWidth:550,maxHeight:"85vh",overflowY:"auto",background:"#171717",border:"1px solid #c7a45b",padding:24},children:[(0,s.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[s.jsx("h2",{children:"Order Details"}),s.jsx("button",{className:"btn secondary",onClick:()=>m(null),children:"Close"})]}),s.jsx("h3",{style:{color:"#d6b46a"},children:"THE GIFTING HUB"}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Order Number:"})," ",h.order_number]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Customer:"})," ",h.customer_name]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Phone:"})," ",h.customer_phone]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Email:"})," ",h.customer_email||"-"]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Address:"})," ",h.shipping_address]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"City:"})," ",h.city]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Pincode:"})," ",h.pincode]}),s.jsx("hr",{}),s.jsx("h3",{children:"Products"}),(Array.isArray(h.items)?h.items:[]).map((e,t)=>(0,s.jsxs)("div",{style:{padding:12,borderBottom:"1px solid #493a25"},children:[s.jsx("b",{children:e.name||e.slug}),(0,s.jsxs)("p",{children:["Price: ₹",e.price]}),(0,s.jsxs)("p",{children:["Message: ",e.message||"-"]})]},t)),s.jsx("hr",{}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Total Amount:"})," ₹",h.total_amount]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Payment Method:"})," ",h.payment_method]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Payment Status:"})," ",h.payment_status]}),(0,s.jsxs)("p",{children:[s.jsx("b",{children:"Order Status:"})," ",h.order_status]}),s.jsx("button",{className:"btn",onClick:()=>l(h),children:"Download / Print Invoice PDF"}),s.jsx("button",{className:"btn",style:{background:"#25D366",color:"#fff",marginTop:10},onClick:()=>d(h),children:"WhatsApp Confirmation"})]})})]})}},4062:(e,t,r)=>{"use strict";function s(){return null}r.d(t,{default:()=>s}),r(7577)},5871:(e,t,r)=>{"use strict";r.r(t),r.d(t,{default:()=>c,dynamic:()=>l,revalidate:()=>d});var s=r(9510),n=r(5662),i=r(8570);let a=(0,i.createProxy)(String.raw`C:\Users\test\Downloads\New\the-gifting-hub-launch-prep\tgh-launch-prep\components\AdminOrders.tsx#default`),o=(0,i.createProxy)(String.raw`C:\Users\test\Downloads\New\the-gifting-hub-launch-prep\tgh-launch-prep\components\AdminInventory.tsx#default`),l="force-dynamic",d=0;async function c(){let e=[],t="",r=0;try{let t=(0,n.p)(),{data:s,error:i}=await t.from("orders").select("*").order("created_at",{ascending:!1});if(i)throw i;r=(e=s??[]).length,console.log("ADMIN DATABASE COUNT:",r),console.log("ADMIN ORDER NUMBERS:",e.map(e=>e.order_number))}catch(e){console.error("ADMIN ORDERS ERROR:",t=e instanceof Error?e.message:"Unknown database error")}let i=e.filter(e=>["new","pending"].includes(String(e.order_status??"").toLowerCase())).length,l=e.filter(e=>"processing"===String(e.order_status??"").toLowerCase()).length,d=e.filter(e=>"delivered"===String(e.order_status??"").toLowerCase()).length,c=e.reduce((e,t)=>e+Number(t.total_amount??t.total??0),0),p=[{title:"Total Orders",value:r},{title:"Pending Orders",value:i},{title:"Processing Orders",value:l},{title:"Delivered Orders",value:d},{title:"Total Sales",value:`₹${c.toLocaleString("en-IN")}`}];return(0,s.jsxs)("main",{className:"wrap section",children:[s.jsx("a",{href:"/",children:"← Store"}),s.jsx("h1",{children:"Admin Dashboard"}),s.jsx("p",{className:"muted",children:"Manage orders for The Gifting Hub."}),s.jsx("h2",{children:"Dashboard Summary"}),s.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))",gap:"16px",marginBottom:"24px"},children:p.map(e=>(0,s.jsxs)("div",{className:"card",style:{padding:"20px",border:"1px solid #b99a45",background:"#111",color:"#fff"},children:[s.jsx("p",{style:{color:"#c9a84c",marginBottom:"8px"},children:e.title}),s.jsx("h2",{style:{margin:0,color:"#fff"},children:e.value})]},e.title))}),t&&(0,s.jsxs)("div",{className:"card",children:[s.jsx("h3",{children:"Database Error"}),s.jsx("p",{children:t})]}),s.jsx(a,{initialOrders:e}),s.jsx(o,{})]})}},7372:(e,t,r)=>{"use strict";r.r(t),r.d(t,{default:()=>a,metadata:()=>i});var s=r(9510);r(7272);let n=(0,r(8570).createProxy)(String.raw`C:\Users\test\Downloads\New\the-gifting-hub-launch-prep\tgh-launch-prep\components\ServiceWorkerRegister.tsx#default`),i={title:"The Gifting Hub | Personalised Gifts",description:"Make every moment memorable with personalised gifts.",applicationName:"The Gifting Hub",appleWebApp:{capable:!0,statusBarStyle:"black-translucent",title:"Gifting Hub"},formatDetection:{telephone:!1}};function a({children:e}){return s.jsx("html",{lang:"en",children:(0,s.jsxs)("body",{children:[e,s.jsx(n,{})]})})}},5662:(e,t,r)=>{"use strict";r.d(t,{p:()=>n});var s=r(6619);function n(){let e="https://pzxjufzhqqjkspvqrskg.supabase.co".trim();if(!e||!e.startsWith("https://"))throw Error("Supabase Project URL is missing or invalid");let t=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!e||!t)throw Error("Supabase server environment variables are missing");return(0,s.eI)(e,t,{auth:{persistSession:!1}})}},7272:()=>{}};var t=require("../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),s=t.X(0,[948,619,471],()=>r(7704));module.exports=s})();