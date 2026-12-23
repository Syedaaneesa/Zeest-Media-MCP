import PricingCard from '@/components/zm-newswire/PricingCard'

const pricingPlans = [
    {
        name: 'Starter',
        price: '1899',
        description: '',
        features: [
            '500+ Standard News Sites',
            '70M+ Potential Audience',
            'Google News indexed'
        ],
        url: '/dashboard/sent-press-release?type=new&niche=crypto&package=1899',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1EazeVOUXIKK-fa6op6k0HyluXQU4_bhG/view?usp=sharing',
        images: [
            '/crypto/starter/coin-gabbar-logo-dark.svg',
            '/crypto/starter/invezz-logo-dark.svg',
            '/crypto/starter/Bitcoin-Insider.png.webp',
            '/crypto/starter/coin-jeneral.svg',
            '/crypto/starter/the-bit-times.png',
            '/crypto/starter/Times-Tabloid.png',
            '/crypto/starter/Captainaltcoin.png',
            '/crypto/starter/The-Block-Pedia.png',
            '/crypto/investing.svg',
            '/pricing/enterprise/business-insider.png',
            '/pricing/ap-news.webp',
            '/pricing/benzinga.png',
            '/pricing/streetinsider.webp',
            '/crypto/manila-logo-header-web-new.webp',
            '/crypto/ceo-ca.svg',
            '/crypto/advfn.png',
        ]
    },
    {
        name: 'Pro',
        price: '2699',
        description: '',
        features: [
            '600+ Premium Sites',
            '150M+ Potential Audience',
            'Google News indexed'
        ],
        url: '/dashboard/sent-press-release?type=new&niche=crypto&package=2599',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1He-NHC7eTo2_6xmt1aw44O9MjuO0lA51/view?usp=sharing',
        images: [
            '/crypto/pro/hackernoon.svg',
            '/crypto/pro/The-defiant.svg',
            '/crypto/pro/coin-edition.png',
            '/crypto/pro/coincentral.png',
            '/crypto/pro/blockonomi.webp',
            '/crypto/pro/BraveNewCoin.svg',
            '/crypto/pro/publish0x.png',
            '/crypto/pro/coincu.png',
            '/crypto/investing.svg',
            '/pricing/enterprise/business-insider.png',
            '/pricing/ap-news.webp',
            '/pricing/benzinga.png',
            '/pricing/streetinsider.webp',
            '/crypto/manila-logo-header-web-new.webp',
            '/crypto/ceo-ca.svg',
            '/crypto/advfn.png',
        ]
    },
    {
        name: 'Elite',
        price: '6899',
        description: '',
        features: [
            '700+ Elite Outlets',
            '200M+ Potential Audience',
            'Google News indexed'
        ],
        url: '/dashboard/sent-press-release?type=new&niche=crypto&package=6799',
        CTA: 'Get Started',
        sampleReport: 'https://drive.google.com/file/d/1_FpWXiL6pkwMiepKrBr0tJzh9ffLOVr-/view?usp=sharing',
        images: [
            '/crypto/the-block.svg',
            '/crypto/crypto-politan.svg',
            '/crypto/be-in-crypto.svg',
            '/crypto/u-today.svg',
            '/crypto/bit-coin.webp',
            '/crypto/coin-gap.svg',
            '/crypto/AMB.svg',
            '/crypto/coin-codex.svg',
            '/crypto/investing.svg',
            '/pricing/enterprise/business-insider.png',
            '/pricing/ap-news.webp',
            '/pricing/benzinga.png',
            '/pricing/streetinsider.webp',
            '/crypto/manila-logo-header-web-new.webp',
            '/crypto/ceo-ca.svg',
            '/crypto/advfn.png',
        ]
    },
];

const CryptoPricingComponent = ({ isCustom = true }: { isCustom?: boolean }) => {
    return (
        <div className="bg-gray-50 pb-16 pt-2 transition-all " id="pricing">
            <div className="max-w-7xl mx-auto px-6 mt-8">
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
            </div>
        </div>
    )
}

export default CryptoPricingComponent;