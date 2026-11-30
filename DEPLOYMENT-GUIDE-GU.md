# THE GIFTING HUB — Temporary Hosting Preparation (Gujarati)

આ પ્રોજેક્ટને પહેલા temporary HTTPS URL પર ટેસ્ટ કરી શકાય છે. Custom domain હમણાં જરૂરી નથી. Hosting account, Supabase project અને Razorpay test credentials માલિકે પોતે બનાવવાના રહેશે.

## જરૂરી accounts
1. Vercel account — Next.js website host કરવા.
2. Supabase account — database અને customer authentication માટે.
3. Razorpay account — પહેલાં Test Mode keys; live keys માત્ર સંપૂર્ણ testing પછી.
4. WhatsApp Cloud API અને Resend — notifications માટે, જો આ સુવિધા ચાલુ કરવી હોય.

## Local setup
1. Node.js 20 અથવા વધુ નવું version install કરો.
2. આ folder માં terminal ખોલો અને `npm install` ચલાવો.
3. `.env.example` ની copy બનાવી `.env.local` નામ આપો.
4. Supabase માં નવો project બનાવો અને README માં આપેલા ક્રમ પ્રમાણે `supabase/schema.sql`, પછી `phase5-migration.sql`, `phase6-migration.sql`, `phase7-migration.sql` ચલાવો.
5. `.env.local` માં Supabase URL અને keys મૂકો. Service-role key ક્યારેય `NEXT_PUBLIC_` નામથી ન રાખશો.
6. Admin password અને ઓછામાં ઓછો 32-character random session secret બનાવો.
7. `npm run build` ચલાવો. Build સફળ થયા પછી `npm run dev` થી local test કરો.

## Temporary Vercel deployment
1. આ source folder ને private GitHub repository માં push કરો.
2. Vercel માં New Project → તે repository Import કરો.
3. Framework preset Next.js રાખો.
4. `.env.example` માંથી જરૂરી environment variables Vercel Project Settings → Environment Variables માં ઉમેરો.
5. પહેલાં Razorpay Test Mode keys જ વાપરો.
6. Deploy કરો. Vercel આપતું `https://....vercel.app` URL હાલનું temporary website address રહેશે.
7. `NEXT_PUBLIC_SITE_URL` ને આ Vercel URL સાથે સેટ કરી ફરી deploy કરો.
8. Supabase Auth માં આ URL અને `/account` redirect URL allow-list માં ઉમેરો.

## Pre-launch test checklist
- Home page, product list અને mobile layout.
- Photo upload, crop/zoom/rotate અને customization preview.
- Cart, COD order, order confirmation.
- Razorpay test success, failure, pending, duplicate webhook.
- Admin login, order status, stock updates, invoice.
- Customer magic-link login, profile અને order history.
- WhatsApp/email provider credentials, consent, template approval અને delivery.
- Supabase RLS, backups, file upload limits, rate limits અને secret handling.
- Privacy policy, Terms, shipping, cancellation, returns/refunds અને GST invoice review.

## મહત્વની મર્યાદાઓ
- આ guide hosting માટે છે; આથી website આપમેળે deploy થતી નથી.
- Vercel/Supabase/Razorpay/WhatsApp accounts અને credentials user ના હોવા જરૂરી છે.
- iOS build માટે macOS + Xcode અને Apple Developer account જરૂરી છે. Android build માટે Android Studio/SDK જરૂરી છે.
- હાલના README માં દર્શાવ્યા મુજબ આ starter project ને production-ready માનતા પહેલાં full build, security review અને end-to-end tests જરૂરી છે.
- Live payments શરૂ કરતા પહેલાં Razorpay webhook signature verification અને database-side order/payment state handling ને review/test કરાવો.
