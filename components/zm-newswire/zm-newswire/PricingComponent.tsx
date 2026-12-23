import PricingCard from '@/components/zm-newswire/PricingCard'

const pricingPlans = [
    {
        name: 'Starter',
        price: '99',
        description: 'Small local businesses /SEO tests',
        features: [
            '200+ Standard News Sites',
            '22M+ Potential Audience',
            'Unlimited Links, Words and Images'
        ],
        url: '/dashboard/sent-press-release?type=new&package=199',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1EazeVOUXIKK-fa6op6k0HyluXQU4_bhG/view?usp=sharing',
        images: [
            '/pricing/logo-1-1.png',
            '/pricing/logo-2.png',
            '/pricing/logo-3.png',
            '/pricing/Group-72-1.png',
            '/pricing/19731324_G.png',
            '/pricing/24127333_G.png',
            '/pricing/Group-71-1.png',
            '/pricing/logo-4.png',
            '/pricing/evertise-ai-pr-bing-news-logo.png',
            '/pricing/google-news.png',
        ]
    },
    {
        name: 'National',
        price: '299',
        description: 'Growing brands / E-commerce',
        features: [
            '400+ Premium Sites',
            '74M+ Potential Audience',
            'Unlimited Links, Words and Images'
        ],
        url: '/dashboard/sent-press-release?type=new&package=299',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1He-NHC7eTo2_6xmt1aw44O9MjuO0lA51/view?usp=sharing',
        images: [
            '/pricing/ap-news.webp',
            // '/pricing/digitaljournal.png',
            '/pricing/streetinsider.webp',
            '/pricing/benzinga.png',
            '/pricing/barchart.webp',
            '/pricing/evertise-ai-pr-bing-news-logo.png',
            '/pricing/google-news.png',
        ]
    },
    {
        name: 'US Premium',
        price: '599',
        description: 'Enterprise',
        features: [
            '600+ Elite Outlets',
            '120M+ Potential Audience',
            'Unlimited Links, Words and Images'
        ],
        url: '/dashboard/sent-press-release?type=new&package=599',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1_FpWXiL6pkwMiepKrBr0tJzh9ffLOVr-/view?usp=sharing',
        images: [
            '/pricing/enterprise/yahoo.png',
            '/pricing/enterprise/business-insider.png',
            // '/pricing/market-watch.png',
            '/pricing/streetinsider.webp',
            '/pricing/ap-news.webp',
            '/pricing/digital-journal.png',
            '/pricing/benzinga.png',
            '/pricing/FP.png',
            '/pricing/barchart.webp',
            '/pricing/glob-mail.png',
            '/pricing/C-Chart.svg',
            '/pricing/thomsun-reuters.png',
            '/pricing/lexisnexis.png',
            '/pricing/TWS.png',
            '/pricing/evertise-ai-pr-bing-news-logo.png',
            '/pricing/google-news.png',
        ]
    },
];

const customPackages = [
    {
        name: 'International Plans',
        price: '500+',
        description: 'Ability to target different regions such as Europe, Asia, China, Japan, Africa, Gulf and Middle East.',
        features: [
            '150M+ International Audience Reach',
            '800+ Total Publications',
            'Unlimited Links, Words and Images',
            'Coverage in European Markets',
            'Strong Presence in Asian Regions',
            'Focused UK Media Coverage',
            'Gulf Region Exposure (UAE, Saudi Arabia, Qatar)',
            'China Market Publications',
            'Japan High Authority Media Sites',
        ],
        url: '/contact-us?quote-form=true'
        ,
        CTA: 'Get A Quote',
        sampleReport: '',
        images: []
    }
];

const PricingComponent = ({isCustom = true}: {isCustom?: boolean}) => {
    return (

        <>
            {/* Pricing Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 place-items-center mb-14">
                {pricingPlans.map((plan, index) => (
                    <PricingCard
                        key={plan.name}
                        plan={plan}
                        index={index}
                        featured={index === 2}
                    />
                ))}
            </div>
            {isCustom && (
                <div className="flex flex-col gap-10 items-center justify-center mb-14">
                    {customPackages.map((plan, index) => (

                    <PricingCard
                        key={plan.name}
                        plan={plan}
                        index={index}
                        featured={false}
                    />
                ))}
            </div>
            )}

        </>


    )
}

export default PricingComponent