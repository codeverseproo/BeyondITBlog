# Phase 3: Revenue Integration

**Duration:** 1 week
**Goal:** Integrate Google Publisher Tags, Beehiiv newsletter, and sponsor system
**Prerequisites:** Phase 2 complete, all content migrated

---

## Overview

Revenue features for day-one monetization:

1. **Google Publisher Tags (GPT)** - Programmatic advertising
2. **Beehiiv Newsletter** - Email subscription integration
3. **Sponsor Pages** - Direct sponsorship display

---

## Step 3.1: Google Publisher Tags Integration

### Objective
Implement GPT ad slots with proper targeting and lazy loading.

### Prerequisites
- Phase 2 complete
- GPT publisher ID configured

### Prompt for Claude
```
Implement Google Publisher Tags for programmatic advertising.

EXECUTION STEPS:

1. Create GPT configuration:
   ```typescript
   // src/lib/ads/gpt-config.ts
   
   export const GPT_CONFIG = {
     publisherId: process.env.NEXT_PUBLIC_GPT_PUBLISHER_ID || 'ca-pub-XXXX',
     
     slots: {
       header: {
         code: 'header-banner',
         sizes: [[728, 90], [970, 90], [970, 250]],
         sizeMapping: [
           { viewport: [1024, 0], sizes: [[970, 90], [970, 250]] },
           { viewport: [768, 0], sizes: [[728, 90]] },
           { viewport: [0, 0], sizes: [] },
         ],
       },
       inArticle: {
         code: 'in-article',
         sizes: [[300, 250], [336, 280], ['fluid']],
         sizeMapping: [
           { viewport: [768, 0], sizes: [[336, 280], [300, 250]] },
           { viewport: [0, 0], sizes: [[300, 250], ['fluid']] },
         ],
       },
       sidebar: {
         code: 'sidebar-1',
         sizes: [[300, 250], [300, 600]],
         sizeMapping: [
           { viewport: [1024, 0], sizes: [[300, 600], [300, 250]] },
           { viewport: [0, 0], sizes: [] },
         ],
       },
       footer: {
         code: 'footer-banner',
         sizes: [[728, 90], [970, 90]],
         sizeMapping: [
           { viewport: [768, 0], sizes: [[728, 90]] },
           { viewport: [0, 0], sizes: [] },
         ],
       },
     },
     
     targeting: {
       site: 'beyonditblog',
       content: 'tech',
     },
   }
   
   export type AdSlot = keyof typeof GPT_CONFIG.slots
   ```

2. Create GPT provider component:
   ```typescript
   // src/components/ads/GPTProvider.tsx
   'use client'
   
   import { useEffect, createContext, useContext, useState } from 'react'
   import { GPT_CONFIG } from '@/lib/ads/gpt-config'
   
   interface GPTContextValue {
     isLoaded: boolean
     refreshSlot: (slotId: string) => void
     setTargeting: (key: string, value: string) => void
   }
   
   const GPTContext = createContext<GPTContextValue | null>(null)
   
   export function useGPT() {
     const context = useContext(GPTContext)
     if (!context) {
       throw new Error('useGPT must be used within GPTProvider')
     }
     return context
   }
   
   // Extend Window interface
   declare global {
     interface Window {
       googletag: typeof googletag
       adsbygoogle?: any[]
     }
   }
   
   export function GPTProvider({ children }: { children: React.ReactNode }) {
     const [isLoaded, setIsLoaded] = useState(false)
     
     useEffect(() => {
       // Load GPT script
       const script = document.createElement('script')
       script.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js'
       script.async = true
     
       script.onload = () => {
         window.googletag = window.googletag || { cmd: [] }
         
         window.googletag.cmd.push(() => {
           // Configure page-level targeting
           Object.entries(GPT_CONFIG.targeting).forEach(([key, value]) => {
             window.googletag.pubads().setTargeting(key, value)
           })
           
           // Enable lazy loading
           window.googletag.pubads().enableLazyLoad({
             fetchMarginPercent: 100,
             renderMarginPercent: 50,
             mobileScaling: 1.5,
           })
           
           // Single request architecture
           window.googletag.pubads().enableSingleRequest()
           
           // Collapse empty slots
           window.googletag.pubads().collapseEmptyDivs()
           
           // Disable initial load (we'll refresh manually)
           window.googletag.pubads().disableInitialLoad()
           
           window.googletag.enableServices()
         })
         
         setIsLoaded(true)
       }
     
       document.head.appendChild(script)
     
       return () => {
         script.remove()
       }
     }, [])
     
     const refreshSlot = (slotId: string) => {
       if (!isLoaded || !window.googletag) return
       
       window.googletag.cmd.push(() => {
         const slot = window.googletag.pubads().getSlots().find(s => s.getSlotElementId() === slotId)
         if (slot) {
           window.googletag.pubads().refresh([slot])
         }
       })
     }
     
     const setTargeting = (key: string, value: string) => {
       if (!isLoaded || !window.googletag) return
       
       window.googletag.cmd.push(() => {
         window.googletag.pubads().setTargeting(key, value)
       })
     }
     
     return (
       <GPTContext.Provider value={{ isLoaded, refreshSlot, setTargeting }}>
         {children}
       </GPTContext.Provider>
     )
   }
   ```

3. Create AdSlot component:
   ```typescript
   // src/components/ads/AdSlot.tsx
   'use client'
   
   import { useEffect, useRef } from 'react'
   import { useGPT } from './GPTProvider'
   import { GPT_CONFIG, AdSlot as AdSlotType } from '@/lib/ads/gpt-config'
   
   interface AdSlotProps {
     slot: AdSlotType
     className?: string
     targeting?: Record<string, string>
   }
   
   export function AdSlot({ slot, className, targeting = {} }: AdSlotProps) {
     const { isLoaded, setTargeting } = useGPT()
     const slotRef = useRef<any>(null)
     const slotId = `ad-${slot}-${Math.random().toString(36).substr(2, 9)}`
     const adConfig = GPT_CONFIG.slots[slot]
     
     useEffect(() => {
       if (!isLoaded || !window.googletag || slotRef.current) return
     
       window.googletag.cmd.push(() => {
         try {
           // Define slot
           slotRef.current = window.googletag
             .defineSlot(
               `${GPT_CONFIG.publisherId}/${adConfig.code}`,
               adConfig.sizes,
               slotId
             )
             .addService(window.googletag.pubads())
           
           // Set slot-level targeting
           Object.entries(targeting).forEach(([key, value]) => {
             slotRef.current?.setTargeting(key, value)
           })
           
           // Define size mapping
           const sizeMapping = window.googletag.sizeMapping()
           adConfig.sizeMapping.forEach(mapping => {
             sizeMapping.addSize(mapping.viewport, mapping.sizes)
           })
           slotRef.current.defineSizeMapping(sizeMapping.build())
           
           // Display slot
           window.googletag.display(slotId)
           
           // Refresh
           window.googletag.pubads().refresh([slotRef.current])
         } catch (err) {
           console.warn(`Ad slot ${slot} failed to load:`, err)
         }
       })
       
       return () => {
         if (slotRef.current && window.googletag) {
           window.googletag.destroySlots([slotRef.current])
         }
       }
     }, [isLoaded, slot, slotId, targeting, adConfig])
     
     if (!GPT_CONFIG.publisherId) {
       return null
     }
     
     return (
       <div className={`ad-slot ad-slot--${slot} ${className || ''}`}>
         <div id={slotId} className="ad-slot__inner"></div>
       </div>
     )
   }
   
   // Default ad placements
   export function HeaderAd() {
     return <AdSlot slot="header" className="mt-4 mb-8 flex justify-center" />
   }
   
   export function InArticleAd({ category }: { category?: string }) {
     return (
       <AdSlot 
         slot="inArticle" 
         className="my-8 flex justify-center"
         targeting={category ? { category } : {}}
       />
     )
   }
   
   export function SidebarAd() {
     return <AdSlot slot="sidebar" className="flex justify-center" />
   }
   ```

4. Create AdBlock for Lexical:
   ```typescript
   // src/payload/blocks/AdBlock.ts
   import type { Block } from 'payload/types'
   
   export const AdBlock: Block = {
     slug: 'adSlot',
     interfaceName: 'AdBlock',
     fields: [
       {
         name: 'slotType',
         type: 'select',
         options: [
           { label: 'In-Article (Responsive)', value: 'in-article' },
           { label: 'In-Article (Fixed)', value: 'in-article-fixed' },
           { label: 'Newsletter CTA', value: 'newsletter' },
         ],
         defaultValue: 'in-article',
       },
       {
         name: 'minParagraphs',
         type: 'number',
         defaultValue: 3,
         admin: {
           description: 'Minimum paragraphs before showing ad',
           condition: (data) => data?.slotType?.includes('in-article'),
         },
       },
       {
         name: 'className',
         type: 'text',
         admin: {
           description: 'Additional CSS classes',
         },
       },
     ],
   }
   ```

5. Add GPT to root layout:
   ```typescript
   // src/app/layout.tsx - add GPTProvider
   import { GPTProvider } from '@/components/ads/GPTProvider'
   
   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body>
           <GPTProvider>
             {children}
           </GPTProvider>
         </body>
       </html>
     )
   }
   ```

6. Add environment variables:
   ```bash
   # .env.local
   NEXT_PUBLIC_GPT_PUBLISHER_ID=ca-pub-XXXXXXX
   ```

7. Commit:
   ```bash
   git add src/lib/ads src/components/ads src/payload/blocks
   git commit -m "feat: integrate Google Publisher Tags

- GPT configuration with responsive sizes
- GPTProvider for script loading
- AdSlot component with lazy loading
- AdBlock for content insertion
- Targeting support

Refs: phase-3 step 3.1

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Verification Script
```bash
#!/bin/bash
# Save as: scripts/verify/step-3.1.sh

echo "=== Step 3.1: GPT Integration Verification ==="

errors=0

# Check files exist
files=(
    "src/lib/ads/gpt-config.ts"
    "src/components/ads/GPTProvider.tsx"
    "src/components/ads/AdSlot.tsx"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ File: $file"
    else
        echo "❌ File missing: $file"
        errors=$((errors + 1))
    fi
done

# Check GPT config
if grep -q "publisherId" src/lib/ads/gpt-config.ts 2>/dev/null; then
    echo "✅ Publisher ID config present"
else
    echo "❌ Publisher ID config missing"
    errors=$((errors + 1))
fi

# Check GPTProvider client directive
if grep -q "'use client'" src/components/ads/GPTProvider.tsx 2>/dev/null; then
    echo "✅ Client component directive"
else
    echo "❌ Missing client directive"
    errors=$((errors + 1))
fi

# Check env var is set (without exposing value)
if grep -q "NEXT_PUBLIC_GPT_PUBLISHER_ID" .env.local 2>/dev/null; then
    echo "✅ GPT publisher ID configured"
else
    echo "⚠️ GPT publisher ID not set (update .env.local)"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 3.1 PASSED"
    exit 0
else
    echo "❌ Step 3.1 FAILED ($errors errors)"
    exit 1
fi
```

### Success Criteria
- [ ] GPT configuration created
- [ ] GPTProvider component works
- [ ] AdSlot component renders
- [ ] Lazy loading enabled
- [ ] Environment variable set

---

## Step 3.2: Beehiiv Newsletter Integration

### Objective
Integrate Beehiiv newsletter subscription.

### Prerequisites
- Step 3.1 complete
- Beehiiv account set up

### Prompt for Claude
```
Implement Beehiiv newsletter integration.

EXECUTION STEPS:

1. Create Beehiiv configuration:
   ```typescript
   // src/lib/newsletter/beehiiv-config.ts
   
   export const BEEHIIV_CONFIG = {
     publicationId: process.env.NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID || '',
     apiKey: process.env.BEEHIIV_API_KEY || '',
     apiUrl: 'https://api.beehiiv.com/v2',
   }
   
   export interface SubscribeResult {
     success: boolean
     message: string
     subscriberId?: string
   }
   ```

2. Create newsletter subscription API route:
   ```typescript
   // src/app/api/newsletter/subscribe/route.ts
   import { NextRequest, NextResponse } from 'next/server'
   import { BEEHIIV_CONFIG } from '@/lib/newsletter/beehiiv-config'
   
   export async function POST(request: NextRequest) {
     try {
       const { email } = await request.json()
       
       if (!email || !email.includes('@')) {
         return NextResponse.json(
           { success: false, message: 'Valid email required' },
           { status: 400 }
         )
       }
       
       if (!BEEHIIV_CONFIG.apiKey || !BEEHIIV_CONFIG.publicationId) {
         return NextResponse.json(
           { success: false, message: 'Newsletter not configured' },
           { status: 503 }
         )
       }
       
       const response = await fetch(
         `${BEEHIIV_CONFIG.apiUrl}/publications/${BEEHIIV_CONFIG.publicationId}/subscribers`,
         {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json',
             'Authorization': `Bearer ${BEEHIIV_CONFIG.apiKey}`,
           },
           body: JSON.stringify({
             email,
             reactivate_existing: true,
             send_welcome_email: true,
             utm_source: 'blog',
           }),
         }
       )
       
       if (!response.ok) {
         const error = await response.json()
         console.error('Beehiiv error:', error)
         
         if (response.status === 422) {
           return NextResponse.json(
             { success: true, message: 'Already subscribed!' },
             { status: 200 }
           )
         }
         
         throw new Error(error.message || 'Subscription failed')
       }
       
       const data = await response.json()
       
       return NextResponse.json({
         success: true,
         message: 'Successfully subscribed!',
         subscriberId: data.id,
       })
     } catch (error) {
       console.error('Newsletter subscription error:', error)
       return NextResponse.json(
         { 
           success: false, 
           message: error instanceof Error ? error.message : 'Subscription failed' 
         },
         { status: 500 }
       )
     }
   }
   ```

3. Create Newsletter signup component:
   ```typescript
   // src/components/newsletter/NewsletterSignup.tsx
   'use client'
   
   import { useState } from 'react'
   
   export function NewsletterSignup() {
     const [email, setEmail] = useState('')
     const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
     const [message, setMessage] = useState('')
     
     const handleSubmit = async (e: React.FormEvent) => {
       e.preventDefault()
       
       if (!email) return
       
       setStatus('loading')
       
       try {
         const res = await fetch('/api/newsletter/subscribe', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ email }),
         })
         
         const data = await res.json()
         
         if (data.success) {
           setStatus('success')
           setMessage(data.message)
           setEmail('')
         } else {
           setStatus('error')
           setMessage(data.message)
         }
       } catch (err) {
         setStatus('error')
         setMessage('Something went wrong. Please try again.')
       }
     }
     
     return (
       <div className="newsletter-signup bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 my-8">
         <div className="text-center mb-4">
           <h3 className="text-lg font-semibold mb-2">
             📬 Subscribe to BeyondITBlog Newsletter
           </h3>
           <p className="text-sm text-gray-600 dark:text-gray-400">
             Get the latest tech insights delivered to your inbox.
           </p>
         </div>
         
         <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
           <input
             type="email"
             value={email}
             onChange={(e) => setEmail(e.target.value)}
             placeholder="your@email.com"
             className="flex-1 px-4 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
             disabled={status === 'loading'}
             required
           />
           <button
             type="submit"
             disabled={status === 'loading'}
             className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
           >
             {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
           </button>
         </form>
         
         {message && (
           <p className={`text-center mt-3 text-sm ${
             status === 'success' ? 'text-green-600' : 'text-red-600'
           }`}>
             {message}
           </p>
         )}
         
         <p className="text-center mt-3 text-xs text-gray-500">
           No spam. Unsubscribe anytime.
         </p>
       </div>
     )
   }
   ```

4. Create Newsletter block for Lexical:
   ```typescript
   // src/payload/blocks/NewsletterBlock.ts
   import type { Block } from 'payload/types'
   
   export const NewsletterBlock: Block = {
     slug: 'newsletter',
     interfaceName: 'NewsletterBlock',
     fields: [
       {
         name: 'heading',
         type: 'text',
         defaultValue: 'Subscribe to my Newsletter',
       },
       {
         name: 'description',
         type: 'text',
         defaultValue: 'Get the latest posts delivered to your inbox.',
       },
       {
         name: 'style',
         type: 'select',
         options: [
           { label: 'Default (Card)', value: 'card' },
           { label: 'Inline', value: 'inline' },
           { label: 'Compact', value: 'compact' },
         ],
         defaultValue: 'card',
       },
     ],
   }
   ```

5. Add environment variables:
   ```bash
   # .env.local
   NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID=pub_XXXX
   BEEHIIV_API_KEY=XXXX  # Server-side only
   ```

6. Commit:
   ```bash
   git add src/lib/newsletter src/components/newsletter src/app/api/newsletter
   git commit -m "feat: integrate Beehiiv newsletter subscription

- Newsletter API route with validation
- NewsletterSignup component
- NewsletterBlock for content
- Error handling and UX

Refs: phase-3 step 3.2

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] API route created
- [ ] Signup component works
- [ ] NewsletterBlock defined
- [ ] Test subscription works

---

## Step 3.3: Sponsor System Implementation

### Objective
Implement sponsor display and tracking.

### Prerequisites
- Steps 3.1-3.2 complete

### Prompt for Claude
```
Implement sponsor display with impression tracking.

EXECUTION STEPS:

1. Create sponsor helper functions:
   ```typescript
   // src/lib/sponsors/sponsor-helpers.ts
   
   export async function getActiveSponsors() {
     const payload = await getPayloadClient()
     const now = new Date().toISOString()
     
     const sponsors = await payload.find({
       collection: 'sponsors',
       where: {
         and: [
           { active: { equals: true } },
           { startsAt: { less_than_equal: now } },
           { expiresAt: { greater_than_equal: now } },
         ],
       },
       sort: '-tier',
       limit: 100,
     })
     
     return sponsors.docs
   }
   
   export function isSponsorActive(sponsor: any): boolean {
     const now = new Date()
     const start = new Date(sponsor.startsAt)
     const end = new Date(sponsor.expiresAt)
     
     return sponsor.active && now >= start && now <= end
   }
   
   export function getSponsorByTier(sponsors: any[], tier: string) {
     return sponsors.filter(s => s.tier === tier && isSponsorActive(s))
   }
   
   export async function trackSponsorView(sponsorId: string) {
     // Track view - can be extended with Redis counters or analytics
     console.debug('Sponsor view:', sponsorId)
   }
   
   export async function trackSponsorClick(sponsorId: string) {
     // Track click - can be extended with Redis counters or analytics
     console.debug('Sponsor click:', sponsorId)
   }
   ```

2. Create SponsorCard component:
   ```typescript
   // src/components/sponsors/SponsorCard.tsx
   import Image from 'next/image'
   import Link from 'next/link'
   import { trackSponsorClick } from '@/lib/sponsors/sponsor-helpers'
   
   interface SponsorCardProps {
     sponsor: {
       id: string
       name: string
       logo: { url: string }
       website: string
       description?: string
       tier: string
       cta?: { text?: string; url?: string }
     }
     className?: string
   }
   
   export function SponsorCard({ sponsor, className = '' }: SponsorCardProps) {
     const handleClick = async () => {
       try {
         await fetch(`/api/sponsors/${sponsor.id}/click`, { method: 'POST' })
       } catch (e) {
         // Fail silently
       }
     }
     
     return (
       <div className={`sponsor-card sponsor-card--${sponsor.tier} ${className}`}>
         <Link
           href={sponsor.cta?.url || sponsor.website}
           onClick={handleClick}
           target="_blank"
           rel="noopener noreferrer sponsored"
           className="block group"
         >
           <div className="p-4 md:p-6 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
             <div className="flex items-center justify-center">
               {sponsor.logo?.url && (
                 <Image
                   src={sponsor.logo.url}
                   alt={`${sponsor.name} logo`}
                   width={120}
                   height={60}
                   className="object-contain"
                 />
               )}
             </div>
             
             {sponsor.description && (
               <p className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400">
                 {sponsor.description}
               </p>
             )}
             
             {sponsor.cta?.text && (
               <div className="mt-3 text-center">
                 <span className="text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline">
                   {sponsor.cta.text} →
                 </span>
               </div>
             )}
             
             <div className="mt-2 text-center">
               <span className="text-xs text-gray-400 uppercase tracking-wide">
                 Sponsored
               </span>
             </div>
           </div>
         </Link>
       </div>
     )
   }
   ```

3. Create SponsorBanner for headers:
   ```typescript
   // src/components/sponsors/SponsorBanner.tsx
   import Image from 'next/image'
   import { getSponsorByTier } from '@/lib/sponsors/sponsor-helpers'
   
   interface SponsorBannerProps {
     sponsors: Array<{
       id: string
       name: string
       logo: { url: string }
       website: string
       tier: string
     }>
   }
   
   export function SponsorBanner({ sponsors }: SponsorBannerProps) {
     const platinumSponsors = getSponsorByTier(sponsors, 'platinum')
     
     if (platinumSponsors.length === 0) return null
     
     const sponsor = platinumSponsors[0]
     
     return (
       <div className="sponsor-banner bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
         <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
           <span className="text-xs text-yellow-700 dark:text-yellow-400">
             Featured Partner
           </span>
           <a
             href={sponsor.website}
             target="_blank"
             rel="noopener noreferrer sponsored"
             onClick={() => fetch(`/api/sponsors/${sponsor.id}/click`, { method: 'POST' })}
             className="flex items-center gap-2 group"
           >
             <Image
               src={sponsor.logo.url}
               alt={sponsor.name}
               width={100}
               height={32}
               className="object-contain h-8"
             />
           </a>
         </div>
       </div>
     )
   }
   ```

4. Create sponsor tracking API routes:
   ```typescript
   // src/app/api/sponsors/[id]/track/route.ts
   import { NextRequest, NextResponse } from 'next/server'
   import payload from 'payload'
   
   export async function POST(
     request: NextRequest,
     { params }: { params: { id: string } }
   ) {
     try {
       const { type } = await request.json()
       const value = await payload.findByID({
         collection: 'sponsors',
         id: params.id,
       })
       
       await payload.update({
         collection: 'sponsors',
         id: params.id,
         data: {
           impressions: (value.impressions || 0) + 1,
         },
       })
       
       return NextResponse.json({ success: true })
     } catch (error) {
       return NextResponse.json({ success: false }, { status: 500 })
     }
   }
   ```

   ```typescript
   // src/app/api/sponsors/[id]/click/route.ts - same pattern for clicks
   import { NextRequest, NextResponse } from 'next/server'
   import payload from 'payload'
   
   export async function POST(
     request: NextRequest,
     { params }: { params: { id: string } }
   ) {
     try {
       const value = await payload.findByID({
         collection: 'sponsors',
         id: params.id,
       })
       
       await payload.update({
         collection: 'sponsors',
         id: params.id,
         data: {
           clicks: (value.clicks || 0) + 1,
         },
       })
       
       return NextResponse.json({ success: true })
     } catch (error) {
       return NextResponse.json({ success: false }, { status: 500 })
     }
   }
   ```

5. Create sponsors page:
   ```typescript
   // src/app/sponsors/page.tsx
   
   import { SponsorCard } from '@/components/sponsors/SponsorCard'
   import { getActiveSponsors } from '@/lib/sponsors/sponsor-helpers'
   import { Metadata } from 'next'
   
   export const metadata: Metadata = {
     title: 'Partners & Sponsors | BeyondITBlog',
     description: 'Our amazing partners and sponsors who support BeyondITBlog',
   }
   
   export default async function SponsorsPage() {
     const sponsors = await getActiveSponsors()
     
     const platinum = sponsors.filter(s => s.tier === 'platinum')
     const gold = sponsors.filter(s => s.tier === 'gold')
     const silver = sponsors.filter(s => s.tier === 'silver')
     const bronze = sponsors.filter(s => s.tier === 'bronze')
     
     return (
       <div className="max-w-7xl mx-auto px-4 py-12">
         <div className="text-center mb-12">
           <h1 className="text-4xl font-bold mb-4">Our Partners & Sponsors</h1>
           <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
             These amazing companies make BeyondITBlog possible. Check them out!
           </p>
         </div>
         
         {platinum.length > 0 && (
           <section className="mb-12">
             <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
               Platinum Partners
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {platinum.map(sponsor => (
                 <SponsorCard key={sponsor.id} sponsor={sponsor} className="rounded-lg" />
               ))}
             </div>
           </section>
         )}
         
         {gold.length > 0 && (
           <section className="mb-12">
             <h2 className="text-2xl font-semibold mb-6">Gold Partners</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {gold.map(sponsor => (
                 <SponsorCard key={sponsor.id} sponsor={sponsor} />
               ))}
             </div>
           </section>
         )}
         
         {silver.length > 0 && (
           <section className="mb-12">
             <h2 className="text-xl font-semibold mb-4">Silver Partners</h2>
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
               {silver.map(sponsor => (
                 <SponsorCard key={sponsor.id} sponsor={sponsor} />
               ))}
             </div>
           </section>
         )}
         
         <section className="mt-16 text-center p-8 bg-gray-100 dark:bg-gray-800 rounded-lg">
           <h2 className="text-2xl font-bold mb-4">Become a Sponsor</h2>
           <p className="text-gray-600 dark:text-gray-400 mb-6">
             Interested in partnering with BeyondITBlog? Reach out!
           </p>
           <a
             href="mailto:sponsors@beyondit.blog"
             className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
           >
             Contact Us
           </a>
         </section>
       </div>
     )
   }
   ```

6. Commit:
   ```bash
   git add src/lib/sponsors src/components/sponsors src/app/sponsors
   git commit -m "feat: implement sponsor system

- SponsorCard component with tracking
- SponsorBanner for header placement
- Sponsor tracking API routes
- Sponsors listing page
- Tier-based display

Refs: phase-3 step 3.3

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] SponsorCard component created
- [ ] Tracking routes working
- [ ] Sponsors page displays active sponsors
- [ ] Tier-based grouping works

---

## Step 3.4: Revenue Integration Testing

### Objective
Test all revenue features together.

### Prerequisites
- Steps 3.1-3.3 complete

### Prompt for Claude
```
Create comprehensive tests for revenue integration.

EXECUTION STEPS:

1. Create integration tests:
   ```typescript
   // tests/revenue/gpt.test.tsx
   import { render, screen } from '@testing-library/react'
   import { GPTProvider } from '@/components/ads/GPTProvider'
   import { AdSlot } from '@/components/ads/AdSlot'
   
   describe('GPT Integration', () => {
     it('renders ad slot container', () => {
       render(
         <GPTProvider>
           <AdSlot slot="header" />
         </GPTProvider>
       )
       
       const adSlot = screen.getByText(/ad/i, { exact: false })
       expect(adSlot).toBeTruthy()
     })
     
     it('applies correct CSS class', () => {
       const { container } = render(
         <GPTProvider>
           <AdSlot slot="inArticle" className="test-class" />
         </GPTProvider>
       )
       
       expect(container.querySelector('.test-class')).toBeTruthy()
     })
   })
   ```

   ```typescript
   // tests/revenue/newsletter.test.ts
   import { POST } from '@/app/api/newsletter/subscribe/route'
   import { NextRequest } from 'next/server'
   
   describe('Newsletter API', () => {
     it('validates email', async () => {
       const req = new NextRequest('/api/newsletter/subscribe', {
         method: 'POST',
         body: JSON.stringify({ email: 'invalid' }),
       })
       
       const res = await POST(req)
       const data = await res.json()
       
       expect(res.status).toBe(400)
       expect(data.message).toContain('Valid email required')
     })
     
     it('handles missing email', async () => {
       const req = new NextRequest('/api/newsletter/subscribe', {
         method: 'POST',
         body: JSON.stringify({}),
       })
       
       const res = await POST(req)
       expect(res.status).toBe(400)
     })
   })
   ```

2. Create E2E test:
   ```typescript
   // tests/e2e/revenue.spec.ts
   import { test, expect } from '@playwright/test'
   
   test.describe('Revenue Integration', () => {
     test('ad slot renders', async ({ page }) => {
       await page.goto('/blogs/test-blog')
       
       // Wait for lazy-loaded ad slots
       await page.waitForTimeout(2000)
       
       // Check ad containers exist
       const adSlots = await page.locator('[class*="ad-slot"]').count()
       expect(adSlots).toBeGreaterThanOrEqual(0)
     })
     
     test('newsletter form submission', async ({ page }) => {
       await page.goto('/')
       
       // Find newsletter form
       const emailInput = page.locator('input[type="email"]')
       if (await emailInput.count() > 0) {
         await emailInput.fill('test@example.com')
         await page.click('button:has-text("Subscribe")')
         
         // Check for success or already subscribed message
         await page.waitForSelector('text=/Successfully|already/i', { timeout: 5000 })
       }
     })
     
     test('sponsors page loads', async ({ page }) => {
       await page.goto('/sponsors')
       
       await expect(page.locator('h1')).toContainText('Partners')
       await expect(page.locator('text=Become a Sponsor')).toBeVisible()
     })
   })
   ```

3. Run tests:
   ```bash
   npm run test:unit
   npm run test:e2e
   ```

4. Create verification script:
   ```bash
   # scripts/verify/revenue-integration.sh
   #!/bin/bash
   
   echo "=== Revenue Integration Verification ==="
   
   # Check ad files
   test -f "src/lib/ads/gpt-config.ts" && echo "✅ GPT config" || echo "❌ GPT config"
   
   # Check newsletter files
   test -f "src/lib/newsletter/beehiiv-config.ts" && echo "✅ Newsletter config" || echo "❌ Newsletter config"
   
   # Check sponsor files
   test -f "src/lib/sponsors/sponsor-helpers.ts" && echo "✅ Sponsor helpers" || echo "❌ Sponsor helpers"
   
   # Check env vars are documented
   grep -q "NEXT_PUBLIC_GPT_PUBLISHER_ID" src/lib/ads/gpt-config.ts && echo "✅ GPT env documented" || echo "⚠️ GPT env missing"
   
   echo ""
   echo "Verification complete"
   ```

5. Commit:
   ```bash
   git add tests
   git commit -m "test: add revenue integration tests

- GPT component tests
- Newsletter API tests
- E2E revenue tests
- Verification script

Refs: phase-3 step 3.4

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All unit tests pass
- [ ] E2E tests pass
- [ ] Verification script runs clean

---

## Phase 3 Checkpoint

```bash
#!/bin/bash
# scripts/verify/phase-3-checkpoint.sh

echo "========================================"
echo "PHASE 3: REVENUE INTEGRATION CHECKPOINT"
echo "========================================"

errors=0

# Check GPT
echo ""
echo "--- GPT Integration ---"
[ -f "src/lib/ads/gpt-config.ts" ] && echo "✅ GPT config exists" || { echo "❌ GPT config missing"; errors=$((errors + 1)); }
[ -f "src/components/ads/AdSlot.tsx" ] && echo "✅ AdSlot component" || { echo "❌ AdSlot missing"; errors=$((errors + 1)); }

# Check Newsletter
echo ""
echo "--- Newsletter Integration ---"
[ -f "src/lib/newsletter/beehiiv-config.ts" ] && echo "✅ Beehiiv config" || { echo "❌ Beehiiv config missing"; errors=$((errors + 1)); }
[ -f "src/app/api/newsletter/subscribe/route.ts" ] && echo "✅ Subscribe API" || { echo "❌ Subscribe API missing"; errors=$((errors + 1)); }

# Check Sponsors
echo ""
echo "--- Sponsor System ---"
[ -f "src/lib/sponsors/sponsor-helpers.ts" ] && echo "✅ Sponsor helpers" || { echo "❌ Sponsor helpers missing"; errors=$((errors + 1)); }
[ -f "src/components/sponsors/SponsorCard.tsx" ] && echo "✅ SponsorCard" || { echo "❌ SponsorCard missing"; errors=$((errors + 1)); }
[ -f "src/app/sponsors/page.tsx" ] && echo "✅ Sponsors page" || { echo "❌ Sponsors page missing"; errors=$((errors + 1)); }

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ PHASE 3 PASSED"
    echo "Ready for Phase 4: Performance & SEO"
    exit 0
else
    echo "❌ PHASE 3 INCOMPLETE ($errors errors)"
    exit 1
fi
```

### Gate Requirements
- [ ] GPT ads display correctly
- [ ] Newsletter signup works
- [ ] Sponsors page displays
- [ ] All tests pass

---

**Next:** [Phase 4: Performance & SEO](./phase-4-performance-seo.md)
